'use strict';
// PR-A1 (issue #373): busta della Vault con prova di possesso. Solo dati sintetici.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const {
    HISTORY_LIMIT, VaultEnvelopeError, validEnvelope, validVerifier, canonicalJson, envelopeDigest, authHashOf, sameHash,
    registerVaultAuth, initializeVaultEnvelope, replaceVaultEnvelope, readVaultEnvelopeHistory, restoreVaultEnvelope,
    createVaultEnvelopeCallables, readVaultUnlockState, resolveVaultAuthContest
} = require('../vault-envelope');
const {recoveryCodeHash} = require('../recovery-security');

const NOW = 1_800_000_000_000;
const now = () => NOW;
const SERVER_TS = Symbol('serverTimestamp');
const FieldValue = {serverTimestamp: () => SERVER_TS};
// Copia profonda che conserva il segnaposto del timestamp e i metodi dei timestamp salvati.
const clone = value => {
    if (Array.isArray(value)) return value.map(clone);
    if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype)
        return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, clone(inner)]));
    return value;
};

// Firestore in memoria: transazioni con letture prima delle scritture, scritture applicate
// solo al termine riuscito, collection().get() sui soli figli diretti.
function memoryDb(initial = {}) {
    const docs = new Map(Object.entries(initial).map(([path, value]) => [path, clone(value)]));
    let tick = 0;
    const docRef = path => ({path, id: path.split('/').pop(), collection: name => collectionRef(`${path}/${name}`)});
    const collectionRef = path => ({path, kind: 'collection', doc: id => docRef(`${path}/${id}`)});
    const snapshot = path => ({exists: docs.has(path), id: path.split('/').pop(), ref: docRef(path), data: () => clone(docs.get(path))});
    const resolve = value => {
        if (value === SERVER_TS) {const at = NOW + (++tick); return {toMillis: () => at, at};}
        if (Array.isArray(value)) return value.map(resolve);
        if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype)
            return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, resolve(inner)]));
        return value;
    };
    const db = {
        docs,
        writes: 0,
        collection: name => collectionRef(name),
        async runTransaction(fn) {
            const pending = [];
            const transaction = {
                async get(ref) {
                    if (pending.length) throw Error('READ_AFTER_WRITE');
                    if (ref.kind === 'collection') {
                        const prefix = `${ref.path}/`;
                        const children = [...docs.keys()].filter(key => key.startsWith(prefix) && !key.slice(prefix.length).includes('/'));
                        return {docs: children.map(snapshot)};
                    }
                    return snapshot(ref.path);
                },
                set(ref, value, options) {pending.push({type: 'set', path: ref.path, value: clone(value), merge: options?.merge === true});},
                delete(ref) {pending.push({type: 'delete', path: ref.path});}
            };
            const result = await fn(transaction);
            for (const write of pending) {
                db.writes++;
                if (write.type === 'delete') {docs.delete(write.path); continue;}
                const value = resolve(write.value);
                docs.set(write.path, write.merge ? {...(docs.get(write.path) || {}), ...value} : value);
            }
            return result;
        }
    };
    return db;
}

const b64 = bytes => Buffer.from(bytes).toString('base64');
function envelope(seed = 1, extra = {}) {
    return {version: 2, type: 'vault-key-envelope', kdf: 'PBKDF2-SHA256', iterations: 600000, cipher: 'AES-GCM-256',
        salt: b64(Buffer.alloc(16, seed)), iv: b64(Buffer.alloc(12, seed)), wrappedKey: b64(Buffer.alloc(48, seed)),
        keyOrigin: 'random', updatedAt: 1000 + seed, ...extra};
}
function verifier(seed = 1) {
    return {version: 2, type: 'vault-verifier', kdf: 'PBKDF2-SHA256', iterations: 600000, cipher: 'AES-GCM-256',
        salt: b64(Buffer.alloc(16, seed + 50)), iv: b64(Buffer.alloc(12, seed + 50)), ciphertext: b64(Buffer.alloc(32, seed + 50)),
        createdAt: 900, updatedAt: 1000 + seed};
}
const authKey = seed => Buffer.alloc(32, seed).toString('base64url');
const opId = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const UID = 'synthetic-owner';
const token = ({secondFactor = true, authTime = Math.floor(NOW / 1000) - 10} = {}) => ({
    auth_time: authTime, firebase: secondFactor ? {sign_in_second_factor: 'totp'} : {}
});
const request = (data, options) => ({auth: {uid: UID, token: token(options)}, data});
const legacyPath = `users/${UID}/settings/security`;
const envelopePath = `vaultEnvelopes/${UID}`;
const auditOf = (db, n) => db.docs.get(`users/${UID}/auditEvents/vault:${opId(n)}`);
const rejects = (promise, code, reason) => assert.rejects(promise, error =>
    error instanceof VaultEnvelopeError && error.code === code && error.reason === reason);

