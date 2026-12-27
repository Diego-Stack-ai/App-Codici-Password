const KEY_LENGTH = 32;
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
