import {createElement} from '../../dom-utils.js';
import {t} from '../../translations.js';

export function utilityCard({label, value, copy, edit, remove, actions, linked}) {
    function control(icon, title, props) {
        return createElement('button', {
            type: 'button', title, 'aria-label': title,
            className: icon === 'delete' ? 'btn-edit-section btn-delete' : 'btn-edit-section',
            ...props
        }, [createElement('span', {className: 'material-symbols-outlined notranslate', textContent: icon})]);
    }
    return createElement('div', {className: 'card-utility-item'}, [
        createElement('div', {className: 'card-utility-header'}, [
            createElement('span', {className: 'data-label', textContent: label}),
            createElement('div', {className: 'card-actions-row'}, [
                control('edit', t('edit'), edit),
                control('delete', t('delete'), remove)
            ])
        ]),
        createElement('div', {className: 'field-value-row'}, [value, copy]),
        createElement('div', {className: linked ? 'profile-account-actions' : ''}, actions)
    ]);
}
