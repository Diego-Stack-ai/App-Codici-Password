import {createCompanyPdfActions} from '../azienda/pdf/company-summary-browser.js';
import {formatSecretKey} from './vault-secret-key.js';

// The kit is a fixed, single-page ASCII document. The only variable text is
// the validated Base32 key, which cannot contain PDF string delimiters.
function generateKitPdf(secretKey) {
    const key = formatSecretKey(secretKey);
    const stream = [
        'BT /F1 20 Tf 48 780 Td (Kit di recupero Vault) Tj',
        '/F1 14 Tf 0 -44 Td (' + key + ') Tj',
        '/F1 11 Tf 0 -36 Td (Conserva una copia al sicuro.) Tj',
        '0 -18 Td (Dopo il login, inserisci la Secret Key per aprire la Vault.) Tj ET'
    ].join('\n') + '\n';
    const objects = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>',
        '<< /Length ' + stream.length + ' >>\nstream\n' + stream + 'endstream'
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = [];
    for (const [index, object] of objects.entries()) {
        offsets.push(pdf.length);
        pdf += (index + 1) + ' 0 obj\n' + object + '\nendobj\n';
    }
    const xref = pdf.length;
    pdf += 'xref\n0 6\n0000000000 65535 f \n';
    for (const offset of offsets) pdf += String(offset).padStart(10, '0') + ' 00000 n \n';
    pdf += 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
    return new TextEncoder().encode(pdf);
}

export function createSecretKeyKitPdfActions({assertActive, ...dependencies}) {
    const actions = createCompanyPdfActions({...dependencies, assertActive, fileName: 'kit-recupero-vault.pdf'});
    return Object.freeze({
        async generate(secretKey) {
            assertActive();
            return generateKitPdf(secretKey);
        },
        download: actions.download,
        dispose: actions.dispose
    });
}
