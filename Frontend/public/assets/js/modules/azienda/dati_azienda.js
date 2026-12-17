import { utilityCard } from '../privato/profilo-modal.js';
import { readErrorMessage } from '../shared/read-error-message.js';
import { buildCompanyVCard as buildVCard } from './company-vcard.js';
import { companyAccountReferences } from './company-profile-model.js';
import { initCompanyProfile, companyAccountActions, copyButton } from './company-profile-ui.js';
import { decryptRequiredValue } from '../core/crypto-utils.js';
/**
 * DATI AZIENDA MODULE (V5.0 ADAPTER)
 * Visualizzazione dettagliata anagrafica aziendale, QR vCard, sedi e allegati.
 * - Entry Point: initDatiAzienda(user)
 */

import { auth, db } from '../../firebase-config.js?v=1.2.307';
import { doc, updateDoc, runTransaction, deleteField } from "/assets/js/vendor/firebase-runtime.js";
import { createElement, setChildren, clearElement } from '../../dom-utils.js';
import { showToast, showConfirmModal } from '../../ui-core-v129.js';
import { t } from '../../translations.js';
import { logError } from '../../utils.js';
import {getCompany, getCompanyConfirmed} from '../data/vault-repository.js';

import { ensureQRCodeLib, renderQRCode } from '../shared/qr_code_utils.js';
import { encrypt, ensureVaultKeyMaterial, isVaultUnlocked } from '../core/security-manager.js';
import { renderCompanyEmbeddedAttachments } from './dati-azienda-attachments.js';

// --- STATE ---
let currentAziendaId = null;
let currentAziendaData = null;
let currentLocations = [];
let currentVCard = null;       // VCard string per lazy QR zoom
let qrZoomOpener = null;
let refreshAfterWrite = false;
let loadVersion = 0;
let currentUid = null;
let initializationVersion = 0;

// --- INITIALIZATION ---
export async function initDatiAzienda(user) {
    
    if (!user) return;
    currentUid = user.uid;
    initializationVersion++;
    const version = ++loadVersion;

    // Assicura caricamento libreria QR in modo passivo
    await ensureQRCodeLib();
    if (version !== loadVersion) return;

    const params = new URLSearchParams(window.location.search);
    currentAziendaId = params.get('id');
    refreshAfterWrite = params.get('afterWrite') === '1';
    if (!currentAziendaId) {
        window.location.href = 'lista_aziende.html';
        return;
    }

    initProtocolUI();
    setupEventListeners();
    await loadData(user.uid);

    
}

async function initProtocolUI() {
    

    // Footer Right
    // Footer Center Actions
    const fCenter = document.getElementById('footer-center-actions');
    if (fCenter) {
        clearElement(fCenter);
        const editBtn = createElement('button', {
            id: 'footer-btn-edit',
            className: 'btn-fab-action btn-fab-scadenza',
            title: t('edit') || 'Modifica',
            dataset: { label: t('edit_short') || 'Edita' },
            onclick: () => window.location.href = `modifica_azienda.html?id=${currentAziendaId}`
        }, [
            createElement('span', { className: 'material-symbols-outlined notranslate', textContent: 'edit' })
        ]);

        setChildren(fCenter, createElement('div', { className: 'fab-group' }, [editBtn]));
    }
}

