import {after, before, beforeEach, test} from 'node:test';
import {readFile} from 'node:fs/promises';
import {assertFails, assertSucceeds, initializeTestEnvironment} from '@firebase/rules-unit-testing';
import {getBytes, ref, uploadBytes} from 'firebase/storage';
import {doc, setDoc} from 'firebase/firestore';

// PR-B (issue #373): revoca globale nelle Storage Rules del ramo candidato, dati sintetici.
const PROJECT_ID = 'demo-codici-password-revocation-storage-test';
const OWNER = 'owner', GUEST = 'guest';
const BOUNDARY = 2000, BEFORE = 1999, AFTER = 2001;
const EMAIL_KEY = 'guest_example_invalid';
let testEnv;

const storageOf = (uid, authTime) => testEnv.authenticatedContext(uid, {
    auth_time: authTime, email: `${uid}@example.invalid`, email_verified: true
}).storage();
const revoke = uid => testEnv.withSecurityRulesDisabled(ctx =>
    setDoc(doc(ctx.firestore(), 'sessionRevocations', uid), {schemaVersion: 1, validAfterSeconds: BOUNDARY}));
const ownerFile = `users/${OWNER}/accounts/acc-1/attachments/file.pdf`;

before(async () => {
    testEnv = await initializeTestEnvironment({projectId: PROJECT_ID,
        firestore: {rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8')},
        storage: {rules: await readFile(new URL('../storage.rules', import.meta.url), 'utf8')}});
});
after(async () => {await testEnv?.cleanup();});
beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.clearStorage();
    await testEnv.withSecurityRulesDisabled(async ctx => {
        await setDoc(doc(ctx.firestore(), 'users', OWNER, 'accounts', 'acc-1'), {
            nomeAccount: 'Account sintetico', isArchived: false,
            sharedWith: {[EMAIL_KEY]: {email: 'guest@example.invalid', status: 'accepted', uid: GUEST}},
            sharedWithUids: [GUEST], sharedWithEmailByUid: {[GUEST]: 'guest@example.invalid'}});
        await uploadBytes(ref(ctx.storage(), ownerFile), new Uint8Array([1, 2, 3]), {contentType: 'application/pdf'});
        await uploadBytes(ref(ctx.storage(), 'app-media/logo.png'), new Uint8Array([1]), {contentType: 'image/png'});
    });
});

test('proprietario revocato: lettura e caricamento respinti, nuovo login accettato', async () => {
    await assertSucceeds(getBytes(ref(storageOf(OWNER, BEFORE), ownerFile)));
    await revoke(OWNER);
    await assertFails(getBytes(ref(storageOf(OWNER, BEFORE), ownerFile)));
    await assertFails(uploadBytes(ref(storageOf(OWNER, BEFORE), `users/${OWNER}/accounts/acc-1/attachments/new.pdf`),
        new Uint8Array([4]), {contentType: 'application/pdf'}));
    await assertSucceeds(getBytes(ref(storageOf(OWNER, AFTER), ownerFile)));
});

test('destinatario revocato: allegato condiviso respinto, nuovo login riammesso; proprietario non toccato', async () => {
    await assertSucceeds(getBytes(ref(storageOf(GUEST, BEFORE), ownerFile)));
    await revoke(GUEST);
    await assertFails(getBytes(ref(storageOf(GUEST, BEFORE), ownerFile)));
    await assertSucceeds(getBytes(ref(storageOf(GUEST, AFTER), ownerFile)));
    await assertSucceeds(getBytes(ref(storageOf(OWNER, BEFORE), ownerFile)));
});

test('esclusione decisa: le immagini dell’app restano leggibili', async () => {
    await revoke(OWNER);
    await assertSucceeds(getBytes(ref(storageOf(OWNER, BEFORE), 'app-media/logo.png')));
});
