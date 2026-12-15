'use strict';
// PR-B (issue #373): revoca globale delle sessioni. Dati sintetici, nessun servizio reale.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {validAfterSecondsOf, isTokenRevoked, assertNotRevoked, createRevocationAwareOnCall, revokeSessions, REVOCATION_EXEMPT_CALLABLES} = require('../session-revocation');

class FakeHttpsError extends Error {
    constructor(code, message, details) { super(message); this.code = code; this.details = details; }
}
function firestoreWith(docs = {}, {fail = false, failWrites = 0} = {}) {
    const writes = [];
    let pendingFailures = failWrites, queue = Promise.resolve();
    const reference = (name, id) => {
        const key = `${name}/${id}`;
        return {key,
            async get() {
                if (fail) throw new Error('UNAVAILABLE');
                return {exists: Object.hasOwn(docs, key), data: () => docs[key]};
            },
            async set(value) { writes.push({path: key, value}); docs[key] = value; }};
    };
    const db = {
        collection: name => ({doc: id => reference(name, id)}),
        // Come Firestore, le transazioni sullo stesso documento risultano serializzate.
        runTransaction(work) {
            const run = queue.then(async () => {
                const staged = [];
                const result = await work({get: ref => ref.get(), set: (ref, value) => staged.push([ref, value])});
                if (pendingFailures > 0) {pendingFailures--; throw new Error('WRITE_FAILED');}
                for (const [ref, value] of staged) await ref.set(value);
                return result;
            });
            queue = run.catch(() => {});
            return run;
        }
    };
    return {writes, docs, getFirestore: () => db};
}
const request = (authTime, uid = 'synthetic') => ({auth: {uid, token: {auth_time: authTime}}, data: {}});

test('Firebase boundary: tokensValidAfterTime is read in whole seconds', () => {
    assert.equal(validAfterSecondsOf({tokensValidAfterTime: 'Sun, 29 Nov 2026 18:00:05 GMT'}), Date.UTC(2026, 10, 29, 18, 0, 5) / 1000);
    for (const bad of [undefined, {}, {tokensValidAfterTime: 'x'}, {tokensValidAfterTime: 'Thu, 01 Jan 1970 00:00:00 GMT'}]) {
        assert.throws(() => validAfterSecondsOf(bad), /REVOCATION_TIME_UNAVAILABLE/);
    }
});

test('a token is revoked only if its login precedes the boundary, as in the Admin SDK', () => {
    assert.equal(isTokenRevoked({auth_time: 999}, 1000), true);
    assert.equal(isTokenRevoked({auth_time: 1000}, 1000), false, 'stesso secondo: valido, come checkRevoked');
    assert.equal(isTokenRevoked({auth_time: 1001}, 1000), false);
    for (const bad of [undefined, {}, {auth_time: '1001'}, {auth_time: 1.5}, {auth_time: -1}]) assert.equal(isTokenRevoked(bad, 1000), true);
    assert.equal(isTokenRevoked({auth_time: 5000}, -1), true, 'confine malformato: respinto');
});

test('callables: no revocation passes; an earlier token is refused with a recognisable reason', async () => {
    const deps = {HttpsError: FakeHttpsError};
    await assertNotRevoked(request(100), {...deps, ...firestoreWith()});
    const revoked = firestoreWith({'sessionRevocations/synthetic': {validAfterSeconds: 200}});
    await assert.rejects(assertNotRevoked(request(199), {...deps, ...revoked}),
        error => error.code === 'unauthenticated' && error.details?.reason === 'session-revoked');
    await assertNotRevoked(request(200), {...deps, ...revoked});
    await assertNotRevoked(request(300), {...deps, ...revoked});
    // Un altro utente non è toccato dalla revoca di synthetic.
    await assertNotRevoked(request(1, 'other'), {...deps, ...revoked});
});

test('callables fail closed: unreadable or malformed revocation state refuses the request', async () => {
    await assert.rejects(assertNotRevoked(request(500), {HttpsError: FakeHttpsError, ...firestoreWith({}, {fail: true})}),
        error => error.code === 'unavailable');
    await assert.rejects(assertNotRevoked(request(500), {HttpsError: FakeHttpsError,
        ...firestoreWith({'sessionRevocations/synthetic': {validAfterSeconds: 'x'}})}), error => error.code === 'unauthenticated');
});

