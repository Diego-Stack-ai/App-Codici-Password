import {prepareSecretKeyEnrollment} from './vault-secret-key.js';

import {createSecretKeyKitPdfActions} from './vault-secret-key-kit-pdf.js';

export async function enrollWithSecretKeyKit({vaultKey, uid, dialog, signal}) {
    if (signal?.aborted) return null;
    const envelope = await prepareSecretKeyEnrollment(vaultKey, uid, kit => {
        if (signal?.aborted) return null;
        return confirmKit(dialog, kit, signal);
    });
    return signal?.aborted ? null : envelope;
}

function confirmKit(dialog, kit, signal) {
    if (dialog.open) throw new Error('SECRET_KEY_DIALOG_BUSY');
    const output = dialog.querySelector('[data-secret-key-kit]');
    const continueButton = dialog.querySelector('[data-secret-key-continue]');
    const download = dialog.querySelector('[data-secret-key-download]');
    const pdfStatus = dialog.querySelector('[data-secret-key-pdf-status]');
    const form = dialog.querySelector('form');
    const input = form.querySelector('input');
    const cancel = dialog.querySelector('[data-secret-key-cancel]');
    const toggle = form.querySelector('[data-secret-key-show]');

    return new Promise((resolve, reject) => {
        const events = new AbortController();
        let pdfBytes = null;
        let kitVisible = true;
        const pdf = createSecretKeyKitPdfActions({assertActive() {
            if (!kitVisible || signal?.aborted || !dialog.open) throw new Error('SECRET_KEY_KIT_CLOSED');
        }});
        const clearKit = () => {
            kitVisible = false;
            pdfBytes?.fill(0);
            pdfBytes = null;
            pdf.dispose();
            output.textContent = '';
            download.disabled = true;
            download.hidden = true;
            pdfStatus.textContent = '';
        };
        const restoreFocus = dialog.ownerDocument.activeElement;
        const cleanup = () => {
            events.abort();
            signal?.removeEventListener('abort', dismiss);
            input.value = '';
            input.type = 'password';
            toggle.setAttribute('aria-pressed', 'false');
            clearKit();
            if (dialog.open) dialog.close();
            restoreFocus?.focus();
        };
        const finish = value => {
            cleanup();
            resolve(value);
        };
        const dismiss = () => finish(null);
        const options = {signal: events.signal};

        continueButton.addEventListener('click', () => {
            clearKit();
            continueButton.hidden = true;
            form.hidden = false;
            input.focus();
        }, options);
        download.addEventListener('click', () => {
            if (!pdfBytes || !kitVisible) return;
            try {
                pdf.download(pdfBytes);
            } catch {
                pdfStatus.textContent = download.dataset.errorMessage;
            }
        }, options);
        dialog.addEventListener('close', dismiss, options);
        form.addEventListener('submit', event => {
            event.preventDefault();
            if (!form.hidden) finish(input.value);
        }, options);
        cancel.addEventListener('click', dismiss, options);
        toggle.addEventListener('click', () => {
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            toggle.setAttribute('aria-pressed', String(show));
        }, options);
        signal?.addEventListener('abort', dismiss, {once: true});

        input.value = '';
        input.type = 'password';
        input.autocomplete = 'off';
        input.spellcheck = false;
        output.textContent = kit;
        continueButton.hidden = false;
        form.hidden = true;
        download.hidden = false;
        download.disabled = true;
        try {
            dialog.showModal();
            continueButton.focus();
            void pdf.generate(kit).then(bytes => {
                if (!kitVisible) {bytes.fill(0); return;}
                pdfBytes = bytes;
                download.disabled = false;
            }).catch(() => {
                if (kitVisible) pdfStatus.textContent = download.dataset.errorMessage;
            });
        } catch (error) {
            cleanup();
            reject(error);
        }
    });
}