function setupEventListeners() {
    document.getElementById('btn-zoom-qr')?.addEventListener('click', event => openQRZoom({opener: event.currentTarget}));
    document.getElementById('btn-close-qr')?.addEventListener('click', closeQRZoom);
    document.getElementById('qr-zoom-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'qr-zoom-modal') closeQRZoom();
    });
    document.getElementById('qr-zoom-modal')?.addEventListener('keydown', event => {
        if (event.key === 'Escape') {event.preventDefault(); event.stopPropagation(); closeQRZoom();}
        if (event.key === 'Tab') {event.preventDefault(); event.stopPropagation(); document.getElementById('btn-close-qr')?.focus();}
    });
    document.addEventListener('focusin', event => {
        const modal = document.getElementById('qr-zoom-modal');
        if (modal?.classList.contains('active') && !modal.contains(event.target)) document.getElementById('btn-close-qr')?.focus();
    });
    const revokeZoom = () => closeQRZoom({restoreFocus: false});
    for (const event of ['pagehide', 'private-auth-blocked', 'vault-session-locked']) window.addEventListener(event, revokeZoom);

    document.getElementById('toggle-referente-btn')?.addEventListener('click', () => {
        const container = document.getElementById('referente-container');
        const chevron = document.getElementById('referente-chevron');
        if (container) {
            const isHidden = container.classList.toggle('hidden');
            if (chevron) chevron.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
        }
    });

    document.getElementById('toggle-allegati-btn')?.addEventListener('click', () => {
        const container = document.getElementById('allegati-container');
        const chevron = document.getElementById('allegati-chevron');
        if (container) {
            const isHidden = container.classList.toggle('hidden');
            if (chevron) chevron.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
        }
    });

    document.getElementById('toggle-fiscal-btn')?.addEventListener('click', () => {
        const container = document.getElementById('fiscal-container');
        const chevron = document.getElementById('fiscal-chevron');
        if (container) {
            const isHidden = container.classList.toggle('hidden');
            if (chevron) chevron.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
        }
    });

    document.getElementById('toggle-email-btn')?.addEventListener('click', () => {
        const container = document.getElementById('email-list-container');
        const chevron = document.getElementById('email-chevron');
        if (container) {
            const isHidden = container.classList.toggle('hidden');
            if (chevron) chevron.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
        }
    });

    document.getElementById('btn-add-email')?.addEventListener('click', (e) => {
        e.stopPropagation();
        window.location.href = `modifica_azienda.html?id=${currentAziendaId}#section-email`;
    });

    document.getElementById('btn-edit-fiscal')?.addEventListener('click', (e) => {
        e.stopPropagation();
        window.location.href = `modifica_azienda.html?id=${currentAziendaId}`;
    });

    // Edit Note
    const btnEditNote = document.getElementById('btn-edit-note');
    const btnCancelNote = document.getElementById('btn-cancel-note');
    const noteView = document.getElementById('note-azienda');
    const noteEdit = document.getElementById('note-azienda-edit');

    btnEditNote?.addEventListener('click', async () => {
        const isEditing = !noteEdit.classList.contains('hidden');
        if (!isEditing) {
            noteEdit.value = noteView.textContent === '-' ? '' : noteView.textContent;
            noteView.classList.add('hidden');
            noteEdit.classList.remove('hidden');
            btnEditNote.textContent = t('save') || 'Salva';
            btnCancelNote?.classList.remove('hidden');
        } else {
            const newNote = noteEdit.value.trim();
            try {
                btnEditNote.disabled = true;
                const key = await ensureVaultKeyMaterial();
                if (!key) throw new Error('Vault bloccato');
                await updateDoc(doc(db, "users", auth.currentUser.uid, "aziende", currentAziendaId), { note: await encrypt(newNote, key) });
                noteView.textContent = newNote || '-';
                showToast(t('success_save'), 'success');
                exitNoteEdit();
            } catch (e) {
                logError("UpdateNote", e);
                showToast(t('error_generic'), 'error');
            } finally {
                btnEditNote.disabled = false;
            }
        }
    });

    btnCancelNote?.addEventListener('click', exitNoteEdit);

    function exitNoteEdit() {
        noteView.classList.remove('hidden');
        noteEdit.classList.add('hidden');
        btnEditNote.textContent = t('edit') || 'Modifica';
        btnCancelNote?.classList.add('hidden');
    }
}

async function loadData(uid, {afterWrite = false} = {}) {
    const version = ++loadVersion;
    const companyId = currentAziendaId;
    const initialization = initializationVersion;
    if (afterWrite) refreshAfterWrite = true;
    const needsRefresh = refreshAfterWrite;
    const confirmed = needsRefresh && navigator.onLine;
    try {
        const company = await (confirmed ? getCompanyConfirmed(uid, companyId) : getCompany(uid, companyId));
        if (version !== loadVersion) return;
        if (company) {
            const data = structuredClone(company);

            const noteButton = document.getElementById('btn-edit-note');
            if (noteButton) noteButton.disabled = false;
            if (data.note) {
                try { data.note = await decryptRequiredValue(data.note, await ensureVaultKeyMaterial()); }
                catch { data.note = 'Nota non disponibile: sblocca il Vault.'; if (version === loadVersion && noteButton) noteButton.disabled = true; }
            }
            if (version !== loadVersion) return;
            currentAziendaData = data;
            populateFields(currentAziendaData);
            handleLogoAndQR(currentAziendaData);
            renderCompanyEmbeddedAttachments(currentAziendaData.allegati,companyId);
            initCompanyProfile(currentAziendaData, companyId, {buildVCard, openQRZoom, reload: () => {
                if (initialization !== initializationVersion || currentAziendaId !== companyId || currentUid !== uid) return;
                return loadData(uid, {afterWrite: true});
            }});
            if (confirmed) {
                const params = new URLSearchParams(window.location.search);
                params.delete('afterWrite');
                const query = params.toString();
                window.history.replaceState(null, '', `${window.location.pathname}${query ? '?' + query : ''}${window.location.hash || ''}`);
                refreshAfterWrite = false;
            } else if (needsRefresh) {
                showToast('Sei offline: i dati visualizzati potrebbero non includere le ultime modifiche. Ricarica quando torni online.', 'warning');
            }
        } else {
            showToast(t('error_not_found'), "error");
        }
    } catch (e) {
        if (version !== loadVersion) return;
        logError("LoadData", e);
        showToast(readErrorMessage(e, needsRefresh ? 'Impossibile aggiornare i dati: ricarica per vedere le ultime modifiche.' : 'Impossibile caricare i dati aziendali. Riprova.'), 'warning');
    }
}

