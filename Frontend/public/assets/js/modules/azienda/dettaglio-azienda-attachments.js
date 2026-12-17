import {block, transfer} from '../shared/shared-attachment-access.js';
import {confirmFrameAction} from '../core/vault-frame-client.js';
/**
 * DETTAGLIO ACCOUNT AZIENDA — ATTACHMENTS MODULE (V1.0)
 * Gestione allegati (upload, visualizzazione, eliminazione) per account aziendali.
 * Estratto da dettaglio_account_azienda.js per ridurre la complessità del modulo principale.
 * Init: initAttachmentModule(ctx)
 */

import { db, storage } from '../../firebase-config.js?v=1.2.307';
import {decideAttachmentContent} from '../shared/attachment-content-policy.mjs';
import { doc, collection, deleteDoc } from "/assets/js/vendor/firebase-runtime.js";
import { ref, deleteObject } from "/assets/js/vendor/firebase-runtime.js";
import { createElement, setChildren, clearElement } from '../../dom-utils.js';
import { showToast, showConfirmModal } from '../../ui-core-v129.js';
import { t } from '../../translations.js';
import { logError } from '../../utils.js';
import {
    MAX_ATTACHMENT_BYTES, createStorageObjectName, decryptAttachmentBytes, encryptAttachmentFile,
    openDecryptedAttachment, openExternalUrl, resolveAccountAttachmentMime, unwrapAttachmentFileKey,
    validateAccountAttachmentFile
} from '../shared/attachment-security.js';
import { ensureVaultKeyMaterial } from '../core/security-manager.js';
import { listCompanyAccountAttachments } from '../data/vault-repository.js';
import {
    decryptReceivedCompanyAttachment, syncCompanyAttachmentAccess, unwrapReceivedAttachmentFileKey
} from '../shared/shared-attachment-access.js';
import {editImageBeforeUpload} from '../shared/image-crop-editor.js';
import {
    attachmentUploadErrorMessage, beginLargeAttachmentUploadFeedback, closeAttachmentSourcePicker,
    selectAttachmentSource
} from '../shared/attachment-source-picker.js';
import {captureCardAttachment as captureGuidedCard} from '../shared/card-attachment-capture.js';

// --- STATE (inizializzato da initAttachmentModule, immutabile per tutta la vita della pagina) ---
let _ownerUid = null;
let _currentUid = null;
let _currentAziendaId = null;
let _currentId = null;
let _account = null;
let _readOnly = false;
let removed = new Set(), visible = [];
let _active = () => true, _version = 0, _confirm = showConfirmModal;
let _previewUrls = [];

function isChunkedAttachment(attachment) {
    return attachment?.encryption?.chunked === true &&
        attachment.encryption?.chunkVersion === 1 &&
        Array.isArray(attachment?.chunks) && attachment.chunks.length > 0;
}

function clearPreviewUrls() {
    _previewUrls.forEach(url => URL.revokeObjectURL(url));
    _previewUrls = [];
}

/**
 * Inizializza il modulo con il contesto dell'account corrente.
 * Va chiamato in initDettaglioAccountAzienda dopo aver impostato lo stato.
 */
export function initAttachmentModule({ ownerUid, currentUid, currentAziendaId, currentId, account,
    readOnly = false, isActive = () => true, signal, confirm: confirmAction = showConfirmModal }) {
    closeAttachmentSourcePicker();
    clearPreviewUrls();
    removed = new Set();
    visible = [];
    _confirm = confirmAction;
    const version = ++_version;
    _active = () => version === _version && !signal?.aborted && isActive();
    _ownerUid = ownerUid;
    _currentUid = currentUid;
    _currentAziendaId = currentAziendaId;
    _currentId = currentId;
    _account = account;
    _readOnly = readOnly;
}

export async function openSourceSelector() {
    if (!_active() || _readOnly) return;
    const source = await selectAttachmentSource();
    if (!_active() || !source) return;
    if (source === 'card') return captureCardAttachment();
    document.getElementById({camera:'input-camera',gallery:'input-gallery',document:'input-file'}[source])?.click();
}

export function closeSourceSelector() {
    closeAttachmentSourcePicker();
    document.body.style.overflow = '';
}

