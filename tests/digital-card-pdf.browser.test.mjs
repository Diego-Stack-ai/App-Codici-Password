import test, {before, after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile, writeFile, mkdtemp, rm} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {deflateSync} from 'node:zlib';
import {chromium, devices} from 'playwright';
import {PDFDocument, PDFName} from 'pdf-lib';
import {extractPdfText} from './pdf-text.mjs';

// Collaudo browser del pannello PDF della Tessera digitale (issue #379), con dati sintetici.
// Reali: pannello, modello, azioni PDF condivise con la scheda aziendale, bundle pdf-lib,
// font, codifica della foto, DOM helpers. Sostituiti: Firebase, stato di sblocco, ponte del
// frame Vault e cataloghi (che restituiscono la chiave). Nessuna rete esterna.
const publicRoot = path.resolve(import.meta.dirname, '../Frontend/public');
const origin = 'http://127.0.0.1:41742';
const PHOTO_URL = 'https://firebasestorage.googleapis.com/v0/b/appcodici-password.firebasestorage.app/o/users%2Fsynthetic%2Favatar_1?alt=media';
// PNG sintetico 16x16 (rosso) costruito qui, senza file binari nel repository.
const crcTable = Array.from({length: 256}, (_, n) => {let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0;});
const crc = bytes => {let c = 0xffffffff; for (const byte of bytes) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0;};
const chunk = (type, data) => {const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc(body), body.length + 4); return out;};
const header = Buffer.alloc(13); header.writeUInt32BE(16, 0); header.writeUInt32BE(16, 4); header[8] = 8; header[9] = 2;
const raster = Buffer.concat(Array.from({length: 16}, () => Buffer.from([0, ...Array.from({length: 16}, () => [200, 30, 30]).flat()])));
const PNG = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(raster)), chunk('IEND', Buffer.alloc(0))]);
const externalRequests = [];
let browser;

const stubs = {
    '/assets/js/firebase-config.js': `export const auth = {get currentUser() {return window.__card.user;}};`,
    '/assets/js/vendor/firebase-runtime.js': `export function onAuthStateChanged(_auth, callback) {window.__card.authCallback = callback; return () => {};}`,
    // ensureVaultKeyMaterial imita lo sblocco normale: nella cornice rinnova lo stato locale del figlio;
    // con la Vault davvero bloccata e lo sblocco annullato fallisce come il modale annullato.
    '/assets/js/modules/core/security-manager.js': `export function isVaultUnlocked() {return window.__card.unlocked;}
export async function ensureVaultKeyMaterial() {window.__card.ensures++;
    if (window.__card.vaultLocked) throw Error('Chiave di crittografia non fornita.');
    window.__card.unlocked = true; return 'material';}`,
    '/assets/js/modules/core/vault-frame-client.js': `export function executeFrameNativeAction(target, action) {
        window.__card.native.push(target.scope); return action(target.snapshotBytes);}`,
    '/assets/js/translations.js': `export function t(key) {return key;}`
};
const page = `<!doctype html><meta charset="utf-8"><body><div id="root"></div><script type="module">
  window.__card = {user: {uid: 'synthetic'}, unlocked: true, vaultLocked: false, ensures: 0, native: [], shares: [], authCallback: null};
  const params = new URLSearchParams(location.search);
  if (params.get('share') === 'yes') {
    navigator.canShare = data => Array.isArray(data?.files) && data.files[0]?.type === 'application/pdf';
    navigator.share = async data => {window.__card.shares.push({name: data.files[0].name, title: data.title, size: data.files[0].size,
      activation: navigator.userActivation?.isActive ?? null});
      if (params.get('cancel') === 'yes') throw new DOMException('cancel', 'AbortError');
      if (params.get('shareFail') === 'yes') throw new DOMException('denied', 'NotAllowedError');};
  } else {navigator.canShare = undefined; navigator.share = undefined;}
  const photo = params.get('photo') === 'yes';
  const source = {userData: {nome: 'Mario', cognome: 'Rossi', photoURL: '${PHOTO_URL}',
      documenti: [{type: 'Codice Fiscale', cf_value: 'RSSMRA80B01G224X'}]},
    inclusions: {photo, nome: true, cf: params.get('cf') === 'yes', emails: ['e1']},
    options: {contactEmails: [{id: 'e1', address: 'mario@example.invalid'}, {id: 'e2', address: 'esclusa@example.invalid'}],
      customFields: [{label: 'PIN', type: 'text', value: 'SEGRETO-PIN', includeInQr: true, sensitivity: 'secret'}]}};
  const {mountDigitalCardPdf} = await import('/assets/js/modules/privato/digital-card-pdf.js');
  window.__card.dispose = mountDigitalCardPdf(document.getElementById('root'), {getSource: () => source});
  window.__card.ready = true;
</script>`;

