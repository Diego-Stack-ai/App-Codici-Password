import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import vm from 'node:vm';

const root = new URL('../Frontend/public/assets/js/', import.meta.url);
const read = file => readFile(new URL(file, root), 'utf8');
const securitySource = await read('modules/core/security-manager.js');
const sessionSource = await read('modules/core/vault-session.js');
const authSource = await read('auth.js');
const logoutSource = await read('logout-session.js');

// Run the real module bodies with browser/Firebase boundaries replaced; no network.
function moduleBody(source) {
    return source.replace(/^import\s+[\s\S]*?;\s*$/gm, '')
        .replace(/^export\s*\{[^}]*\};?/gm, '')
        .replace(/^export /gm, '')
        .replace(/\bimport\(/g, 'loadModule(');
}

function storage() {
    const values = new Map();
    return {
        getItem: key => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, String(value)),
        removeItem: key => values.delete(key)
    };
}

test('every explicit application signOut has preceding Vault cleanup', async () => {
    async function walk(directory) {
        const entries = await readdir(directory, {withFileTypes: true});
        const nested = await Promise.all(entries.filter(e => e.name !== 'vendor').map(e => {
            const url = new URL(e.name + (e.isDirectory() ? '/' : ''), directory);
            return e.isDirectory() ? walk(url) : [url];
        }));
        return nested.flat().filter(url => url.pathname.endsWith('.js'));
    }
    let count = 0;
    for (const file of await walk(root)) {
        const source = await readFile(file, 'utf8');
        for (const match of source.matchAll(/\bsignOut\(auth\)/g)) {
            count++;
            const before = source.slice(0, match.index).replace(/\/\/[^\n]*/g, '');
            assert.match(before, /logoutWithCleanup\((?:async\s*)?\(\)\s*=>\s*(?:await\s*)?$/, file.pathname);
        }
    }
    // 9: uscita dalla schermata di ripresa online e l'uscita automatica alla revoca globale (session-revocation-watch.js, PR-B #373).
    assert.equal(count, 9, 'Review the logout inventory when adding/removing a route');
});

for (const fails of [false, true]) {
    test(`logout clears real Vault RAM/storage before Firebase ${fails ? 'failure' : 'success'}`, async () => {
        const sessionStorage = storage();
        const localStorage = storage();
        for (const key of ['vault_session_v1', 'codex_vault_session_wrapping_key_v1', 'vault_s_key', 'vault_s_expiry']) {
            sessionStorage.setItem(key, 'synthetic-fixture');
        }
        sessionStorage.setItem('unrelated', 'keep');
        const session = vm.createContext({sessionStorage});
        vm.runInContext(moduleBody(sessionSource), session);
        const events = new EventTarget();
        const security = vm.createContext({
            window: {addEventListener: events.addEventListener.bind(events)},
            vaultFrameClient: {isChild: () => false, onClear() {}},
            localStorage, auth: {}, onAuthStateChanged() {},
            clearVaultSession: () => vm.runInContext('clearVaultSession()', session)
        });
        vm.runInContext(moduleBody(securitySource), security);
        vm.runInContext("_vaultKeyMaterial = 'synthetic-fixture'; _vaultAutoUnlock = true;", security);
        const calls = [], beforeSignOut = [];
        const window = {dispatchEvent: events.dispatchEvent.bind(events), location: {href: 'home_page.html', replace(value) { this.href = value; }}};
        const helper = vm.createContext({beginFrameLogout: () => null, window, document: {}, navigateDocument: (target, replace) => replace ? window.location.replace(target) : (window.location.href = target), sessionStorage, Event, setTimeout, clearTimeout, clearVaultSession: () => vm.runInContext('clearVaultSession()', session)});
        vm.runInContext(moduleBody(logoutSource), helper);
        const context = vm.createContext({
            beginFrameLogout: () => null, window, auth: {},
            loadModule: async path => {
                assert.equal(path, './logout-session.js');
                return {logoutWithCleanup: vm.runInContext('logoutWithCleanup', helper)};
            },
            signOut: async () => {
                calls.push('signOut');
                beforeSignOut.push({key: vm.runInContext('_vaultKeyMaterial', security), auto: vm.runInContext('_vaultAutoUnlock', security),
                    values: ['vault_session_v1', 'codex_vault_session_wrapping_key_v1', 'vault_s_key', 'vault_s_expiry'].map(key => sessionStorage.getItem(key))});
                if (fails) throw new Error('synthetic-signout-failure');
            },
            logError() { calls.push('error'); }, showToast() { calls.push('toast'); }
        });
        vm.runInContext(moduleBody(authSource), context);
        await vm.runInContext('logout()', context);
        assert.deepEqual(calls, ['signOut']);
        assert.deepEqual(beforeSignOut, [{key: null, auto: false, values: [null, null, null, null]}]);
        assert.equal(window.location.href, '/login.html');
        assert.equal(sessionStorage.getItem('unrelated'), 'keep');
    });
}
