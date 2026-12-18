'use strict';

// Revoca globale delle sessioni (PR-B, issue #373).
// revokeAllSessions revoca i token di rinnovo e registra in sessionRevocations/{uid} il
// confine di Firebase (tokensValidAfterTime, in secondi). Rules e callable respingono ogni
// token con auth_time precedente, come verifyIdToken(checkRevoked) dell'Admin SDK.
const REVOCATION_COLLECTION = 'sessionRevocations';
const MAX_SAFE = Number.MAX_SAFE_INTEGER;

function validAfterSecondsOf(userRecord) {
    const milliseconds = Date.parse(userRecord?.tokensValidAfterTime || '');
    if (!Number.isFinite(milliseconds) || milliseconds <= 0) throw new Error('REVOCATION_TIME_UNAVAILABLE');
    return Math.floor(milliseconds / 1000);
}

// Revocato se il login del token è precedente al confine. Valori malformati: revocato.
function isTokenRevoked(token, validAfterSeconds) {
    if (!Number.isSafeInteger(validAfterSeconds) || validAfterSeconds < 0) return true;
    const authTime = token?.auth_time;
    if (!Number.isSafeInteger(authTime) || authTime <= 0 || authTime > MAX_SAFE) return true;
    return authTime < validAfterSeconds;
}

async function readValidAfterSeconds(uid, getFirestore) {
    const snapshot = await getFirestore().collection(REVOCATION_COLLECTION).doc(uid).get();
    if (!snapshot.exists) return null;
    const value = snapshot.data()?.validAfterSeconds;
    return Number.isSafeInteger(value) ? value : -1;
}

// Richieste senza sessione (per esempio il recupero MFA) restano ai controlli del proprio handler.
async function assertNotRevoked(request, {getFirestore, HttpsError}) {
    const uid = request?.auth?.uid;
    if (!uid) return;
    let validAfterSeconds;
    try {
        validAfterSeconds = await readValidAfterSeconds(uid, getFirestore);
    } catch {
        throw new HttpsError('unavailable', 'Verifica della sessione non disponibile. Riprova.');
    }
    if (validAfterSeconds === null) return;
    if (isTokenRevoked(request.auth.token, validAfterSeconds)) {
        throw new HttpsError('unauthenticated', 'Sessione revocata. Accedi di nuovo.', {reason: 'session-revoked'});
    }
}

// Ogni callable esportata passa da qui: il controllo precede l'handler.
function createRevocationAwareOnCall({baseOnCall, getFirestore, HttpsError}) {
    if ([baseOnCall, getFirestore, HttpsError].some(value => typeof value !== 'function')) {
        throw new TypeError('REVOCATION_ON_CALL_CONFIG');
    }
    return (options, handler) => {
        if (typeof handler !== 'function') throw new TypeError('REVOCATION_ON_CALL_HANDLER');
        // Esclusione esplicita (REVOCATION_EXEMPT_CALLABLES): il segnale non arriva a Firebase.
        const {revocationExempt = false, ...firebaseOptions} = options || {};
        if (revocationExempt === true) return baseOnCall(firebaseOptions, handler);
        return baseOnCall(firebaseOptions, async request => {
            await assertNotRevoked(request, {getFirestore, HttpsError});
            return handler(request);
        });
    };
}

// revokeAllSessions (decisioni di Diego del 29/11: richiamabile e idempotente).
// - Sessione che chiama già revocata: nessuna nuova revoca, risposta «già revocata». Un
//   dispositivo revocato non può così rinnovare la revoca e buttare fuori le sessioni nuove.
// - Due richieste concorrenti: il confine salvato è il massimo, mai un valore precedente.
// - Auth riuscita ma scrittura fallita: errore al chiamante; senza confine salvato la sessione
//   non risulta revocata, quindi un nuovo tentativo ripete la revoca e completa la scrittura.
async function revokeSessions(request, {auth, getFirestore, FieldValue}) {
    const uid = request?.auth?.uid;
    if (typeof uid !== 'string' || !uid) throw new Error('REVOCATION_UID_REQUIRED');
    const db = getFirestore();
    const reference = db.collection(REVOCATION_COLLECTION).doc(uid);
    const saved = await reference.get();
    const savedSeconds = saved.exists ? saved.data()?.validAfterSeconds : null;
    if (Number.isSafeInteger(savedSeconds) && isTokenRevoked(request.auth.token, savedSeconds)) {
        return {validAfterSeconds: savedSeconds, alreadyRevoked: true};
    }
    await auth.revokeRefreshTokens(uid);
    const validAfterSeconds = validAfterSecondsOf(await auth.getUser(uid));
    const stored = await db.runTransaction(async transaction => {
        const current = await transaction.get(reference);
        const previous = current.exists ? current.data()?.validAfterSeconds : null;
        const next = Number.isSafeInteger(previous) ? Math.max(previous, validAfterSeconds) : validAfterSeconds;
        transaction.set(reference, {schemaVersion: 1, validAfterSeconds: next, updatedAt: FieldValue.serverTimestamp()});
        return next;
    });
    return {validAfterSeconds: stored, alreadyRevoked: false};
}

// Callable escluse dal controllo per decisione di Diego (29/11): la revoca stessa e il
// recupero MFA, che ha i propri controlli e deve funzionare anche con una sessione revocata.
const REVOCATION_EXEMPT_CALLABLES = Object.freeze(['revokeAllSessions', 'recoverMfaWithCode']);

module.exports = {
    REVOCATION_COLLECTION, validAfterSecondsOf, isTokenRevoked, assertNotRevoked,
    createRevocationAwareOnCall, revokeSessions, REVOCATION_EXEMPT_CALLABLES
};
