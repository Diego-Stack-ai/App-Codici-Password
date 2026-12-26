import {confirmFrameAction} from '../core/vault-frame-client.js';
import {auth, functions} from '../../firebase-config.js?v=1.2.310';
import {httpsCallable} from '/assets/js/vendor/firebase-runtime.js';
import {encrypt, ensureVaultKeyMaterial} from '../core/security-manager.js';
import {
    createEmbeddedWidgetIdentifiers,
    prepareEmbeddedAccountWidget
} from './shared-vault-data-model.js';

const manageAccountWidget = httpsCallable(functions, 'manageAccountWidget');

async function send(command, uid = auth.currentUser?.uid) {
    if (!uid || auth.currentUser?.uid !== uid) throw new Error('WIDGET_SESSION_CHANGED');
    if (!navigator.onLine) throw new Error('I Widget Account si modificano soltanto online.');
    const response = await manageAccountWidget({...command, expectedOwnerUid: uid});
    if (response.data?.status !== 'applied') {
        const error = new Error(response.data?.status === 'conflict'
            ? 'Il Widget è stato modificato altrove. Aggiorna e riprova.'
            : 'Operazione sul Widget non completata.');
        error.result = response.data;
        throw error;
    }
    return response.data;
}

function assertSession(account, uid) {
    if (!uid || auth.currentUser?.uid !== uid || (account?.uid && account.uid !== uid) || (account?.active && !account.active())) {
        throw new Error('WIDGET_SESSION_CHANGED');
    }
}

async function prepare(data, account) {
    const vaultKeyMaterial = await ensureVaultKeyMaterial({promptImmediately: true});
    return prepareEmbeddedAccountWidget(data, account, value => encrypt(value, vaultKeyMaterial));
}

function contextFields(widget) {
    return {
        context: widget.context,
        accountId: widget.accountId,
        ...(widget.context === 'company' ? {companyId: widget.companyId} : {})
    };
}

export async function createAccountWidget(data, account, widgetId) {
    const uid = auth.currentUser?.uid;
    assertSession(account, uid);
    const ids = createEmbeddedWidgetIdentifiers(widgetId);
    const widget = await prepare(data, account);
    assertSession(account, uid);
    const result = await send({...ids, action: 'create', ...contextFields(widget), data: widget}, uid);
    return {...result, widgetId: ids.widgetId};
}

export async function updateAccountWidget(widgetId, expectedRevision, data, account) {
    const uid = auth.currentUser?.uid;
    assertSession(account, uid);
    const ids = createEmbeddedWidgetIdentifiers(widgetId);
    const widget = await prepare({...data, revision: expectedRevision}, account);
    assertSession(account, uid);
    return send({
        ...ids, action: 'update', expectedRevision,
        ...contextFields(widget), data: widget
    }, uid);
}

export async function deleteAccountWidget(widget, account, profile = null, onSending = () => {}) {
    const uid = auth.currentUser?.uid;
    assertSession(account, uid);
    if (profile && (profile.id !== widget.profileId || profile.category !== 'account' ||
        !Number.isSafeInteger(profile.revision) || profile.revision < 1 || widget.bankId)) {
        throw new Error('Modello non verificabile. Aggiorna la scheda.');
    }
    const command = {
        ...createEmbeddedWidgetIdentifiers(widget.id),
        action: profile ? 'deleteWithProfile' : 'delete',
        expectedRevision: Number(widget.revision || 0),
        ...contextFields(widget),
        ...(profile ? {profileId: profile.id, expectedProfileRevision: profile.revision} : {})
    };
    if (account.accountId !== command.accountId || account.context !== command.context ||
        (command.context === 'company' && account.companyId !== command.companyId)) {
        throw new Error('WIDGET_SESSION_CHANGED');
    }
    const proof = await confirmFrameAction('permanent-delete', command);
    assertSession(account, uid);
    proof?.assertLocal?.();
    if (!navigator.onLine) throw new Error('I Widget Account si modificano soltanto online.');
    onSending();
    return send(command, uid);
}