function populateFields(data) {
    const set = (id, val) => {
        const el = document.getElementById(id);
        if (el) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.value = val || '';
            } else {
                el.textContent = val || '-';
            }
        }
    };

    // Aggiorna titolo Header (quello creato da initComponents)
    const hTitle = document.querySelector('.base-header .header-title');
    if (hTitle) {
        hTitle.textContent = data.ragioneSociale || t('company_details');
    }

    set('ragione-sociale', data.ragioneSociale);
    set('company-name-view', data.ragioneSociale);
    set('company-type-view', data.formaGiuridica);
    set('forma-giuridica', data.formaGiuridica);
    set('referente-nome', data.referenteNome);
    set('referente-cognome', data.referenteCognome);
    set('referente-ruolo', data.referenteTitolo);
    set('referente-cellulare', data.referenteCellulare);

    const btnCallRef = document.getElementById('btn-call-referente');
    if (btnCallRef) btnCallRef.href = data.referenteCellulare ? `tel:${data.referenteCellulare}` : '#';

    const btnCallTel = document.getElementById('btn-call-tel');
    if (btnCallTel) btnCallTel.href = data.telefonoAzienda ? `tel:${data.telefonoAzienda}` : '#';

    set('telefono-azienda', data.telefonoAzienda);
    set('fax-azienda', data.faxAzienda);
    set('piva', data.partitaIva);
    set('codice-sdi', data.codiceSDI);
    set('cciaa', data.numeroCCIAA);
    set('note-azienda', data.note);

    if (data.dataIscrizione) {
        const p = data.dataIscrizione.split('-');
        set('data-iscrizione', p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : data.dataIscrizione);
    }

    const refPhoto = document.getElementById('referente-photo');
    const refPlace = document.getElementById('referente-photo-placeholder');
    if (data.referentePhoto && refPhoto) {
        refPhoto.src = data.referentePhoto;
        refPhoto.classList.remove('hidden');
        refPlace?.classList.add('hidden');
    }

    setupLocations(data);

}

function setupLocations(data) {
    currentLocations = [
        { siteId: 'legal', tipo: 'Legale', icon: 'gavel', data: { indirizzo: data.indirizzoSede, civico: data.civicoSede, citta: data.cittaSede, cap: data.capSede, prov: data.provinciaSede } }
    ];
    if (data.altreSedi && Array.isArray(data.altreSedi)) {
        data.altreSedi.forEach((s,index) => {
            currentLocations.push({ siteId:s.id || 'sede-'+index, tipo: (s.tipo || 'Aziendale').replace('Sede ', ''), icon: 'domain', data: s });
        });
    }

    const list = document.getElementById('company-locations-list');
    if (!list) return;
    list.className = 'company-location-list';
    setChildren(list,currentLocations.map(location=>{
        const d=location.data;
        const address=[d.indirizzo,d.civico].filter(Boolean).join(' ');
        const city=[d.cap,d.citta,d.prov||d.provincia].filter(Boolean).join(' ');
        return createElement('article',{className:'form-card'},[
            createElement('div',{className:'profile-contact-header'},[
                createElement('span',{className:'profile-contact-label',textContent:'Sede '+location.tipo}),
                createElement('button',{type:'button',className:'profile-contact-mini company-item-edit',title:'Modifica sede','aria-label':'Modifica sede',onclick:()=>{window.location.href=`modifica_azienda.html?id=${encodeURIComponent(currentAziendaId)}`;}},[createElement('span',{className:'material-symbols-outlined notranslate',textContent:'edit'})])
            ]),
            createElement('div',{className:'data-display-group'},[
                createElement('span',{className:'view-label',textContent:t('address')}),
                createElement('span',{className:'data-value',textContent:address||'Non indicato'})
            ]),
            createElement('div',{className:'data-display-group'},[
                createElement('span',{className:'view-label',textContent:'CAP, città e provincia'}),
                createElement('span',{className:'data-value',textContent:city||'Non indicati'})
            ]),
            locationUtilities(data, location)
        ]);
    }));
}

