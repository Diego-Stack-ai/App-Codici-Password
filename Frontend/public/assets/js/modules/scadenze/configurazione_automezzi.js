import {writeDeadlineEdit, editorActions, bindDeadlineActions, readDeadlineEdit, renderSimpleList, promptDeadlineItem} from './deadline-inline-editor.js';
/**
 * CONFIGURAZIONE AUTOMEZZI MODULE (V4.1)
 * Gestisce la configurazione delle scadenze per automezzi.
 * Refactor: Rimozione innerHTML, uso dom-utils.js e migrazione sotto modules/scadenze/.
 */

import { db } from '../../firebase-config.js?v=1.2.311';
import { LOG } from '../../logger.js';
import { doc, setDoc } from "/assets/js/vendor/firebase-runtime.js";
import { createElement, clearElement } from '../../dom-utils.js';
import { showToast, showConfirmModal, showInputModal } from '../../ui-core-v129.js';
import { t } from '../../translations.js';
import { getUserSetting } from '../data/vault-repository.js';
import { appendDeadlineType, cloneDeadlineConfig, normalizeDeadlineConfig, removeDeadlineListItem } from './deadline-config-model.js';

const DEFAULT_CONFIG = {
    deadlineTypes: [
        { name: 'Revisione Moto', freq: 7, period: 14 },
        { name: 'Assicurazione', freq: 7, period: 14 },
        { name: 'Revisione Auto', freq: 7, period: 14 },
        { name: 'Bollo', freq: 7, period: 14 },
        { name: 'Tagliando', freq: 7, period: 28 },
        { name: 'Olio motore', freq: 7, period: 14 }
    ],
    models: [
        "Moto Guzzi Nevada 750 - CJ14146",
        "Moto Guzzi California - CC60256",
        "Land Rover - GK910HB",
        "Hyundai I10 - FL790AX",
        "Rimorchio Ellebì - AA36924",
        "Peugeot e-208 - GM277DC"
    ],
    emailTemplates: [
        "l'assicurazione del motociclo targato",
        "l'assicurazione dell'auto targata",
        "la revisione del motociclo targato",
        "la revisione dell'auto targata",
        "Il bollo del motociclo targato",
        "Il bollo dell'auto targata",
        "Il tagliando del motociclo targato",
        "Il tagliando dell'auto targata",
        "Il bollo del carrello targato",
        "Olio motore da controllare"
    ]
};

let currentConfig = cloneDeadlineConfig(DEFAULT_CONFIG);
let currentUser = null;
let generation = 0;
let editingState = { list: null, index: null };

/**
 * CONFIGURAZIONE AUTOMEZZI MODULE (V5.0 ADAPTER)
 * Gestione configurazione automezzi.
 * - Entry Point: initConfigurazioneAutomezzi(user)
 */

export async function initConfigurazioneAutomezzi(user) {
    
    const version = ++generation;
    currentUser = user;
    if (!user) return;
    editingState = { list: null, index: null };
    let ready = false;
    const active = () => version === generation;
    const guard = editorActions(() => ready && active(), () => showToast(t('error_config_save'), 'error'));

    // Buttons Listeners (Idempotent)
    const btnAddType = document.getElementById('btn-add-type');
    if (btnAddType) btnAddType.onclick = guard(addTypeItem);

    const btnAddModel = document.getElementById('btn-add-model');
    if (btnAddModel) btnAddModel.onclick = guard(active => addItem(active, 'models', t('prompt_new_vehicle')));

    const btnAddTemplate = document.getElementById('btn-add-template');
    if (btnAddTemplate) btnAddTemplate.onclick = guard(active => addItem(active, 'emailTemplates', t('prompt_new_email_text')));

    // Delegated actions
    bindDeadlineActions(['container-types', 'container-models', 'container-templates'], {
        startInlineEdit: guard((_, list, index) => startInlineEdit(list, index)),
        deleteItem: guard(deleteItem),
        saveInlineEdit: guard(saveInlineEdit),
        cancelInlineEdit: guard(cancelInlineEdit)
    });

    ready = await loadConfig(active);
    
}

async function loadConfig(active) {
    try {
        const storedConfig = await getUserSetting(currentUser.uid, 'deadlineConfig');
        if (!active()) return false;
        if (storedConfig) {
            currentConfig = normalizeDeadlineConfig(storedConfig, ['deadlineTypes', 'models', 'emailTemplates']);
        } else {
            // Prima visita: nessun documento su Firebase → inizializza con i default e salva subito
            currentConfig = cloneDeadlineConfig(DEFAULT_CONFIG);
            LOG("[CONF-AUTO] Prima visita: salvataggio config default su Firebase...");
            await setDoc(doc(db, "users", currentUser.uid, "settings", "deadlineConfig"), currentConfig);
            if (!active()) return false;
        }
        renderAll();
        return true;
    } catch (e) {
        if (active()) showToast(t('error_config_save'), 'error');
        return false;
    }
}

