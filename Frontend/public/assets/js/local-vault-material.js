// Materiale locale di sblocco della Vault conservato tra una sessione e l'altra (issue #373, PR-C).
// Modulo puro, senza import: lo usa il logout esplicito prima del sign-out Firebase.
// Non tocca la coda cifrata delle scritture offline né la cache Firestore: quelle restano
// fuori da questo passo e il risultato lo dichiara.
export const LOCAL_VAULT_MATERIAL = Object.freeze([
    {category: 'envelope', prefix: 'codex_vault_envelope_'},
    {category: 'verifier', prefix: 'codex_vault_verifier_'},
    {category: 'remembered-device', prefix: 'codex_vault_secret_'}
]);
const validUid = uid => typeof uid === 'string' && /^[A-Za-z0-9._:-]{1,128}$/.test(uid);

// Rimuove il materiale del solo account che esce, identificato da un uid affidabile catturato
// prima dell'invalidazione della sessione. Senza uid valido non rimuove nulla, nemmeno degli
// altri account dello stesso browser, e lo dichiara (riesame Codex 7260718349): il logout
// blocca comunque. Restituisce un riepilogo senza uid né valori, con l'esito per categoria.
export function purgeLocalVaultMaterial(uid, storage = globalThis.localStorage) {
    if (!validUid(uid)) return {scope: 'none', removed: [], failed: ['account-unknown']};
    const result = {scope: 'account', removed: [], failed: []};
    for (const {category, prefix} of LOCAL_VAULT_MATERIAL) {
        const key = prefix + uid;
        try {
            if (storage.getItem(key) === null) continue;
            storage.removeItem(key);
            if (storage.getItem(key) !== null) throw Error('NOT_REMOVED');
            result.removed.push(category);
        } catch {
            result.failed.push(category);
        }
    }
    return result;
}
