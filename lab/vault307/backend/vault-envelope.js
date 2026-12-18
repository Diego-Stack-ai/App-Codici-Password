'use strict';
// PR-A1 (issue #373, decisioni di Diego 7260509193, 7273390268 e 7277454416): busta della
// Vault con prova di possesso. La sessione di login legge la busta ma non la cambia: ogni
// modifica richiede `vaultAuthKey`, derivata sul dispositivo dalla chiave della Vault. Il
// server conserva solo `authHash` = SHA-256(vaultAuthKey) e non registra mai chiavi, buste
// o impronte nei log o nel registro di audit.
const crypto = require('crypto');
const {hasRecentAuthentication, normalizeRecoveryCode, recoveryCodeHash} = require('./recovery-security');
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
const HEX64 = /^[0-9a-f]{64}$/;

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
        value.kdf === 'PBKDF2-SHA256' && [600000, 650000].includes(value.iterations) &&
        value.cipher === 'AES-GCM-256' && base64Field(value.salt, 16, 64) && base64Field(value.iv, 12, 32) &&
        base64Field(value.wrappedKey, 24, 4096) && KEY_ORIGINS.includes(value.keyOrigin) && positiveInteger(value.updatedAt);
}
// Stessa forma prodotta da createVaultVerifier (crypto-utils.js).
function validVerifier(value) {
    return exactKeys(value, VERIFIER_KEYS) && value.version === 2 && value.type === 'vault-verifier' &&
        value.kdf === 'PBKDF2-SHA256' && [600000, 650000].includes(value.iterations) && value.cipher === 'AES-GCM-256' &&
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
        // D5: busta di recupero del titolare, fuori dallo storico e quindi dalla rotazione.
        anchorRef: envelopeRef.collection('anchor').doc('owner'),
        operationRef: envelopeRef.collection('operations').doc(operationId),
        legacyRef: db.collection('users').doc(uid).collection('settings').doc('security'),
        recoveryRef: db.collection('mfaRecovery').doc(uid),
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

// D5, opzione C (scelta di Diego del 01/12/2026): alla registrazione il server conserva una
// copia delle impronte dei codici di recupero MFA esistenti in quel momento. Solo uno di quei
// codici può annullare una registrazione contestata: rigenerare i codici dopo la registrazione
// non dà a chi ha solo sessione e TOTP un modo per cancellare la contestazione.
function contestSnapshot(recovery) {
    const hashes = recovery.exists ? recovery.data()?.codeHashes : null;
    if (!Array.isArray(hashes)) return [];
    return [...new Set(hashes.filter(value => typeof value === 'string' && HEX64.test(value)))].slice(0, 20);
}

// La busta di recupero si fissa alla registrazione e cambia solo quando il titolare annulla una
// contestazione: né la rotazione né una sostituzione la toccano, così il limite dello storico
// non può cancellare l'ultima busta che il titolare apre con la propria Master (riesame Codex
// sulla #373, commento 7304447482).
function pinAnchor(transaction, r, FieldValue, generation, envelope, verifier) {
    transaction.set(r.anchorRef, {schemaVersion: SCHEMA_VERSION, generation, envelope, verifier, pinnedAt: FieldValue.serverTimestamp()});
}

// Written only by trusted provisioning for a positively identified pre-enrollment UID.
function isPreEnrollment(state, uid) {
    return state?.schemaVersion === 1 && state.uid === uid &&
        state.unlockMode === 'not-enrolled' && state.generation === 0;
}

async function registerVaultAuth(request, {db, FieldValue, now = Date.now, requireTrustedReference = false}) {
    const uid = sessionOf(request, {now, secondFactor: true});
    const operationId = operationIdOf(request.data);
    const authHash = authHashOf(request.data?.authKey);
    const digest = request.data?.envelopeDigest;
    if (typeof digest !== 'string' || !/^[0-9a-f]{64}$/.test(digest)) fail('invalid-argument', 'ENVELOPE_DIGEST_INVALID');
    const r = refs(db, uid, operationId);
    const outcome = await db.runTransaction(async transaction => {
        const previous = await previousResult(transaction, r.operationRef, 'register');
        if (previous) return {result: previous};
        const [current, legacy, recovery] = await Promise.all([transaction.get(r.envelopeRef), transaction.get(r.legacyRef),
            transaction.get(r.recoveryRef)]);
        const preEnrollment = isPreEnrollment(current.data(), uid);
        if (current.exists && !preEnrollment) {
            const stored = current.data();
            if (stored.unlockMode === 'secret-key') return {reject: ['failed-precondition', 'VAULT_LEGACY_WRITE_DISABLED']};
            if (sameHash(stored.authHash, authHash)) return {result: {generation: stored.generation, alreadyRegistered: true, contested: stored.contested === true}};
            // Una chiave diversa contesta la registrazione: da qui le modifiche alla busta sono
            // bloccate (mai l'apertura) finché il titolare non la annulla con un codice di recupero.
            if (stored.contested !== true) {
                transaction.set(r.envelopeRef, {contested: true, contestedAt: FieldValue.serverTimestamp()}, {merge: true});
                audit(transaction, r.auditRef, FieldValue, 'vault-auth-contested', {actorUid: uid, generation: stored.generation});
            } else {
                audit(transaction, r.auditRef, FieldValue, 'vault-auth-rejected', {actorUid: uid, context: 'already-registered'});
            }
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
        if (requireTrustedReference || preEnrollment) {
            // Provisioning is a separate operation. Never seed this reference from the
            // registration request or the client-writable legacy document.
            const reference = await transaction.get(db.collection('vaultRegistrationReferences').doc(uid));
            const trusted = reference.exists ? reference.data() : null;
            if (trusted?.schemaVersion !== 1) {
                return {reject: ['failed-precondition', 'VAULT_REGISTRATION_REFERENCE_REQUIRED']};
            }
            if (trusted.registrationConsumed === true) {
                return {reject: ['failed-precondition', 'VAULT_REGISTRATION_ALREADY_CONSUMED']};
            }
            if (!sameHash(trusted.authHash, authHash) || !sameHash(trusted.envelopeDigest, digest) ||
                !sameHash(trusted.verifierDigest, envelopeDigest(verifier))) {
                return {reject: ['permission-denied', 'VAULT_REGISTRATION_REFERENCE_MISMATCH']};
            }
            transaction.set(db.collection('vaultRegistrationReferences').doc(uid), {registrationConsumed: true}, {merge:true});
        }
        transaction.set(r.envelopeRef, {schemaVersion: SCHEMA_VERSION, generation: 1, envelope, verifier, authHash,
            authVersion: AUTH_VERSION, unlockMode: 'legacy', origin: 'registered', registeredAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(), lastOperationId: operationId,
            contested: false, contestCodeHashes: contestSnapshot(recovery)});
        pinAnchor(transaction, r, FieldValue, 1, envelope, verifier);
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
    if (envelope?.iterations !== 650000 || verifier?.iterations !== 650000 || !validEnvelope(envelope) || envelope.keyOrigin !== 'random' || !validVerifier(verifier)) fail('invalid-argument', 'SCHEMA_INVALID');
    const r = refs(db, uid, operationId);
    const outcome = await db.runTransaction(async transaction => {
        const previous = await previousResult(transaction, r.operationRef, 'initialize');
        if (previous) return {result: previous};
        const [current, legacy, recovery] = await Promise.all([transaction.get(r.envelopeRef), transaction.get(r.legacyRef),
            transaction.get(r.recoveryRef)]);
        if (current.exists) return {reject: ['failed-precondition', 'ALREADY_INITIALIZED']};
        // Una busta già presente nella posizione precedente va registrata, non sostituita.
        if (legacy.exists && legacy.data().vaultKeyEnvelope) return {reject: ['failed-precondition', 'LEGACY_ENVELOPE_EXISTS']};
        if (legacy.exists && Object.hasOwn(legacy.data(), 'verifier')) {
            return {reject: ['failed-precondition', 'LEGACY_VERIFIER_EXISTS']};
        }
        transaction.set(r.envelopeRef, {schemaVersion: SCHEMA_VERSION, generation: 1, envelope, verifier, authHash,
            authVersion: AUTH_VERSION, unlockMode: 'legacy', origin: 'initialized', registeredAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(), lastOperationId: operationId,
            contested: false, contestCodeHashes: contestSnapshot(recovery)});
        pinAnchor(transaction, r, FieldValue, 1, envelope, verifier);
        mirrorLegacy(transaction, r.legacyRef, envelope, verifier);
        audit(transaction, r.auditRef, FieldValue, 'vault-envelope-initialized', {actorUid: uid, generation: 1});
        return {result: recordOperation(transaction, r.operationRef, FieldValue, 'initialize', {generation: 1})};
    });
    if (outcome.reject) fail(...outcome.reject);
    return outcome.result;
}

// Sposta la corrente nello storico e tiene solo le ultime HISTORY_LIMIT voci.
async function rotate(transaction, r, current, next, FieldValue, reason, preloaded = null) {
    const history = preloaded || await transaction.get(r.historyCollection);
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
    if (current.unlockMode === 'secret-key') return {reject: ['failed-precondition', 'VAULT_LEGACY_WRITE_DISABLED']};
    // Registrazione contestata: nessuna modifica, nemmeno con la prova corrente.
    if (current.contested === true) {
        audit(transaction, r.auditRef, FieldValue, 'vault-auth-rejected', {actorUid: uid, context: 'registration-contested'});
        return {reject: ['failed-precondition', 'REGISTRATION_CONTESTED']};
    }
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
    if (envelope?.iterations !== 650000 || verifier?.iterations !== 650000 || !validEnvelope(envelope) || !validVerifier(verifier) || !positiveInteger(expectedGeneration) || !REPLACE_REASONS.includes(reason))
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
        const [current, history, anchor] = await Promise.all([transaction.get(r.envelopeRef), transaction.get(r.historyCollection),
            transaction.get(r.anchorRef)]);
        if (!current.exists) fail('failed-precondition', 'NOT_REGISTERED');
        if (current.data().unlockMode === 'secret-key') fail('failed-precondition', 'VAULT_LEGACY_HISTORY_DISABLED');
        const entries = history.docs.map(entry => entry.data()).filter(entry => Number.isSafeInteger(entry?.generation))
            .sort((a, b) => b.generation - a.generation)
            .map(entry => ({generation: entry.generation, envelope: entry.envelope, verifier: entry.verifier, reason: entry.reason,
                replacedAt: typeof entry.replacedAt?.toMillis === 'function' ? entry.replacedAt.toMillis() : null}));
        audit(transaction, r.auditRef, FieldValue, 'vault-envelope-history-read', {actorUid: uid, generation: current.data().generation});
        const pinned = anchor.exists ? anchor.data() : null;
        return {generation: current.data().generation, contested: current.data().contested === true, entries,
            anchor: pinned ? {generation: pinned.generation, envelope: pinned.envelope, verifier: pinned.verifier} : null};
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

// D5, opzione C: annulla una registrazione contestata. Servono login recente, TOTP e un codice
// di recupero MFA fra quelli esistenti alla registrazione; il titolare indica la busta che ha
// aperto con la propria chiave (la corrente o una dello storico) e la nuova prova di possesso.
// La busta corrente viene archiviata, il codice usato viene consumato.
async function resolveVaultAuthContest(request, {db, FieldValue, now = Date.now}) {
    const uid = sessionOf(request, {now, secondFactor: true});
    const operationId = operationIdOf(request.data);
    const authHash = authHashOf(request.data?.authKey);
    const {sourceGeneration, expectedGeneration, envelopeDigest: digest} = request.data || {};
    const code = normalizeRecoveryCode(request.data?.recoveryCode);
    if (code.length !== 16 || !positiveInteger(sourceGeneration) || !positiveInteger(expectedGeneration) ||
        typeof digest !== 'string' || !HEX64.test(digest)) fail('invalid-argument', 'SCHEMA_INVALID');
    const codeHash = recoveryCodeHash(code);
    const r = refs(db, uid, operationId);
    const outcome = await db.runTransaction(async transaction => {
        const previous = await previousResult(transaction, r.operationRef, 'resolve');
        if (previous) return {result: previous};
        const [snapshot, recovery, history, anchor] = await Promise.all([transaction.get(r.envelopeRef), transaction.get(r.recoveryRef),
            transaction.get(r.historyCollection), transaction.get(r.anchorRef)]);
        if (!snapshot.exists) return {reject: ['failed-precondition', 'NOT_REGISTERED']};
        const current = snapshot.data();
        if (current.unlockMode === 'secret-key') return {reject: ['failed-precondition', 'VAULT_LEGACY_WRITE_DISABLED']};
        if (current.contested !== true) return {reject: ['failed-precondition', 'NOT_CONTESTED']};
        if (current.generation !== expectedGeneration) return {reject: ['aborted', 'GENERATION_CHANGED']};
        const allowed = Array.isArray(current.contestCodeHashes) ? current.contestCodeHashes : [];
        if (!allowed.some(value => sameHash(value, codeHash))) {
            audit(transaction, r.auditRef, FieldValue, 'vault-auth-rejected', {actorUid: uid, context: 'contest-code'});
            return {reject: ['permission-denied', 'CONTEST_CODE_INVALID']};
        }
        // Origine: la corrente, una voce dello storico o la busta di recupero fissata.
        const pinned = anchor.exists ? anchor.data() : null;
        const source = sourceGeneration === current.generation ? current
            : history.docs.map(entry => entry.data()).find(entry => entry?.generation === sourceGeneration)
            || (pinned?.generation === sourceGeneration ? pinned : null);
        if (!source) return {reject: ['not-found', 'HISTORY_ENTRY_MISSING']};
        if (!validEnvelope(source.envelope) || envelopeDigest(source.envelope) !== digest) {
            audit(transaction, r.auditRef, FieldValue, 'vault-auth-rejected', {actorUid: uid, context: 'digest-mismatch'});
            return {reject: ['failed-precondition', 'ENVELOPE_DIGEST_MISMATCH']};
        }
        const generation = current.generation + 1;
        await rotate(transaction, r, current, {envelope: source.envelope, verifier: source.verifier, authHash, contested: false,
            contestCodeHashes: allowed.filter(value => !sameHash(value, codeHash)), lastOperationId: operationId},
        FieldValue, 'contest-resolved', history);
        pinAnchor(transaction, r, FieldValue, generation, source.envelope, source.verifier);
        // Lo stesso codice non vale più neppure per il recupero MFA.
        const stored = recovery.exists ? recovery.data() : null;
        if (Array.isArray(stored?.codeHashes) && stored.codeHashes.includes(codeHash)) {
            const remaining = stored.codeHashes.filter(value => value !== codeHash);
            transaction.set(r.recoveryRef, {codeHashes: remaining, remaining: remaining.length, updatedAt: FieldValue.serverTimestamp()}, {merge: true});
        }
        audit(transaction, r.auditRef, FieldValue, 'vault-auth-contest-resolved', {actorUid: uid, generation, sourceGeneration});
        return {result: recordOperation(transaction, r.operationRef, FieldValue, 'resolve', {generation})};
    });
    if (outcome.reject) fail(...outcome.reject);
    return outcome.result;
}


function validUnlockV2(e) {
    return exactKeys(e,['version','purpose','salt','iv','wrappedKey']) && e.version===2 &&
        e.purpose==='unlock' && base64Field(e.salt,24,24) && base64Field(e.iv,16,16) && base64Field(e.wrappedKey,64,64);
}
async function changeVaultPassword(request,{db, now=Date.now}) {
    const uid=sessionOf(request,{now}), id=operationIdOf(request.data);
    const {phase,revision,envelope,authKey}=request.data;
    if (!['prepare','begin-auth','cancel','finish'].includes(phase) || !positiveInteger(revision) ||
        (phase==='prepare' && !validUnlockV2(envelope))) fail('invalid-argument','CHANGE_INVALID');
    const hash=authHashOf(authKey);
    const {envelopeRef}=refs(db,uid,id);
    return db.runTransaction(async tx=>{
        const s=(await tx.get(envelopeRef)).data();
        if(s?.unlockMode!=='secret-key' || !validUnlockV2(s.secretKeyEnvelope) || !sameHash(hash,s.authHash))
            fail('permission-denied','VAULT_PROOF_REQUIRED');
        if(phase==='finish' && s.lastChange===id && s.passwordRevision===revision+1) return {revision:revision+1};
        if(s.passwordRevision!==revision) fail('failed-precondition','STALE_CHANGE');
        if(phase==='prepare'){
            if(s.pending && (s.pending.id!==id || envelopeDigest(s.pending.envelope)!==envelopeDigest(envelope)))
                fail('failed-precondition','CHANGE_PENDING');
            if(!s.pending) tx.update(envelopeRef,{pending:{id,envelope,stage:"prepared"}});
            return {revision};
        }
        if(s.pending?.id!==id) fail('failed-precondition','NO_MATCHING_CHANGE');
        if(phase==='cancel'){
            if(s.pending.stage!=='prepared') fail('failed-precondition','AUTH_CHANGE_STARTED');
            tx.update(envelopeRef,{pending:null,passwordRevision:revision+1});
            return {revision:revision+1};
        }
        if(phase==='begin-auth'){
            tx.update(envelopeRef,{'pending.stage':'changing-auth'});
            return {revision};
        }
        if(s.pending.stage!=='changing-auth') fail('failed-precondition','AUTH_CHANGE_NOT_STARTED');
        tx.update(envelopeRef,{secretKeyEnvelope:s.pending.envelope,pending:null,lastChange:id,passwordRevision:revision+1});
        return {revision:revision+1};
    });
}

async function readVaultUnlockState(request, {db}) {
    const uid = request?.auth?.uid;
    if (typeof uid !== 'string' || !uid) fail('unauthenticated', 'AUTH_REQUIRED');
    const snapshot = await db.collection('vaultEnvelopes').doc(uid).get();
    const state = snapshot.exists ? snapshot.data() : null;
    if (isPreEnrollment(state, uid)) {
        return db.runTransaction(async tx => {
            const [fresh, reference] = await tx.getAll(snapshot.ref, db.collection('vaultRegistrationReferences').doc(uid));
            if (!isPreEnrollment(fresh.data(), uid) || reference.data()?.registrationConsumed === true) {
                fail('failed-precondition', 'VAULT_UNLOCK_STATE_INVALID');
            }
            return {uid, mode: 'legacy'};
        });
    }
    if (state?.schemaVersion !== SCHEMA_VERSION || !positiveInteger(state.generation)) {
        fail('failed-precondition', 'VAULT_UNLOCK_STATE_INVALID');
    }
    if (state.unlockMode === 'legacy' && validEnvelope(state.envelope) && validVerifier(state.verifier)) {
        return {uid, mode: 'legacy'};
    }
    const envelope = state.secretKeyEnvelope;
    if(state.unlockMode==='secret-key' && state.secretKeyEnvelopeGeneration===state.generation &&
        positiveInteger(state.passwordRevision) && validUnlockV2(envelope)) {
        return {uid,mode:'secret-key',generation:state.generation,envelopeGeneration:state.generation,
            ...(state.keyringBox ? {keyringBox:state.keyringBox} : {}), envelope,revision:state.passwordRevision,pending:state.pending||null};
    }
    if (state.unlockMode !== 'secret-key' || state.secretKeyEnvelopeGeneration !== state.generation ||
        !exactKeys(envelope, ['version', 'type', 'salt', 'iv', 'wrappedKey']) ||
        envelope.version !== 1 || envelope.type !== 'vault-secret-key-envelope' ||
        !base64Field(envelope.salt, 24, 24) || !base64Field(envelope.iv, 16, 16) ||
        !base64Field(envelope.wrappedKey, 64, 64)) {
        fail('failed-precondition', 'VAULT_UNLOCK_STATE_INVALID');
    }
    return {uid, mode: 'secret-key', generation: state.generation,
        envelopeGeneration: state.secretKeyEnvelopeGeneration, envelope};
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
        changeVaultPassword: onCall(options,wrap(changeVaultPassword)),
        registerVaultAuth: onCall(options, wrap((request, deps) =>
            registerVaultAuth(request, {...deps, requireTrustedReference: true}))),
        initializeVaultEnvelope: onCall(options, wrap(initializeVaultEnvelope)),
        replaceVaultEnvelope: onCall(options, wrap(replaceVaultEnvelope)),
        readVaultEnvelopeHistory: onCall(options, wrap(readVaultEnvelopeHistory)),
        readVaultUnlockState: onCall(options, wrap(readVaultUnlockState)),
        restoreVaultEnvelope: onCall(options, wrap(restoreVaultEnvelope)),
        resolveVaultAuthContest: onCall(options, wrap(resolveVaultAuthContest))
    };
}

module.exports = {
    readVaultUnlockState,
    HISTORY_LIMIT, REPLACE_REASONS, DISABLED_REASONS, VaultEnvelopeError,
    validEnvelope, validVerifier, canonicalJson, envelopeDigest, authHashOf, sameHash,
    registerVaultAuth, initializeVaultEnvelope, replaceVaultEnvelope, readVaultEnvelopeHistory, restoreVaultEnvelope,
    resolveVaultAuthContest, createVaultEnvelopeCallables
};