before(async () => {
    browser = await chromium.launch({headless: true, ...(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH}
        : existsSync(chromium.executablePath()) ? {} : {channel: 'chrome'})});
});
after(async () => {await browser?.close();});

async function open({share = false, photo = false, cf = false, cancel = false, photoFails = false, phone = false, shareFail = false} = {}) {
    const context = await browser.newContext({acceptDownloads: true, ...(phone ? devices['iPhone 13'] : {})});
    const tab = await context.newPage(), errors = [];
    tab.on('pageerror', error => errors.push(error.message));
    await context.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.href.startsWith('https://firebasestorage.googleapis.com/')) {
            if (photoFails) return route.fulfill({status: 404, body: ''});
            return route.fulfill({status: 200, contentType: 'image/png', body: PNG, headers: {'access-control-allow-origin': '*'}});
        }
        if (url.origin !== origin) {externalRequests.push(url.href); return route.abort();}
        if (url.pathname === '/card.html') return route.fulfill({contentType: 'text/html', body: page});
        if (stubs[url.pathname]) return route.fulfill({contentType: 'text/javascript', body: stubs[url.pathname]});
        const file = path.join(publicRoot, url.pathname);
        if (!file.startsWith(publicRoot) || !existsSync(file)) return route.fulfill({status: 404, body: ''});
        const type = file.endsWith('.js') ? 'text/javascript' : file.endsWith('.ttf') ? 'font/ttf' : 'application/octet-stream';
        return route.fulfill({contentType: type, body: await readFile(file)});
    });
    const query = new URLSearchParams({share: share ? 'yes' : 'no', photo: photo ? 'yes' : 'no', cf: cf ? 'yes' : 'no', cancel: cancel ? 'yes' : 'no', shareFail: shareFail ? 'yes' : 'no'});
    await tab.goto(`${origin}/card.html?${query}`);
    await tab.waitForFunction(() => window.__card?.ready === true);
    return {context, tab, errors};
}
const status = tab => tab.locator('[data-digital-card-pdf] [role=status]').textContent();
const button = (tab, key) => tab.locator('[data-digital-card-pdf] button', {hasText: key});
async function prepare(tab, expected) {
    await button(tab, 'digital_card_pdf_prepare').click();
    await tab.waitForFunction(value => document.querySelector('[data-digital-card-pdf] [role=status]')?.textContent === value, expected, {timeout: 15000})
        .catch(async error => {throw Error(`${error.message}; status: ${await status(tab)}`);});
}
async function downloaded(tab) {
    const [download] = await Promise.all([tab.waitForEvent('download'), button(tab, 'digital_card_pdf_download').click()]);
    assert.equal(download.suggestedFilename(), 'tessera-digitale.pdf');
    const dir = await mkdtemp(path.join(tmpdir(), 'tessera-browser-')), file = path.join(dir, 'card.pdf');
    try {
        await download.saveAs(file); const bytes = await readFile(file);
        return {bytes, text: await extractPdfText(bytes)};
    } finally {await rm(dir, {recursive: true, force: true});}
}
const imageCount = pdf => pdf.context.enumerateIndirectObjects().filter(([, object]) => object?.dict?.get?.(PDFName.of('Subtype')) === PDFName.of('Image')).length;

test('without file sharing the PDF is prepared and downloaded, share stays disabled', async () => {
    const {context, tab, errors} = await open();
    try {
        assert.equal(await button(tab, 'digital_card_pdf_download').isDisabled(), true);
        await prepare(tab, 'digital_card_pdf_ready_download');
        assert.equal(await button(tab, 'digital_card_pdf_share').isDisabled(), true);
        const {bytes, text} = await downloaded(tab), pdf = await PDFDocument.load(bytes);
        assert.equal(pdf.getTitle(), 'Tessera digitale'); assert.equal(imageCount(pdf), 0);
        assert.match(text, /Mario Rossi/); assert.match(text, /mario@example\.invalid/);
        for (const absent of ['RSSMRA80B01G224X', 'esclusa@example', 'SEGRETO-PIN']) assert.doesNotMatch(text, new RegExp(absent), absent);
        assert.deepEqual(await tab.evaluate(() => window.__card.native), ['profile-pdf']);
        assert.deepEqual(errors, []);
    } finally {await context.close();}
});

