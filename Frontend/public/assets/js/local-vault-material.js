// Materiale locale di sblocco della Vault conservato tra una sessione e l'altra (issue #373, PR-C).
// Modulo puro, senza import: lo usa il logout esplicito prima del sign-out Firebase.
// Non tocca la coda cifrata delle scritture offline né la cache Firestore: quelle restano
// fuori da questo passo e il risultato lo dichiara.
export const LOCAL_VAULT_MATERIAL = Object.freeze([
    {category: 'envelope', prefix: 'codex_vault_envelope_'},
    {category: 'verifier', prefix: 'codex_vault_verifier_'},
    {category: 'remembered-device', prefix: 'codex_vault_secret_'}
]);
const LEGACY_KEYS = Object.freeze(['codex_vault_secret']);
const validUid = uid => typeof uid === 'string' && /^[A-Za-z0-9._:-]{1,128}$/.test(uid);

// Rimuove il materiale dell'uid che esce. Se l'uid non è noto, rimuove il materiale di
// ogni account di questa origine: è solo una copia locale, ricostruibile dal server.
// Restituisce un riepilogo senza uid né valori, con l'esito per categoria.
export function purgeLocalVaultMaterial(uid, storage = globalThis.localStorage) {
    const result = {scope: validUid(uid) ? 'account' : 'origin', removed: [], failed: []};
    let keys = [];
    try {
        for (let index = 0; index < storage.length; index++) {
            const key = storage.key(index);
            if (typeof key === 'string') keys.push(key);
        }
    } catch {
        result.failed.push('storage-unavailable');
        return result;
    }
    const targets = keys.filter(key => LEGACY_KEYS.includes(key) || LOCAL_VAULT_MATERIAL.some(({prefix}) =>
        result.scope === 'account' ? key === prefix + uid : key.startsWith(prefix)));
    for (const key of targets) {
        const category = LEGACY_KEYS.includes(key) ? 'legacy' : LOCAL_VAULT_MATERIAL.find(({prefix}) => key.startsWith(prefix)).category;
        try {
            storage.removeItem(key);
            if (storage.getItem(key) !== null) throw Error('NOT_REMOVED');
            if (!result.removed.includes(category)) result.removed.push(category);
        } catch {
            if (!result.failed.includes(category)) result.failed.push(category);
        }
    }
    return result;
}
