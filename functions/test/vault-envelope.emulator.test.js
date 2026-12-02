'use strict';

const {cutoverSyntheticVault} = require('./vault-cutover-fixture.cjs');
const {createRevocationAwareOnCall} = require('../session-revocation');
// PR-A1 (issue #373), D5 opzione C: registrazione falsa e recupero del titolare su Firestore
// emulato, con transazioni reali dell'Admin SDK e buste create e aperte dalle stesse funzioni
// crittografiche dell'app (crypto-utils.js). Solo dati e password sintetici.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {File} = require('node:buffer');
const path = require('node:path');
const fs = require('node:fs');
const {initializeApp, deleteApp} = require('firebase-admin/app');
const {getFirestore, FieldValue} = require('firebase-admin/firestore');
const {recoveryCodeHash} = require('../recovery-security');
const {HISTORY_LIMIT, registerVaultAuth, replaceVaultEnvelope, readVaultEnvelopeHistory, resolveVaultAuthContest, envelopeDigest, authHashOf, createVaultEnvelopeCallables} = require('../vault-envelope');

const allowed = process.env.FIRESTORE_EMULATOR_HOST === '127.0.0.1:8080' && process.env.GCLOUD_PROJECT === 'demo-vault-envelope';
// Il file dell'app è un modulo ES senza import, fuori da un pacchetto "type": "module":
// lo si carica come modulo dal suo sorgente, invariato.
const CRYPTO_UTILS = `data:text/javascript,${encodeURIComponent(fs.readFileSync(path.resolve(path.dirname(require.resolve('../vault-envelope')), '../Frontend/public/assets/js/modules/core/crypto-utils.js'), 'utf8'))}`;
const MARKER = 'APP_CODICI_PASSWORD_VAULT_VERIFIER_V1';
// Sostituto di prova di `vaultAuthKey` (il client della PR-A1 non esiste ancora): 32 byte
// derivati dalla chiave della Vault, in base64url.
const authKeyOf = vaultKey => Buffer.from(crypto.hkdfSync('sha256', Buffer.from(vaultKey, 'utf8'), Buffer.alloc(0),
    Buffer.from('synthetic-vault-auth', 'utf8'), 32)).toString('base64url');
const opId = () => crypto.randomUUID();