// Codici di recupero MFA sintetici del titolare, generati prima della registrazione.
const OWNER_CODES = ['AAAA-BBBB-CCCC-DDD2', 'EEEE-FFFF-GGGG-HHH3'];
const recoveryPath = `mfaRecovery/${UID}`;
function legacyDb(extra = {}) {
    return memoryDb({[legacyPath]: {vaultKeyEnvelope: envelope(1), verifier: verifier(1)},
        [recoveryPath]: {codeHashes: OWNER_CODES.map(recoveryCodeHash), remaining: OWNER_CODES.length, version: 1}, ...extra});
}
async function registered() {
    const db = legacyDb();
    await registerVaultAuth(request({operationId: opId(1), authKey: authKey(1), envelopeDigest: envelopeDigest(envelope(1))}), {db, FieldValue, now});
    return db;
}

test('validEnvelope e validVerifier accettano solo la forma prodotta dal client', () => {
    assert.equal(validEnvelope(envelope()), true);
    assert.equal(validEnvelope({...envelope(), extra: 1}), false, 'nessun campo in più');
    assert.equal(validEnvelope(envelope(1, {iterations: 100000})), false, 'iterazioni minime');
    assert.equal(validEnvelope(envelope(1, {keyOrigin: 'master'})), false);
    assert.equal(validEnvelope(envelope(1, {salt: 'non base64!'})), false);
    assert.equal(validVerifier(verifier()), true);
    assert.equal(validVerifier({...verifier(), type: 'vault-key-envelope'}), false);
});

test('canonicalJson ordina le chiavi a ogni livello e envelopeDigest non dipende dall\'ordine', () => {
    assert.equal(canonicalJson({b: 1, a: {d: [2, {f: 1, e: 0}], c: 'x'}}), '{"a":{"c":"x","d":[2,{"e":0,"f":1}]},"b":1}');
    const reordered = Object.fromEntries(Object.entries(envelope()).reverse());
    assert.equal(envelopeDigest(reordered), envelopeDigest(envelope()));
    assert.match(envelopeDigest(envelope()), /^[0-9a-f]{64}$/);
});

test('authHashOf: solo 32 byte in base64url, impronta SHA-256', () => {
    assert.equal(authHashOf(authKey(7)), crypto.createHash('sha256').update(Buffer.alloc(32, 7)).digest('hex'));
    for (const bad of [undefined, '', 'x'.repeat(42), `${authKey(7)}=`, Buffer.alloc(31, 1).toString('base64url')])
        assert.throws(() => authHashOf(bad), error => error.reason === 'AUTH_KEY_INVALID');
    assert.equal(sameHash(authHashOf(authKey(1)), authHashOf(authKey(1))), true);
    assert.equal(sameHash(authHashOf(authKey(1)), authHashOf(authKey(2))), false);
    assert.equal(sameHash('abc', 'abc'), false, 'solo impronte complete');
});

test('registerVaultAuth (D1): richiede login recente e secondo fattore', async () => {
    const db = legacyDb();
    const data = {operationId: opId(1), authKey: authKey(1), envelopeDigest: envelopeDigest(envelope(1))};
    await rejects(registerVaultAuth({data}, {db, FieldValue, now}), 'unauthenticated', 'AUTH_REQUIRED');
    await rejects(registerVaultAuth(request(data, {secondFactor: false}), {db, FieldValue, now}), 'failed-precondition', 'SECOND_FACTOR_REQUIRED');
    await rejects(registerVaultAuth(request(data, {authTime: Math.floor(NOW / 1000) - 301}), {db, FieldValue, now}), 'failed-precondition', 'RECENT_AUTH_REQUIRED');
    assert.equal(db.writes, 0);
});

test('registerVaultAuth: registra la busta già aperta, copia il verificatore e scrive l\'audit senza segreti', async () => {
    const db = await registered();
    const stored = db.docs.get(envelopePath);
    assert.equal(stored.generation, 1);
    assert.equal(stored.origin, 'registered');
    assert.deepEqual(stored.envelope, envelope(1));
    assert.deepEqual(stored.verifier, verifier(1));
    assert.equal(stored.authHash, authHashOf(authKey(1)));
    const event = auditOf(db, 1);
    assert.equal(event.action, 'vault-auth-registered');
    const serialized = JSON.stringify(event);
    for (const secret of [authKey(1), stored.authHash, envelope(1).wrappedKey, envelopeDigest(envelope(1))])
        assert.equal(serialized.includes(secret), false, 'nessun segreto nel registro');
    // Stesso operationId: stesso risultato, nessuna nuova scrittura.
    const writes = db.writes;
    const again = await registerVaultAuth(request({operationId: opId(1), authKey: authKey(1), envelopeDigest: envelopeDigest(envelope(1))}), {db, FieldValue, now});
    assert.deepEqual(again, {generation: 1, alreadyRegistered: false});
    assert.equal(db.writes, writes);
});