test('requests without a session are left to their own handler', async () => {
    await assertNotRevoked({data: {}}, {HttpsError: FakeHttpsError, ...firestoreWith({}, {fail: true})});
});

test('the wrapped onCall checks revocation before the handler runs', async () => {
    let calls = 0;
    const store = firestoreWith({'sessionRevocations/synthetic': {validAfterSeconds: 200}});
    const onCall = createRevocationAwareOnCall({baseOnCall: (_options, handler) => handler, getFirestore: store.getFirestore, HttpsError: FakeHttpsError});
    const callable = onCall({region: 'europe-west1'}, async () => {calls++; return {ok: true};});
    await assert.rejects(callable(request(150)));
    assert.equal(calls, 0, 'handler mai eseguito con un token revocato');
    assert.deepEqual(await callable(request(250)), {ok: true});
    assert.equal(calls, 1);
    assert.throws(() => createRevocationAwareOnCall({baseOnCall: null, getFirestore: store.getFirestore, HttpsError: FakeHttpsError}), TypeError);
});

test('esclusione esplicita: anche con una sessione revocata l’handler escluso viene eseguito; il segnale non arriva a Firebase', async () => {
    let calls = 0, seenOptions;
    const store = firestoreWith({'sessionRevocations/synthetic': {validAfterSeconds: 200}});
    const onCall = createRevocationAwareOnCall({baseOnCall: (options, handler) => {seenOptions = options; return handler;},
        getFirestore: store.getFirestore, HttpsError: FakeHttpsError});
    const exempt = onCall({region: 'europe-west1', enforceAppCheck: true, revocationExempt: true}, async () => {calls++; return {ok: true};});
    assert.deepEqual(seenOptions, {region: 'europe-west1', enforceAppCheck: true});
    assert.deepEqual(await exempt(request(150)), {ok: true}, 'recupero MFA e revoca: nessun blocco preventivo');
    assert.equal(calls, 1);
    const guarded = onCall({region: 'europe-west1', revocationExempt: 'true'}, async () => {calls++;});
    await assert.rejects(guarded(request(150)), 'solo il valore true esclude');
    assert.equal(calls, 1);
});

const fakeAuth = (times, order = []) => ({
    async revokeRefreshTokens(uid) { order.push(`revoke:${uid}`); },
    async getUser(uid) { order.push(`get:${uid}`); return {tokensValidAfterTime: new Date(times.shift() * 1000).toUTCString()}; }
});
const fieldValue = {serverTimestamp: () => 'ts'};

test('revokeAllSessions: revoca i token di rinnovo e salva il confine di Firebase in secondi', async () => {
    const order = [], store = firestoreWith();
    const result = await revokeSessions(request(100), {auth: fakeAuth([500], order), getFirestore: store.getFirestore, FieldValue: fieldValue});
    assert.deepEqual(order, ['revoke:synthetic', 'get:synthetic']);
    assert.deepEqual(result, {validAfterSeconds: 500, alreadyRevoked: false});
    assert.deepEqual(store.writes, [{path: 'sessionRevocations/synthetic', value: {schemaVersion: 1, validAfterSeconds: 500, updatedAt: 'ts'}}]);
    await assert.rejects(revokeSessions({data: {}}, {auth: fakeAuth([1]), getFirestore: store.getFirestore, FieldValue: fieldValue}));
});

test('revokeAllSessions idempotente: una sessione già revocata ottiene «già revocata» senza nuova revoca', async () => {
    const order = [], store = firestoreWith({'sessionRevocations/synthetic': {validAfterSeconds: 500}});
    const result = await revokeSessions(request(400), {auth: fakeAuth([900], order), getFirestore: store.getFirestore, FieldValue: fieldValue});
    assert.deepEqual(result, {validAfterSeconds: 500, alreadyRevoked: true});
    assert.deepEqual(order, [], 'nessuna chiamata ad Auth: le sessioni nuove non vengono buttate fuori');
    assert.deepEqual(store.writes, []);
    // Una sessione successiva alla revoca può revocare di nuovo; il confine avanza.
    const again = await revokeSessions(request(600), {auth: fakeAuth([900], order), getFirestore: store.getFirestore, FieldValue: fieldValue});
    assert.deepEqual(again, {validAfterSeconds: 900, alreadyRevoked: false});
});

