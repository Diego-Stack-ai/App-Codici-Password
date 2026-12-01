'use strict';
// PR-A1 (issue #373, decisioni di Diego 7260509193, 7273390268 e 7277454416): busta della
// Vault con prova di possesso. La sessione di login legge la busta ma non la cambia: ogni
// modifica richiede `vaultAuthKey`, derivata sul dispositivo dalla chiave della Vault. Il
// server conserva solo `authHash` = SHA-256(vaultAuthKey) e non registra mai chiavi, buste
// o impronte nei log o nel registro di audit.
const crypto = require('crypto');
const {hasRecentAuthentication} = require('./recovery-security');
const {buildAuditEvent} = require('./audit-event-service');

const HISTORY_LIMIT = 5;
const SCHEMA_VERSION = 1;
const AUTH_VERSION = 1;
const REPLACE_REASONS = Object.freeze(['master-change', 'kdf-upgrade', 'legacy-reconcile']);
// D3: il passaggio alla Secret Key deve rimuovere le buste Master (corrente compresa) solo dopo
// la verifica di apertura e recupero; `rotate()` invece le archivia. Resta disabilitato finché
// la migrazione non è pronta (riesame Codex sulla #389, commento 7302801987).
const DISABLED_REASONS = Object.freeze(['secret-key']);
const ENVELOPE_KEYS = Object.freeze(['version', 'type', 'kdf', 'iterations', 'cipher', 'salt', 'iv', 'wrappedKey', 'keyOrigin', 'updatedAt']);
const VERIFIER_KEYS = Object.freeze(['version', 'type', 'kdf', 'iterations', 'cipher', 'salt', 'iv', 'ciphertext', 'createdAt', 'updatedAt']);
const KEY_ORIGINS = Object.freeze(['random', 'random-with-legacy-fallback']);
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
const AUTH_KEY = /^[A-Za-z0-9_-]{43}$/;
const OPERATION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

class VaultEnvelopeError extends Error {
    constructor(code, reason) {super(reason); this.code = code; this.reason = reason;}
}
const fail = (code, reason) => {throw new VaultEnvelopeError(code, reason);};

const plainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype;
const exactKeys = (value, keys) => plainObject(value) && Object.keys(value).every(key => keys.includes(key));
const base64Field = (value, min, max) => typeof value === 'string' && value.length >= min && value.length <= max && BASE64.test(value);
const positiveInteger = value => Number.isSafeInteger(value) && value > 0;

// Stessa forma prodotta da wrapVaultKey (crypto-utils.js): nessun campo in più.
function validEnvelope(value) {
    return exactKeys(value, ENVELOPE_KEYS) && value.version === 2 && value.type === 'vault-key-envelope' &&
        value.kdf === 'PBKDF2-SHA256' && positiveInteger(value.iterations) && value.iterations >= 600000 &&
        value.cipher === 'AES-GCM-256' && base64Field(value.salt, 16, 64) && base64Field(value.iv, 12, 32) &&
        base64Field(value.wrappedKey, 24, 4096) && KEY_ORIGINS.includes(value.keyOrigin) && positiveInteger(value.updatedAt);
}
// Stessa forma prodotta da createVaultVerifier (crypto-utils.js).
function validVerifier(value) {
    return exactKeys(value, VERIFIER_KEYS) && value.version === 2 && value.type === 'vault-verifier' &&
        value.kdf === 'PBKDF2-SHA256' && positiveInteger(value.iterations) && value.cipher === 'AES-GCM-256' &&
        base64Field(value.salt, 16, 64) && base64Field(value.iv, 12, 32) && base64Field(value.ciphertext, 16, 1024) &&
        positiveInteger(value.createdAt) && positiveInteger(value.updatedAt);
}