test('registerVaultAuth: impronta diversa dalla busta salvata → rifiuto con audit, nessuna registrazione', async () => {
    const db = legacyDb();
    await rejects(registerVaultAuth(request({operationId: opId(2), authKey: authKey(1), envelopeDigest: envelopeDigest(envelope(9))}), {db, FieldValue, now}),
        'failed-precondition', 'ENVELOPE_DIGEST_MISMATCH');
    assert.equal(db.docs.has(envelopePath), false);
    assert.equal(auditOf(db, 2).action, 'vault-auth-rejected');
    assert.equal(auditOf(db, 2).context, 'digest-mismatch');
});

test('registerVaultAuth (D5-C): una seconda chiave diversa non sostituisce la prima e contesta la registrazione', async () => {
    const db = await registered();
    assert.deepEqual(db.docs.get(envelopePath).contestCodeHashes, OWNER_CODES.map(recoveryCodeHash), 'copia dei codici esistenti');
    assert.equal(db.docs.get(envelopePath).contested, false);
    await rejects(registerVaultAuth(request({operationId: opId(3), authKey: authKey(2), envelopeDigest: envelopeDigest(envelope(1))}), {db, FieldValue, now}),
        'failed-precondition', 'ALREADY_REGISTERED');
    const stored = db.docs.get(envelopePath);
    assert.equal(stored.authHash, authHashOf(authKey(1)));
    assert.equal(stored.contested, true);
    assert.deepEqual(stored.envelope, envelope(1), 'la busta resta apribile');
    assert.equal(auditOf(db, 3).action, 'vault-auth-contested');
    await rejects(registerVaultAuth(request({operationId: opId(9), authKey: authKey(2), envelopeDigest: envelopeDigest(envelope(1))}), {db, FieldValue, now}),
        'failed-precondition', 'ALREADY_REGISTERED');
    assert.equal(auditOf(db, 9).context, 'already-registered');
    const same = await registerVaultAuth(request({operationId: opId(4), authKey: authKey(1), envelopeDigest: envelopeDigest(envelope(1))}), {db, FieldValue, now});
    assert.deepEqual(same, {generation: 1, alreadyRegistered: true, contested: true});
});

test('registerVaultAuth: busta precedente assente o verificatore da migrare → nessuna registrazione', async () => {
    const data = {operationId: opId(5), authKey: authKey(1), envelopeDigest: envelopeDigest(envelope(1))};
    await rejects(registerVaultAuth(request(data), {db: memoryDb(), FieldValue, now}), 'failed-precondition', 'LEGACY_ENVELOPE_INVALID');
    const noVerifier = memoryDb({[legacyPath]: {vaultKeyEnvelope: envelope(1)}});
    await rejects(registerVaultAuth(request(data), {db: noVerifier, FieldValue, now}), 'failed-precondition', 'VERIFIER_MIGRATION_REQUIRED');
    assert.equal(noVerifier.docs.has(envelopePath), false);
});

test('initializeVaultEnvelope: solo account senza busta, solo chiave casuale, copia nella posizione precedente', async () => {
    const db = memoryDb();
    const data = {operationId: opId(6), authKey: authKey(3), envelope: envelope(3), verifier: verifier(3)};
    await rejects(initializeVaultEnvelope(request({...data, envelope: envelope(3, {keyOrigin: 'random-with-legacy-fallback'})}), {db, FieldValue, now}),
        'invalid-argument', 'SCHEMA_INVALID');
    assert.deepEqual(await initializeVaultEnvelope(request(data, {secondFactor: false}), {db, FieldValue, now}), {generation: 1});
    assert.deepEqual(db.docs.get(legacyPath), {vaultKeyEnvelope: envelope(3), verifier: verifier(3)});
    assert.equal(db.docs.get(envelopePath).origin, 'initialized');
    await rejects(initializeVaultEnvelope(request({...data, operationId: opId(7)}), {db, FieldValue, now}), 'failed-precondition', 'ALREADY_INITIALIZED');
    await rejects(initializeVaultEnvelope(request({...data, operationId: opId(8)}), {db: legacyDb(), FieldValue, now}), 'failed-precondition', 'LEGACY_ENVELOPE_EXISTS');
    const verifierOnly = memoryDb({[legacyPath]: {verifier: verifier(1)}});
    await rejects(initializeVaultEnvelope(request(data), {db: verifierOnly, FieldValue, now}),
        'failed-precondition', 'LEGACY_VERIFIER_EXISTS');
    assert.deepEqual(verifierOnly.docs.get(legacyPath), {verifier: verifier(1)});
    assert.equal(verifierOnly.docs.has(envelopePath), false);
});