export async function handleFileUpload(input, {initialMode = 'free', skipImageEditor = false} = {}) {
    const active = _active, confirmAction = _confirm;
    if (!active()) return;
    const owner = _ownerUid, company = _currentAziendaId, account = _currentId;
    closeSourceSelector();

    if (_readOnly) {
        if (input) input.value = '';
        showToast('Gli allegati condivisi sono disponibili in sola lettura.', 'warning');
        return;
    }

    let file = input.files[0];
    if (!file) return;
    try { validateAccountAttachmentFile(file); } catch (error) {
        showToast(error.message, 'error');
        input.value = '';
        return;
    }
    const resolvedMime = resolveAccountAttachmentMime(file);
    if (resolvedMime.startsWith('image/') && !skipImageEditor) {
        file = await editImageBeforeUpload(file, {initialMode});
        if (!file || !active()) {input.value = ''; return;}
    }

    // Feedback immediato per mobile
    showToast(`File selezionato: ${file.name}`, 'info');

    // Piccolo delay per permettere alla UI mobile di stabilizzarsi dopo chiusura picker/modal
    await new Promise(r => setTimeout(r, 800));

    if (!active()) return;
    const ok = await confirmAction("CARICA ALLEGATO", `Vuoi caricare il file ${file.name}?`, "Carica", t('cancel') || "Annulla");
    if (!active()) return;
    if (!ok) {
        input.value = '';
        return;
    }

    showToast(file.size > MAX_ATTACHMENT_BYTES ? 'Preparazione video a blocchi…' : 'Caricamento in corso...', 'info');
    let stage = 'chiave';
    const uploadFeedback = file.size > MAX_ATTACHMENT_BYTES
        ? await beginLargeAttachmentUploadFeedback(file)
        : null;

    try {
        const vaultKey = await ensureVaultKeyMaterial();
        if (!active()) return;
        const colRef = collection(db, "users", owner, "aziende", company, "accounts", account, "attachments");
        if (file.size > MAX_ATTACHMENT_BYTES) {
            const attachmentRef = doc(colRef);
            let lastProgress = 0;
            const {encryptAttachmentFileInChunks} = await import('../shared/chunked-attachment-security.js');
            if (!active()) return;
            stage = 'cifratura';
            const encryptedFile = await encryptAttachmentFileInChunks(file, vaultKey, {
                binding: attachmentRef.id,
                onChunk: async chunk => {
                    if (!active()) throw new Error('ATTACHMENT_UPLOAD_ABORTED');
                    const {storagePath}=await block(owner,company,account,attachmentRef.id,'putBlock',chunk.index,chunk.blob,{size:file.size,type:resolvedMime});
                    const progress = Math.floor(chunk.progress * 100);
                    uploadFeedback?.update(progress);
                    if (progress === 100 || progress - lastProgress >= 10) {
                        lastProgress = progress;
                        showToast(`Caricamento video: ${progress}%`, 'info');
                    }
                    return {storagePath};
                }
            });
            if (!active()) throw new Error('ATTACHMENT_UPLOAD_ABORTED');
            stage = 'scheda';
            await block(owner,company,account,attachmentRef.id,'finish',0,null,{size:file.size,type:resolvedMime,name:file.name,chunks:encryptedFile.chunks,encryption:encryptedFile.metadata});
        } else {
            stage = 'cifratura';
            const encryptedFile = await encryptAttachmentFile(file, vaultKey, {mimeType: resolvedMime});
            if (!active()) return;
            stage = 'Storage';
            await transfer(owner,company,account,crypto.randomUUID(),file,encryptedFile,resolvedMime);
        }

        if (!active()) return;
        uploadFeedback?.success();
        showToast("Allegato caricato!", "success");
        stage = 'elenco';
        await loadAttachments();
    } catch (e) {
        if (!active()) return;
        logError("UploadAttachment", failureStage(stage, e));
        uploadFeedback?.fail(e);
        showToast(stage === 'scheda' ? 'File trasferito. Salvataggio nella scheda non confermato.'
            : attachmentUploadErrorMessage(e) + ' · ' + failureStage(stage, e), "error");
    } finally {
        await uploadFeedback?.release();
        input.value = '';
    }
}

export async function captureCardAttachment() {
    closeSourceSelector();
    const askFallback = _confirm;
    const file = await captureGuidedCard({
        fallbackInput: document.getElementById('input-camera'),
        confirmFallback: (...args) => askFallback(...args)
    });
    if (file && _active()) await handleFileUpload({files: [file], value: ''}, {skipImageEditor: true});
}

