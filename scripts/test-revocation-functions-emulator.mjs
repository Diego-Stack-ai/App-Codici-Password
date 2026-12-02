import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {build} from 'esbuild';

// PR-B (issue #373): collaudo della revoca globale con le Functions REALI in emulatore
// (Auth, Firestore, Functions; progetto demo). Avvio:
//   node scripts/run-functions-emulator-local.mjs --revocation
// Solo identità sintetiche create qui e rimosse alla fine; nessun progetto reale.
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, '127.0.0.1:9099', 'Auth emulator is required');
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8080', 'Firestore emulator is required');
const project = process.env.GCLOUD_PROJECT;
assert.ok(project?.startsWith('demo-'), 'Only demo projects are allowed');
const authBase = `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}`;
const functionsBase = `http://127.0.0.1:5001/${project}/europe-west1`;
const firestoreBase = `http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/${project}/databases/(default)/documents`;
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const {initializeApp: adminApp, deleteApp: deleteAdminApp} = require('firebase-admin/app');
const {getAuth: adminAuth} = require('firebase-admin/auth');
const {getFirestore: adminFirestore} = require('firebase-admin/firestore');
const {initializeApp, deleteApp} = await import('firebase/app');
const {getAuth, connectAuthEmulator, signInWithEmailAndPassword} = await import('firebase/auth');
const {initializeFirestore, connectFirestoreEmulator, doc, setDoc, getDocFromCache, disableNetwork, enableNetwork, terminate} = await import('firebase/firestore');

const admin = adminApp({projectId: project}, 'revocation-collaudo');
const auth = adminAuth(admin), db = adminFirestore(admin);
const uid = `synthetic-revocation-${randomUUID()}`, email = `${uid}@example.invalid`, password = `Synthetic-${randomUUID()}`;
const results = [];
const step = (name, value) => {results.push(name); console.log(`ok - ${name}${value === undefined ? '' : ` (${value})`}`);};
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));


async function verifyBrowserUnlock({readUnlockState, secretKey, vaultKey}) {
    const origin = 'http://vault-emulator-test.localhost';
    const root = resolve(fileURLToPath(new URL('../Frontend/public/', import.meta.url)));
    const browser = await chromium.launch({channel: 'chrome', headless: true});
    try {
        const context = await browser.newContext({serviceWorkers: 'block'});
        await context.exposeFunction('readDemoUnlockState', readUnlockState);
        await context.route('**/*', async route => {
            const url = new URL(route.request().url());
            if (url.origin !== origin) return route.abort();
            if (url.pathname === '/') {
                return route.fulfill({contentType: 'text/html', body: `<!doctype html>
                    <link rel="stylesheet" href="/assets/css/core.css">
                    <link rel="stylesheet" href="/assets/css/core_ui.css">
                    <script type="module" src="/demo.mjs"></script>
                    <body></body>`});
            }
            if (url.pathname === '/demo.mjs') {
                return route.fulfill({contentType: 'text/javascript', body: `
                    import {showInputModal} from '/assets/js/ui-core-v129.js';
                    import {unlockVaultForManager} from '/assets/js/modules/core/vault-secret-key.js';
                    window.demoUnlock = unlockVaultForManager({
                        uid: ${JSON.stringify(uid)}, showInputModal,
                        options: {readUnlockState: window.readDemoUnlockState},
                        assertCurrent() {},
                        accept: key => key,
                        unlockLegacy() { throw new Error('LEGACY_UNLOCK_UNEXPECTED'); }
                    });
                `});
            }
            const asset = resolve(root, '.' + url.pathname);
            if (!asset.startsWith(root + sep + 'assets' + sep)) return route.abort();
            const contentType = url.pathname.endsWith('.css') ? 'text/css' : 'text/javascript';
            return route.fulfill({contentType, body: await readFile(asset)});
        });
        const page = await context.newPage();
        await page.goto(origin);
        await page.getByPlaceholder('Secret Key', {exact: true}).fill(secretKey, {timeout: 10000});
        await page.locator('#modal-confirm-btn').click({timeout: 10000});
        assert.equal(await page.evaluate(() => window.demoUnlock), vaultKey);
    } finally {
        await browser.close();
    }
}