test('replaceVaultEnvelope: senza la prova giusta la sessione di login non cambia la busta', async () => {
    const db = await registered();
    const data = {operationId: opId(10), authKey: authKey(9), envelope: envelope(2), verifier: verifier(2), expectedGeneration: 1, reason: 'master-change'};
    await rejects(replaceVaultEnvelope(request(data), {db, FieldValue, now}), 'permission-denied', 'AUTH_MISMATCH');
    assert.deepEqual(db.docs.get(envelopePath).envelope, envelope(1));
    assert.deepEqual(db.docs.get(legacyPath).vaultKeyEnvelope, envelope(1));
    assert.equal(auditOf(db, 10).context, 'auth-mismatch');
    await rejects(replaceVaultEnvelope(request({...data, operationId: opId(11), authKey: authKey(1), reason: 'other'}), {db, FieldValue, now}),
        'invalid-argument', 'SCHEMA_INVALID');
    await rejects(replaceVaultEnvelope(request({...data, operationId: opId(12), authKey: authKey(1), expectedGeneration: 2}), {db, FieldValue, now}),
        'aborted', 'GENERATION_CHANGED');
    await rejects(replaceVaultEnvelope(request({...data, operationId: opId(13), authKey: authKey(1)}), {db: legacyDb(), FieldValue, now}),
        'failed-precondition', 'NOT_REGISTERED');
});

test('replaceVaultEnvelope: sposta la corrente nello storico, aggiorna la copia precedente, cambia la prova se richiesto', async () => {
    const db = await registered();
    const result = await replaceVaultEnvelope(request({operationId: opId(20), authKey: authKey(1), newAuthKey: authKey(2),
        envelope: envelope(2), verifier: verifier(2), expectedGeneration: 1, reason: 'master-change'}), {db, FieldValue, now});
    assert.deepEqual(result, {generation: 2});
    const current = db.docs.get(envelopePath);
    assert.equal(current.generation, 2);
    assert.deepEqual(current.envelope, envelope(2));
    assert.equal(current.authHash, authHashOf(authKey(2)));
    assert.equal(current.origin, 'registered', 'campi di registrazione conservati');
    const history = db.docs.get(`${envelopePath}/history/1`);
    assert.deepEqual(history.envelope, envelope(1));
    assert.equal(history.authHash, authHashOf(authKey(1)));
    assert.equal(history.reason, 'master-change');
    assert.deepEqual(db.docs.get(legacyPath), {vaultKeyEnvelope: envelope(2), verifier: verifier(2)});
    const event = auditOf(db, 20);
    assert.equal(event.action, 'vault-envelope-replaced');
    assert.equal(event.generation, 2);
    assert.equal(event.context, 'master-change');
    // La vecchia prova non vale più.
    await rejects(replaceVaultEnvelope(request({operationId: opId(21), authKey: authKey(1), envelope: envelope(3), verifier: verifier(3),
        expectedGeneration: 2, reason: 'kdf-upgrade'}), {db, FieldValue, now}), 'permission-denied', 'AUTH_MISMATCH');
});

test(`replaceVaultEnvelope: lo storico tiene solo le ultime ${HISTORY_LIMIT} versioni`, async () => {
    const db = await registered();
    for (let generation = 1; generation <= HISTORY_LIMIT + 3; generation++) {
        await replaceVaultEnvelope(request({operationId: opId(100 + generation), authKey: authKey(1), envelope: envelope(generation + 1),
            verifier: verifier(generation + 1), expectedGeneration: generation, reason: 'kdf-upgrade'}), {db, FieldValue, now});
    }
    const kept = [...db.docs.keys()].filter(key => key.startsWith(`${envelopePath}/history/`)).map(key => Number(key.split('/').pop())).sort((a, b) => a - b);
    assert.equal(kept.length, HISTORY_LIMIT);
    assert.deepEqual(kept, [4, 5, 6, 7, 8]);
    assert.equal(db.docs.get(envelopePath).generation, HISTORY_LIMIT + 4);
    assert.equal(auditOf(db, 100 + HISTORY_LIMIT + 3).removedGenerations, 1);
});

test('readVaultEnvelopeHistory (D2): secondo fattore, login recente, audit; nessuna impronta di prova restituita', async () => {
    const db = await registered();
    await replaceVaultEnvelope(request({operationId: opId(30), authKey: authKey(1), envelope: envelope(2), verifier: verifier(2),
        expectedGeneration: 1, reason: 'kdf-upgrade'}), {db, FieldValue, now});
    await rejects(readVaultEnvelopeHistory(request({operationId: opId(31)}, {secondFactor: false}), {db, FieldValue, now}),
        'failed-precondition', 'SECOND_FACTOR_REQUIRED');
    const history = await readVaultEnvelopeHistory(request({operationId: opId(32)}), {db, FieldValue, now});
    assert.equal(history.generation, 2);
    assert.equal(history.entries.length, 1);
    assert.deepEqual(history.entries[0].envelope, envelope(1));
    assert.equal(history.entries[0].reason, 'kdf-upgrade');
    assert.equal(typeof history.entries[0].replacedAt, 'number');
    assert.equal(JSON.stringify(history).includes(authHashOf(authKey(1))), false, 'authHash mai restituito');
    assert.equal(auditOf(db, 32).action, 'vault-envelope-history-read');
    await rejects(readVaultEnvelopeHistory(request({operationId: opId(33)}), {db: legacyDb(), FieldValue, now}), 'failed-precondition', 'NOT_REGISTERED');
});