// One listener per module, always resolve the current detail at resume time.
let listVersion = 0, sharingLoad;
function refreshAttachmentList() {
    if (document.hidden || !navigator.onLine || !_version || _readOnly || !_active()) return;
    if (sharingLoad?.owner === _active) {
        sharingLoad.refresh = true;
        return;
    }
    void loadAttachments({refresh: true});
}
globalThis.window?.addEventListener?.('online', refreshAttachmentList);
globalThis.window?.addEventListener?.('pageshow', refreshAttachmentList);
globalThis.document?.addEventListener?.('visibilitychange', refreshAttachmentList);

export async function loadAttachments({refresh = false, afterDelete = false} = {}) {
    const active = _active;
    if (!active()) return;
    const container = document.getElementById('attachments-list');
    if (!container) return;

    const request = ++listVersion;
    const current = () => request === listVersion && active();
    const hasAcceptedRecipients = Object.values(_account?.sharedWith || {})
        .some(item => item?.status === 'accepted' && item?.uid);
    // Coalesce resume events until the owner has finished sharing this list.
    if (!refresh) sharingLoad = hasAcceptedRecipients ? {owner: active, request} : null;
    let listed = false;
    try {
        const rows = await listCompanyAccountAttachments(
            _ownerUid, _currentAziendaId, _currentId, _readOnly ? _currentUid : ''
        );
        if (!current()) return;
        listed = true;
        const attachments = rows.filter(file => !removed.has(file.id));
        if (refresh && attachments.length && JSON.stringify(attachments) === JSON.stringify(visible)) return;
        if (!refresh && !_readOnly && attachments.length && hasAcceptedRecipients) {
            const vaultKeyMaterial = await ensureVaultKeyMaterial();
            if (!current()) return;
            const outcome = await syncCompanyAttachmentAccess({
                ownerUid: _ownerUid, companyId: _currentAziendaId, accountId: _currentId,
                account: _account, attachments, vaultKeyMaterial
            });
            if (outcome.waiting && current()) {
                showToast('Alcuni destinatari devono aggiornare l’app prima di ricevere gli allegati.', 'info');
            }
        }
        if (!current()) return;
        renderAttachments(attachments, active);
    } catch (e) {
        if (!current()) return;
        if (!listed && !afterDelete) {
            clearPreviewUrls();
            visible = [];
            clearElement(container);
            container.appendChild(createElement('p', {
                role: 'status', textContent: 'Elenco allegati non disponibile. Riapri la scheda per riprovare.'
            }));
        }
        logError("LoadAttachments", e);
    } finally {
        if (sharingLoad?.request === request) {
            const queued = sharingLoad.refresh;
            sharingLoad = null;
            if (queued && current()) refreshAttachmentList();
        }
    }
}

function renderAttachments(rows, active = _active) {
    const container = document.getElementById('attachments-list');
    if (!container) return;

    clearPreviewUrls();
    clearElement(container);

    const list = rows.filter(file => !removed.has(file.id));
    visible = list;
    if (list.length === 0) {
        container.appendChild(createElement('p', {
            className: 'text-[10px] text-white/20 uppercase text-center py-4',
            textContent: t('deadline_attachment_none')
        }));
        return;
    }

    const imagePreviews = [];
    const items = list.map(a => {
        const type = (a.type || "").toLowerCase();
        let icon = 'description';
        let color = 'text-blue-400/40';

        if (type.includes('image')) { icon = 'image'; color = 'text-purple-400/40'; }
        else if (type.includes('video')) { icon = 'movie'; color = 'text-pink-400/40'; }
        else if (type.includes('pdf')) { icon = 'picture_as_pdf'; color = 'text-red-400/40'; }

        const date = a.createdAt?.toDate
            ? a.createdAt.toDate().toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: '2-digit' })
            : '---';
        const size = (a.size / (1024 * 1024)).toFixed(2);

        const preview = decideAttachmentContent(a).kind === 'image' ? createElement('div', {
            className: 'attachment-preview attachment-preview-loading',
            textContent: 'Caricamento anteprima…'
        }) : null;
        if (preview) imagePreviews.push({attachment: a, preview});
        return createElement('div', {
            className: 'attachment-item attachment-item-visible animate-in slide-in-from-left-2'
        }, [
            createElement('div', {
                className: 'attachment-info cursor-pointer',
                onclick: () => { if (active()) openAttachment(a); }
            }, [
                createElement('span', { className: `material-symbols-outlined attachment-icon ${color}`, textContent: icon }),
                createElement('div', { className: 'attachment-meta' }, [
                    createElement('span', { className: 'attachment-name', textContent: a.name }),
                    createElement('span', { className: 'attachment-status', textContent: `${size} MB • ${date}` })
                ])
            ]),
            preview,
            !_readOnly ? createElement('button', {
                type: 'button',
                className: 'btn-delete-attachment',
                onclick: (e) => { e.stopPropagation(); if (active()) deleteAttachment(a); }
            }, [
                createElement('span', { className: 'material-symbols-outlined notranslate', textContent: 'delete' })
            ]) : null
        ]);
    });

    setChildren(container, items);
    imagePreviews.forEach(item => loadVisibleImagePreview(item.attachment, item.preview, active));
}