test('D5-C in emulatore: storico oltre il limite, il titolare apre con la Master la busta di recupero e riprende la busta',
    {skip: !allowed, timeout: 180000}, async () => {
        const {generateVaultKey, wrapVaultKey, unwrapVaultKey, createVaultVerifier, verifyVaultVerifier} = await import(CRYPTO_UTILS);
        const app = initializeApp({projectId: 'demo-vault-envelope'}, `vault-envelope-${crypto.randomUUID()}`);
        const db = getFirestore(app);
        const uid = `synthetic-${crypto.randomUUID()}`;
        const request = data => ({auth: {uid, token: {auth_time: Math.floor(Date.now() / 1000) - 5, firebase: {sign_in_second_factor: 'totp'}}}, data});
        const deps = {db, FieldValue, now: () => Date.now()};
        const reason = promise => promise.then(() => 'OK', error => error.reason);
        const ownerMaster = 'Sintetica-Titolare-2026!', attackerMaster = 'Sintetica-Altro-2026!';
        const ownerCodes = ['AAAA-BBBB-CCCC-DDD2', 'EEEE-FFFF-GGGG-HHH3'];
        try {
            // Vault del titolare com'è oggi in settings/security.
            const ownerKey = generateVaultKey();
            const ownerEnvelope = await wrapVaultKey(ownerKey, ownerMaster);
            const ownerVerifier = await createVaultVerifier(MARKER, ownerMaster);
            await db.doc(`users/${uid}/settings/security`).set({vaultKeyEnvelope: ownerEnvelope, verifier: ownerVerifier});
            await db.doc(`mfaRecovery/${uid}`).set({codeHashes: ownerCodes.map(recoveryCodeHash), remaining: 2, version: 1});

            // Chi ha sessione e TOTP registra la propria chiave sulla busta del titolare
            // e la sostituisce più volte del limite dello storico, con buste proprie.
            const attackerKey = generateVaultKey();
            await registerVaultAuth(request({operationId: opId(), authKey: authKeyOf(attackerKey), envelopeDigest: envelopeDigest(ownerEnvelope)}), deps);
            const attackerVerifier = await createVaultVerifier(MARKER, attackerMaster);
            for (let generation = 1; generation <= HISTORY_LIMIT + 1; generation++) {
                await replaceVaultEnvelope(request({operationId: opId(), authKey: authKeyOf(attackerKey),
                    envelope: await wrapVaultKey(attackerKey, attackerMaster), verifier: attackerVerifier,
                    expectedGeneration: generation, reason: 'master-change'}), deps);
            }
            await db.doc(`mfaRecovery/${uid}`).set({codeHashes: [recoveryCodeHash('QQQQ-RRRR-SSSS-TTT4')], remaining: 1, version: 1});
            const legacy = (await db.doc(`users/${uid}/settings/security`).get()).data();
            await assert.rejects(unwrapVaultKey(legacy.vaultKeyEnvelope, ownerMaster), 'la copia corrente non si apre più con la Master del titolare');

            // Il titolare contesta al primo sblocco.
            assert.equal(await reason(registerVaultAuth(request({operationId: opId(), authKey: authKeyOf(ownerKey),
                envelopeDigest: envelopeDigest(ownerEnvelope)}), deps)), 'ALREADY_REGISTERED');

            // Lo storico non contiene più nessuna busta del titolare; la busta di recupero sì,
            // e si apre davvero con la sua Master.
            const history = await readVaultEnvelopeHistory(request({operationId: opId()}), deps);
            assert.equal(history.entries.length, HISTORY_LIMIT);
            for (const entry of history.entries) await assert.rejects(unwrapVaultKey(entry.envelope, ownerMaster));
            assert.equal(await unwrapVaultKey(history.anchor.envelope, ownerMaster), ownerKey);
            assert.equal(await verifyVaultVerifier(history.anchor.verifier, MARKER, ownerMaster), true);

            // Correzione con solo login e TOTP (codici rigenerati) respinta.
            const current = history.generation;
            assert.equal(await reason(resolveVaultAuthContest(request({operationId: opId(), authKey: authKeyOf(attackerKey),
                recoveryCode: 'QQQQ-RRRR-SSSS-TTT4', sourceGeneration: current, expectedGeneration: current,
                envelopeDigest: envelopeDigest(legacy.vaultKeyEnvelope)}), deps)), 'CONTEST_CODE_INVALID');

            // Recupero del titolare dalla busta di recupero.
            const resolved = await resolveVaultAuthContest(request({operationId: opId(), authKey: authKeyOf(ownerKey), recoveryCode: ownerCodes[0],
                sourceGeneration: history.anchor.generation, expectedGeneration: current, envelopeDigest: envelopeDigest(history.anchor.envelope)}), deps);
            assert.deepEqual(resolved, {generation: current + 1});
            const after = (await db.doc(`users/${uid}/settings/security`).get()).data();
            assert.equal(await unwrapVaultKey(after.vaultKeyEnvelope, ownerMaster), ownerKey, 'la copia per i client attuali si apre di nuovo');
            assert.equal((await db.doc(`vaultEnvelopes/${uid}`).get()).data().contested, false);
            assert.equal(await reason(replaceVaultEnvelope(request({operationId: opId(), authKey: authKeyOf(attackerKey),
                envelope: await wrapVaultKey(attackerKey, attackerMaster), verifier: attackerVerifier,
                expectedGeneration: current + 1, reason: 'master-change'}), deps)), 'AUTH_MISMATCH');
        } finally {
            await deleteApp(app);
        }
    });

