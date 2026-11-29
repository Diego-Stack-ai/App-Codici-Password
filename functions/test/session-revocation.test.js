'use strict';
// PR-B (issue #373): revoca globale delle sessioni. Dati sintetici, nessun servizio reale.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {validAfterSecondsOf, isTokenRevoked, assertNotRevoked, createRevocationAwareOnCall, revokeSessions} = require('../session-revocation');

class FakeHttpsError extends Error {
    constructor(code, message, details) { super(message); this.code = code; this.details = details; }
}
function firestoreWith(docs = {}, {fail = false} = {}) {
    const writes = [];
    return {writes, getFirestore: () => ({collection: name => ({doc: id => ({
        async get() {
            if (fail) throw new Error('UNAVAILABLE');
            const key = `${name}/${id}`;
            return {exists: Object.hasOwn(docs, key), data: () => docs[key]};
        },
        async set(value) { writes.push({path: `${name}/${id}`, value}); }
    })})})};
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

test('requests without a session are left to their own handler (MFA recovery)', async () => {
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

test('revokeSessions revokes refresh tokens, then stores the Firebase boundary in seconds', async () => {
    const order = [];
    const auth = {
        async revokeRefreshTokens(uid) { order.push(`revoke:${uid}`); },
        async getUser(uid) { order.push(`get:${uid}`); return {tokensValidAfterTime: 'Sun, 29 Nov 2026 18:00:05 GMT'}; }
    };
    const store = firestoreWith();
    const seconds = await revokeSessions('synthetic', {auth, getFirestore: store.getFirestore, FieldValue: {serverTimestamp: () => 'ts'}});
    assert.deepEqual(order, ['revoke:synthetic', 'get:synthetic']);
    assert.deepEqual(store.writes, [{path: 'sessionRevocations/synthetic', value: {schemaVersion: 1, validAfterSeconds: seconds, updatedAt: 'ts'}}]);
    await assert.rejects(revokeSessions('', {auth, getFirestore: store.getFirestore, FieldValue: {serverTimestamp: () => 'ts'}}));
});

test('static audit: every exported callable goes through the revocation-aware onCall', () => {
    const index = fs.readFileSync(require.resolve('../index'), 'utf8');
    const functionsDir = path.dirname(require.resolve('../index'));
    assert.match(index, /const \{ onCall: baseOnCall, HttpsError \} = require\("firebase-functions\/v2\/https"\);/);
    assert.match(index, /const onCall = createRevocationAwareOnCall\(\{baseOnCall, getFirestore, HttpsError\}\);/);
    assert.equal((index.match(/baseOnCall/g) || []).length, 2, 'baseOnCall usato solo per costruire onCall');
    const exported = [...index.matchAll(/^exports\.(\w+) = onCall\(/gm)].map(match => match[1]);
    assert.equal(exported.length, 33);
    assert.match(index, /createProductionRecoveryCallables\(\{onCall, /);
    assert.match(index, /createBackupRestoreV2Callable\(\{onCall, /);
    // Nessun altro modulo importa onCall direttamente da firebase-functions.
    for (const file of fs.readdirSync(functionsDir).filter(name => name.endsWith('.js') && name !== 'index.js')) {
        const source = fs.readFileSync(path.join(functionsDir, file), 'utf8');
        assert.doesNotMatch(source, /require\(["']firebase-functions\/v2\/https["']\)[\s\S]{0,40}onCall|onCall[^\n]*require\(["']firebase-functions\/v2\/https["']\)/, file);
    }
});