function failureStage(stage, error) {
    const allowed = stage === 'Storage'
        ? ['functions/permission-denied', 'functions/unauthenticated', 'functions/unavailable', 'functions/deadline-exceeded', 'storage/unauthorized', 'storage/unauthenticated', 'storage/object-not-found',
            'storage/retry-limit-exceeded', 'storage/canceled', 'storage/quota-exceeded']
        : stage === 'scheda' || stage === 'elenco'
            ? ['permission-denied', 'unauthenticated', 'unavailable'] : [];
    const code = error?.code;
    return allowed.includes(code) ? stage + ' · ' + code : stage;
}

async function loadVisibleImagePreview(attachment, preview, active = _active) {
    if (!active()) return;
    if (!attachment.storagePath || !attachment.encryption) {
        preview.textContent = 'Anteprima non disponibile · riferimento';
        preview.classList.remove('attachment-preview-loading');
        return;
    }
    const decision = decideAttachmentContent(attachment);
    if (decision.kind !== 'image') return;
    let stage = 'chiave';
    try {
        const vaultKey = await ensureVaultKeyMaterial();
        if (!vaultKey) throw new Error("VAULT_LOCKED");
        if (!active()) return;
        stage = 'Storage';
        const bytes = await transfer(_ownerUid,_currentAziendaId,_currentId,attachment.id);
        if (!active()) return;
        stage = 'decifratura';
        const clear = _readOnly
            ? await decryptReceivedCompanyAttachment({ownerUid: _ownerUid, companyId: _currentAziendaId,
                accountId: _currentId, attachment, recipientUid: _currentUid,
                vaultKeyMaterial: vaultKey, ciphertext: bytes})
            : await decryptAttachmentBytes(bytes, attachment.encryption, vaultKey);
        if (preview.isConnected === false || !active()) {clear?.fill?.(0); return;}
        stage = 'visualizzazione';
        const objectUrl = URL.createObjectURL(new Blob([clear], {type: decision.mimeType}));
        clear?.fill?.(0);
        _previewUrls.push(objectUrl);
        const image = createElement('img', {className: 'attachment-preview-image', src: objectUrl,
            alt: `Anteprima ${attachment.name || 'allegato'}`});
        image.onerror = () => {
            if (active() && image.parentNode === preview) preview.textContent = 'Anteprima non disponibile · visualizzazione';
        };
        image.onclick = () => openAttachment(attachment);
        setChildren(preview, [image]);
        preview.classList.remove('attachment-preview-loading');
    } catch (error) {
        if (!active()) return;
        preview.textContent = 'Anteprima non disponibile · ' + failureStage(stage, error);
        preview.classList.remove('attachment-preview-loading');
        preview.classList.add('attachment-preview-unavailable');
        logError('LoadAttachmentPreview', failureStage(stage, error));
    }
}