test('restoreVaultEnvelope: richiede la prova sia per la corrente sia per la versione scelta', async () => {
    const db = await registered();
    await replaceVaultEnvelope(request({operationId: opId(40), authKey: authKey(1), newAuthKey: authKey(2), envelope: envelope(2),
        verifier: verifier(2), expectedGeneration: 1, reason: 'master-change'}), {db, FieldValue, now});
    // La prova corrente (2) non apre la versione 1, che aveva la prova 1.
    await rejects(restoreVaultEnvelope(request({operationId: opId(41), authKey: authKey(2), sourceGeneration: 1, expectedGeneration: 2}), {db, FieldValue, now}),
        'permission-denied', 'AUTH_MISMATCH');
    await rejects(restoreVaultEnvelope(request({operationId: opId(42), authKey: authKey(1), sourceGeneration: 1, expectedGeneration: 2}), {db, FieldValue, now}),
        'permission-denied', 'AUTH_MISMATCH');
    await rejects(restoreVaultEnvelope(request({operationId: opId(43), authKey: authKey(2), sourceGeneration: 9, expectedGeneration: 2}), {db, FieldValue, now}),
        'not-found', 'HISTORY_ENTRY_MISSING');
    assert.equal(db.docs.get(envelopePath).generation, 2);
});

test('restoreVaultEnvelope: con la stessa prova ripristina la versione scelta come nuova generazione', async () => {
    const db = await registered();
    await replaceVaultEnvelope(request({operationId: opId(50), authKey: authKey(1), envelope: envelope(2), verifier: verifier(2),
        expectedGeneration: 1, reason: 'kdf-upgrade'}), {db, FieldValue, now});
    const result = await restoreVaultEnvelope(request({operationId: opId(51), authKey: authKey(1), sourceGeneration: 1, expectedGeneration: 2}), {db, FieldValue, now});
    assert.deepEqual(result, {generation: 3});
    assert.deepEqual(db.docs.get(envelopePath).envelope, envelope(1));
    assert.deepEqual(db.docs.get(legacyPath).vaultKeyEnvelope, envelope(1));
    assert.deepEqual(db.docs.get(`${envelopePath}/history/2`).envelope, envelope(2));
    assert.equal(db.docs.get(`${envelopePath}/history/2`).reason, 'restore');
    const event = auditOf(db, 51);
    assert.equal(event.action, 'vault-envelope-restored');
    assert.equal(event.sourceGeneration, 1);
});

test('operationId: formato obbligatorio e riuso per un altro tipo di operazione rifiutato', async () => {
    const db = await registered();
    await rejects(replaceVaultEnvelope(request({operationId: 'x', authKey: authKey(1)}), {db, FieldValue, now}), 'invalid-argument', 'OPERATION_ID_INVALID');
    await rejects(replaceVaultEnvelope(request({operationId: opId(1), authKey: authKey(1), envelope: envelope(2), verifier: verifier(2),
        expectedGeneration: 1, reason: 'master-change'}), {db, FieldValue, now}), 'failed-precondition', 'OPERATION_ID_REUSED');
});

test('createVaultEnvelopeCallables: App Check, regione, codici stabili e nessun dettaglio interno', async () => {
    const registered = [];
    class HttpsError extends Error {constructor(code, message, details) {super(message); this.code = code; this.details = details;}}
    const onCall = (options, handler) => {registered.push(options); return handler;};
    let failing = false;
    const db = legacyDb();
    const getFirestore = () => failing ? {runTransaction: async () => {throw Object.assign(Error('internal detail'), {code: 'x'});}} : db;
    const errors = [];
    const original = console.error;
    console.error = (...args) => errors.push(args.join(' '));
    try {
        const callables = createVaultEnvelopeCallables({onCall, HttpsError, getFirestore, FieldValue, now});
        assert.deepEqual(Object.keys(callables).sort(), ['initializeVaultEnvelope', 'readVaultEnvelopeHistory', 'readVaultUnlockState', 'registerVaultAuth', 'replaceVaultEnvelope',
            'resolveVaultAuthContest', 'restoreVaultEnvelope']);
        assert.ok(registered.every(options => options.enforceAppCheck === true && options.region === 'europe-west1'));
        await assert.rejects(callables.registerVaultAuth(request({operationId: opId(60), authKey: authKey(1), envelopeDigest: 'f'.repeat(64)})),
            error => error instanceof HttpsError && error.code === 'failed-precondition' && error.details.reason === 'ENVELOPE_DIGEST_MISMATCH');
        failing = true;
        await assert.rejects(callables.registerVaultAuth(request({operationId: opId(61), authKey: authKey(1), envelopeDigest: 'f'.repeat(64)})),
            error => error.code === 'unavailable' && error.details.reason === 'VAULT_ENVELOPE_UNAVAILABLE' && !error.message.includes('internal'));
        assert.equal(errors.some(line => line.includes('internal detail')), false, 'il messaggio interno non va nei log');
    } finally {console.error = original;}
});

