import {after, before, beforeEach, test} from 'node:test';
import {readFile} from 'node:fs/promises';
import {assertFails, assertSucceeds, initializeTestEnvironment} from '@firebase/rules-unit-testing';
import {collectionGroup, deleteDoc, doc, getDoc, getDocs, query, setDoc, where, writeBatch} from 'firebase/firestore';

// PR-B (issue #373): revoca globale nelle Firestore Rules del ramo candidato, con dati
// sintetici. Un token con auth_time precedente a sessionRevocations/{uid}.validAfterSeconds
// è respinto sui percorsi del proprietario, degli ospiti e degli inviti; le esclusioni
// decise da Diego (chiavi pubbliche, politica della cornice, blocchi di recupero) restano.
const PROJECT_ID = 'demo-codici-password-session-revocation-test';
const OWNER = 'owner', GUEST = 'guest', OTHER = 'other';
const BOUNDARY = 2000, BEFORE = 1999, AFTER = 2001;
const EMAIL_KEY = 'guest_example_invalid';
let testEnv;

const sharedAccount = () => ({
    nomeAccount: 'Account sintetico', type: 'account', revision: 1, visibility: 'shared', acceptedCount: 1, isArchived: false,
    sharedWith: {[EMAIL_KEY]: {email: 'guest@example.invalid', status: 'accepted', uid: GUEST}},
    sharedWithUids: [GUEST], sharedWithEmailByUid: {[GUEST]: 'guest@example.invalid'},
    sharedReadyRecipientUids: [GUEST]
});
const context = (uid, authTime) => testEnv.authenticatedContext(uid, {
    auth_time: authTime, email: `${uid}@example.invalid`, email_verified: true
}).firestore();
const revoke = uid => testEnv.withSecurityRulesDisabled(ctx =>
    setDoc(doc(ctx.firestore(), 'sessionRevocations', uid), {schemaVersion: 1, validAfterSeconds: BOUNDARY}));