test('revokeAllSessions: il confine salvato non arretra, anche con richieste concorrenti', async () => {
    const store = firestoreWith();
    const deps = times => ({auth: fakeAuth(times), getFirestore: store.getFirestore, FieldValue: fieldValue});
    const results = await Promise.all([revokeSessions(request(100), deps([800])), revokeSessions(request(100), deps([700]))]);
    assert.deepEqual(results.map(item => item.alreadyRevoked), [false, false]);
    assert.equal(store.docs['sessionRevocations/synthetic'].validAfterSeconds, 800);
    // Un valore di Auth più vecchio non sovrascrive un confine più recente.
    store.docs['sessionRevocations/synthetic'] = {schemaVersion: 1, validAfterSeconds: 1000};
    const late = await revokeSessions(request(1000), deps([950]));
    assert.equal(late.validAfterSeconds, 1000);
    assert.equal(store.docs['sessionRevocations/synthetic'].validAfterSeconds, 1000);
});

test('revokeAllSessions: Auth riuscita e scrittura fallita, il nuovo tentativo completa la revoca', async () => {
    const order = [], store = firestoreWith({}, {failWrites: 1});
    const deps = {auth: fakeAuth([500, 510], order), getFirestore: store.getFirestore, FieldValue: fieldValue};
    await assert.rejects(revokeSessions(request(100), deps), /WRITE_FAILED/);
    assert.equal(store.docs['sessionRevocations/synthetic'], undefined, 'nessun confine salvato');
    const retry = await revokeSessions(request(100), deps);
    assert.deepEqual(retry, {validAfterSeconds: 510, alreadyRevoked: false});
    assert.deepEqual(order, ['revoke:synthetic', 'get:synthetic', 'revoke:synthetic', 'get:synthetic']);
});

test('static audit: every exported callable goes through the revocation-aware onCall', () => {
    const index = fs.readFileSync(require.resolve('../index'), 'utf8');
    const functionsDir = path.dirname(require.resolve('../index'));
    assert.match(index, /const \{ onCall: baseOnCall, HttpsError \} = require\("firebase-functions\/v2\/https"\);/);
    assert.match(index, /const onCall = createRevocationAwareOnCall\(\{baseOnCall, getFirestore, HttpsError\}\);/);
    assert.equal((index.match(/baseOnCall/g) || []).length, 2, 'baseOnCall usato solo per costruire onCall');
    const exported = [...index.matchAll(/^exports\.(\w+) = onCall\(/gm)].map(match => match[1]);
    assert.equal(exported.length, 34);
    assert.ok(exported.includes('transferAccountAttachment'));
    assert.match(index, /exports\.transferAccountAttachment = onCall\(\s*\{[^}]*enforceAppCheck: true/);
    const exempt = [...index.matchAll(/^exports\.(\w+) = onCall\(\s*(?:\/\/[^\n]*\n\s*)?\{[^}]*revocationExempt: true/gm)].map(match => match[1]);
    assert.deepEqual(exempt.sort(), [...REVOCATION_EXEMPT_CALLABLES].sort(), 'esattamente le esclusioni decise');
    assert.equal((index.match(/revocationExempt/g) || []).length, 2);
    assert.match(index, /createProductionRecoveryCallables\(\{onCall, /);
    assert.match(index, /createBackupRestoreV2Callable\(\{onCall, /);
    assert.match(index, /createVaultEnvelopeCallables\(\{onCall, /);
    // Nessun altro modulo importa onCall direttamente da firebase-functions.
    for (const file of fs.readdirSync(functionsDir).filter(name => name.endsWith('.js') && name !== 'index.js')) {
        const source = fs.readFileSync(path.join(functionsDir, file), 'utf8');
        assert.doesNotMatch(source, /require\(["']firebase-functions\/v2\/https["']\)[\s\S]{0,40}onCall|onCall[^\n]*require\(["']firebase-functions\/v2\/https["']\)/, file);
    }
});