test('registration reference is checked in a real Firestore transaction',
    {skip: !allowed, timeout: 60000}, async () => {
        const {generateVaultKey, wrapVaultKey, createVaultVerifier} = await import(CRYPTO_UTILS);
        const source = fs.readFileSync(path.resolve(path.dirname(require.resolve('../vault-envelope')), '../Frontend/public/assets/js/modules/core/vault-secret-key.js'), 'utf8');
        const {deriveVaultAuthKey, generateSecretKey, wrapVaultKeyWithSecretKey, unwrapVaultKeyWithSecretKey, unlockVaultForManager} = await import(`data:text/javascript,${encodeURIComponent(source)}`);
        const app = initializeApp({projectId: 'demo-vault-envelope'}, `vault-reference-${crypto.randomUUID()}`);
        const db = getFirestore(app);
        const uid = `synthetic-${crypto.randomUUID()}`;
        const legacyRef = db.doc(`users/${uid}/settings/security`);
        const reference = db.doc(`vaultRegistrationReferences/${uid}`);
        const revocation = db.doc(`sessionRevocations/${uid}`);
        const current = db.doc(`vaultEnvelopes/${uid}`);
        class HttpsError extends Error {
            constructor(code, message, details) {super(message); this.code = code; this.details = details;}
        }
        try {
            const master = 'Synthetic test Master only';
            const key = generateVaultKey();
            const envelope = await wrapVaultKey(key, master);
            const verifier = await createVaultVerifier(MARKER, master);
            const authKey = await deriveVaultAuthKey(key, uid);
            const digest = envelopeDigest(envelope);
            await legacyRef.set({vaultKeyEnvelope: envelope, verifier});
            const callables = createVaultEnvelopeCallables({
                onCall: createRevocationAwareOnCall({baseOnCall: (_options, handler) => handler,
                    HttpsError, getFirestore: () => db}), HttpsError, getFirestore: () => db, FieldValue
            });
            const callable = callables.registerVaultAuth;
            const request = () => ({
                auth: {uid, token: {auth_time: Math.floor(Date.now() / 1000), firebase: {sign_in_second_factor: 'totp'}}},
                data: {operationId: opId(), authKey, envelopeDigest: digest}
            });

            await assert.rejects(callable(request()), {code: 'failed-precondition', message: 'VAULT_REGISTRATION_REFERENCE_REQUIRED'});
            assert.equal((await current.get()).exists, false);
            await reference.set({schemaVersion: 1, authHash: authHashOf(authKey), envelopeDigest: digest, verifierDigest: envelopeDigest(verifier)});
            await legacyRef.update({verifier: await createVaultVerifier(MARKER, 'Another synthetic Master')});
            await assert.rejects(callable(request()), {code: 'permission-denied', message: 'VAULT_REGISTRATION_REFERENCE_MISMATCH'});
            assert.equal((await current.get()).exists, false);

            await legacyRef.update({verifier});
            const outcomes = await Promise.all([callable(request()), callable(request())]);
            assert.deepEqual(outcomes.map(result => result.alreadyRegistered).sort(), [false, true]);
            assert.equal((await current.get()).data().generation, 1);
            assert.deepEqual((await current.collection('anchor').doc('owner').get()).data().envelope, envelope);

            assert.deepEqual(await callables.readVaultUnlockState(request()), {uid, mode: 'legacy'});

            // Exercise the synthetic cutover in one Firestore transaction.
            const inventory = db.collection(`users/${uid}/syntheticMigration`);
            const record = inventory.doc('record');
            const addedRecord = inventory.doc('pending-write');
            const {encrypt, decryptRequiredValue} = await import(CRYPTO_UTILS);
            const sharedDir = path.resolve(path.dirname(require.resolve('../vault-envelope')), '../Frontend/public/assets/js/modules/shared');
            const moduleUrl = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
            const policyUrl = moduleUrl(fs.readFileSync(path.join(sharedDir, 'attachment-content-policy.mjs'), 'utf8'));
            const securitySource = fs.readFileSync(path.join(sharedDir, 'attachment-security.js'), 'utf8');
            const {encryptAttachmentFile, decryptAttachmentBytes} = await import(
                moduleUrl(securitySource.replace('./attachment-content-policy.mjs', policyUrl))
            );
            const attachment = inventory.doc('attachment');
            const clearAttachment = Buffer.from('Synthetic attachment migrated with Vault records');
            async function sealAttachment(bytes, material) {
                const file = new File([bytes], 'synthetic.txt', {type: 'text/plain'});
                const {blob, metadata} = await encryptAttachmentFile(file, material);
                return JSON.stringify({bytes: Buffer.from(await blob.arrayBuffer()).toString('base64'), metadata});
            }
            function openAttachment(ciphertext, material) {
                const {bytes, metadata} = JSON.parse(ciphertext);
                return decryptAttachmentBytes(Uint8Array.from(Buffer.from(bytes, 'base64')).buffer, metadata, material);
            }
            const attachmentCiphertext = await sealAttachment(clearAttachment, key);
            await attachment.set({ciphertext: attachmentCiphertext, revision: 1});
            const firstCiphertext = await encrypt('Synthetic record', key);
            await record.set({ciphertext: firstCiphertext, revision: 1});
            const secretKey = generateSecretKey();
            const nextKey = generateVaultKey();
            const nextEnvelope = await wrapVaultKeyWithSecretKey(nextKey, secretKey, uid);
            await current.update({unlockMode: 'secret-key', generation: 2,
                secretKeyEnvelopeGeneration: 1, secretKeyEnvelope: nextEnvelope});
            await assert.rejects(callables.readVaultUnlockState(request()), {code: 'failed-precondition', message: 'VAULT_UNLOCK_STATE_INVALID'});
            await current.update({unlockMode: 'legacy', generation: 1,
                secretKeyEnvelopeGeneration: FieldValue.delete(), secretKeyEnvelope: FieldValue.delete()});
            const replacement = await encrypt(await decryptRequiredValue(firstCiphertext, key), nextKey);
            const ownerAnchor = current.collection('anchor').doc('owner');
            const history = current.collection('history');
            await history.doc('synthetic-legacy-copy').set({envelope, verifier});
            const expectedHistory = await history.get();
            const recoveredFromKit = await unwrapVaultKeyWithSecretKey(nextEnvelope, secretKey, uid);
            assert.equal(await decryptRequiredValue(replacement, recoveredFromKit), 'Synthetic record');
            const sharingSource = fs.readFileSync(path.resolve(sharedDir, '../core/sharing-identity.js'), 'utf8');
            const {createSharingIdentity, rewrapSharingIdentity, openSharingIdentity} = await import(moduleUrl(sharingSource));
            const {publicIdentity, privateEnvelope} = await createSharingIdentity({uid, vaultKeyMaterial: key});
            const sharingRecord = inventory.doc('sharing-identity');
            const sharingCiphertext = JSON.stringify(privateEnvelope);
            await sharingRecord.set({ciphertext: sharingCiphertext, revision: 1});
            const sharingOptions = {uid, publicIdentity, privateEnvelope, vaultKeyMaterial: key};
            const beforeSharing = await openSharingIdentity(sharingOptions);
            const sharingReplacement = JSON.stringify(await rewrapSharingIdentity(sharingOptions, nextKey));
            const attachmentReplacement = await sealAttachment(await openAttachment(attachmentCiphertext, key), nextKey);
            const cutover = (expectedRevision, additionalRecords = []) => cutoverSyntheticVault({
                db, current, inventory, ownerAnchor, legacyRef, digest, nextEnvelope, expectedHistory,
                expectedRecords: [{id: record.id, revision: expectedRevision, ciphertext: firstCiphertext, replacement},
                    {id: attachment.id, revision: 1, ciphertext: attachmentCiphertext, replacement: attachmentReplacement},
                    {id: sharingRecord.id, revision: 1, ciphertext: sharingCiphertext, replacement: sharingReplacement},
                    ...additionalRecords],
            });
            await record.update({revision: 2});
            await assert.rejects(cutover(1), /SYNTHETIC_MIGRATION_CONFLICT/);
            assert.deepEqual(await callables.readVaultUnlockState(request()), {uid, mode: 'legacy'});
            assert.equal((await record.get()).data().ciphertext, firstCiphertext);
            assert.equal((await ownerAnchor.get()).exists, true);
            assert.equal((await legacyRef.get()).exists, true);
            const addedCiphertext = await encrypt('Synthetic concurrent record', key);
            await addedRecord.set({ciphertext: addedCiphertext, revision: 1});
            await assert.rejects(cutover(2), /SYNTHETIC_MIGRATION_INVENTORY_CHANGED/);
            const unchangedAttachment = (await attachment.get()).data();
            assert.equal(unchangedAttachment.revision, 1);
            assert.equal(unchangedAttachment.ciphertext, attachmentCiphertext);
            assert.deepEqual(Buffer.from(await openAttachment(unchangedAttachment.ciphertext, key)), clearAttachment);
            assert.deepEqual(await callables.readVaultUnlockState(request()), {uid, mode: 'legacy'});
            assert.equal((await record.get()).data().ciphertext, firstCiphertext);
            assert.equal((await ownerAnchor.get()).exists, true);
            assert.equal((await history.get()).size, 1);
            const addedReplacement = await encrypt(await decryptRequiredValue(addedCiphertext, key), nextKey);
            assert.equal(await decryptRequiredValue(addedReplacement, recoveredFromKit), 'Synthetic concurrent record');
            await cutover(2, [{id: addedRecord.id, revision: 1, ciphertext: addedCiphertext, replacement: addedReplacement}]);
            const migratedAttachment = (await attachment.get()).data();
            assert.equal(migratedAttachment.revision, 2);
            const migratedAdditionalRecord = (await addedRecord.get()).data();
            assert.equal(migratedAdditionalRecord.revision, 2);
            assert.equal(await decryptRequiredValue(migratedAdditionalRecord.ciphertext, nextKey), 'Synthetic concurrent record');
            assert.equal((await history.get()).empty, true);
            assert.equal((await ownerAnchor.get()).exists, false);
            assert.equal((await legacyRef.get()).exists, false);
            assert.equal((await current.get()).data().envelope, undefined);
            await assert.rejects(callables.readVaultEnvelopeHistory(request()),
                {code: 'failed-precondition', message: 'VAULT_LEGACY_HISTORY_DISABLED'});
            const migratedCiphertext = (await record.get()).data().ciphertext;
            assert.equal(await decryptRequiredValue(migratedCiphertext, nextKey), 'Synthetic record');
            await assert.rejects(decryptRequiredValue(migratedCiphertext, key), /Dato non leggibile/);

            await assert.rejects(callables.replaceVaultEnvelope({
                ...request(), data: {operationId: opId(), authKey, envelope, verifier, expectedGeneration: 2, reason: 'master-change'}
            }), {code: 'failed-precondition', message: 'VAULT_LEGACY_WRITE_DISABLED'});
            assert.equal((await current.get()).data().generation, 2);

            let accepted = 0;
            const unlock = {
                uid,
                options: {readUnlockState: () => callables.readVaultUnlockState(request())},
                assertCurrent() {},
                showInputModal: async () => secretKey,
                accept(material) {accepted++; return material;},
                unlockLegacy: () => assert.fail('Secret Key unlock entered the legacy path'),
            };
            const unlockedKey = await unlockVaultForManager(unlock);
            assert.equal(unlockedKey, nextKey);
            assert.deepEqual(Buffer.from(await openAttachment(migratedAttachment.ciphertext, unlockedKey)), clearAttachment);
            await assert.rejects(openAttachment(migratedAttachment.ciphertext, key));
            const migratedSharing = (await sharingRecord.get()).data();
            assert.equal(migratedSharing.revision, 2);
            const migratedSharingOptions = {...sharingOptions, privateEnvelope: JSON.parse(migratedSharing.ciphertext)};
            const afterSharing = await openSharingIdentity({...migratedSharingOptions, vaultKeyMaterial: unlockedKey});
            assert.equal(afterSharing.keyId, beforeSharing.keyId);
            const peer = await crypto.webcrypto.subtle.generateKey({name: 'ECDH', namedCurve: 'P-256'}, false, ['deriveBits']);
            const agreement = {name: 'ECDH', public: peer.publicKey};
            assert.deepEqual(await crypto.webcrypto.subtle.deriveBits(agreement, afterSharing.privateKey, 256),
                await crypto.webcrypto.subtle.deriveBits(agreement, beforeSharing.privateKey, 256));
            await assert.rejects(openSharingIdentity(migratedSharingOptions), /SHARING_IDENTITY_AUTHENTICITY_INVALID/);
            await assert.rejects(unlockVaultForManager({
                ...unlock,
                options: {readUnlockState: () => callables.readVaultUnlockState({data: {}})},
                showInputModal: () => assert.fail('Unauthenticated request opened the Secret Key prompt'),
            }), {code: 'unauthenticated', message: 'AUTH_REQUIRED'});
            const oldRequest = request();
            const validAfterSeconds = oldRequest.auth.token.auth_time + 2;
            await revocation.set({schemaVersion: 1, validAfterSeconds});
            await assert.rejects(unlockVaultForManager({
                ...unlock,
                options: {readUnlockState: () => callables.readVaultUnlockState(oldRequest)},
                showInputModal: () => assert.fail('Revoked request opened the Secret Key prompt'),
            }), {code: 'unauthenticated', details: {reason: 'session-revoked'}});
            const newRequest = request();
            newRequest.auth.token.auth_time = validAfterSeconds;
            assert.equal(await unlockVaultForManager({
                ...unlock,
                options: {readUnlockState: () => callables.readVaultUnlockState(newRequest)},
            }), nextKey);
            assert.equal(accepted, 2);
        } finally {
            await Promise.all([db.recursiveDelete(current), legacyRef.delete(), reference.delete(), revocation.delete(),
                db.recursiveDelete(db.doc(`users/${uid}`))]);
            await deleteApp(app);
        }
    });
