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
