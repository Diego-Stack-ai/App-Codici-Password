// Collaudo in emulatore della PR-C (issue #373): pulizia locale al logout esplicito.
// Avvio: node scripts/run-vault-census-emulators.mjs --test tests/logout-cleanup.emulator.test.mjs
// Reali: login.html, impostazioni.html, sblocco con Master sintetiche, logout-session.js, Rules.
// Sostituiti: firebase-config.js e firebase-runtime.js (emulatori). Due account sintetici.
import test, {before, after} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {chromium} from 'playwright';

// Collaudo con Auth e Firestore emulati (progetto demo-vault-census), avviato da
// scripts/run-vault-census-emulators.mjs. Reali: tutte le pagine e i moduli dell'app,
// login dalla pagina login.html, sblocco con la Master Password sintetica, Rules del
// repository e SDK Firebase dello stesso pacchetto. Sostituiti dal solo server di test:
// firebase-config.js (progetto demo collegato agli emulatori, App Check disattivato)
// e firebase-runtime.js (stesso SDK con i connettori dell'emulatore).
const require = createRequire(import.meta.url);
const {initializeApp, deleteApp} = require('firebase-admin/app');
const {getFirestore} = require('firebase-admin/firestore');
const {getAuth} = require('firebase-admin/auth');
const PROJECT = 'demo-vault-census';
if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST) {
    throw new Error('Avviare con scripts/run-vault-census-emulators.mjs');
}
const [authHost, authPort] = process.env.FIREBASE_AUTH_EMULATOR_HOST.split(':');
const [firestoreHost, firestorePort] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
const publicRoot = path.resolve(import.meta.dirname, '../Frontend/public');
const modulesRoot = path.join(publicRoot, 'assets/js/modules');
const runtimeSource = await readFile(process.env.VAULT_CENSUS_RUNTIME, 'utf8');
const configSource = await readFile(path.join(publicRoot, 'assets/js/firebase-config.js'), 'utf8');

function emulatorConfig() {
    let source = configSource
        .replace(/const firebaseConfig = \{[\s\S]*?\n\};/, `const firebaseConfig = {apiKey: "demo-key", authDomain: "${PROJECT}.firebaseapp.com", projectId: "${PROJECT}", storageBucket: "${PROJECT}.appspot.com", messagingSenderId: "1", appId: "1:1:web:1"};`)
        .replace(/export function enableAppCheck\(\) \{[\s\S]*?\n\}/, 'export function enableAppCheck() { return null; }')
        .replace('const auth = getAuth(app);', `const auth = getAuth(app);\nconnectAuthEmulator(auth, "http://${authHost}:${authPort}", {disableWarnings: true});`)
        .replace('const storage = getStorage(app);', `connectFirestoreEmulator(db, "${firestoreHost}", ${Number(firestorePort)});\nconst storage = getStorage(app);`);
    for (const marker of ['demo-key', 'connectAuthEmulator(auth', 'connectFirestoreEmulator(db', 'return null; }']) {
        if (!source.includes(marker)) throw new Error(`EMULATOR_CONFIG_PATCH_FAILED: ${marker}`);
    }
    return `import {connectAuthEmulator, connectFirestoreEmulator} from "/assets/js/vendor/firebase-runtime.js";\n${source}`;
}


const asModule = source => import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const cryptoUtils = await asModule(await readFile(path.join(modulesRoot, 'core/crypto-utils.js'), 'utf8'));
const adminApp = initializeApp({projectId: PROJECT});
const firestore = getFirestore(adminApp);
const adminAuth = getAuth(adminApp);
let browser, server, origin;
const externalRequests = [];
const accounts = {
    a: {email: 'logout.a@example.test', password: 'Sintetica-Login-A-2026!xQ', master: 'Sintetica-Master-A-2026!Zk', key: cryptoUtils.generateVaultKey()},
    b: {email: 'logout.b@example.test', password: 'Sintetica-Login-B-2026!xQ', master: 'Sintetica-Master-B-2026!Zk', key: cryptoUtils.generateVaultKey()}
};

async function seed() {
    for (const account of Object.values(accounts)) {
        const user = await adminAuth.createUser({email: account.email, password: account.password, emailVerified: true});
        account.uid = user.uid;
        const userRef = firestore.doc(`users/${user.uid}`);
        await userRef.set({email: account.email, passwordPolicyVersion: 1,
            settings: {language: 'it', firstConfiguration: {version: 1, completed: true, completedAt: new Date().toISOString()}},
            nome: await cryptoUtils.encrypt('Profilo sintetico', account.key)});
        await userRef.collection('settings').doc('security').set({
            vaultKeyEnvelope: await cryptoUtils.wrapVaultKey(account.key, account.master, 'random'),
            verifier: await cryptoUtils.createVaultVerifier('APP_CODICI_PASSWORD_VAULT_VERIFIER_V1', account.master)});
    }
}