function locationUtilities(company, location) {
    const uid = currentUid, companyId = currentAziendaId;
    const ref = doc(db, 'users', uid, 'aziende', companyId);
    const box = createElement('div', {className: 'card-utility-list'});
    const ownerActive = () => auth.currentUser?.uid === uid && companyId === currentAziendaId && box.isConnected;
    const reload = () => ownerActive() && loadData(uid, {afterWrite: true});
    const label = createElement('input', {required: true, maxLength: 80, placeholder: 'Tipo di utenza (POD, PDR…)', 'aria-label': 'Tipo di utenza'});
    const code = createElement('input', {required: true, maxLength: 200, placeholder: 'Codice utenza', 'aria-label': 'Codice utenza'});
    const save = createElement('button', {type: 'submit', className: 'company-profile-action', textContent: t('save')});
    const cancel = createElement('button', {type: 'button', className: 'company-profile-action', textContent: t('cancel'),
        onclick: () => { form.reset(); form.classList.add('hidden'); editing = null; }});
    const form = createElement('form', {className: 'utility-editor hidden', autocomplete: 'off'}, [label, code, save, cancel]);
    let editing = null;

    function startEdit(item, clear) {
        if (!ownerActive() || save.disabled) return;
        editing = item;
        label.value = item?.label || '';
        code.value = clear;
        form.classList.remove('hidden');
        label.focus();
    }

    function checkedUtilities(data, item) {
        const items = data.siteUtilities || [];
        const matches = items.filter(entry => entry.id === item.id);
        const fields = ['siteId', 'label', 'value', 'linkedAccountId', 'linkedAccountCompanyId'];
        if (!item.id || matches.length !== 1 || fields.some(field => matches[0][field] !== item[field])) {
            throw new Error('Utenza modificata. Ricarica la pagina.');
        }
        return items;
    }

    async function removeUtility(item) {
        if (!await showConfirmModal(t('confirm_delete_title'), t('confirm_delete_item'), t('delete'), t('cancel'))) return;
        if (!ownerActive()) return;
        try {
            await runTransaction(db, async tx => {
                const data = (await tx.get(ref)).data();
                if (!ownerActive() || !data || data.isArchived) throw new Error();
                const items = checkedUtilities(data, item);
                if (item.linkedAccountId) {
                    const path = item.linkedAccountCompanyId ? ['aziende', item.linkedAccountCompanyId] : [];
                    const target = doc(db, 'users', uid, ...path, 'accounts', item.linkedAccountId);
                    const account = await tx.get(target);
                    if (!ownerActive()) throw new Error();
                    if (account.exists()) {
                        const links = companyAccountReferences(account.data(), {companyId, type: 'utility', id: item.id}, true);
                        tx.update(target, {linkedCompanyProfileFields: links, linkedCompanyProfileField: links[0] || deleteField()});
                    }
                }
                tx.update(ref, {siteUtilities: items.filter(entry => entry.id !== item.id)});
            });
            await reload();
        } catch {
            showToast(t('error_config_save'), 'error');
        }
    }

    for (const item of (company.siteUtilities || []).filter(entry => entry.siteId === location.siteId)) {
        const value = createElement('span', {className: 'data-value', textContent: '…'});
        const copy = copyButton(() => ownerActive() && value.textContent);
        copy.disabled = true;
        const card = utilityCard({
            label: item.label, value, copy,
            edit: {disabled: true, onclick: () => startEdit(item, value.textContent)},
            remove: {onclick: () => removeUtility(item)},
            linked: Boolean(item.linkedAccountId),
            actions: companyAccountActions(item, 'utility', companyId, reload)
        });
        box.append(card);
        ensureVaultKeyMaterial().then(key => decryptRequiredValue(item.value, key)).then(clear => {
            if (!ownerActive()) return;
            value.textContent = clear;
            copy.disabled = false;
            card.querySelector('.btn-edit-section').disabled = false;
        }).catch(() => { value.textContent = 'Utenza non disponibile'; });
    }
    const add = createElement('button', {type: 'button', className: 'btn-upload-trigger profile-add-trigger',
        onclick: () => startEdit(null, '')}, [
        createElement('span', {className: 'material-symbols-outlined notranslate', textContent: 'add_circle'}),
        createElement('span', {textContent: t('add_utility')})
    ]);
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (save.disabled || !ownerActive() || !label.value.trim() || !code.value.trim()) return;
        save.disabled = cancel.disabled = true;
        try {
            const item = {id: crypto.randomUUID(), siteId: location.siteId, label: label.value.trim(),
                value: await encrypt(code.value.trim(), await ensureVaultKeyMaterial())};
            const persistentSiteId = crypto.randomUUID();

            await runTransaction(db,async tx => {
                const companyNow = (await tx.get(ref)).data();
                if (!ownerActive() || !companyNow || companyNow.isArchived) throw Error();
                if (editing) {
                    const updated = checkedUtilities(companyNow, editing);
                    tx.update(ref, {siteUtilities: updated.map(entry => entry.id === editing.id
                        ? {...entry, label: item.label, value: item.value} : entry)});
                    return;
                }
                if (location.siteId !== 'legal') {
                    const sites = companyNow.altreSedi || [];
                    const idx = sites.findIndex((site,index) => (site.id || 'sede-'+index) === location.siteId);
                    if (idx < 0) throw Error();
                    const addressFields = ['tipo','indirizzo','civico','citta','cap','prov','provincia'];
                    if (!sites[idx].id && addressFields.some(field => sites[idx][field] !== location.data[field])) throw Error();
                    if (!sites[idx].id) {
                        item.siteId = persistentSiteId;
                        tx.update(ref,{altreSedi:sites.map((site,index) => index === idx ? {...site,id:persistentSiteId} : site)});
                    }
                }
                tx.update(ref,{siteUtilities:[...(companyNow.siteUtilities || []),item]});
            });
            if (ownerActive()) await loadData(uid,{afterWrite:true});
        } catch {
            showToast(t('error_config_save'), 'error');
        } finally {
            save.disabled = cancel.disabled = false;
        }
    });
    box.append(add, form);
    return box;
}