// JSON canonico (chiavi ordinate) e SHA-256 esadecimale: la stessa funzione esiste nel client
// (vault-envelope-client.js) e i vettori di prova le tengono allineate.
function canonicalJson(value) {
    if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
    if (plainObject(value)) return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(',')}}`;
    return JSON.stringify(value);
}
const envelopeDigest = envelope => crypto.createHash('sha256').update(canonicalJson(envelope), 'utf8').digest('hex');

function authHashOf(authKey) {
    if (typeof authKey !== 'string' || !AUTH_KEY.test(authKey)) fail('invalid-argument', 'AUTH_KEY_INVALID');
    const bytes = Buffer.from(authKey, 'base64url');
    if (bytes.length !== 32) fail('invalid-argument', 'AUTH_KEY_INVALID');
    try {return crypto.createHash('sha256').update(bytes).digest('hex');} finally {bytes.fill(0);}
}
function sameHash(left, right) {
    if (typeof left !== 'string' || typeof right !== 'string' || !/^[0-9a-f]{64}$/.test(left) || !/^[0-9a-f]{64}$/.test(right)) return false;
    return crypto.timingSafeEqual(Buffer.from(left, 'hex'), Buffer.from(right, 'hex'));
}

function sessionOf(request, {now, secondFactor = false}) {
    const uid = request?.auth?.uid, token = request?.auth?.token;
    if (typeof uid !== 'string' || !uid) fail('unauthenticated', 'AUTH_REQUIRED');
    if (!hasRecentAuthentication(token, now())) fail('failed-precondition', 'RECENT_AUTH_REQUIRED');
    // D1/D2: registrazione e lettura dello storico solo con il secondo fattore nel login recente.
    if (secondFactor && !(typeof token?.firebase?.sign_in_second_factor === 'string' && token.firebase.sign_in_second_factor))
        fail('failed-precondition', 'SECOND_FACTOR_REQUIRED');
    return uid;
}
function operationIdOf(data) {
    if (typeof data?.operationId !== 'string' || !OPERATION_ID.test(data.operationId)) fail('invalid-argument', 'OPERATION_ID_INVALID');
    return data.operationId.toLowerCase();
}

function refs(db, uid, operationId) {
    const envelopeRef = db.collection('vaultEnvelopes').doc(uid);
    return {
        envelopeRef,
        historyRef: generation => envelopeRef.collection('history').doc(String(generation)),
        historyCollection: envelopeRef.collection('history'),
        operationRef: envelopeRef.collection('operations').doc(operationId),
        legacyRef: db.collection('users').doc(uid).collection('settings').doc('security'),
        auditRef: db.collection('users').doc(uid).collection('auditEvents').doc(`vault:${operationId}`)
    };
}
function audit(transaction, ref, FieldValue, action, fields) {
    transaction.set(ref, {...buildAuditEvent(action, fields), at: FieldValue.serverTimestamp()});
}
// Stesso operationId ripetuto: stesso risultato e nessuna seconda scrittura.
async function previousResult(transaction, operationRef, kind) {
    const snapshot = await transaction.get(operationRef);
    if (!snapshot.exists) return null;
    const stored = snapshot.data();
    if (stored.kind !== kind) fail('failed-precondition', 'OPERATION_ID_REUSED');
    return stored.result;
}
function recordOperation(transaction, operationRef, FieldValue, kind, result) {
    transaction.set(operationRef, {kind, result, at: FieldValue.serverTimestamp()});
    return result;
}
// Durante la transizione la busta corrente resta copiata in settings/security, così i client
// precedenti continuano ad aprire la Vault; le Rules della PR-A2 chiudono quella posizione.
function mirrorLegacy(transaction, legacyRef, envelope, verifier) {
    transaction.set(legacyRef, {vaultKeyEnvelope: envelope, verifier}, {merge: true});
}

async function registerVaultAuth(request, {db, FieldValue, now = Date.now}) {
    const uid = sessionOf(request, {now, secondFactor: true});
    const operationId = operationIdOf(request.data);
    const authHash = authHashOf(request.data?.authKey);
    const digest = request.data?.envelopeDigest;
    if (typeof digest !== 'string' || !/^[0-9a-f]{64}$/.test(digest)) fail('invalid-argument', 'ENVELOPE_DIGEST_INVALID');
    const r = refs(db, uid, operationId);
    const outcome = await db.runTransaction(async transaction => {
        const previous = await previousResult(transaction, r.operationRef, 'register');
        if (previous) return {result: previous};
        const [current, legacy] = await Promise.all([transaction.get(r.envelopeRef), transaction.get(r.legacyRef)]);
        if (current.exists) {
            if (sameHash(current.data().authHash, authHash)) return {result: {generation: current.data().generation, alreadyRegistered: true}};
            audit(transaction, r.auditRef, FieldValue, 'vault-auth-rejected', {actorUid: uid, context: 'already-registered'});
            return {reject: ['failed-precondition', 'ALREADY_REGISTERED']};
        }
        const envelope = legacy.exists ? legacy.data().vaultKeyEnvelope : null;
        const verifier = legacy.exists ? legacy.data().verifier : null;
        if (!validEnvelope(envelope)) return {reject: ['failed-precondition', 'LEGACY_ENVELOPE_INVALID']};
        if (!validVerifier(verifier)) return {reject: ['failed-precondition', 'VERIFIER_MIGRATION_REQUIRED']};
        // Si registra solo l'impronta della busta che il client ha appena aperto.
        if (envelopeDigest(envelope) !== digest) {
            audit(transaction, r.auditRef, FieldValue, 'vault-auth-rejected', {actorUid: uid, context: 'digest-mismatch'});
            return {reject: ['failed-precondition', 'ENVELOPE_DIGEST_MISMATCH']};
        }
        transaction.set(r.envelopeRef, {schemaVersion: SCHEMA_VERSION, generation: 1, envelope, verifier, authHash,
            authVersion: AUTH_VERSION, origin: 'registered', registeredAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(), lastOperationId: operationId});
        audit(transaction, r.auditRef, FieldValue, 'vault-auth-registered', {actorUid: uid, generation: 1});
        return {result: recordOperation(transaction, r.operationRef, FieldValue, 'register', {generation: 1, alreadyRegistered: false})};
    });
    if (outcome.reject) fail(...outcome.reject);
    return outcome.result;
}

async function initializeVaultEnvelope(request, {db, FieldValue, now = Date.now}) {
    const uid = sessionOf(request, {now});
    const operationId = operationIdOf(request.data);
    const authHash = authHashOf(request.data?.authKey);
    const {envelope, verifier} = request.data || {};
    if (!validEnvelope(envelope) || envelope.keyOrigin !== 'random' || !validVerifier(verifier)) fail('invalid-argument', 'SCHEMA_INVALID');
    const r = refs(db, uid, operationId);
    const outcome = await db.runTransaction(async transaction => {
        const previous = await previousResult(transaction, r.operationRef, 'initialize');
        if (previous) return {result: previous};
        const [current, legacy] = await Promise.all([transaction.get(r.envelopeRef), transaction.get(r.legacyRef)]);
        if (current.exists) return {reject: ['failed-precondition', 'ALREADY_INITIALIZED']};
        // Una busta già presente nella posizione precedente va registrata, non sostituita.
        if (legacy.exists && legacy.data().vaultKeyEnvelope) return {reject: ['failed-precondition', 'LEGACY_ENVELOPE_EXISTS']};
        transaction.set(r.envelopeRef, {schemaVersion: SCHEMA_VERSION, generation: 1, envelope, verifier, authHash,
            authVersion: AUTH_VERSION, origin: 'initialized', registeredAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(), lastOperationId: operationId});
        mirrorLegacy(transaction, r.legacyRef, envelope, verifier);
        audit(transaction, r.auditRef, FieldValue, 'vault-envelope-initialized', {actorUid: uid, generation: 1});
        return {result: recordOperation(transaction, r.operationRef, FieldValue, 'initialize', {generation: 1})};
    });
    if (outcome.reject) fail(...outcome.reject);
    return outcome.result;
}

// Sposta la corrente nello storico e tiene solo le ultime HISTORY_LIMIT voci.
async function rotate(transaction, r, current, next, FieldValue, reason) {
    const history = await transaction.get(r.historyCollection);
    const generation = current.generation;
    transaction.set(r.historyRef(generation), {schemaVersion: SCHEMA_VERSION, generation, envelope: current.envelope,
        verifier: current.verifier, authHash: current.authHash, reason, replacedAt: FieldValue.serverTimestamp()});
    let removed = 0;
    for (const entry of history.docs) {
        const value = entry.data()?.generation;
        if (Number.isSafeInteger(value) && value <= generation - HISTORY_LIMIT) {transaction.delete(entry.ref); removed++;}
    }
    transaction.set(r.envelopeRef, {...current, ...next, generation: generation + 1, updatedAt: FieldValue.serverTimestamp()});
    mirrorLegacy(transaction, r.legacyRef, next.envelope, next.verifier);
    return removed;
}
async function guardedCurrent(transaction, r, FieldValue, uid, authHash, expectedGeneration) {
    const snapshot = await transaction.get(r.envelopeRef);
    if (!snapshot.exists) return {reject: ['failed-precondition', 'NOT_REGISTERED']};
    const current = snapshot.data();
    if (!sameHash(current.authHash, authHash)) {
        audit(transaction, r.auditRef, FieldValue, 'vault-auth-rejected', {actorUid: uid, context: 'auth-mismatch'});
        return {reject: ['permission-denied', 'AUTH_MISMATCH']};
    }
    if (current.generation !== expectedGeneration) return {reject: ['aborted', 'GENERATION_CHANGED']};
    return {current};
}

async function replaceVaultEnvelope(request, {db, FieldValue, now = Date.now}) {
    const uid = sessionOf(request, {now});
    const operationId = operationIdOf(request.data);
    const authHash = authHashOf(request.data?.authKey);
    const {envelope, verifier, expectedGeneration, reason} = request.data || {};
    if (DISABLED_REASONS.includes(reason)) fail('failed-precondition', 'SECRET_KEY_MIGRATION_DISABLED');
    if (!validEnvelope(envelope) || !validVerifier(verifier) || !positiveInteger(expectedGeneration) || !REPLACE_REASONS.includes(reason))
        fail('invalid-argument', 'SCHEMA_INVALID');
    const nextAuthHash = request.data?.newAuthKey === undefined ? authHash : authHashOf(request.data.newAuthKey);
    const r = refs(db, uid, operationId);
    const outcome = await db.runTransaction(async transaction => {
        const previous = await previousResult(transaction, r.operationRef, 'replace');
        if (previous) return {result: previous};
        const guard = await guardedCurrent(transaction, r, FieldValue, uid, authHash, expectedGeneration);
        if (guard.reject) return guard;
        const generation = guard.current.generation + 1;
        const removedGenerations = await rotate(transaction, r, guard.current,
            {envelope, verifier, authHash: nextAuthHash, lastOperationId: operationId}, FieldValue, reason);
        audit(transaction, r.auditRef, FieldValue, 'vault-envelope-replaced', {actorUid: uid, generation, context: reason, removedGenerations});
        return {result: recordOperation(transaction, r.operationRef, FieldValue, 'replace', {generation})};
    });
    if (outcome.reject) fail(...outcome.reject);
    return outcome.result;
}

async function readVaultEnvelopeHistory(request, {db, FieldValue, now = Date.now}) {
    const uid = sessionOf(request, {now, secondFactor: true});
    const operationId = operationIdOf(request.data);
    const r = refs(db, uid, operationId);
    return db.runTransaction(async transaction => {
        const [current, history] = await Promise.all([transaction.get(r.envelopeRef), transaction.get(r.historyCollection)]);
        if (!current.exists) fail('failed-precondition', 'NOT_REGISTERED');
        const entries = history.docs.map(entry => entry.data()).filter(entry => Number.isSafeInteger(entry?.generation))
            .sort((a, b) => b.generation - a.generation)
            .map(entry => ({generation: entry.generation, envelope: entry.envelope, verifier: entry.verifier, reason: entry.reason,
                replacedAt: typeof entry.replacedAt?.toMillis === 'function' ? entry.replacedAt.toMillis() : null}));
        audit(transaction, r.auditRef, FieldValue, 'vault-envelope-history-read', {actorUid: uid, generation: current.data().generation});
        return {generation: current.data().generation, entries};
    });
}

async function restoreVaultEnvelope(request, {db, FieldValue, now = Date.now}) {
    const uid = sessionOf(request, {now});
    const operationId = operationIdOf(request.data);
    const authHash = authHashOf(request.data?.authKey);
    const {sourceGeneration, expectedGeneration} = request.data || {};
    if (!positiveInteger(sourceGeneration) || !positiveInteger(expectedGeneration)) fail('invalid-argument', 'SCHEMA_INVALID');
    const r = refs(db, uid, operationId);
    const outcome = await db.runTransaction(async transaction => {
        const previous = await previousResult(transaction, r.operationRef, 'restore');
        if (previous) return {result: previous};
        const source = await transaction.get(r.historyRef(sourceGeneration));
        const guard = await guardedCurrent(transaction, r, FieldValue, uid, authHash, expectedGeneration);
        if (guard.reject) return guard;
        if (!source.exists) return {reject: ['not-found', 'HISTORY_ENTRY_MISSING']};
        const entry = source.data();
        // Il ripristino richiede la prova anche per la versione scelta, non solo per la corrente.
        if (!sameHash(entry.authHash, authHash)) {
            audit(transaction, r.auditRef, FieldValue, 'vault-auth-rejected', {actorUid: uid, context: 'auth-mismatch'});
            return {reject: ['permission-denied', 'AUTH_MISMATCH']};
        }
        const generation = guard.current.generation + 1;
        await rotate(transaction, r, guard.current, {envelope: entry.envelope, verifier: entry.verifier, authHash: entry.authHash,
            lastOperationId: operationId}, FieldValue, 'restore');
        audit(transaction, r.auditRef, FieldValue, 'vault-envelope-restored', {actorUid: uid, generation, sourceGeneration});
        return {result: recordOperation(transaction, r.operationRef, FieldValue, 'restore', {generation})};
    });
    if (outcome.reject) fail(...outcome.reject);
    return outcome.result;
}

// Adatta le funzioni pure alle callable: codici stabili in details.reason, mai il contenuto.
function createVaultEnvelopeCallables({onCall, HttpsError, getFirestore, FieldValue, now = Date.now}) {
    const wrap = handler => async request => {
        try {return await handler(request, {db: getFirestore(), FieldValue, now});}
        catch (error) {
            if (error instanceof VaultEnvelopeError) throw new HttpsError(error.code, error.reason, {reason: error.reason});
            console.error('[vault-envelope] operazione non riuscita', error?.code || error?.name || 'ERR');
            throw new HttpsError('unavailable', 'VAULT_ENVELOPE_UNAVAILABLE', {reason: 'VAULT_ENVELOPE_UNAVAILABLE'});
        }
    };
    const options = {region: 'europe-west1', enforceAppCheck: true};
    return {
        registerVaultAuth: onCall(options, wrap(registerVaultAuth)),
        initializeVaultEnvelope: onCall(options, wrap(initializeVaultEnvelope)),
        replaceVaultEnvelope: onCall(options, wrap(replaceVaultEnvelope)),
        readVaultEnvelopeHistory: onCall(options, wrap(readVaultEnvelopeHistory)),
        restoreVaultEnvelope: onCall(options, wrap(restoreVaultEnvelope))
    };
}

module.exports = {
    HISTORY_LIMIT, REPLACE_REASONS, DISABLED_REASONS, VaultEnvelopeError,
    validEnvelope, validVerifier, canonicalJson, envelopeDigest, authHashOf, sameHash,
    registerVaultAuth, initializeVaultEnvelope, replaceVaultEnvelope, readVaultEnvelopeHistory, restoreVaultEnvelope,
    createVaultEnvelopeCallables
};
