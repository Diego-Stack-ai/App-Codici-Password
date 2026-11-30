import {auth} from '../../firebase-config.js?v=1.2.300';
import {onAuthStateChanged} from '/assets/js/vendor/firebase-runtime.js';
import {isVaultUnlocked, ensureVaultKeyMaterial} from '../core/security-manager.js';
import {executeFrameNativeAction} from '../core/vault-frame-client.js';
import {createCompanyPdfActions} from '../azienda/pdf/company-summary-browser.js';
import {loadContactPhoto, encodeContactPhoto} from '../shared/contact-card-photo.js';
import {buildDigitalCardPdfModel, isCardPhotoSelected} from './digital-card-pdf-model.js';
import {createElement} from '../../dom-utils.js';
import {t} from '../../translations.js';

// PDF della Tessera digitale: generato sul dispositivo dai soli campi selezionati,
// mai salvato dall'app. Scarica e Condividi invocano l'API nativa nel loro clic,
// senza attese intermedie, come richiesto dall'attivazione utente di Safari.
// Prepara passa dallo sblocco normale (come la scheda aziendale): nella cornice
// della Vault rinnova chiave, permesso e lease del documento figlio (issue #381).
// Un blocco della Vault azzera i byte e disattiva Scarica e Condividi; logout,
// cambio account e uscita dalla pagina rimuovono il riquadro.
export function mountDigitalCardPdf(root, {getSource, events = window, getUser = () => auth.currentUser,
    subscribeAuth = callback => onAuthStateChanged(auth, callback), isUnlocked = isVaultUnlocked,
    ensureUnlocked = () => ensureVaultKeyMaterial(), createActions = createCompanyPdfActions,
    isPhone = () => Boolean(globalThis.matchMedia?.('(pointer: coarse)').matches),
    loadPhoto = loadContactPhoto, encodePhoto = encodeContactPhoto,
    nativeAction = (bytes, action) => executeFrameNativeAction({scope: 'profile-pdf', snapshotBytes: bytes}, action)}) {
    const uid = getUser()?.uid, abort = new AbortController();
    let disposed = false, busy = false, bytes = null, unsubscribe = () => {}, attempt = 0;
    const prepare = createElement('button', {type: 'button', className: 'btn-upload-trigger', textContent: t('digital_card_pdf_prepare')});
    const save = createElement('button', {type: 'button', className: 'btn-upload-trigger', textContent: t('digital_card_pdf_download'), disabled: true});
    const send = createElement('button', {type: 'button', className: 'btn-upload-trigger', textContent: t('digital_card_pdf_share'), disabled: true});
    const status = createElement('p', {className: 'data-value-sub', role: 'status'});
    const host = createElement('section', {className: 'form-card digital-card-pdf', 'data-digital-card-pdf': 'true'}, [
        createElement('h2', {className: 'form-section-title', textContent: t('digital_card_pdf_title')}),
        createElement('p', {className: 'digital-card-warning', textContent: t('digital_card_pdf_description')}),
        createElement('div', {className: 'digital-card-actions'}, [prepare, save, send]),
        status
    ]);
    const clear = () => {bytes?.fill(0); bytes = null; save.disabled = send.disabled = true;};
    const dispose = () => {
        if (disposed) return; disposed = true; attempt++; abort.abort(); unsubscribe(); actions.dispose(); clear(); host.remove();
    };
    const checkIdentity = () => {
        if (disposed || abort.signal.aborted || !uid || getUser()?.uid !== uid) throw Error('CARD_PDF_SESSION_CHANGED');
    };
    const check = () => {checkIdentity(); if (!isUnlocked()) throw Error('CARD_PDF_VAULT_LOCKED');};
    // Codice breve e non sensibile accanto al messaggio, per riconoscere la causa sul dispositivo.
    const code = error => /^[A-Z][A-Z0-9_]{2,39}$/.test(error?.message || '') ? error.message : 'ERR';
    const show = (key, error) => {status.textContent = error ? `${t(key)} (${code(error)})` : t(key);};
    const lockedNow = () => {
        if (disposed) return;
        attempt++; clear(); prepare.disabled = false; busy = false; show('digital_card_pdf_locked');
    };
    const actions = createActions({assertActive: check, nativeAction, fileName: 'tessera-digitale.pdf',
        shareTitle: 'Tessera digitale', generatorName: 'generateDigitalCardPdf'});
    // Sul telefono che condivide file resta solo Condividi, che offre anche «Salva su File»
    // (decisione di Diego del 29/11/2026): Scarica salverebbe senza indicare dove.
    // Dove la condivisione di file manca, resta solo Scarica; sul PC restano entrambi.
    let shareOnly = false;
    try {shareOnly = isPhone() && actions.canShare(new Uint8Array([0x25, 0x50, 0x44, 0x46]));} catch {shareOnly = false;}
    save.hidden = shareOnly;
    events.addEventListener('pagehide', dispose, {signal: abort.signal});
    events.addEventListener('private-auth-blocked', dispose, {signal: abort.signal});
    events.addEventListener('vault-session-locked', lockedNow, {signal: abort.signal});
    events.addEventListener('vault-state-changed', () => {if (!isUnlocked()) lockedNow();}, {signal: abort.signal});
    unsubscribe = subscribeAuth(user => {if (user?.uid !== uid) dispose();});

    const messageFor = error => ({
        CARD_PDF_EMPTY: 'digital_card_pdf_empty',
        CARD_PDF_PHOTO: 'digital_card_pdf_photo_error',
        CARD_PDF_VAULT_LOCKED: 'digital_card_pdf_locked',
        PDF_UNSUPPORTED_CHARACTER: 'digital_card_pdf_unsupported'
    })[error?.message] || 'digital_card_pdf_error';

    prepare.addEventListener('click', () => {void (async () => {
        if (busy || disposed) return;
        const current = ++attempt;
        const live = () => {if (current !== attempt) throw Error('CARD_PDF_SUPERSEDED');};
        busy = true; prepare.disabled = true; clear(); show('digital_card_pdf_preparing');
        let generated;
        try {
            checkIdentity();
            // Sblocco normale: nella cornice richiede di nuovo la chiave al contenitore.
            try {await ensureUnlocked();} catch (error) {live(); checkIdentity(); if (!isUnlocked()) throw Object.assign(Error('CARD_PDF_VAULT_LOCKED'), {cause: error});}
            live(); check();
            const {userData, inclusions, options} = getSource();
            let photo = null;
            if (isCardPhotoSelected(userData, inclusions)) {
                try {photo = await encodePhoto(await loadPhoto(userData.photoURL));} catch {throw Error('CARD_PDF_PHOTO');}
                live(); check();
            }
            const model = buildDigitalCardPdfModel(userData, inclusions, options, photo);
            generated = await actions.generate(model); live(); check();
            if (!(generated instanceof Uint8Array) || !generated.length || generated.length > 10000000) throw Error('INVALID_PDF');
            bytes = generated; generated = null;
            send.disabled = !actions.canShare(bytes);
            // Se la condivisione non accetta questo file, Scarica torna disponibile come ripiego.
            if (send.disabled) save.hidden = false;
            save.disabled = false;
            show(send.disabled ? 'digital_card_pdf_ready_download' : save.hidden ? 'digital_card_pdf_ready_share_only' : 'digital_card_pdf_ready_share');
        } catch (error) {
            generated?.fill?.(0);
            if (!disposed && current === attempt) {
                clear();
                const key = messageFor(error);
                show(key, key === 'digital_card_pdf_error' || key === 'digital_card_pdf_locked' ? (error.cause || error) : null);
            }
        } finally {
            if (current === attempt) busy = false;
            if (!disposed && current === attempt) prepare.disabled = false;
        }
    })();}, {signal: abort.signal});
    const act = action => {
        try {
            check(); if (!bytes) return;
            const prepared = bytes;
            // Nessun await prima dell'API nativa: Safari richiede il gesto di questo clic.
            Promise.resolve(action(bytes)).catch(error => {
                if (disposed) return;
                if (error?.name === 'AbortError') {show('digital_card_pdf_share_cancelled'); return;}
                // Condivisione fallita (non annullata): se il PDF preparato è ancora quello valido,
                // Scarica ricompare come ripiego anche sul telefono (riesame Codex sulla #382).
                if (action === actions.share && bytes && bytes === prepared) {save.hidden = false; save.disabled = false;}
                show('digital_card_pdf_unavailable', error);
            });
        } catch (error) {
            if (disposed) return;
            clear(); show(error?.message === 'CARD_PDF_VAULT_LOCKED' ? 'digital_card_pdf_locked' : 'digital_card_pdf_unavailable', error);
        }
    };
    save.addEventListener('click', () => act(actions.download), {signal: abort.signal});
    send.addEventListener('click', () => act(actions.share), {signal: abort.signal});
    if (!uid) {dispose(); return dispose;}
    root.append(host);
    return dispose;
}
