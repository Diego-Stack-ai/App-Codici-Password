import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// PR-C (issue #373): pulizia del materiale locale di sblocco al logout esplicito, solo per
// l'account che esce (riesame Codex 7260718349). Dati sintetici.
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
// Due account sullo stesso browser, più impostazioni e marcatori che non c'entrano.
const twoAccounts = () => memoryStorage({
    codex_vault_envelope_alice: '{"version":2}', codex_vault_verifier_alice: '{"version":2}', codex_vault_secret_alice: '{"version":2}',
    codex_vault_envelope_bob: '{"version":2}', codex_vault_verifier_bob: '{"version":2}', codex_vault_secret_bob: '{"version":2}',
    theme: 'dark', 'codex_auth_logout_pending:x': '1', codex_offline_hint: 'keep'
});
const everything = twoAccounts().keys();

test('due account sullo stesso browser: esce alice, il materiale di bob e le impostazioni restano', () => {
    const storage = twoAccounts();
    const result = purgeLocalVaultMaterial('alice', storage);
    assert.deepEqual(result, {scope: 'account', removed: ['envelope', 'verifier', 'remembered-device'], failed: []});
    assert.deepEqual(storage.keys(), ['codex_auth_logout_pending:x', 'codex_offline_hint', 'codex_vault_envelope_bob',
        'codex_vault_secret_bob', 'codex_vault_verifier_bob', 'theme']);
});

test('uid uscente mancante: nessuna voce rimossa, pulizia per account dichiarata non eseguita', () => {
    for (const missing of [null, undefined, '']) {
        const storage = twoAccounts();
        assert.deepEqual(purgeLocalVaultMaterial(missing, storage), {scope: 'none', removed: [], failed: ['account-unknown']});
        assert.deepEqual(storage.keys(), everything, 'né alice né bob toccati');
    }
});

test('uid uscente non valido: nessun allargamento della corrispondenza, nessuna voce rimossa', () => {
    for (const invalid of ['a/b', 'alice*', 'x'.repeat(129), 42, {uid: 'alice'}]) {
        const storage = twoAccounts();
        assert.deepEqual(purgeLocalVaultMaterial(invalid, storage), {scope: 'none', removed: [], failed: ['account-unknown']});
        assert.deepEqual(storage.keys(), everything);
    }
});

test('un uid che è prefisso di un altro non tocca l’altro account', () => {
    const storage = memoryStorage({codex_vault_secret_al: '1', codex_vault_secret_alice: '1'});
    purgeLocalVaultMaterial('al', storage);
    assert.deepEqual(storage.keys(), ['codex_vault_secret_alice']);
});

test('una voce che non si cancella risulta fallita, non rimossa; voci assenti non compaiono', () => {
    const result = purgeLocalVaultMaterial('alice', memoryStorage({codex_vault_secret_alice: 'x', codex_vault_envelope_alice: 'y'},
        {failRemove: ['codex_vault_secret_alice']}));
    assert.deepEqual(result, {scope: 'account', removed: ['envelope'], failed: ['remembered-device']});
});

test('storage non disponibile: ogni categoria fallita, nessuna eccezione', () => {
    const broken = {getItem() {throw Error('SecurityError');}, removeItem() {throw Error('SecurityError');}};
    assert.deepEqual(purgeLocalVaultMaterial('alice', broken),
        {scope: 'account', removed: [], failed: ['envelope', 'verifier', 'remembered-device']});
});