test('replaceVaultEnvelope (D3): il passaggio alla Secret Key resta disabilitato e non archivia nulla', async () => {
    const db = await registered();
    const writes = db.writes;
    await rejects(replaceVaultEnvelope(request({operationId: opId(70), authKey: authKey(1), envelope: envelope(2), verifier: verifier(2),
        expectedGeneration: 1, reason: 'secret-key'}), {db, FieldValue, now}), 'failed-precondition', 'SECRET_KEY_MIGRATION_DISABLED');
    assert.equal(db.writes, writes, 'nessuna scrittura');
    assert.deepEqual(db.docs.get(envelopePath).envelope, envelope(1));
    assert.equal([...db.docs.keys()].some(key => key.startsWith(`${envelopePath}/history/`)), false, 'nessuna busta Master archiviata');
});

// D5, opzione C: registrazione falsa con sessione e TOTP, recupero del solo titolare.
async function hijacked() {
    // Chi ha sessione e TOTP registra per primo la propria chiave (9) e sostituisce la busta.
    const db = legacyDb();
    await registerVaultAuth(request({operationId: opId(80), authKey: authKey(9), envelopeDigest: envelopeDigest(envelope(1))}), {db, FieldValue, now});
    await replaceVaultEnvelope(request({operationId: opId(81), authKey: authKey(9), envelope: envelope(9), verifier: verifier(9),
        expectedGeneration: 1, reason: 'master-change'}), {db, FieldValue, now});
    // Il titolare sblocca con la Master, tenta la registrazione e la contesta.
    await rejects(registerVaultAuth(request({operationId: opId(82), authKey: authKey(1), envelopeDigest: envelopeDigest(envelope(1))}), {db, FieldValue, now}),
        'failed-precondition', 'ALREADY_REGISTERED');
    return db;
}
const resolve = (n, fields) => request({operationId: opId(n), authKey: authKey(1), recoveryCode: OWNER_CODES[0], sourceGeneration: 1,
    expectedGeneration: 2, envelopeDigest: envelopeDigest(envelope(1)), ...fields});

test('D5-C: con la registrazione contestata nessuna modifica passa, la busta del titolare resta leggibile', async () => {
    const db = await hijacked();
    assert.equal(db.docs.get(envelopePath).contested, true);
    await rejects(replaceVaultEnvelope(request({operationId: opId(83), authKey: authKey(9), envelope: envelope(10), verifier: verifier(10),
        expectedGeneration: 2, reason: 'master-change'}), {db, FieldValue, now}), 'failed-precondition', 'REGISTRATION_CONTESTED');
    await rejects(restoreVaultEnvelope(request({operationId: opId(84), authKey: authKey(9), sourceGeneration: 1, expectedGeneration: 2}), {db, FieldValue, now}),
        'failed-precondition', 'REGISTRATION_CONTESTED');
    assert.equal(auditOf(db, 83).context, 'registration-contested');
    const history = await readVaultEnvelopeHistory(request({operationId: opId(85)}), {db, FieldValue, now});
    assert.equal(history.contested, true);
    assert.deepEqual(history.entries.find(entry => entry.generation === 1).envelope, envelope(1), 'il titolare apre ancora con la Master');
});

test('D5-C: la correzione con solo login e TOTP è respinta', async () => {
    const db = await hijacked();
    await rejects(resolveVaultAuthContest(resolve(86, {recoveryCode: undefined}), {db, FieldValue, now}), 'invalid-argument', 'SCHEMA_INVALID');
    await rejects(resolveVaultAuthContest(resolve(87, {recoveryCode: 'ZZZZ-ZZZZ-ZZZZ-ZZZ9'}), {db, FieldValue, now}), 'permission-denied', 'CONTEST_CODE_INVALID');
    assert.equal(auditOf(db, 87).context, 'contest-code');
    await rejects(resolveVaultAuthContest({...resolve(89), auth: {uid: UID, token: token({secondFactor: false})}}, {db, FieldValue, now}),
        'failed-precondition', 'SECOND_FACTOR_REQUIRED');
    const stored = db.docs.get(envelopePath);
    assert.equal(stored.contested, true);
    assert.equal(stored.authHash, authHashOf(authKey(9)), 'nessuna correzione senza codice');
});

test('D5-C: codici rigenerati dopo la registrazione contestata non la annullano', async () => {
    const db = await hijacked();
    const fresh = 'QQQQ-RRRR-SSSS-TTT4';
    db.docs.set(recoveryPath, {codeHashes: [recoveryCodeHash(fresh)], remaining: 1, version: 1});
    await rejects(resolveVaultAuthContest(resolve(90, {authKey: authKey(9), recoveryCode: fresh, sourceGeneration: 2,
        envelopeDigest: envelopeDigest(envelope(9))}), {db, FieldValue, now}), 'permission-denied', 'CONTEST_CODE_INVALID');
    assert.equal(db.docs.get(envelopePath).contested, true);
});