async function respond(request, response) {
    try {
        const url = new URL(request.url, origin);
        let body, type = 'text/javascript';
        if (url.pathname === '/assets/js/vendor/firebase-runtime.js') body = runtimeSource;
        else if (url.pathname === '/assets/js/firebase-config.js') body = emulatorConfig();
        else {
            const relative = url.pathname === '/' ? 'login.html' : decodeURIComponent(url.pathname.slice(1));
            const file = path.resolve(publicRoot, relative);
            if (!file.startsWith(publicRoot + path.sep) || !existsSync(file)) { response.writeHead(404); return response.end(); }
            body = await readFile(file);
            type = {'.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
                '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.ttf': 'font/ttf'}[path.extname(file)] || 'text/javascript';
        }
        response.writeHead(200, {'content-type': type, 'cache-control': 'no-store'});
        response.end(body);
    } catch (error) { response.writeHead(500); response.end(String(error.message)); }
}

before(async () => {
    await seed();
    server = createServer(respond);
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    origin = `http://127.0.0.1:${server.address().port}`;
    browser = await chromium.launch({headless: true, ...(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH}
        : existsSync(chromium.executablePath()) ? {} : {channel: 'chrome'})});
});
after(async () => {
    const closing = [deleteApp(adminApp).catch(() => {})];
    if (browser) closing.push(browser.close().catch(() => {}));
    if (server?.listening) { server.closeAllConnections?.(); closing.push(new Promise(r => server.close(() => r()))); }
    await Promise.all(closing);
});

async function newContext() {
    const context = await browser.newContext({serviceWorkers: 'block', locale: 'it-IT'});
    await context.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.protocol === 'blob:' || url.protocol === 'data:') return route.continue();
        if (url.hostname !== '127.0.0.1') { externalRequests.push(url.host); return route.abort(); }
        return route.continue();
    });
    return context;
}
async function login(page, account) {
    await page.goto(`${origin}/login.html`);
    const languageDialog = page.locator('#initial-language-dialog');
    if (await languageDialog.waitFor({state: 'visible', timeout: 4000}).then(() => true).catch(() => false)) {
        await languageDialog.locator('button[data-code="it"]').click();
        await Promise.all([page.waitForEvent('load'), languageDialog.locator('.first-configuration-primary').click()]);
    }
    await page.locator('#login-submit-btn').waitFor({state: 'visible', timeout: 30000});
    await page.fill('#email', account.email); await page.fill('#password', account.password);
    await page.click('#login-submit-btn');
    await page.waitForURL(/home_page\.html|app\.html/, {timeout: 60000});
}
// Impostazioni standalone (nessuna politica della cornice nel progetto demo): sblocco con la Master.
async function openUnlocked(page, account) {
    await page.goto(`${origin}/impostazioni.html`);
    const input = page.locator('#protocol-input-modal input');
    await input.waitFor({state: 'visible', timeout: 60000});
    await input.fill(account.master); await page.click('#modal-confirm-btn');
    await page.waitForFunction(async () => (await import('/assets/js/modules/core/security-manager.js')).isVaultUnlocked(), null, {timeout: 60000});
}
// Copie locali sintetiche di busta e verificatore, nei nomi usati da security-manager.js
// (loadVaultEnvelope, verifyMasterPassword, changeMasterPassword); contenitore PRF sintetico.
const seedRemembered = (page, uid, {device = false} = {}) => page.evaluate(([uid, device]) => {
    localStorage.setItem(`codex_vault_envelope_${uid}`, JSON.stringify({version: 2, type: 'vault-key-envelope', synthetic: true}));
    localStorage.setItem(`codex_vault_verifier_${uid}`, JSON.stringify({version: 2, type: 'vault-verifier', synthetic: true}));
    if (device) localStorage.setItem(`codex_vault_secret_${uid}`, JSON.stringify({version: 2, synthetic: true}));
}, [uid, device]);
const vaultKeys = page => page.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith('codex_vault_')).sort());
const keysFor = uid => [`codex_vault_envelope_${uid}`, `codex_vault_verifier_${uid}`].sort();
// Stesso percorso del pulsante Esci: logoutWithCleanup con il sign-out Firebase.
async function startLogout(page, redirect = '/login.html') {
    await page.evaluate(async redirect => {
        const [{logoutWithCleanup}, {signOut}, {auth}] = await Promise.all([import('/assets/js/logout-session.js'),
            import('/assets/js/vendor/firebase-runtime.js'), import('/assets/js/firebase-config.js?v=1.2.300')]);
        void logoutWithCleanup(() => signOut(auth), redirect);
    }, redirect);
}
async function logout(page) {
    await startLogout(page);
    for (let i = 0; i < 240 && !/login\.html/.test(page.url()); i++) await page.waitForTimeout(250);
    assert.match(page.url(), /login\.html/);
    await page.waitForLoadState('load').catch(() => {});
}
const cleanupSummary = page => page.evaluate(() => JSON.parse(sessionStorage.getItem('codex_logout_cleanup') || 'null'));
// Coda cifrata delle scritture offline: un database per uid, con un'operazione sintetica pendente.
const seedQueue = (page, uid) => page.evaluate(uid => new Promise((resolve, reject) => {
    const request = indexedDB.open(`codex-offline-queue-${uid}`, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('encryptedOperations', {keyPath: 'id'});
    request.onsuccess = () => {const db = request.result, tx = db.transaction('encryptedOperations', 'readwrite');
        tx.objectStore('encryptedOperations').put({id: `${uid}:op-1`, uid, operationId: 'op-1', schemaVersion: 1, iv: 'AAAA', ciphertext: 'AAAA', queuedAt: Date.now()});
        tx.oncomplete = () => {db.close(); resolve();}; tx.onerror = () => reject(tx.error);};
    request.onerror = () => reject(request.error);
}), uid);
const queueCount = (page, uid) => page.evaluate(async uid => {
    if (!(await indexedDB.databases()).some(item => item.name === `codex-offline-queue-${uid}`)) return 0;
    return new Promise(resolve => {
        const request = indexedDB.open(`codex-offline-queue-${uid}`);
        request.onsuccess = () => {const db = request.result;
            if (!db.objectStoreNames.contains('encryptedOperations')) {db.close(); return resolve(0);}
            const count = db.transaction('encryptedOperations').objectStore('encryptedOperations').count();
            count.onsuccess = () => {db.close(); resolve(count.result);};};
        request.onerror = () => resolve(-1);
    });
}, uid);
// Cache Firestore dell'origine: documenti in cache che contengono la busta della Vault.
const cachedSecurityDocs = page => page.evaluate(async () => {
    const names = (await indexedDB.databases()).map(item => item.name).filter(name => name?.startsWith('firestore/'));
    let count = 0;
    for (const name of names) {
        const db = await new Promise((resolve, reject) => {const r = indexedDB.open(name); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error);});
        for (const store of db.objectStoreNames) {
            if (!/remoteDocuments/.test(store)) continue;
            const all = await new Promise(resolve => {const r = db.transaction(store).objectStore(store).getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => resolve([]);});
            count += all.filter(entry => JSON.stringify(entry).includes('vaultKeyEnvelope')).length;
        }
        db.close();
    }
    return {databases: names.length, securityDocs: count};
});

