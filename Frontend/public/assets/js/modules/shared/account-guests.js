import {createElement, clearElement} from '../../dom-utils.js';
import {t} from '../../translations.js';
import {preferenceForRecipient} from './account-mode-model.js';

export function renderAccountGuests(invitedEmails, recipientPreferences, remove) {
    const list = document.getElementById('guests-list');
    if (!list) return;
    clearElement(list);

    invitedEmails.forEach((email, idx) => {
        const preference = preferenceForRecipient(recipientPreferences, email);
        const push = createElement('input', {
            type: 'checkbox', checked: preference.notifyPush,
            onchange: event => recipientPreferences.set(email, {...preferenceForRecipient(recipientPreferences, email), notifyPush: event.target.checked})
        });
        const notifyEmail = createElement('input', {
            type: 'checkbox', checked: preference.notifyEmail,
            onchange: event => recipientPreferences.set(email, {...preferenceForRecipient(recipientPreferences, email), notifyEmail: event.target.checked})
        });
        const item = createElement('div', {
            className: 'guest-item account-guest-item'
        }, [
            createElement('div', {className: 'account-guest-main'}, [
                createElement('span', {className: 'account-guest-email', textContent: email}),
                createElement('div', {className: 'account-guest-channels'}, [
                    createElement('label', {className: 'account-guest-channel'}, [push, createElement('span', {textContent: t('deadline_personal_channel_push')})]),
                    createElement('label', {className: 'account-guest-channel'}, [notifyEmail, createElement('span', {textContent: t('deadline_personal_channel_email')})])
                ])
            ]),
            createElement('button', {
                type: 'button',
                className: 'material-symbols-outlined account-guest-remove notranslate',
                textContent: 'delete',
                onclick: () => remove(email, idx)
            })
        ]);
        list.appendChild(item);
    });
}

export function renderAccountSuggestions(list, emptyMessage, selectEmail) {
    const container = document.getElementById('rubrica-suggestions');
    if (!container) return;
    clearElement(container);
    if (list.length === 0) {
        container.appendChild(createElement('p', {
            className: 'suggestion-empty',
            textContent: emptyMessage
        }));
        return;
    }
    list.forEach(c => {
        const div = createElement('div', {
            className: 'suggestion-item',
            onclick: () => {
                selectEmail(c.email.toLowerCase());
                const input = document.getElementById('invite-email');
                if (input) input.value = '';
                container.classList.add('hidden');
                if (input) input.focus();
            }
        }, [
            createElement('p', {
                className: 'suggestion-contact-name',
                textContent: [c.nome, c.cognome].filter(Boolean).join(' ').trim() || c.email.split('@')[0]
            }),
            createElement('p', {
                className: 'suggestion-contact-email',
                textContent: c.email
            })
        ]);
        container.appendChild(div);
    });
}

function closeOutsideSuggestions(event) {
    const input = document.getElementById('invite-email');
    const suggestions = document.getElementById('rubrica-suggestions');
    if (!input?.contains(event.target) && !suggestions?.contains(event.target)) {
        suggestions?.classList.add('hidden');
    }
}

export function bindSuggestionDismissal() {
    document.addEventListener('click', closeOutsideSuggestions);
}