test('with photo and fiscal code selected the PDF embeds the photo and the code', async () => {
    const {context, tab, errors} = await open({photo: true, cf: true});
    try {
        await prepare(tab, 'digital_card_pdf_ready_download');
        const {bytes, text} = await downloaded(tab), pdf = await PDFDocument.load(bytes);
        assert.equal(imageCount(pdf), 1); assert.match(text, /RSSMRA80B01G224X/); assert.doesNotMatch(text, /SEGRETO-PIN/);
        assert.deepEqual(errors, []);
    } finally {await context.close();}
});

test('an unavailable photo is reported and no PDF is offered', async () => {
    const {context, tab} = await open({photo: true, photoFails: true});
    try {
        await prepare(tab, 'digital_card_pdf_photo_error');
        assert.equal(await button(tab, 'digital_card_pdf_download').isDisabled(), true);
        assert.equal(await button(tab, 'digital_card_pdf_share').isDisabled(), true);
    } finally {await context.close();}
});

test('native share receives the PDF file inside the click gesture, download stays available', async () => {
    const {context, tab, errors} = await open({share: true});
    try {
        await prepare(tab, 'digital_card_pdf_ready_share');
        await button(tab, 'digital_card_pdf_share').click();
        await tab.waitForFunction(() => window.__card.shares.length === 1);
        const [shared] = await tab.evaluate(() => window.__card.shares);
        assert.equal(shared.name, 'tessera-digitale.pdf'); assert.equal(shared.title, 'Tessera digitale'); assert.ok(shared.size > 1000);
        // La chiamata a navigator.share avviene mentre l'attivazione del clic è ancora attiva.
        if (shared.activation !== null) assert.equal(shared.activation, true);
        assert.equal(await button(tab, 'digital_card_pdf_download').isDisabled(), false);
        await downloaded(tab);
        assert.deepEqual(errors, []);
    } finally {await context.close();}
});

test('on a phone that shares files only Share is shown, and it offers saving the PDF', async () => {
    const {context, tab, errors} = await open({share: true, phone: true});
    try {
        assert.equal(await button(tab, 'digital_card_pdf_download').isVisible(), false);
        await prepare(tab, 'digital_card_pdf_ready_share_only');
        await button(tab, 'digital_card_pdf_share').tap();
        await tab.waitForFunction(() => window.__card.shares.length === 1);
        assert.equal(await button(tab, 'digital_card_pdf_download').isVisible(), false);
        assert.deepEqual(errors, []);
    } finally {await context.close();}
});

test('on a phone without file sharing Download stays the way to get the PDF', async () => {
    const {context, tab} = await open({phone: true});
    try {
        assert.equal(await button(tab, 'digital_card_pdf_download').isVisible(), true);
        await prepare(tab, 'digital_card_pdf_ready_download');
        await downloaded(tab);
    } finally {await context.close();}
});

test('telefono: se Condividi fallisce, Scarica ricompare e scarica il PDF già preparato', async () => {
    const {context, tab, errors} = await open({share: true, phone: true, shareFail: true});
    try {
        await prepare(tab, 'digital_card_pdf_ready_share_only');
        assert.equal(await button(tab, 'digital_card_pdf_download').isVisible(), false);
        await button(tab, 'digital_card_pdf_share').tap();
        await tab.waitForFunction(() => /^digital_card_pdf_unavailable/.test(document.querySelector('[data-digital-card-pdf] [role=status]')?.textContent || ''));
        assert.equal(await tab.evaluate(() => window.__card.shares.length), 1, 'canShare accetta il file, share rifiuta');
        assert.equal(await button(tab, 'digital_card_pdf_download').isVisible(), true);
        assert.equal(await button(tab, 'digital_card_pdf_download').isDisabled(), false);
        const {bytes, text} = await downloaded(tab);
        assert.ok(bytes.length > 1000); assert.match(text, /Mario Rossi/);
        assert.deepEqual(errors, []);
    } finally {await context.close();}
});

test('telefono: se l’utente annulla il menu di condivisione, Scarica resta nascosto e il PDF resta pronto', async () => {
    const {context, tab} = await open({share: true, phone: true, cancel: true});
    try {
        await prepare(tab, 'digital_card_pdf_ready_share_only');
        await button(tab, 'digital_card_pdf_share').tap();
        await tab.waitForFunction(() => document.querySelector('[data-digital-card-pdf] [role=status]')?.textContent === 'digital_card_pdf_share_cancelled');
        assert.equal(await button(tab, 'digital_card_pdf_download').isVisible(), false);
        assert.equal(await button(tab, 'digital_card_pdf_share').isDisabled(), false, 'si può condividere di nuovo');
    } finally {await context.close();}
});

