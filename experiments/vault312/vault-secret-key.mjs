// Format v1 uses 160 random bits encoded as 32 RFC 4648 Base32 characters.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const KEY_LENGTH = 32;

export function generateOfflineCode() {
    const random = globalThis.crypto.getRandomValues(new Uint8Array(KEY_LENGTH));
    try {
        // Each byte supplies five uniformly distributed bits.
        return Array.from(random, byte => ALPHABET[byte & 31]).join('');
    } finally {
        random.fill(0);
    }
}

export function encode32Bytes(bytes) {
    if (bytes.length !== 32) throw Error('Expected 32 bytes');
    let bits = 0, buffer = 0, text = '';
    for (const byte of bytes) {
        buffer = (buffer << 8) | byte;
        bits += 8;
        while (bits >= 5) {
            bits -= 5;
            text += ALPHABET[(buffer >>> bits) & 31];
        }
    }
    return text + ALPHABET[(buffer << (5 - bits)) & 31];
}

export function generateSecretKey() {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    try { return encode32Bytes(bytes); } finally { bytes.fill(0); }
}

export function normalize256(value) {
    if (typeof value !== 'string' || value.length > 64) throw Error('Invalid Security Key');
    const raw = /^(?:[A-Z2-7]{4}-){12}[A-Z2-7]{4}$/.test(value) ? value.replaceAll('-', '') : value;
    if (!/^[A-Z2-7]{51}[AQ]$/.test(raw) || raw.length !== 52) throw Error('Invalid Security Key');
    return raw;
}

export function normalizeSecretKey(value) {
    if (typeof value !== 'string' || value.length > 128) throw new TypeError('SECRET_KEY_INVALID');
    if (value.length >= 52) return normalize256(value);
    const key = value.replace(/[ -]/g, '');
    if (key.length !== KEY_LENGTH || /[^A-Z2-7]/.test(key)) throw new TypeError('SECRET_KEY_INVALID');
    return key;
}