function saveConfig(active, next) {
    return writeDeadlineEdit(active, () => setDoc(doc(db, "users", currentUser.uid, "settings", "deadlineConfig"), next), () => {
        currentConfig = next;
        editingState = { list: null, index: null };
        renderAll();
        showToast(t('success_config_saved'), 'success');
    });
}

function renderAll() {
    renderTypes();
    renderSimpleList('container-models', currentConfig.models, 'models', editingState);
    renderSimpleList('container-templates', currentConfig.emailTemplates, 'emailTemplates', editingState);
}

function startInlineEdit(list, index) {
    editingState = { list, index };
    renderAll();
}

function cancelInlineEdit() {
    editingState = { list: null, index: null };
    renderAll();
}

async function saveInlineEdit(active) {
    const next = readDeadlineEdit(currentConfig, editingState, showToast);
    if (!next) return;
    await saveConfig(active, next);
}

function renderTypes() {
    const container = document.getElementById('container-types');
    if (!container) return;
    clearElement(container);

    if (currentConfig.deadlineTypes.length === 0) {
        container.appendChild(createElement('div', { className: 'archive-loading-container' }, [
            createElement('p', { className: 'archive-loading-text', textContent: t('no_data_configured') })
        ]));
        return;
    }

    currentConfig.deadlineTypes.forEach((item, index) => {
        const isEditing = editingState.list === 'deadlineTypes' && editingState.index === index;

        if (isEditing) {
            container.appendChild(createElement('div', { className: 'config-list-item' }, [
                createElement('div', { className: 'inline-edit-container' }, [
                    createElement('div', { className: 'inline-edit-row' }, [
                        createElement('input', { id: 'edit-type-name', type: 'text', value: item.name, placeholder: t('placeholder_type_vehicle'), className: 'inline-input-glass detail-input' })
                    ]),
                    createElement('div', { className: 'inline-edit-row' }, [
                        createElement('span', { className: 'config-item-desc', textContent: t('text_notice') }),
                        createElement('input', { id: 'edit-type-period', type: 'number', value: item.period, className: 'inline-input-glass short-code-input' }),
                        createElement('span', { className: 'config-item-desc', textContent: t('text_replica') }),
                        createElement('input', { id: 'edit-type-freq', type: 'number', value: item.freq, className: 'inline-input-glass short-code-input' })
                    ])
                ]),
                createElement('div', { className: 'config-item-actions' }, [
                    createElement('button', { className: 'btn-save-inline btn-icon-save' }, [createElement('span', { className: 'material-symbols-outlined notranslate', textContent: 'check' })]),
                    createElement('button', { className: 'btn-cancel-inline btn-icon-cancel' }, [createElement('span', { className: 'material-symbols-outlined notranslate', textContent: 'close' })])
                ])
            ]));
        } else {
            container.appendChild(createElement('div', { className: 'config-list-item' }, [
                createElement('div', { className: 'config-item-main' }, [
                    createElement('span', { className: 'config-item-name', textContent: item.name }),
                    createElement('div', { className: 'config-badge-group' }, [
                        createElement('span', { className: 'config-badge config-badge-blue', textContent: `${t('text_notice')} ${item.period}gg` }),
                        createElement('span', { className: 'config-badge config-badge-amber', textContent: `${t('text_replica')} ${item.freq}gg` })
                    ])
                ]),
                createElement('div', { className: 'config-item-actions' }, [
                    createElement('button', { className: 'btn-edit-item btn-icon-edit', dataset: { list: 'deadlineTypes', index: index.toString() } }, [createElement('span', { className: 'material-symbols-outlined notranslate', textContent: 'edit' })]),
                    createElement('button', { className: 'btn-delete-item btn-icon-delete', dataset: { list: 'deadlineTypes', index: index.toString() } }, [createElement('span', { className: 'material-symbols-outlined notranslate', textContent: 'delete' })])
                ])
            ]));
        }
    });
}


async function addTypeItem(active) {
    const name = await showInputModal(t('prompt_new_subject'), "", t('placeholder_type_vehicle'));
    if (!name || !active()) return;
    const period = await showInputModal(t('prompt_days_notice'), "14");
    if (!active() || period === null) return;
    const freq = await showInputModal(t('prompt_freq_days'), "7");
    if (!active() || freq === null) return;

    try {
        return saveConfig(active, appendDeadlineType(currentConfig, { name, period, freq }));
    } catch (error) {
        showToast(error.message, 'error');
        return;
    }
}

function addItem(active, listKey, promptText) {
    return promptDeadlineItem(listKey, promptText, showInputModal, () => currentConfig, next => saveConfig(active, next));
}

async function deleteItem(active, listKey, index) {
    const confirmed = await showConfirmModal(t('confirm_delete_title'), t('confirm_delete_item'));
    if (!confirmed || !active()) return;
    if (active()) await saveConfig(active, removeDeadlineListItem(currentConfig, listKey, index));
}
