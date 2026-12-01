import {auth} from '../../firebase-config.js?v=1.2.301';
import {onAuthStateChanged} from '/assets/js/vendor/firebase-runtime.js';
import {isVaultUnlocked, ensureVaultKeyMaterial} from '../core/security-manager.js';
import {executeFrameNativeAction} from '../core/vault-frame-client.js';
import {createCompanyPdfActions} from '../azienda/pdf/company-summary-browser.js';
import {loadContactPhoto, encodeContactPhoto} from '../shared/contact-card-photo.js';
import {buildProfilePdfModel, isProfilePdfPhotoSelected, PROFILE_PDF_GROUPS, PROFILE_PDF_DEFAULTS} from './digital-card-pdf-model.js';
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
    // Stessa struttura della Scheda PDF aziendale (company-summary-view.js): titolo, descrizione,
    // «Dati da includere», pulsanti, anteprima dei dati inclusi e stato.
    const prepare = createElement('button', {type: 'button', className: 'company-profile-action', textContent: t('digital_card_pdf_prepare')});
    const save = createElement('button', {type: 'button', className: 'company-profile-action', textContent: t('digital_card_pdf_download'), disabled: true});
    const send = createElement('button', {type: 'button', className: 'company-profile-action', textContent: t('digital_card_pdf_share'), disabled: true});
    const status = createElement('p', {className: 'company-pdf-status', role: 'status'});
    const preview = createElement('div', {className: 'company-pdf-preview', 'data-profile-pdf-preview': 'true'});
    const inputs = PROFILE_PDF_GROUPS.map(key => ({key, input: createElement('input', {type: 'checkbox', checked: PROFILE_PDF_DEFAULTS[key] === true, 'data-pdf-group': key})}));
    const choices = createElement('fieldset', {className: 'company-pdf-choices'}, [
        createElement('legend', {textContent: t('profile_pdf_legend')}),
        ...inputs.map(({key, input}) => createElement('label', {}, [input, createElement('span', {textContent: t(`profile_pdf_group_${key}`)})]))
    ]);
    const host = createElement('section', {className: 'company-pdf-card form-card', 'data-digital-card-pdf': 'true'}, [
        createElement('h2', {className: 'form-section-title', textContent: t('profile_pdf_title')}),
        createElement('p', {className: 'company-pdf-description', textContent: t('profile_pdf_description')}),
        choices,
        createElement('div', {className: 'company-pdf-actions'}, [prepare, save, send]),
        preview,
        status
    ]);
    const clearPreview = () => {for (const node of preview.querySelectorAll('h3, dt, dd')) node.textContent = ''; preview.replaceChildren();};
    // Il ripiego su Scarica vale per il singolo PDF: azzerato il PDF, la visibilità torna quella
    // decisa per il dispositivo (riesame Codex sulla #387, commento 7305984224 nella #381).
    const clear = () => {bytes?.fill(0); bytes = null; save.disabled = send.disabled = true; save.hidden = shareOnly; clearPreview();};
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
        attempt++; clear(); prepare.disabled = choices.disabled = false; busy = false; show('digital_card_pdf_locked');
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
        busy = true; prepare.disabled = choices.disabled = true; clear(); show('digital_card_pdf_preparing');
        let generated;
        try {
            checkIdentity();
            // Sblocco normale: nella cornice richiede di nuovo la chiave al contenitore.
            try {await ensureUnlocked();} catch (error) {live(); checkIdentity(); if (!isUnlocked()) throw Object.assign(Error('CARD_PDF_VAULT_LOCKED'), {cause: error});}
            live(); check();
            const {userData, options} = getSource();
            const groups = Object.fromEntries(inputs.map(({key, input}) => [key, input.checked]));
            let photo = null;
            if (isProfilePdfPhotoSelected(userData, groups)) {
                try {photo = await encodePhoto(await loadPhoto(userData.photoURL));} catch {throw Error('CARD_PDF_PHOTO');}
                live(); check();
            }
            const labels = Object.fromEntries(PROFILE_PDF_GROUPS.map(key => [key, t(`profile_pdf_group_${key}`)]));
            const {model, sections} = buildProfilePdfModel(userData, groups, options, photo, labels);
            generated = await actions.generate(model); live(); check();
            if (!(generated instanceof Uint8Array) || !generated.length || generated.length > 10000000) throw Error('INVALID_PDF');
            bytes = generated; generated = null;
            for (const section of sections) {
                preview.append(createElement('h3', {textContent: section.title}),
                    createElement('dl', {}, section.rows.flatMap(row => [createElement('dt', {textContent: row.label}), createElement('dd', {textContent: row.value})])));
            }
            send.disabled = !actions.canShare(bytes);
            // Visibilità rivalutata a ogni nuovo PDF: Scarica ricompare solo se la condivisione
            // non accetta questo file.
            save.hidden = shareOnly && !send.disabled;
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
            if (!disposed && current === attempt) prepare.disabled = choices.disabled = false;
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
    // Come nella scheda aziendale: cambiare i dati inclusi azzera il PDF preparato.
    for (const {input} of inputs) input.addEventListener('change', () => {
        if (disposed || busy) return; clear(); show('profile_pdf_selection_changed');
    }, {signal: abort.signal});
    save.addEventListener('click', () => act(actions.download), {signal: abort.signal});
    send.addEventListener('click', () => act(actions.share), {signal: abort.signal});
    if (!uid) {dispose(); return dispose;}
    root.append(host);
    return dispose;
}