async function verifyAppEntry({secretKey}) {
    const origin = 'http://127.0.0.1:4188';
    const root = resolve(fileURLToPath(new URL('../Frontend/public/', import.meta.url)));
    const {outputFiles} = await build({bundle: true, write: false, format: 'esm', platform: 'browser',
        stdin: {resolveDir: resolve(root, '../..'), contents: `
            export * from 'firebase/app';
            export * from 'firebase/auth';
            export * from 'firebase/firestore';
            export * from 'firebase/functions';
            export * from 'firebase/storage';
            export * from 'firebase/messaging';
            export * from 'firebase/app-check';
        `}});
    const policy = db.doc('vaultFramePolicy/current');
    const previousPolicy = await policy.get();
    await policy.set({schemaVersion: 2, version: 2, enabled: true});
    let browser;
    try {
        browser = await chromium.launch({channel: 'chrome', headless: true});
        const context = await browser.newContext({serviceWorkers: 'block'});
        let unlockReads = 0;
        await context.route('**/*', async route => {
            const url = new URL(route.request().url());
            if (url.href === functionsBase + '/readVaultUnlockState') {
                const headers = {'access-control-allow-origin': origin};
                if (route.request().method() === 'OPTIONS') {
                    return route.fulfill({status: 204, headers: {...headers,
                        'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'authorization,content-type'}});
                }
                const authorization = route.request().headers().authorization;
                assert.ok(authorization?.startsWith('Bearer '));
                const result = await callable('readVaultUnlockState', authorization.slice(7));
                unlockReads++;
                return route.fulfill({status: result.status, headers, json: result.status === 200 ? {result: result.result} : {error: result.error}});
            }
            if (url.origin === origin && url.pathname.startsWith('/google.firestore.v1.Firestore/')) {
                const request = route.request();
                const endpoint = new URL(url.pathname + url.search, 'http://127.0.0.1:8080');
                const headers = {};
                for (const name of ['authorization', 'content-type', 'x-goog-api-client']) {
                    const value = request.headers()[name];
                    if (value) headers[name] = value;
                }
                const response = await fetch(endpoint, {method: request.method(), headers,
                    body: request.postDataBuffer() ?? undefined, signal: AbortSignal.timeout(15000)});
                return route.fulfill({status: response.status,
                    contentType: response.headers.get('content-type') ?? 'text/plain',
                    body: Buffer.from(await response.arrayBuffer())});
            }
            if (url.origin === origin && /^\/(?:identitytoolkit|securetoken)\.googleapis\.com\//.test(url.pathname)) {
                // Keep browser Auth requests on the fixture origin. The runner
                // forwards them only to the loopback Auth emulator.
                const request = route.request();
                const endpoint = new URL(authBase);
                endpoint.pathname = url.pathname;
                endpoint.search = url.search;
                const response = await fetch(endpoint, {
                    method: request.method(),
                    headers: {'content-type': request.headers()['content-type'] ?? 'application/json'},
                    body: request.postDataBuffer() ?? undefined
                });
                return route.fulfill({status: response.status, contentType: 'application/json',
                    body: await response.text()});
            }
            if (url.origin !== origin) return route.abort();
            if (url.pathname === '/assets/js/vendor/firebase-runtime.js') {
                return route.fulfill({contentType: 'text/javascript', body: outputFiles[0].text});
            }
            if (url.pathname === '/assets/js/firebase-config.js') {
                return route.fulfill({contentType: 'text/javascript', body: `
                    import {initializeApp, getAuth, initializeFirestore, getFunctions, getStorage,
                        connectAuthEmulator, connectFirestoreEmulator, connectFunctionsEmulator,
                        signInWithEmailAndPassword} from '/assets/js/vendor/firebase-runtime.js';
                    const app = initializeApp({apiKey: 'demo-key', projectId: ${JSON.stringify(project)},
                        storageBucket: ${JSON.stringify(project + '.appspot.com')}});
                    export const auth = getAuth(app), storage = getStorage(app);
                    export const db = initializeFirestore(app, {experimentalForceLongPolling: true,
                        experimentalLongPollingOptions: {timeoutSeconds: 5}});
                    export const functions = getFunctions(app, 'europe-west1');
                    export const vaultUnlockFunctions = functions;
                    connectAuthEmulator(auth, ${JSON.stringify(origin)}, {disableWarnings: true});
                    connectFirestoreEmulator(db, '127.0.0.1', 4188);
                    connectFunctionsEmulator(functions, '127.0.0.1', 5001);
                    export const getMessagingInstance = async () => null;
                    export const signInFixture = (email, password) => signInWithEmailAndPassword(auth, email, password);
                `});
            }
            if (url.pathname === '/signin-fixture') return route.fulfill({contentType: 'text/html', body: '<!doctype html>'});
            const asset = resolve(root, '.' + url.pathname);
            if (!asset.startsWith(root + sep)) return route.abort();
            return route.fulfill({path: asset});
        });
        const page = await context.newPage();
        await page.goto(origin + '/signin-fixture');
        await page.evaluate(async ({email, password}) => {
            const {signInFixture} = await import('/assets/js/firebase-config.js?v=1.2.301');
            await signInFixture(email, password);
        }, {email, password});
        const startup = [];
        const record = message => {
            if (startup.length < 24) startup.push(message);
        };
        const assetName = url => {
            const {origin: requestOrigin, pathname} = new URL(url);
            if (requestOrigin !== origin) return requestOrigin;
            if (pathname.startsWith('/assets/') || /^\/[a-z_]+\.html$/.test(pathname)) return pathname;
            return '(fixture request)';
        };
        page.on('pageerror', error => record(`Page error: ${error.message.replaceAll(email, '[test account]')}`));
        page.on('requestfailed', request => record(`Request failed: ${assetName(request.url())} ${request.failure()?.errorText}`));
        page.on('response', response => {
            if (response.status() >= 400) record(`HTTP ${response.status()}: ${assetName(response.url())}`);
        });
        await page.goto(origin + '/app.html?route=/home_page.html');
        try {
            await page.getByPlaceholder('Secret Key', {exact: true}).fill(secretKey, {timeout: 20000});
        } catch (error) {
            assert.fail(`Secret Key prompt missing at ${assetName(page.url())}; unlock reads: ${unlockReads}. ` +
                `Startup: ${startup.join(' | ') || 'no browser errors'}. ${error.name}`);
        }
        await page.locator('#modal-confirm-btn').click();
        await page.locator('#protocol-input-modal.active').waitFor({state: 'hidden'});
        await page.waitForFunction(() => {
            const frame = document.querySelector('#vault-frame');
            return frame?.style.visibility === 'visible' && !frame.inert;
        }, undefined, {timeout: 20000});
        assert.ok(unlockReads > 0);
    } finally {
        await browser?.close();
        if (previousPolicy.exists) await policy.set(previousPolicy.data());
        else await policy.delete();
    }
}

async function signIn() {
    const response = await fetch(`${authBase}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key`, {
        method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({email, password, returnSecureToken: true})});
    const body = await response.json();
    assert.equal(response.ok, true, JSON.stringify(body));
    return body;
}
async function callable(name, idToken, data = {}) {
    const response = await fetch(`${functionsBase}/${name}`, {method: 'POST',
        headers: {'content-type': 'application/json', 'x-firebase-appcheck': attestation,
            ...(idToken ? {authorization: `Bearer ${idToken}`} : {})},
        body: JSON.stringify({data})});
    const body = await response.json().catch(() => ({}));
    return {status: response.status, result: body.result, error: body.error};
}
// Attestazione App Check accettata dall'emulatore (come in test-vault-account-functions-emulator.mjs).
const attestation = [Buffer.from('{"alg":"none"}').toString('base64url'),
    Buffer.from(JSON.stringify({sub: project})).toString('base64url'), ''].join('.');
const revokedError = outcome => outcome.error?.status === 'UNAUTHENTICATED' && outcome.error?.details?.reason === 'session-revoked';
async function readOwnProfile(idToken) {
    const response = await fetch(`${firestoreBase}/users/${uid}`, {headers: {authorization: `Bearer ${idToken}`}});
    await response.arrayBuffer();
    return response.status;
}
const secretKeyModule = await readFile(new URL('../Frontend/public/assets/js/modules/core/vault-secret-key.js', import.meta.url), 'utf8');
const {generateSecretKey, wrapVaultKeyWithSecretKey, unlockVaultFromServer} =
    await import(`data:text/javascript,${encodeURIComponent(secretKeyModule)}`);
const vaultRef = db.doc(`vaultEnvelopes/${uid}`);
const revocation = async () => (await db.collection('sessionRevocations').doc(uid).get()).data();

let clientRevoked, clientOther;
try {
    await auth.createUser({uid, email, password, emailVerified: true});
    await db.doc(`users/${uid}`).set({email, passwordPolicyVersion: 1});

    const secretKey = generateSecretKey();
    const vaultKey = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64');
    const envelope = await wrapVaultKeyWithSecretKey(vaultKey, secretKey, uid);
    await vaultRef.set({schemaVersion: 1, generation: 1, unlockMode: 'secret-key',
        secretKeyEnvelopeGeneration: 1, secretKeyEnvelope: envelope});
    async function readUnlockState(idToken) {
        const response = await callable('readVaultUnlockState', idToken);
        if (revokedError(response)) throw new Error('SESSION_REVOKED');
        assert.equal(response.status, 200);
        return response.result;
    }
    const unlock = idToken => unlockVaultFromServer({
        uid,
        readUnlockState: () => readUnlockState(idToken),
        assertCurrent() {},
        readSecretKey: async () => secretKey,
        unlockLegacy: () => assert.fail('Secret Key Vault entered legacy unlock'),
    });

    // 1. Prima della revoca: callable protetta raggiungibile (errore di dati, non di sessione), profilo leggibile.
    const first = await signIn();
    const before = await callable('applyPrivateQrSelection', first.idToken, {});
    assert.equal(revokedError(before), false, JSON.stringify(before));
    step('prima della revoca la callable protetta non è respinta per sessione', before.error?.status || before.status);
    assert.equal(await readOwnProfile(first.idToken), 200);
    step('prima della revoca il profilo è leggibile');
    assert.equal(await unlock(first.idToken), vaultKey);

    // 2. Due client sintetici dello stesso utente; il primo ha una scrittura in attesa, offline.
    clientRevoked = initializeApp({apiKey: 'demo-key', projectId: project}, 'client-revocato');
    connectAuthEmulator(getAuth(clientRevoked), authBase, {disableWarnings: true});
    const revokedDb = initializeFirestore(clientRevoked, {});
    connectFirestoreEmulator(revokedDb, '127.0.0.1', 8080);
    await signInWithEmailAndPassword(getAuth(clientRevoked), email, password);
    await disableNetwork(revokedDb);
    const pendingRef = doc(revokedDb, 'users', uid, 'settings', 'pending-write');
    let writeOutcome = 'pending';
    const pendingWrite = setDoc(pendingRef, {value: 'scrittura-in-attesa'}).then(() => {writeOutcome = 'accepted';},
        error => {writeOutcome = error?.code || 'rejected';});
    const localBefore = (await getDocFromCache(pendingRef)).exists();
    assert.equal(localBefore, true);
    step('il client revocando ha una scrittura in attesa e la copia locale');

    // 3. Revoca reale da un secondo login (altro dispositivo).
    await sleep(1100);
    const second = await signIn();
    // Il confine di Firebase è in secondi e lo stesso secondo del login resta valido (come
    // checkRevoked): si attende il secondo successivo, così la sessione che revoca è sempre
    // anteriore al confine e il passo 4 non dipende dall'istante della CI.
    await sleep(1100);
    const revoke = await callable('revokeAllSessions', second.idToken);
    assert.equal(revoke.status, 200, JSON.stringify(revoke));
    assert.deepEqual(revoke.result, {ok: true, alreadyRevoked: false});
    const saved = await revocation();
    assert.ok(Number.isSafeInteger(saved?.validAfterSeconds));
    const userRecord = await auth.getUser(uid);
    assert.equal(saved.validAfterSeconds, Math.floor(Date.parse(userRecord.tokensValidAfterTime) / 1000));
    assert.ok(JSON.parse(Buffer.from(second.idToken.split('.')[1], 'base64url')).auth_time < saved.validAfterSeconds,
        'la sessione che revoca precede il confine');
    step('revokeAllSessions reale: confine salvato uguale a tokensValidAfterTime', saved.validAfterSeconds);

    // 4. Idempotenza: un nuovo tentativo dalla sessione revocata non rinnova la revoca.
    const retry = await callable('revokeAllSessions', second.idToken);
    assert.deepEqual(retry.result, {ok: true, alreadyRevoked: true});
    assert.equal((await revocation()).validAfterSeconds, saved.validAfterSeconds);
    assert.equal((await auth.getUser(uid)).tokensValidAfterTime, userRecord.tokensValidAfterTime);
    step('nuovo tentativo dalla sessione revocata: «già revocata», confine e Auth invariati');

    // 5. Token precedente respinto: callable protetta e lettura Firestore.
    const after = await callable('applyPrivateQrSelection', first.idToken, {});
    assert.equal(revokedError(after), true, JSON.stringify(after));
    step('callable protetta con token precedente: unauthenticated / session-revoked');
    await assert.rejects(unlock(first.idToken), /SESSION_REVOKED/);
    assert.equal(await readOwnProfile(first.idToken), 403);
    step('lettura Firestore con token precedente: 403');

    // 6. Il recupero MFA conserva il proprio flusso anche con una sessione revocata.
    const mfa = await callable('recoverMfaWithCode', first.idToken, {email: '', recoveryCode: ''});
    assert.equal(revokedError(mfa), false, JSON.stringify(mfa));
    assert.equal(mfa.error?.status, 'INVALID_ARGUMENT', JSON.stringify(mfa));
    step('recupero MFA con sessione revocata: proprio controllo dei dati, nessun blocco di sessione');

    // 7. Ritorno online del client revocato: la scrittura in attesa non raggiunge il server.
    await enableNetwork(revokedDb);
    for (let i = 0; i < 100 && writeOutcome === 'pending'; i++) await sleep(100);
    await pendingWrite;
    assert.equal(writeOutcome, 'permission-denied');
    assert.equal((await db.doc(`users/${uid}/settings/pending-write`).get()).exists, false);
    step('al ritorno online la scrittura in attesa è respinta (permission-denied) e il server non la contiene');
    let localAfter;
    try {localAfter = (await getDocFromCache(pendingRef)).exists();} catch {localAfter = false;}
    assert.equal(localAfter, false);
    step('la copia locale della scrittura respinta viene annullata dal SDK');

    // 8. Nuovo login: tutto di nuovo accettato.
    await sleep(1100);
    const fresh = await signIn();
    const renewed = await callable('applyPrivateQrSelection', fresh.idToken, {});
    assert.equal(revokedError(renewed), false, JSON.stringify(renewed));
    assert.equal(await readOwnProfile(fresh.idToken), 200);
    assert.equal(await unlock(fresh.idToken), vaultKey);
    await verifyBrowserUnlock({readUnlockState: () => readUnlockState(fresh.idToken), secretKey, vaultKey});
    step('sblocco Secret Key dal dialogo del browser dopo la revoca e un nuovo login');
    await db.doc(`users/${uid}`).set({passwordPolicyVersion: 1,
        settings: {language: 'it', firstConfiguration: {version: 1, completed: true}}}, {merge: true});
    await verifyAppEntry({secretKey});
    step('sblocco Secret Key da app.html con Firebase in emulatore');
    step('nuovo login: callable e lettura accettate');

    // 9. Un altro client dello stesso utente, aperto dopo la revoca, lavora normalmente.
    clientOther = initializeApp({apiKey: 'demo-key', projectId: project}, 'client-nuovo');
    connectAuthEmulator(getAuth(clientOther), authBase, {disableWarnings: true});
    const otherDb = initializeFirestore(clientOther, {});
    connectFirestoreEmulator(otherDb, '127.0.0.1', 8080);
    await signInWithEmailAndPassword(getAuth(clientOther), email, password);
    await setDoc(doc(otherDb, 'users', uid, 'settings', 'after-login'), {value: 1});
    assert.equal((await db.doc(`users/${uid}/settings/after-login`).get()).exists, true);
    step('client aperto dopo la revoca: la scrittura raggiunge il server');
    console.log(`REVOCATION COLLAUDO: ${results.length} passi verdi`);
} finally {
    for (const client of [clientRevoked, clientOther]) if (client) await deleteApp(client).catch(() => {});
    await db.recursiveDelete(db.doc(`users/${uid}`)).catch(() => {});
    await db.doc(`sessionRevocations/${uid}`).delete().catch(() => {});
    await vaultRef.delete().catch(() => {});
    await auth.deleteUser(uid).catch(() => {});
    await deleteAdminApp(admin);
}