test('a cancelled share is reported without losing the prepared PDF', async () => {
    const {context, tab} = await open({share: true, cancel: true});
    try {
        await prepare(tab, 'digital_card_pdf_ready_share');
        await button(tab, 'digital_card_pdf_share').click();
        await tab.waitForFunction(() => document.querySelector('[data-digital-card-pdf] [role=status]')?.textContent === 'digital_card_pdf_share_cancelled');
        await downloaded(tab);
    } finally {await context.close();}
});

// Issue #381: nella cornice lo stato di sblocco del documento figlio può non essere valido al tocco
// anche con la Vault aperta nel contenitore. Prepara passa dallo sblocco normale e non rimuove il riquadro.
test('#381: child-local unlock state stale at tap, normal unlock renews it and the PDF is prepared', async () => {
    const {context, tab, errors} = await open();
    try {
        await tab.evaluate(() => {window.__card.unlocked = false;});
        await prepare(tab, 'digital_card_pdf_ready_download');
        assert.equal(await tab.evaluate(() => window.__card.ensures), 1);
        assert.equal(await tab.locator('[data-digital-card-pdf]').count(), 1);
        await downloaded(tab);
        assert.deepEqual(errors, []);
    } finally {await context.close();}
});

test('a really locked vault with unlock cancelled keeps the panel, offers no PDF and explains why', async () => {
    const {context, tab} = await open();
    try {
        await tab.evaluate(() => {window.__card.unlocked = false; window.__card.vaultLocked = true;});
        // Il codice è quello dello sblocco fallito: qui un annullamento senza codice breve (ERR);
        // nella cornice comparirebbe per esempio FRAME_TIMEOUT o FRAME_KEY_DENIED.
        await prepare(tab, 'digital_card_pdf_locked (ERR)');
        assert.equal(await tab.locator('[data-digital-card-pdf]').count(), 1);
        assert.equal(await button(tab, 'digital_card_pdf_download').isDisabled(), true);
        assert.equal(await button(tab, 'digital_card_pdf_share').isDisabled(), true);
    } finally {await context.close();}
});

test('a vault lock after preparing zeroes the PDF and disables download and share', async () => {
    for (const revoke of [
        () => {window.__card.unlocked = false; window.dispatchEvent(new Event('vault-state-changed'));},
        () => window.dispatchEvent(new Event('vault-session-locked'))]) {
        const {context, tab} = await open({share: true});
        try {
            await prepare(tab, 'digital_card_pdf_ready_share');
            await tab.evaluate(revoke);
            assert.equal(await status(tab), 'digital_card_pdf_locked');
            assert.equal(await button(tab, 'digital_card_pdf_download').isDisabled(), true);
            assert.equal(await button(tab, 'digital_card_pdf_share').isDisabled(), true);
            assert.equal(await tab.evaluate(() => window.__card.shares.length), 0);
        } finally {await context.close();}
    }
});

test('a lock between prepare and tap blocks download without removing the panel', async () => {
    const {context, tab} = await open();
    try {
        await prepare(tab, 'digital_card_pdf_ready_download');
        await tab.evaluate(() => {window.__card.unlocked = false;});
        let downloads = 0; tab.on('download', () => downloads++);
        await button(tab, 'digital_card_pdf_download').click();
        await tab.waitForTimeout(300);
        assert.equal(downloads, 0);
        assert.equal(await status(tab), 'digital_card_pdf_locked (CARD_PDF_VAULT_LOCKED)');
        assert.equal(await button(tab, 'digital_card_pdf_download').isDisabled(), true);
    } finally {await context.close();}
});

test('logout, account change and leaving the page remove the panel and the prepared bytes', async () => {
    for (const revoke of [
        () => window.__card.authCallback({uid: 'other'}),
        () => window.dispatchEvent(new Event('private-auth-blocked')),
        () => window.dispatchEvent(new Event('pagehide'))]) {
        const {context, tab} = await open();
        try {
            await prepare(tab, 'digital_card_pdf_ready_download');
            await tab.evaluate(revoke);
            assert.equal(await tab.locator('[data-digital-card-pdf]').count(), 0);
        } finally {await context.close();}
    }
});

test('the collaudo made no external requests', () => {assert.deepEqual(externalRequests, []);});