async function openAttachment(attachment) {
    const active = _active;
    if (!active()) return;
    let stage = 'riferimento';
    try {
        if (!attachment.encryption) {
            if (_readOnly) throw new Error('SHARED_LEGACY_ATTACHMENT_UNSUPPORTED');
            if (!openExternalUrl(attachment.url)) throw new Error('URL allegato non valido.');
            return;
        }
        const chunked = isChunkedAttachment(attachment);
        if (!chunked && !attachment.storagePath) throw new Error('Percorso allegato mancante.');
        stage = 'chiave';
        const vaultKey = await ensureVaultKeyMaterial();
        if (!vaultKey) throw new Error("VAULT_LOCKED");
        if (!active()) return;
        if (chunked) {
            stage = 'apertura a blocchi';
            const fileKeyBytes = _readOnly
                ? await unwrapReceivedAttachmentFileKey({
                    ownerUid: _ownerUid, companyId: _currentAziendaId, accountId: _currentId,
                    attachment, recipientUid: _currentUid, vaultKeyMaterial: vaultKey
                })
                : await unwrapAttachmentFileKey(attachment.encryption, vaultKey);
            try {
                const {openChunkedDecryptedAttachment} = await import('../shared/chunked-attachment-security.js');
                if (!active()) return;
                await openChunkedDecryptedAttachment({
                    attachment,
                    fileKeyBytes,
                    isActive: active,
                    loadChunk: chunk => block(_ownerUid,_currentAziendaId,_currentId,attachment.id,'readBlock',chunk.index)
                });
            } finally {
                fileKeyBytes.fill(0);
            }
            return;
        }
        stage = 'Storage';
        const bytes = await transfer(_ownerUid,_currentAziendaId,_currentId,attachment.id);
        if (!active()) return;
        stage = 'decifratura';
        const clear = _readOnly
            ? await decryptReceivedCompanyAttachment({
                ownerUid: _ownerUid, companyId: _currentAziendaId, accountId: _currentId,
                attachment, recipientUid: _currentUid, vaultKeyMaterial: vaultKey, ciphertext: bytes
            })
            : await decryptAttachmentBytes(bytes, attachment.encryption, vaultKey);
        if (!active()) { if (clear?.fill) clear.fill(0); return; }
        stage = 'visualizzazione';
        openDecryptedAttachment(clear, attachment);
    } catch (error) {
        if (!active()) return;
        logError('OpenEncryptedAttachment', failureStage(stage, error));
        const pending = ['SHARED_ATTACHMENT_KEY_PENDING', 'SHARING_IDENTITY_NOT_PERSISTED',
            'SHARING_PUBLIC_IDENTITY_MISSING'].includes(error?.message);
        const unsupported = error?.message === 'ATTACHMENT_LARGE_PREVIEW_UNSUPPORTED';
        showToast(pending
            ? 'Allegato in preparazione: aggiorna entrambi i dispositivi e fai riaprire l’Account al proprietario.'
            : unsupported
                ? 'Questo browser non supporta ancora l’apertura sicura dei video grandi.'
                : 'Impossibile aprire l’allegato cifrato · ' + failureStage(stage, error), pending || unsupported ? 'warning' : 'error');
    }
}

async function deleteAttachment(att) {
    const active = _active, confirmAction = _confirm;
    const owner = _ownerUid, company = _currentAziendaId, account = _currentId;
    if (_readOnly) return;
    const ok = await confirmAction("ELIMINA", `Sei sicuro di voler eliminare l'allegato ${att.name}?`, "Elimina", t('cancel') || "Annulla");
    if (!active() || !ok) return;

    try {
        const current = await confirmFrameAction('permanent-delete', {owner, company, account, id: att.id});
        if (!active()) return;
        if (att.encryption) {
            const {removeEncrypted} = await import('../shared/account-attachment-transfer.js');
            if (!active()) return;
            const result = await removeEncrypted(owner,company,account,att,current);
            if (!active()) return;
            // La callable ha già rimosso la riga anche se la pulizia dei byte è in sospeso.
            removed.add(att.id);
            renderAttachments(visible, active);
            if (result.cleanupPending) {
                showToast('Allegato rimosso dalla scheda. Eliminazione del file da verificare.', 'warning');
            } else {
                showToast('Allegato eliminato', 'success');
            }
            if (navigator.onLine) await loadAttachments({afterDelete: true});
            return;
        } else {
            const storagePaths = att?.encryption?.chunked === true && Array.isArray(att?.chunks)
                ? att.chunks.map(chunk => chunk.storagePath).filter(Boolean)
                : [att.storagePath].filter(Boolean);
            const deleted = await Promise.allSettled(storagePaths.map(path => deleteObject(ref(storage, path))));
            if (deleted.some(result => result.status === 'rejected')) throw new Error('ATTACHMENT_STORAGE_DELETE_FAILED');
            if (!active()) return;
            const docRef = doc(db, "users", owner, "aziende", company, "accounts", account, "attachments", att.id);
            await deleteDoc(docRef);
        }

        if (!active()) return;
        showToast("Allegato eliminato", "success");
        await loadAttachments();
    } catch (e) {
        if (!active()) return;
        logError("DeleteAttachment", e);
        showToast("Errore durante l'eliminazione", "error");
    }
}