test('D5-C: il titolare con login, TOTP e codice di recupero riprende la busta; il codice è consumato', async () => {
    const db = await hijacked();
    await rejects(resolveVaultAuthContest(resolve(91, {envelopeDigest: envelopeDigest(envelope(7))}), {db, FieldValue, now}),
        'failed-precondition', 'ENVELOPE_DIGEST_MISMATCH');
    await rejects(resolveVaultAuthContest(resolve(92, {expectedGeneration: 1}), {db, FieldValue, now}), 'aborted', 'GENERATION_CHANGED');
    const result = await resolveVaultAuthContest(resolve(93), {db, FieldValue, now});
    assert.deepEqual(result, {generation: 3});
    const current = db.docs.get(envelopePath);
    assert.equal(current.contested, false);
    assert.deepEqual(current.envelope, envelope(1));
    assert.equal(current.authHash, authHashOf(authKey(1)));
    assert.deepEqual(current.contestCodeHashes, [recoveryCodeHash(OWNER_CODES[1])], 'codice usato tolto dalla copia');
    assert.deepEqual(db.docs.get(recoveryPath).codeHashes, [recoveryCodeHash(OWNER_CODES[1])], 'e dai codici MFA');
    assert.equal(db.docs.get(recoveryPath).remaining, 1);
    assert.deepEqual(db.docs.get(legacyPath).vaultKeyEnvelope, envelope(1));
    assert.deepEqual(db.docs.get(`${envelopePath}/history/2`).envelope, envelope(9), 'la busta falsa resta nello storico');
    const event = auditOf(db, 93);
    assert.equal(event.action, 'vault-auth-contest-resolved');
    assert.equal(event.sourceGeneration, 1);
    assert.equal(JSON.stringify(event).includes(recoveryCodeHash(OWNER_CODES[0])), false, 'nessuna impronta del codice nel registro');
    // La chiave falsa non modifica più; il codice consumato non vale una seconda volta.
    await rejects(replaceVaultEnvelope(request({operationId: opId(94), authKey: authKey(9), envelope: envelope(10), verifier: verifier(10),
        expectedGeneration: 3, reason: 'master-change'}), {db, FieldValue, now}), 'permission-denied', 'AUTH_MISMATCH');
    await rejects(registerVaultAuth(request({operationId: opId(95), authKey: authKey(9), envelopeDigest: envelopeDigest(envelope(1))}), {db, FieldValue, now}),
        'failed-precondition', 'ALREADY_REGISTERED');
    await rejects(resolveVaultAuthContest(resolve(96, {expectedGeneration: 3, sourceGeneration: 3}), {db, FieldValue, now}),
        'permission-denied', 'CONTEST_CODE_INVALID');
    // Ripetizione dello stesso operationId: stesso esito senza scritture.
    const writes = db.writes;
    assert.deepEqual(await resolveVaultAuthContest(resolve(93), {db, FieldValue, now}), {generation: 3});
    assert.equal(db.writes, writes);
});

test('D5-C: senza contestazione la correzione non serve', async () => {
    const db = await registered();
    await rejects(resolveVaultAuthContest(resolve(97, {expectedGeneration: 1}), {db, FieldValue, now}), 'failed-precondition', 'NOT_CONTESTED');
});

test('D5-C: con lo storico pieno la busta di recupero del titolare resta disponibile e permette la correzione', async () => {
    const db = legacyDb();
    await registerVaultAuth(request({operationId: opId(200), authKey: authKey(9), envelopeDigest: envelopeDigest(envelope(1))}), {db, FieldValue, now});
    assert.deepEqual(db.docs.get(`${envelopePath}/anchor/owner`).envelope, envelope(1), 'fissata alla registrazione');
    // Chi ha sessione e TOTP sostituisce la busta più volte del limite dello storico.
    for (let generation = 1; generation <= HISTORY_LIMIT + 2; generation++) {
        await replaceVaultEnvelope(request({operationId: opId(200 + generation), authKey: authKey(9), envelope: envelope(20 + generation),
            verifier: verifier(20 + generation), expectedGeneration: generation, reason: 'master-change'}), {db, FieldValue, now});
    }
    assert.equal(db.docs.has(`${envelopePath}/history/1`), false, 'la generazione 1 è uscita dallo storico');
    assert.deepEqual(db.docs.get(`${envelopePath}/anchor/owner`).envelope, envelope(1), 'la rotazione non tocca la busta di recupero');
    await rejects(registerVaultAuth(request({operationId: opId(220), authKey: authKey(1), envelopeDigest: envelopeDigest(envelope(1))}), {db, FieldValue, now}),
        'failed-precondition', 'ALREADY_REGISTERED');
    const history = await readVaultEnvelopeHistory(request({operationId: opId(221)}), {db, FieldValue, now});
    assert.deepEqual(history.anchor, {generation: 1, envelope: envelope(1), verifier: verifier(1)});
    const expected = HISTORY_LIMIT + 3;
    const result = await resolveVaultAuthContest(request({operationId: opId(222), authKey: authKey(1), recoveryCode: OWNER_CODES[0],
        sourceGeneration: 1, expectedGeneration: expected, envelopeDigest: envelopeDigest(envelope(1))}), {db, FieldValue, now});
    assert.deepEqual(result, {generation: expected + 1});
    assert.deepEqual(db.docs.get(envelopePath).envelope, envelope(1));
    assert.deepEqual(db.docs.get(`${envelopePath}/anchor/owner`), {...db.docs.get(`${envelopePath}/anchor/owner`), generation: expected + 1, envelope: envelope(1)},
        'la busta di recupero passa alla generazione ripresa dal titolare');
});

