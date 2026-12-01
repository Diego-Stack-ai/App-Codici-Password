'use strict';
// PR-A1 (issue #373), D5 opzione C: registrazione falsa e recupero del titolare su Firestore
// emulato, con transazioni reali dell'Admin SDK e buste create e aperte dalle stesse funzioni
// crittografiche dell'app (crypto-utils.js). Solo dati e password sintetici.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const path = require('node:path');
const fs = require('node:fs');
const {initializeApp, deleteApp} = require('firebase-admin/app');
const {getFirestore, FieldValue} = require('firebase-admin/firestore');
const {recoveryCodeHash} = require('../recovery-security');
const {HISTORY_LIMIT, registerVaultAuth, replaceVaultEnvelope, readVaultEnvelopeHistory, resolveVaultAuthContest, envelopeDigest} = require('../vault-envelope');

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
