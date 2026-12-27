import {createElement, clearElement} from '../../dom-utils.js';
import {t} from '../../translations.js';
import {updateDeadlineType, updateDeadlineListItem, appendDeadlineListItem} from './deadline-config-model.js';

export function bindDeadlineActions(ids, {startInlineEdit, deleteItem, saveInlineEdit, cancelInlineEdit}) {
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.onclick = (e) => {
            const btnEdit = e.target.closest('.btn-edit-item');
            const btnDelete = e.target.closest('.btn-delete-item');
            const btnSave = e.target.closest('.btn-save-inline');
            const btnCancel = e.target.closest('.btn-cancel-inline');

            if (btnEdit) {
                const { list, index } = btnEdit.dataset;
                startInlineEdit(list, parseInt(index));
            } else if (btnDelete) {
                const { list, index } = btnDelete.dataset;
                deleteItem(list, parseInt(index));
            } else if (btnSave) {
                saveInlineEdit();
            } else if (btnCancel) {
                cancelInlineEdit();
            }
        };
    });
}

export function readDeadlineEdit(currentConfig, editingState, showToast) {
    const { list, index } = editingState;
    if (list === 'deadlineTypes') {
        const name = document.getElementById('edit-type-name')?.value;
        const period = document.getElementById('edit-type-period')?.value;
        const freq = document.getElementById('edit-type-freq')?.value;

        if (!name || !name.trim()) return;

        try {
            currentConfig = updateDeadlineType(currentConfig, index, { name, period, freq });
        } catch (error) {
            showToast(error.message, 'error');
            return;
        }
    } else {
        const val = document.getElementById(`edit-item-${list}-${index}`)?.value;
        if (val === undefined || !val.trim()) return;
        currentConfig = updateDeadlineListItem(currentConfig, list, index, val);
    }

    return currentConfig;
}

export function renderSimpleList(containerId, data, listKey, editingState) {
    const container = document.getElementById(containerId);
    if (!container) return;
    clearElement(container);

    if (!data || data.length === 0) {
        container.appendChild(createElement('div', { className: 'archive-loading-container' }, [
            createElement('p', { className: 'archive-loading-text', textContent: t('no_data') })
        ]));
        return;
    }

    data.forEach((item, index) => {
        const isEditing = editingState.list === listKey && editingState.index === index;
        if (isEditing) {
            container.appendChild(createElement('div', { className: 'config-list-item' }, [
                createElement('div', { className: 'inline-edit-row' }, [
                    createElement('input', { id: `edit-item-${listKey}-${index}`, type: 'text', value: item, className: 'inline-input-glass detail-input' })
                ]),
                createElement('div', { className: 'config-item-actions' }, [
                    createElement('button', { className: 'btn-save-inline btn-icon-save' }, [createElement('span', { className: 'material-symbols-outlined notranslate', textContent: 'check' })]),
                    createElement('button', { className: 'btn-cancel-inline btn-icon-cancel' }, [createElement('span', { className: 'material-symbols-outlined notranslate', textContent: 'close' })])
                ])
            ]));
        } else {
            container.appendChild(createElement('div', { className: 'config-list-item' }, [
                createElement('span', { className: 'config-item-desc truncate pr-4', textContent: item }),
                createElement('div', { className: 'config-item-actions' }, [
                    createElement('button', { className: 'btn-edit-item btn-icon-edit', dataset: { list: listKey, index: index.toString() } }, [createElement('span', { className: 'material-symbols-outlined notranslate', textContent: 'edit' })]),
                    createElement('button', { className: 'btn-delete-item btn-icon-delete', dataset: { list: listKey, index: index.toString() } }, [createElement('span', { className: 'material-symbols-outlined notranslate', textContent: 'delete' })])
                ])
            ]));
        }
    });
}

export async function promptDeadlineItem(listKey, promptText, showInputModal, getConfig, commit) {
    const value = await showInputModal(t('modal_title_add'), "", promptText);
    if (!value || !value.trim()) return;
    return commit(appendDeadlineListItem(getConfig(), listKey, value));
}

// Un solo invio per editor, dalla prima conferma alla risposta della scrittura.
export function editorActions(active, report) {
    let pending = false;
    return action => async (...args) => {
        if (pending || !active()) return;
        pending = true;
        try {
            await action(active, ...args);
        } catch {
            if (active()) report();
        } finally {
            pending = false;
        }
    };
}

export async function writeDeadlineEdit(active, write, commit) {
    if (!active()) return;
    if (navigator.onLine === false) throw new Error('OFFLINE');
    const inputs = [...document.querySelectorAll('.config-list-item input:not(:disabled)')];
    inputs.forEach(input => { input.disabled = true; });
    try {
        await write();
    } finally {
        if (active()) inputs.forEach(input => { input.disabled = false; });
    }
    if (active()) commit();
}
