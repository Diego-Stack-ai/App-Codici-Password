import {createCompanyPdfActions} from '../azienda/pdf/company-summary-browser.js';
import {formatSecretKey} from './vault-secret-key.js';

export function createSecretKeyKitPdfActions({assertActive, ...dependencies}) {
    const actions = createCompanyPdfActions({
        ...dependencies,
        assertActive,
        fileName: 'kit-recupero-vault.pdf',
        generatorName: 'generateDigitalCardPdf'
    });

    return Object.freeze({
        generate(secretKey) {
            return actions.generate({
                title: 'Kit di recupero Vault',
                photo: null,
                rows: [
                    {label: 'Secret Key', value: formatSecretKey(secretKey)},
                    {label: 'Conservazione', value: 'Conserva una copia al sicuro. Ti serve per aprire la Vault su un nuovo dispositivo.'},
                    {label: 'Uso', value: 'Dopo il login, inserisci la Secret Key nella schermata di sblocco della Vault.'}
                ]
            });
        },
        download: actions.download,
        dispose: actions.dispose
    });
}
