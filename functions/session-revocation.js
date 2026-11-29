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
        return baseOnCall(options, async request => {
            await assertNotRevoked(request, {getFirestore, HttpsError});
            return handler(request);
        });
    };
}

async function revokeSessions(uid, {auth, getFirestore, FieldValue}) {
    if (typeof uid !== 'string' || !uid) throw new Error('REVOCATION_UID_REQUIRED');
    await auth.revokeRefreshTokens(uid);
    const validAfterSeconds = validAfterSecondsOf(await auth.getUser(uid));
    await getFirestore().collection(REVOCATION_COLLECTION).doc(uid).set({
        schemaVersion: 1, validAfterSeconds, updatedAt: FieldValue.serverTimestamp()
    });
    return validAfterSeconds;
}

module.exports = {
    REVOCATION_COLLECTION, validAfterSecondsOf, isTokenRevoked, assertNotRevoked,
    createRevocationAwareOnCall, revokeSessions
};
