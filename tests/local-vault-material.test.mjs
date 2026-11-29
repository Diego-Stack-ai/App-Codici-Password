import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// PR-C (issue #373): pulizia del materiale locale di sblocco al logout esplicito. Dati sintetici.
const source = await readFile(new URL('../Frontend/public/assets/js/local-vault-material.js', import.meta.url), 'utf8');
const {purgeLocalVaultMaterial} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

function memoryStorage(entries = {}, {failRemove = []} = {}) {
    const map = new Map(Object.entries(entries));
    return {
        get length() {return map.size;},
        key: index => [...map.keys()][index] ?? null,
        getItem: key => map.has(key) ? map.get(key) : null,
        removeItem: key => {if (!failRemove.includes(key)) map.delete(key);},
        setItem: (key, value) => map.set(key, String(value)),
        keys: () => [...map.keys()].sort()
    };
}
const seeded = () => memoryStorage({
    codex_vault_envelope_alice: '{"version":2}', codex_vault_verifier_alice: '{"version":2}', codex_vault_secret_alice: '{"version":2}',
    codex_vault_envelope_bob: '{"version":2}', codex_vault_verifier_bob: '{"version":2}', codex_vault_secret_bob: '{"version":2}',
    codex_vault_secret: 'legacy', theme: 'dark', 'codex_auth_logout_pending:x': '1', codex_offline_hint: 'keep'
});

test('the leaving account loses envelope, verifier and remembered device; other accounts and settings stay', () => {
    const storage = seeded();
    const result = purgeLocalVaultMaterial('alice', storage);
    assert.equal(result.scope, 'account'); assert.deepEqual(result.failed, []);
    assert.deepEqual(new Set(result.removed), new Set(['envelope', 'verifier', 'remembered-device', 'legacy']));
    assert.deepEqual(storage.keys(), ['codex_auth_logout_pending:x', 'codex_offline_hint', 'codex_vault_envelope_bob',
        'codex_vault_secret_bob', 'codex_vault_verifier_bob', 'theme']);
});

test('without a known uid the material of every account on this origin is removed, nothing else', () => {
    const storage = seeded();
    const result = purgeLocalVaultMaterial(null, storage);
    assert.equal(result.scope, 'origin');
    assert.deepEqual(storage.keys(), ['codex_auth_logout_pending:x', 'codex_offline_hint', 'theme']);
});

test('a key that does not go away is reported as failed, not as removed', () => {
    const storage = seeded();
    const result = purgeLocalVaultMaterial('alice', memoryStorage({codex_vault_secret_alice: 'x', codex_vault_envelope_alice: 'y'},
        {failRemove: ['codex_vault_secret_alice']}));
    assert.deepEqual(result.failed, ['remembered-device']);
    assert.deepEqual(result.removed, ['envelope']);
});

test('an unavailable storage is reported and does not throw', () => {
    const broken = {get length() {throw Error('SecurityError');}};
    assert.deepEqual(purgeLocalVaultMaterial('alice', broken), {scope: 'account', removed: [], failed: ['storage-unavailable']});
});

test('uids that could widen the match are treated as unknown, never as a prefix', () => {
    const storage = seeded();
    assert.equal(purgeLocalVaultMaterial('', storage).scope, 'origin');
    const other = seeded();
    assert.equal(purgeLocalVaultMaterial('a/b', other).scope, 'origin');
});
