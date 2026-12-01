// Collaudo in emulatore della issue #381 (Tessera digitale in PDF nella cornice della Vault),
// avviato con: node scripts/run-vault-census-emulators.mjs --test tests/digital-card-pdf.emulator.test.mjs
// Reali: login.html, app.html con la cornice, profilo_privato.html, sblocco con la Master sintetica,
// pannello PDF, generatore e Rules. Sostituiti: firebase-config.js e firebase-runtime.js (emulatori).
// Chromium, non WebKit: su desktop e con un iPhone emulato. La prova su Safari iPhone resta fisica.
import test, {before, after} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {chromium, devices} from 'playwright';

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
const EMAIL = 'tessera.sintetica@example.test';
const LOGIN_PASSWORD = 'Sintetica-Login-2026!xQ';
const MASTER = 'Sintetica-Master-Tessera-2026!Zk';
const KEY = cryptoUtils.generateVaultKey();
const adminApp = initializeApp({projectId: PROJECT});
const firestore = getFirestore(adminApp);
const adminAuth = getAuth(adminApp);
let uid, browser, server, origin;
const externalRequests = [];

async function seed() {
    const user = await adminAuth.createUser({email: EMAIL, password: LOGIN_PASSWORD, emailVerified: true});
    uid = user.uid;
    const now = new Date().toISOString();
    const userRef = firestore.doc(`users/${uid}`);
    await userRef.set({email: EMAIL, passwordPolicyVersion: 1,
        settings: {language: 'it', firstConfiguration: {version: 1, completed: true, completedAt: now}},
        nome: await cryptoUtils.encrypt('Mario', KEY), cognome: await cryptoUtils.encrypt('Rossi', KEY)});
    await userRef.collection('settings').doc('security').set({
        vaultKeyEnvelope: await cryptoUtils.wrapVaultKey(KEY, MASTER, 'random'),
        verifier: await cryptoUtils.createVaultVerifier('APP_CODICI_PASSWORD_VAULT_VERIFIER_V1', MASTER)});
    await userRef.collection('settings').doc('qrCodeInclusions').set({nome: true, cf: false, nascita: false, phones: [], emails: [], addresses: []});
    await firestore.doc('vaultFramePolicy/current').set({schemaVersion: 2, version: 2, enabled: true});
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
            const ext = path.extname(file);
            type = {'.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
                '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.ttf': 'font/ttf'}[ext] || 'text/javascript';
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

async function openCard(device) {
    const options = device === 'iphone' ? {...devices['iPhone 13']} : {viewport: {width: 1280, height: 900}};
    const context = await browser.newContext({...options, serviceWorkers: 'block', acceptDownloads: true, locale: 'it-IT'});
    await context.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.protocol === 'blob:' || url.protocol === 'data:') return route.continue();
        if (url.hostname !== '127.0.0.1') { externalRequests.push(url.host); return route.abort(); }
        return route.continue();
    });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${origin}/login.html`);
    const languageDialog = page.locator('#initial-language-dialog');
    await languageDialog.waitFor({state: 'visible', timeout: 15000});
    await languageDialog.locator('button[data-code="it"]').click();
    await Promise.all([page.waitForEvent('load'), languageDialog.locator('.first-configuration-primary').click()]);
    await page.locator('#login-submit-btn').waitFor({state: 'visible', timeout: 30000});
    await page.fill('#email', EMAIL); await page.fill('#password', LOGIN_PASSWORD);
    await page.click('#login-submit-btn');
    await page.waitForURL(/home_page\.html|app\.html/, {timeout: 60000});
    await page.goto(`${origin}/profilo_privato.html?profileTab=pdf-summary`);
    await page.waitForURL(/app\.html\?route=/, {timeout: 60000});
    const input = page.locator('#protocol-input-modal input');
    await input.waitFor({state: 'visible', timeout: 60000});
    await input.fill(MASTER); await page.click('#modal-confirm-btn');
    let child;
    for (let i = 0; i < 120 && !child; i++) {
        child = page.frames().find(frame => frame !== page.mainFrame() && /profilo_privato\.html/.test(frame.url()));
        if (!child) await page.waitForTimeout(250);
    }
    assert.ok(child, 'profilo nella cornice');
    await child.locator('[data-digital-card-pdf] button').first().waitFor({state: 'visible', timeout: 60000});
    return {context, page, child, errors};
}
const statusOf = child => child.locator('[data-digital-card-pdf] [role=status]').textContent();
async function waitStatus(child, pattern) {
    await child.waitForFunction(source => new RegExp(source).test(document.querySelector('[data-digital-card-pdf] [role=status]')?.textContent || ''),
        pattern.source, {timeout: 120000}).catch(async error => {throw Error(`${error.message}; stato: ${await statusOf(child)}`);});
}

for (const device of ['desktop', 'iphone']) {
    test(`#381 ${device}: nella cornice Prepara produce il PDF, il blocco scarta il documento`, {timeout: 600000}, async () => {
        const {context, page, child, errors} = await openCard(device);
        try {
            // Scheda PDF nella sua linguetta, come quella aziendale: si ripete il tocco finché il
            // pannello montato reagisce (il caricamento dei dati può rimontarlo una volta).
            for (let i = 0; i < 10; i++) {
                const prepare = child.getByRole('button', {name: 'Prepara PDF'});
                if (device === 'iphone') await prepare.tap(); else await prepare.click();
                try {await child.waitForFunction(() => document.querySelector('[data-digital-card-pdf] [role=status]')?.textContent, null, {timeout: 3000}); break;}
                catch { /* pannello ridisegnato prima del tocco */ }
            }
            await waitStatus(child, /^PDF pronto/);
            assert.equal(await child.locator('[data-digital-card-pdf]').count(), 1);
            // Il ridisegno della Tessera non tocca la Scheda PDF, che sta nella sua linguetta: il PDF
            // preparato resta finché si rimane qui.
            assert.equal(await child.locator('#profile-digital-card [data-digital-card-pdf]').count(), 0, 'PDF fuori dalla Tessera');
            assert.equal(await child.locator('#profile-pdf-summary [data-digital-card-pdf].company-pdf-card').count(), 1);
            assert.ok(await child.locator('[data-profile-pdf-preview] dd').count() > 0, 'anteprima dei dati inclusi');
            await child.waitForTimeout(500);
            assert.match(await statusOf(child), /^PDF pronto/);
            assert.equal(await child.getByRole('button', {name: 'Scarica PDF'}).isDisabled(), false);
            assert.equal(await child.locator('[data-digital-card-pdf]').count(), 1);
            // Nella cornice Scarica è un'azione sensibile: il contenitore chiede la Master, poi il
            // documento figlio mostra la conferma e il download parte da quel nuovo clic.
            await child.getByRole('button', {name: 'Scarica PDF'}).click();
            const again = page.locator('#protocol-input-modal input');
            await again.waitFor({state: 'visible', timeout: 60000});
            await again.fill(MASTER); await page.click('#modal-confirm-btn');
            const confirm = child.locator('.modal-overlay.active .btn-primary');
            await confirm.waitFor({state: 'visible', timeout: 60000});
            const [download] = await Promise.all([page.waitForEvent('download'), confirm.click()]);
            assert.equal(download.suggestedFilename(), 'tessera-digitale.pdf');
            // Cambio di linguetta, come nella scheda aziendale: il pannello e il PDF preparato spariscono;
            // tornando, la Scheda PDF riparte da zero.
            await child.locator('[data-profile-tab-target="digital-card"]').click();
            assert.equal(await child.locator('[data-digital-card-pdf]').count(), 0);
            await child.locator('[data-profile-tab-target="pdf-summary"]').click();
            await child.locator('[data-digital-card-pdf] button').first().waitFor({state: 'visible', timeout: 30000});
            assert.equal(await child.getByRole('button', {name: 'Scarica PDF'}).isDisabled(), true);
            assert.deepEqual(errors, []);
            // Blocco reale nel documento figlio: la cornice scarta l'intero documento del profilo,
            // quindi anche il riquadro e i byte del PDF; il contenitore torna a chiedere lo sblocco.
            await child.evaluate(async () => (await import('/assets/js/modules/core/security-manager.js')).softLock()).catch(() => {});
            for (let i = 0; i < 120 && !child.isDetached(); i++) await page.waitForTimeout(250);
            assert.equal(child.isDetached(), true, 'documento del profilo scartato dopo il blocco');
            assert.equal(page.frames().some(frame => frame !== page.mainFrame() && /profilo_privato\.html/.test(frame.url())), false);
        } finally {await context.close();}
    });
}

// Le richieste verso host non locali (SDK Google, funzioni) vengono interrotte dal route del contesto:
// nessuna raggiunge la rete. Si registra solo che restano interrotte e non bloccano il percorso.
test('richieste non locali interrotte, nessuna verso Firebase di produzione', () => {
    assert.equal([...new Set(externalRequests)].some(host => /appcodici-password/.test(host)), false);
});
