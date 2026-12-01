'use strict';
// PR-A1 (issue #373), D5 opzione C: registrazione falsa e recupero del titolare su Firestore
// emulato, con transazioni reali dell'Admin SDK. Solo dati sintetici.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {initializeApp, deleteApp} = require('firebase-admin/app');
const {getFirestore, FieldValue} = require('firebase-admin/firestore');
const {recoveryCodeHash} = require('../recovery-security');
const {registerVaultAuth, replaceVaultEnvelope, readVaultEnvelopeHistory, resolveVaultAuthContest, envelopeDigest} = require('../vault-envelope');

const allowed = process.env.FIRESTORE_EMULATOR_HOST === '127.0.0.1:8080' && process.env.GCLOUD_PROJECT === 'demo-vault-envelope';
const b64 = (size, seed) => Buffer.alloc(size, seed).toString('base64');
const envelope = seed => ({version: 2, type: 'vault-key-envelope', kdf: 'PBKDF2-SHA256', iterations: 600000, cipher: 'AES-GCM-256',
    salt: b64(16, seed), iv: b64(12, seed), wrappedKey: b64(48, seed), keyOrigin: 'random', updatedAt: 1000 + seed});
const verifier = seed => ({version: 2, type: 'vault-verifier', kdf: 'PBKDF2-SHA256', iterations: 600000, cipher: 'AES-GCM-256',
    salt: b64(16, seed + 50), iv: b64(12, seed + 50), ciphertext: b64(32, seed + 50), createdAt: 900, updatedAt: 1000 + seed});
const authKey = seed => Buffer.alloc(32, seed).toString('base64url');
const opId = () => crypto.randomUUID();

test('D5-C in emulatore: registrazione falsa, correzione con solo login e TOTP respinta, recupero del titolare',
    {skip: !allowed, timeout: 60000}, async () => {
        const app = initializeApp({projectId: 'demo-vault-envelope'}, `vault-envelope-${crypto.randomUUID()}`);
        const db = getFirestore(app);
        const uid = `synthetic-${crypto.randomUUID()}`;
        const now = () => Date.now();
        const request = data => ({auth: {uid, token: {auth_time: Math.floor(Date.now() / 1000) - 5, firebase: {sign_in_second_factor: 'totp'}}}, data});
        const deps = {db, FieldValue, now};
        const ownerCodes = ['AAAA-BBBB-CCCC-DDD2', 'EEEE-FFFF-GGGG-HHH3'];
        const reason = promise => promise.then(() => 'OK', error => error.reason);
        try {
            await db.doc(`users/${uid}/settings/security`).set({vaultKeyEnvelope: envelope(1), verifier: verifier(1)});
            await db.doc(`mfaRecovery/${uid}`).set({codeHashes: ownerCodes.map(recoveryCodeHash), remaining: 2, version: 1});

            // Chi ha sessione e TOTP registra la propria chiave e sostituisce la busta.
            await registerVaultAuth(request({operationId: opId(), authKey: authKey(9), envelopeDigest: envelopeDigest(envelope(1))}), deps);
            await replaceVaultEnvelope(request({operationId: opId(), authKey: authKey(9), envelope: envelope(9), verifier: verifier(9),
                expectedGeneration: 1, reason: 'master-change'}), deps);
            // Poi rigenera i codici di recupero.
            await db.doc(`mfaRecovery/${uid}`).set({codeHashes: [recoveryCodeHash('QQQQ-RRRR-SSSS-TTT4')], remaining: 1, version: 1});

            // Il titolare contesta al primo sblocco.
            assert.equal(await reason(registerVaultAuth(request({operationId: opId(), authKey: authKey(1),
                envelopeDigest: envelopeDigest(envelope(1))}), deps)), 'ALREADY_REGISTERED');
            assert.equal((await db.doc(`vaultEnvelopes/${uid}`).get()).data().contested, true);

            // Il titolare apre ancora la propria busta dallo storico.
            const history = await readVaultEnvelopeHistory(request({operationId: opId()}), deps);
            assert.deepEqual(history.entries.find(entry => entry.generation === 1).envelope, envelope(1));

            // Nessuna modifica e nessuna correzione con solo login e TOTP, neppure con i codici rigenerati.
            assert.equal(await reason(replaceVaultEnvelope(request({operationId: opId(), authKey: authKey(9), envelope: envelope(10),
                verifier: verifier(10), expectedGeneration: 2, reason: 'master-change'}), deps)), 'REGISTRATION_CONTESTED');
            assert.equal(await reason(resolveVaultAuthContest(request({operationId: opId(), authKey: authKey(9), recoveryCode: 'QQQQ-RRRR-SSSS-TTT4',
                sourceGeneration: 2, expectedGeneration: 2, envelopeDigest: envelopeDigest(envelope(9))}), deps)), 'CONTEST_CODE_INVALID');

            // Recupero del titolare: login, TOTP e codice esistente alla registrazione.
            const resolved = await resolveVaultAuthContest(request({operationId: opId(), authKey: authKey(1), recoveryCode: ownerCodes[0],
                sourceGeneration: 1, expectedGeneration: 2, envelopeDigest: envelopeDigest(envelope(1))}), deps);
            assert.deepEqual(resolved, {generation: 3});
            const current = (await db.doc(`vaultEnvelopes/${uid}`).get()).data();
            assert.equal(current.contested, false);
            assert.deepEqual(current.envelope, envelope(1));
            assert.deepEqual((await db.doc(`users/${uid}/settings/security`).get()).data().vaultKeyEnvelope, envelope(1));
            assert.equal(await reason(replaceVaultEnvelope(request({operationId: opId(), authKey: authKey(9), envelope: envelope(10),
                verifier: verifier(10), expectedGeneration: 3, reason: 'master-change'}), deps)), 'AUTH_MISMATCH');
            const actions = (await db.collection(`users/${uid}/auditEvents`).get()).docs.map(doc => doc.data().action).sort();
            assert.deepEqual(actions, ['vault-auth-contest-resolved', 'vault-auth-contested', 'vault-auth-registered', 'vault-auth-rejected',
                'vault-auth-rejected', 'vault-auth-rejected', 'vault-envelope-history-read', 'vault-envelope-replaced']);
        } finally {
            await deleteApp(app);
        }
    });