test('busta di recupero: una sostituzione ordinaria non la cambia', async () => {
    const db = await registered();
    await replaceVaultEnvelope(request({operationId: opId(230), authKey: authKey(1), envelope: envelope(2), verifier: verifier(2),
        expectedGeneration: 1, reason: 'master-change'}), {db, FieldValue, now});
    assert.deepEqual(db.docs.get(`${envelopePath}/anchor/owner`).envelope, envelope(1));
    assert.equal(db.docs.get(`${envelopePath}/anchor/owner`).generation, 1);
});

test('registration callable requires the independently provisioned envelope and key reference', async () => {
    class HttpsError extends Error {
        constructor(code, message, details) {super(message); this.code = code; this.details = details;}
    }
    const db = legacyDb();
    const callable = createVaultEnvelopeCallables({
        onCall: (_options, handler) => handler, HttpsError, getFirestore: () => db, FieldValue, now
    }).registerVaultAuth;
    const digest = envelopeDigest(envelope(1));
    const data = {operationId: opId(240), authKey: authKey(1), envelopeDigest: digest};
    await assert.rejects(callable(request(data)), {code: 'failed-precondition', message: 'VAULT_REGISTRATION_REFERENCE_REQUIRED'});
    assert.equal(db.docs.has(envelopePath), false);

    db.docs.set(`vaultRegistrationReferences/${UID}`, {
        schemaVersion: 1, authHash: authHashOf(authKey(1)), envelopeDigest: digest, verifierDigest: envelopeDigest(verifier(1))
    });
    await assert.rejects(callable(request({...data, authKey: authKey(2)})),
        {code: 'permission-denied', message: 'VAULT_REGISTRATION_REFERENCE_MISMATCH'});
    db.docs.set(legacyPath, {vaultKeyEnvelope: envelope(1), verifier: verifier(2)});
    await assert.rejects(callable(request(data)), {code: 'permission-denied', message: 'VAULT_REGISTRATION_REFERENCE_MISMATCH'});
    assert.equal(db.docs.has(envelopePath), false);

    db.docs.set(legacyPath, {vaultKeyEnvelope: envelope(1), verifier: verifier(1)});
    assert.deepEqual(await callable(request(data)), {generation: 1, alreadyRegistered: false});
    assert.deepEqual(db.docs.get(`${envelopePath}/anchor/owner`).envelope, envelope(1));
});

test('unlock state only returns a complete envelope for the authenticated account and generation', async () => {
    const uid = UID;
    let state;
    const db = {collection(name) {
        assert.equal(name, 'vaultEnvelopes');
        return {doc(id) {
            assert.equal(id, uid);
            return {get: async () => ({exists: Boolean(state), data: () => state})};
        }};
    }};
    const read = () => readVaultUnlockState({auth: {uid}, data: {uid: 'other-user'}}, {db});
    await rejects(readVaultUnlockState({}, {db}), 'unauthenticated', 'AUTH_REQUIRED');
    await rejects(read(), 'failed-precondition', 'VAULT_UNLOCK_STATE_INVALID');
    state = {schemaVersion: 1, generation: 1, unlockMode: 'legacy', envelope: envelope(1), verifier: verifier(1)};
    assert.deepEqual(await read(), {uid, mode: 'legacy'});

    const secretEnvelope = {version: 1, type: 'vault-secret-key-envelope',
        salt: Buffer.alloc(16, 1).toString('base64'), iv: Buffer.alloc(12, 2).toString('base64'),
        wrappedKey: Buffer.alloc(48, 3).toString('base64')};
    state = {schemaVersion: 1, generation: 2, unlockMode: 'secret-key',
        secretKeyEnvelopeGeneration: 1, secretKeyEnvelope: secretEnvelope, authHash: 'never returned'};
    await rejects(read(), 'failed-precondition', 'VAULT_UNLOCK_STATE_INVALID');
    state.secretKeyEnvelopeGeneration = 2;
    assert.deepEqual(await read(), {uid, mode: 'secret-key', generation: 2, envelopeGeneration: 2, envelope: secretEnvelope});
});
