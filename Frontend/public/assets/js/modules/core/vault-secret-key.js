// Format v1 uses 160 random bits encoded as 32 RFC 4648 Base32 characters.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const KEY_LENGTH = 32;

export function generateSecretKey() {
    const random = globalThis.crypto.getRandomValues(new Uint8Array(KEY_LENGTH));
    try {
        // Each byte supplies five uniformly distributed bits.
        return Array.from(random, byte => ALPHABET[byte & 31]).join('');
    } finally {
        random.fill(0);
    }
}

export function normalizeSecretKey(value) {
    if (typeof value !== 'string' || value.length > 128) throw new TypeError('SECRET_KEY_INVALID');
    const key = value.replace(/[ -]/g, '');
    if (key.length !== KEY_LENGTH || /[^A-Z2-7]/.test(key)) throw new TypeError('SECRET_KEY_INVALID');
    return key;
}

export function formatSecretKey(value) {
    return normalizeSecretKey(value).match(/.{4}/g).join('-');
}

const encoder = new TextEncoder();
const envelopeType = 'vault-secret-key-envelope';

function envelopeContext(uid) {
    if (typeof uid !== 'string' || !uid || uid.length > 128) throw new TypeError('VAULT_UID_INVALID');
    return encoder.encode(JSON.stringify(['CodiciPassword', envelopeType, 1, uid]));
}

function base64(bytes) {
    return btoa(String.fromCharCode(...bytes));
}

function readBase64(value, size) {
    if (typeof value !== 'string' || value.length !== 4 * Math.ceil(size / 3)) {
        throw new TypeError('SECRET_KEY_ENVELOPE_INVALID');
    }
    const bytes = Uint8Array.from(atob(value), character => character.charCodeAt(0));
    if (bytes.length !== size || base64(bytes) !== value) throw new TypeError('SECRET_KEY_ENVELOPE_INVALID');
    return bytes;
}

async function deriveWrappingKey(secretKey, salt, context, usage) {
    const bytes = encoder.encode(normalizeSecretKey(secretKey));
    try {
        const input = await crypto.subtle.importKey('raw', bytes, 'HKDF', false, ['deriveKey']);
        return await crypto.subtle.deriveKey(
            {name: 'HKDF', hash: 'SHA-256', salt, info: context},
            input, {name: 'AES-GCM', length: 256}, false, [usage]
        );
    } finally {
        bytes.fill(0);
    }
}

export async function wrapVaultKeyWithSecretKey(vaultKey, secretKey, uid) {
    const context = envelopeContext(uid);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plaintext = readBase64(vaultKey, 32);
    try {
        const key = await deriveWrappingKey(secretKey, salt, context, 'encrypt');
        const ciphertext = await crypto.subtle.encrypt({name: 'AES-GCM', iv, additionalData: context}, key, plaintext);
        return {version: 1, type: envelopeType, salt: base64(salt), iv: base64(iv), wrappedKey: base64(new Uint8Array(ciphertext))};
    } finally {
        plaintext.fill(0);
    }
}

export async function unwrapVaultKeyWithSecretKey(envelope, secretKey, uid) {
    if (envelope?.version !== 1 || envelope?.type !== envelopeType) throw new TypeError('SECRET_KEY_ENVELOPE_INVALID');
    const context = envelopeContext(uid);
    const salt = readBase64(envelope.salt, 16);
    const iv = readBase64(envelope.iv, 12);
    const ciphertext = readBase64(envelope.wrappedKey, 48);
    const key = await deriveWrappingKey(secretKey, salt, context, 'decrypt');
    const plaintext = new Uint8Array(await crypto.subtle.decrypt({name: 'AES-GCM', iv, additionalData: context}, key, ciphertext));
    try {
        return base64(plaintext);
    } finally {
        plaintext.fill(0);
    }
}

/**
 * Ask the caller to present the kit and collect the user's copy before returning
 * an envelope for registration. Cancellation or an incorrect copy returns no envelope.
 */
export async function prepareSecretKeyEnrollment(vaultKey, uid, confirmFromKit) {
    const secretKey = generateSecretKey();
    const envelope = await wrapVaultKeyWithSecretKey(vaultKey, secretKey, uid);
    const enteredKey = await confirmFromKit(formatSecretKey(secretKey));
    if (enteredKey === null) return null;
    await unwrapVaultKeyWithSecretKey(envelope, enteredKey, uid);
    return envelope;
}

export async function deriveVaultAuthKey(keyMaterial, uid) {
    if (typeof uid !== 'string' || !uid || uid.length > 128) throw new TypeError('VAULT_UID_INVALID');
    if (typeof keyMaterial !== 'string') throw new TypeError('VAULT_PRIMARY_KEY_INVALID');
    const encoded = keyMaterial.startsWith('CPVK2:')
        ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(keyMaterial.slice(6)), character => character.charCodeAt(0))))?.primaryKey
        : keyMaterial;
    const primary = readBase64(encoded, 32);
    try {
        const input = await crypto.subtle.importKey('raw', primary, 'HKDF', false, ['deriveBits']);
        const bits = new Uint8Array(await crypto.subtle.deriveBits({
            name: 'HKDF', hash: 'SHA-256', salt: encoder.encode(uid),
            info: encoder.encode('CodiciPassword:vault-auth:v1')
        }, input, 256));
        try {
            return base64(bits).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
        } finally {
            bits.fill(0);
        }
    } finally {
        primary.fill(0);
    }
}

/** Select from an authoritative account state read by the caller. */
export async function resolveVaultUnlockMaterial({uid, state, readSecretKey, unlockLegacy, assertCurrent}) {
    assertCurrent();
    if (state?.uid !== uid || !uid) throw new Error('VAULT_UNLOCK_STATE_INVALID');
    if (state.mode === 'legacy') {
        const material = await unlockLegacy();
        assertCurrent();
        return material;
    }
    if (state.mode !== 'secret-key' || !Number.isSafeInteger(state.generation) ||
        state.generation < 1 || state.envelopeGeneration !== state.generation || !state.envelope) {
        throw new Error('VAULT_UNLOCK_STATE_INVALID');
    }
    const secretKey = await readSecretKey();
    assertCurrent();
    if (secretKey === null) return null;
    const material = await unwrapVaultKeyWithSecretKey(state.envelope, secretKey, uid);
    assertCurrent();
    return material;
}

export async function unlockVaultFromServer({readUnlockState, ...options}) {
    options.assertCurrent();
    const state = await readUnlockState();
    return resolveVaultUnlockMaterial({...options, state});
}

export async function unlockVaultForManager({uid, assertCurrent, showInputModal, options, accept, unlockLegacy}) {
    let usedLegacy = false;
    const material = await unlockVaultFromServer({
        uid, assertCurrent, readUnlockState: options.readUnlockState,
        readSecretKey: async () => (await showInputModal('SBLOCCO VAULT', '', 'Secret Key',
            'Inserisci o incolla la Secret Key dal kit.', {vaultSecret: true, signal: options.signal})) || null,
        unlockLegacy: () => {
            usedLegacy = true;
            return unlockLegacy();
        }
    });
    assertCurrent();
    if (!material) throw new Error('Chiave di crittografia non fornita.');
    return usedLegacy ? material : accept(material);
}
