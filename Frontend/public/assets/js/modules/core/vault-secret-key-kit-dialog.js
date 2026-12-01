import {prepareSecretKeyEnrollment} from './vault-secret-key.js';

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
    const form = dialog.querySelector('form');
    const input = form.querySelector('input');
    const cancel = form.querySelector('[data-secret-key-cancel]');
    const toggle = form.querySelector('[data-secret-key-show]');

    return new Promise((resolve, reject) => {
        const events = new AbortController();
        const restoreFocus = dialog.ownerDocument.activeElement;
        const cleanup = () => {
            events.abort();
            signal?.removeEventListener('abort', dismiss);
            input.value = '';
            input.type = 'password';
            toggle.setAttribute('aria-pressed', 'false');
            output.textContent = '';
            if (dialog.open) dialog.close();
            restoreFocus?.focus();
        };
        const finish = value => {
            cleanup();
            resolve(value);
        };
        const dismiss = () => finish(null);
        const options = {signal: events.signal};

        dialog.addEventListener('close', dismiss, options);
        form.addEventListener('submit', event => {
            event.preventDefault();
            finish(input.value);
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
        try {
            dialog.showModal();
            input.focus();
        } catch (error) {
            cleanup();
            reject(error);
        }
    });
}