test('PR-C: logout esplicito su una scheda; blocco e chiusura della scheda conservano', {timeout: 600000}, async () => {
    const {a} = accounts;
    const context = await newContext();
    try {
        const page = await context.newPage();
        await login(page, a); await openUnlocked(page, a);
        await seedRemembered(page, a.uid, {device: true});
        await seedQueue(page, a.uid);
        const remembered = [...keysFor(a.uid), `codex_vault_secret_${a.uid}`].sort();
        assert.deepEqual(await vaultKeys(page), remembered);
        // Blocco della Vault: il materiale ricordato resta.
        await page.evaluate(async () => (await import('/assets/js/modules/core/security-manager.js')).softLock());
        assert.deepEqual(await vaultKeys(page), remembered);
        // Chiusura di un'altra scheda dello stesso account: il materiale ricordato resta.
        const second = await context.newPage(); await second.goto(`${origin}/impostazioni.html`);
        await second.close({runBeforeUnload: true});
        assert.deepEqual(await vaultKeys(page), remembered);
        const cacheBefore = await cachedSecurityDocs(page);
        await logout(page);
        assert.deepEqual(await vaultKeys(page), []);
        const summary = await cleanupSummary(page);
        assert.equal(summary.scope, 'account');
        assert.deepEqual(new Set(summary.removed), new Set(['envelope', 'verifier', 'remembered-device']));
        assert.deepEqual(summary.failed, []);
        assert.equal(summary.offlineQueue, 'retained'); assert.equal(summary.firestoreCache, 'retained');
        assert.equal(await queueCount(page, a.uid), 1, 'operazione offline pendente conservata');
        const cacheAfter = await cachedSecurityDocs(page);
        console.log('[evidenza] cache Firestore prima e dopo il logout', JSON.stringify(cacheBefore), JSON.stringify(cacheAfter));
    } finally {await context.close();}
});

test('PR-C: due schede, il logout in una pulisce lo storage condiviso e blocca l’altra', {timeout: 600000}, async () => {
    const {a} = accounts;
    const context = await newContext();
    try {
        const one = await context.newPage(); await login(one, a); await openUnlocked(one, a);
        const two = await context.newPage(); await openUnlocked(two, a); await seedRemembered(two, a.uid);
        assert.deepEqual(await vaultKeys(two), keysFor(a.uid));
        await logout(one);
        assert.deepEqual(await vaultKeys(two), []);
        await two.bringToFront();
        await two.waitForFunction(async () => !(await import('/assets/js/modules/core/security-manager.js')).isVaultUnlocked(), null, {timeout: 30000});
    } finally {await context.close();}
});

