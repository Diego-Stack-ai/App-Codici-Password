import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// PR-B (issue #373): ascolto della revoca globale lato app. Dati sintetici, nessun Firebase.
const source = (await readFile(new URL('../Frontend/public/assets/js/session-revocation-watch.js', import.meta.url), 'utf8'))
    .replace(/^import \{doc, onSnapshot, signOut\} from .*$/m, 'const doc = () => null, onSnapshot = () => () => {}, signOut = () => {};')
    .replace(/^import \{auth, db\} from .*$/m, 'const db = null; export const auth = {currentUser: {uid: "synthetic"}};');
const {isSessionRevoked, watchSessionRevocation, auth} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const tick = () => new Promise(resolve => setImmediate(resolve));

function harness(authTime) {
    let emit, unsubscribed = 0, revoked = 0;
    const stop = watchSessionRevocation(auth.currentUser, {
        subscribe: (_uid, next) => {emit = next; return () => {unsubscribed++;};},
        readAuthTime: async () => authTime,
        onRevoked: () => {revoked++;}
    });
    const snapshot = value => ({exists: () => value !== undefined, data: () => value});
    return {stop, emit: value => emit(snapshot(value)), get revoked() {return revoked;}, get unsubscribed() {return unsubscribed;}};
}

test('stessa regola delle Rules e delle callable', () => {
    assert.equal(isSessionRevoked(1999, 2000), true);
    assert.equal(isSessionRevoked(2000, 2000), false);
    assert.equal(isSessionRevoked(2001, 2000), false);
    assert.equal(isSessionRevoked(2001, 'x'), true, 'confine malformato: revocato');
    assert.equal(isSessionRevoked(undefined, 2000), true);
});

test('una revoca successiva al login di questa sessione avvia il logout una sola volta', async () => {
    const h = harness(1999); await tick();
    h.emit(undefined); assert.equal(h.revoked, 0, 'nessuna revoca: nessuna uscita');
    h.emit({validAfterSeconds: 2000}); assert.equal(h.revoked, 1);
    h.emit({validAfterSeconds: 3000}); assert.equal(h.revoked, 1);
    assert.equal(h.unsubscribed, 1);
});

test('una revoca precedente al login non disconnette la sessione nuova', async () => {
    const h = harness(2001); await tick();
    h.emit({validAfterSeconds: 2000});
    assert.equal(h.revoked, 0);
    h.stop(); assert.equal(h.unsubscribed, 1);
});

test('la revoca arrivata prima dell’orario di login viene valutata appena questo è noto', async () => {
    let resolveTime;
    let emit, revoked = 0;
    watchSessionRevocation(auth.currentUser, {subscribe: (_uid, next) => {emit = next; return () => {};},
        readAuthTime: () => new Promise(resolve => {resolveTime = resolve;}), onRevoked: () => {revoked++;}});
    emit({exists: () => true, data: () => ({validAfterSeconds: 2000})});
    assert.equal(revoked, 0);
    resolveTime(1500); await tick();
    assert.equal(revoked, 1);
});

test('un utente diverso da quello corrente non viene ascoltato', () => {
    let subscribed = 0;
    auth.currentUser = {uid: 'someone-else'};
    watchSessionRevocation({uid: 'synthetic'}, {subscribe: () => {subscribed++; return () => {};}, readAuthTime: async () => 1, onRevoked: () => {}});
    assert.equal(subscribed, 0);
    auth.currentUser = {uid: 'synthetic'};
});

test('una revoca tardiva non disconnette una nuova sessione, anche con lo stesso uid', async () => {
    const original = auth.currentUser;
    try {
        for (const next of [null, {uid:'different'}, {uid:original.uid}]) {
            auth.currentUser = original;
            const h = harness(100);
            h.emit({validAfterSeconds: 101});
            auth.currentUser = next;
            await tick();
            h.stop();
            assert.equal(h.revoked, 0);
            assert.equal(h.unsubscribed, 1);
        }
    } finally { auth.currentUser = original; }
});

test('un caricamento tardivo del modulo ignora una identità sostituita con lo stesso uid', () => {
    const stale = {uid:auth.currentUser.uid};
    let subscriptions = 0;
    watchSessionRevocation(stale, {
        subscribe: () => {subscriptions++; return () => {};},
        readAuthTime: async () => 1,
        onRevoked: () => assert.fail('logout inatteso')
    });
    assert.equal(subscriptions, 0);
});