async function handleLogoAndQR(data) {
    const logoImg = document.getElementById('azienda-logo');
    const logoPlace = document.getElementById('azienda-logo-placeholder');
    if (data.logo && logoImg) {
        logoImg.src = data.logo;
        logoImg.classList.remove('hidden');
        logoPlace?.classList.add('hidden');
    }

    // Costruisce la vCard e la salva per il lazy zoom
    currentVCard = buildVCard(data);

    // Render Preview leggero (88x88 → box 100px con padding 6px) — non blocca il load
    const qrCont = document.getElementById('qrcode-container');
    if (qrCont && currentVCard) {
        // Optimization: Defer rendering (V7.0) to avoid 'load' handler violation
        setTimeout(() => {
            renderQRCode(qrCont, currentVCard, {
                width: 88,
                height: 88,
                colorDark: "#000000",
                colorLight: "#E3F2FD"
            });
        }, 50);
    }
    // Il QR zoom 300x300 viene generato in openQRZoom() alla prima apertura (lazy)
}


function openQRZoom({payload = currentVCard, opener = document.activeElement} = {}) {
    const modal = document.getElementById('qr-zoom-modal');
    if (!modal || !payload || !isVaultUnlocked() || auth.currentUser?.uid !== currentUid) return;
    qrZoomOpener = opener;
    const qrZoom = document.getElementById('qrcode-zoom-container');
    if (qrZoom) {
        clearElement(qrZoom);
        qrZoom.removeAttribute('title');
        renderQRCode(qrZoom, payload, {width: 300, height: 300, colorDark: '#000000', colorLight: '#ffffff'});
    }
    modal.classList.add('active');
    document.getElementById('btn-close-qr')?.focus();
}

function closeQRZoom({restoreFocus = true} = {}) {
    const modal = document.getElementById('qr-zoom-modal');
    if (modal) modal.classList.remove('active');
    const qrZoom = document.getElementById('qrcode-zoom-container');
    if (qrZoom) {clearElement(qrZoom); qrZoom.removeAttribute('title');}
    if (restoreFocus && isVaultUnlocked() && auth.currentUser?.uid === currentUid && qrZoomOpener?.isConnected) qrZoomOpener.focus();
    qrZoomOpener = null;
}