test('PR-C: cambio account e nuovo login dello stesso utente', {timeout: 600000}, async () => {
    const {a, b} = accounts;
    const context = await newContext();
    try {
        const page = await context.newPage();
        await login(page, a); await openUnlocked(page, a); await seedQueue(page, a.uid); await seedRemembered(page, a.uid);
        await logout(page);
        await login(page, b); await openUnlocked(page, b); await seedRemembered(page, b.uid);
        assert.deepEqual(await vaultKeys(page), keysFor(b.uid), 'nessuna traccia di A, solo il materiale di B');
        assert.equal(await queueCount(page, a.uid), 1, 'coda di A intatta');
        assert.equal(await queueCount(page, b.uid), 0, 'B non ha una coda e non apre quella di A');
        await logout(page);
        assert.deepEqual(await vaultKeys(page), []);
        // Nuovo login di A: busta e verificatore tornano dal server, la Vault si apre, la coda resta.
        await login(page, a); await openUnlocked(page, a);
        assert.equal(await queueCount(page, a.uid), 1);
    } finally {await context.close();}
});

test('PR-C: logout senza rete, il materiale locale va via lo stesso', {timeout: 600000}, async () => {
    const {a} = accounts;
    const context = await newContext();
    try {
        const page = await context.newPage();
        await login(page, a); await openUnlocked(page, a); await seedRemembered(page, a.uid, {device: true});
        await page.evaluate(() => Promise.all([import('/assets/js/logout-session.js'), import('/assets/js/vendor/firebase-runtime.js'), import('/assets/js/firebase-config.js?v=1.2.300')]));
        await context.setOffline(true);
        // La pulizia è sincrona e precede ogni attesa del logout: si legge nello stesso istante,
        // prima che la navigazione verso il login (che offline finisce su una pagina d'errore)
        // renda lo storage del documento inaccessibile.
        const result = await page.evaluate(async () => {
            const [{logoutWithCleanup}, {signOut}, {auth}] = await Promise.all([import('/assets/js/logout-session.js'),
                import('/assets/js/vendor/firebase-runtime.js'), import('/assets/js/firebase-config.js?v=1.2.300')]);
            void logoutWithCleanup(() => signOut(auth), null);
            return {keys: Object.keys(localStorage).filter(key => key.startsWith('codex_vault_')),
                summary: JSON.parse(sessionStorage.getItem('codex_logout_cleanup') || 'null')};
        });
        assert.deepEqual(result.keys, []);
        assert.deepEqual(new Set(result.summary.removed), new Set(['envelope', 'verifier', 'remembered-device']));
        assert.deepEqual(result.summary.failed, []);
    } finally {await context.close();}
});

test('PR-C: due account sullo stesso browser, uid uscente non disponibile: blocca, non rimuove nulla, lo dichiara', {timeout: 600000}, async () => {
    const {a, b} = accounts;
    const context = await newContext();
    try {
        const page = await context.newPage();
        await login(page, a); await openUnlocked(page, a);
        await seedRemembered(page, a.uid, {device: true}); await seedRemembered(page, b.uid, {device: true});
        const before = await vaultKeys(page);
        assert.equal(before.length, 6);
        // La sessione Firebase è già terminata prima del logout esplicito: nessuna identità affidabile.
        const result = await page.evaluate(async () => {
            const [{logoutWithCleanup}, {signOut}, {auth}] = await Promise.all([import('/assets/js/logout-session.js'),
                import('/assets/js/vendor/firebase-runtime.js'), import('/assets/js/firebase-config.js?v=1.2.300')]);
            await signOut(auth);
            void logoutWithCleanup(async () => {}, null);
            return {keys: Object.keys(localStorage).filter(key => key.startsWith('codex_vault_')).sort(),
                summary: JSON.parse(sessionStorage.getItem('codex_logout_cleanup') || 'null'),
                blocked: document.body.hidden === true || document.body.inert === true || sessionStorage.getItem('codex_explicit_logout') === '1'};
        });
        assert.deepEqual(result.keys, before, 'nessun account toccato, né A né B');
        assert.deepEqual(result.summary, {scope: 'none', removed: [], failed: ['account-unknown'], offlineQueue: 'retained', firestoreCache: 'retained'});
        assert.equal(result.blocked, true, 'il logout blocca comunque');
    } finally {await context.close();}
});

test('nessuna richiesta verso Firebase di produzione', () => {
    assert.equal([...new Set(externalRequests)].some(host => /appcodici-password/.test(host)), false);
});