test('Vault recovery kit confirms and unlocks a record in a fresh browser context', async () => {
    const {context, tab, errors} = await open({phone: true});
    const dir = await mkdtemp(path.join(tmpdir(), 'vault-kit-browser-'));
    try {
        await tab.setContent(`<dialog aria-label="Vault recovery kit">
            <p data-secret-key-kit></p>
            <button type="button" data-secret-key-download data-error-message="PDF unavailable">Download</button>
            <p role="status" data-secret-key-pdf-status></p>
            <button type="button" data-secret-key-continue>Continue</button>
            <button type="button" data-secret-key-cancel>Cancel</button>
            <form><label>Secret Key <input type="password"></label>
                <button type="button" data-secret-key-show aria-pressed="false">Show</button>
                <button type="submit">Confirm</button>
            </form>
        </dialog>`);
        await tab.evaluate(async () => {
            const {enrollWithSecretKeyKit} = await import('/assets/js/modules/core/vault-secret-key-kit-dialog.js');
            const vaultKey = btoa(String.fromCharCode(...new Uint8Array(32).fill(7)));
            window.kitResult = enrollWithSecretKeyKit({vaultKey, uid: 'synthetic-user', dialog: document.querySelector('dialog')});
        });
        const [download] = await Promise.all([
            tab.waitForEvent('download'),
            tab.getByRole('button', {name: 'Download'}).click()
        ]);
        assert.equal(download.suggestedFilename(), 'kit-recupero-vault.pdf');
        const file = path.join(dir, 'kit.pdf');
        await download.saveAs(file);
        const bytes = await readFile(file);
        assert.equal((await PDFDocument.load(bytes)).getPageCount(), 1);
        // The fixed kit uses a standard PDF font and literal ASCII text operators.
        const groupedKey = bytes.toString('ascii').match(/\(([A-Z2-7]{4}(?:-[A-Z2-7]{4}){7})\)\s+Tj/)?.[1];
        assert.ok(groupedKey, 'downloaded kit contains a formatted synthetic key');

        await tab.getByRole('button', {name: 'Continue'}).click();
        assert.equal(await tab.locator('[data-secret-key-kit]').textContent(), '');
        assert.equal(await tab.locator('[data-secret-key-download]').isVisible(), false);
        await tab.getByLabel('Secret Key', {exact: true}).fill(groupedKey);
        await tab.getByRole('button', {name: 'Confirm'}).click();
        const savedVault = await tab.evaluate(async () => {
            const {encrypt} = await import('/assets/js/modules/core/crypto-utils.js');
            const vaultKey = btoa(String.fromCharCode(...new Uint8Array(32).fill(7)));
            return {envelope: await window.kitResult, record: await encrypt('Synthetic vault record', vaultKey)};
        });
        assert.equal(savedVault.envelope.type, 'vault-secret-key-envelope');
        assert.equal(await tab.locator('dialog input').inputValue(), '');
        assert.deepEqual(errors, []);
        await context.close();

        const fresh = await open({phone: true});
        try {
            const recovered = await fresh.tab.evaluate(async ({savedVault, groupedKey}) => {
                const {unlockVaultFromServer} = await import('/assets/js/modules/core/vault-secret-key.js');
                const {decryptRequiredValue} = await import('/assets/js/modules/core/crypto-utils.js');
                const uid = 'synthetic-user';
                const state = {uid, mode: 'secret-key', generation: 1, envelopeGeneration: 1, envelope: savedVault.envelope};
                let legacyCalls = 0;
                let revoked = false;
                let secretPrompts = 0;
                const options = {
                    uid,
                    assertCurrent() {if (revoked) throw new Error('SESSION_REVOKED');},
                    readUnlockState: async () => state,
                    unlockLegacy: async () => {legacyCalls++;}
                };
                const wrongKey = (groupedKey[0] === 'A' ? 'B' : 'A') + groupedKey.slice(1);
                const wrongRejected = await unlockVaultFromServer({...options, readSecretKey: async () => wrongKey})
                    .then(() => false, () => true);
                const key = await unlockVaultFromServer({...options, readSecretKey: async () => groupedKey});
                const revokedDuringRead = await unlockVaultFromServer({
                    ...options,
                    readUnlockState: async () => {revoked = true; return state;},
                    readSecretKey: async () => {secretPrompts++; return groupedKey;}
                }).then(() => false, error => error.message === 'SESSION_REVOKED');
                return {wrongRejected, revokedDuringRead, secretPrompts, legacyCalls,
                    value: await decryptRequiredValue(savedVault.record, key)};
            }, {savedVault, groupedKey});
            assert.deepEqual(recovered, {wrongRejected: true, revokedDuringRead: true, secretPrompts: 0, legacyCalls: 0,
                value: 'Synthetic vault record'});
            assert.deepEqual(fresh.errors, []);
        } finally {
            await fresh.context.close();
        }
    } finally {
        await context.close();
        await rm(dir, {recursive: true, force: true});
    }
});