before(async () => {
    testEnv = await initializeTestEnvironment({projectId: PROJECT_ID,
        firestore: {rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8')}});
});
after(async () => {await testEnv?.cleanup();});
beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.withSecurityRulesDisabled(async ctx => {
        const db = ctx.firestore();
        await setDoc(doc(db, 'users', OWNER), {email: 'owner@example.invalid'});
        await setDoc(doc(db, 'users', OWNER, 'settings', 'qrCodeInclusions'), {nome: true});
        await setDoc(doc(db, 'users', OWNER, 'accounts', 'acc-1'), sharedAccount());
        await setDoc(doc(db, 'users', OWNER, 'accounts', 'acc-1', 'attachments', 'att-1'), {name: 'sintetico.pdf', sharedReadyRecipientUids: [GUEST]});
        await setDoc(doc(db, 'users', OWNER, 'aziende', 'az-1'), {ragioneSociale: 'Sintetica'});
        await setDoc(doc(db, 'users', OWNER, 'aziende', 'az-1', 'accounts', 'acc-2'), sharedAccount());
        await setDoc(doc(db, 'users', OTHER), {email: 'other@example.invalid'});
        await setDoc(doc(db, 'cryptoPublicKeys', OWNER), {schemaVersion: 1, uid: OWNER});
        await setDoc(doc(db, 'vaultFramePolicy', 'current'), {schemaVersion: 2, version: 2, enabled: true});
        await setDoc(doc(db, 'invites', `acc-1_${EMAIL_KEY}`), {ownerId: OWNER, senderId: OWNER,
            recipientEmail: 'guest@example.invalid', status: 'accepted'});
    });
});

test('proprietario: senza revoca accede; dopo la revoca il token precedente è respinto, il nuovo login no', async () => {
    await assertSucceeds(getDoc(doc(context(OWNER, BEFORE), 'users', OWNER)));
    await revoke(OWNER);
    const old = context(OWNER, BEFORE);
    await assertFails(getDoc(doc(old, 'users', OWNER)));
    await assertFails(getDoc(doc(old, 'users', OWNER, 'settings', 'qrCodeInclusions')));
    await assertFails(getDoc(doc(old, 'users', OWNER, 'aziende', 'az-1')));
    await assertFails(setDoc(doc(old, 'users', OWNER, 'settings', 'qrCodeInclusions'), {nome: false}));
    await assertFails(deleteDoc(doc(old, 'users', OWNER, 'settings', 'qrCodeInclusions')));
    const batch = writeBatch(old);
    batch.set(doc(old, 'users', OWNER, 'settings', 'qrCodeInclusions'), {nome: false});
    batch.set(doc(old, 'users', OWNER, 'settings', 'other'), {value: 1});
    await assertFails(batch.commit());
    // Stesso secondo della revoca: valido, come verifyIdToken(checkRevoked).
    await assertSucceeds(getDoc(doc(context(OWNER, BOUNDARY), 'users', OWNER)));
    const fresh = context(OWNER, AFTER);
    await assertSucceeds(getDoc(doc(fresh, 'users', OWNER)));
    const freshBatch = writeBatch(fresh);
    freshBatch.set(doc(fresh, 'users', OWNER, 'settings', 'qrCodeInclusions'), {nome: false});
    freshBatch.set(doc(fresh, 'users', OWNER, 'settings', 'other'), {value: 1});
    await assertSucceeds(freshBatch.commit());
});

test('sessionRevocations: il titolare la legge anche con il token revocato; nessuno la scrive', async () => {
    await revoke(OWNER);
    await assertSucceeds(getDoc(doc(context(OWNER, BEFORE), 'sessionRevocations', OWNER)));
    await assertFails(getDoc(doc(context(OTHER, AFTER), 'sessionRevocations', OWNER)));
    await assertFails(setDoc(doc(context(OWNER, AFTER), 'sessionRevocations', OWNER), {schemaVersion: 1, validAfterSeconds: 1}));
    await assertFails(deleteDoc(doc(context(OWNER, AFTER), 'sessionRevocations', OWNER)));
    await assertFails(getDocs(query(collectionGroup(context(OWNER, AFTER), 'sessionRevocations'))));
});

test('destinatario revocato: documento, allegato e account aziendale respinti; nuovo login riammesso', async () => {
    const reads = db => [
        getDoc(doc(db, 'users', OWNER, 'accounts', 'acc-1')),
        getDoc(doc(db, 'users', OWNER, 'accounts', 'acc-1', 'attachments', 'att-1')),
        getDoc(doc(db, 'users', OWNER, 'aziende', 'az-1', 'accounts', 'acc-2'))
    ];
    // Interrogazione di gruppo su accounts: già rifiutata agli ospiti a prescindere dalla revoca
    // (nessun chiamante nell'app; vedi archive-purge-global-lock.rules.test.mjs). Resta rifiutata.
    const group = db => getDocs(query(collectionGroup(db, 'accounts'), where('sharedWithUids', 'array-contains', GUEST)));
    await assertFails(group(context(GUEST, AFTER)));
    for (const read of reads(context(GUEST, BEFORE))) await assertSucceeds(read);
    await revoke(GUEST);
    for (const read of reads(context(GUEST, BEFORE))) await assertFails(read);
    for (const read of reads(context(GUEST, AFTER))) await assertSucceeds(read);
    // La revoca del destinatario non tocca il proprietario.
    await assertSucceeds(getDoc(doc(context(OWNER, BEFORE), 'users', OWNER, 'accounts', 'acc-1')));
});

test('inviti: destinatario e mittente revocati sono respinti, con un nuovo login no', async () => {
    const invite = db => getDoc(doc(db, 'invites', `acc-1_${EMAIL_KEY}`));
    await assertSucceeds(invite(context(GUEST, BEFORE)));
    await revoke(GUEST); await revoke(OWNER);
    await assertFails(invite(context(GUEST, BEFORE)));
    await assertFails(invite(context(OWNER, BEFORE)));
    await assertSucceeds(invite(context(GUEST, AFTER)));
    await assertSucceeds(invite(context(OWNER, AFTER)));
});

test('esclusioni decise: chiavi pubbliche, politica della cornice e blocco di recupero restano leggibili', async () => {
    await revoke(GUEST); await revoke(OWNER);
    // Le chiavi pubbliche e la politica globale non contengono dati privati.
    await assertSucceeds(getDoc(doc(context(GUEST, BEFORE), 'cryptoPublicKeys', OWNER)));
    await assertSucceeds(getDoc(doc(context(OWNER, BEFORE), 'vaultFramePolicy', 'current')));
    // Il proprio stato di blocco del recupero serve anche durante la riautenticazione.
    await assertSucceeds(getDoc(doc(context(OWNER, BEFORE), 'vaultRecoveryLocks', OWNER)));
});

test('un altro utente non è toccato da una revoca altrui', async () => {
    await revoke(OWNER);
    await assertSucceeds(getDoc(doc(context(OTHER, BEFORE), 'users', OTHER)));
});

test('valore di revoca malformato: accesso respinto (fail-closed)', async () => {
    await testEnv.withSecurityRulesDisabled(ctx =>
        setDoc(doc(ctx.firestore(), 'sessionRevocations', OWNER), {schemaVersion: 1, validAfterSeconds: 'x'}));
    await assertFails(getDoc(doc(context(OWNER, AFTER), 'users', OWNER)));
});
