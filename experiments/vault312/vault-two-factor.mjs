import {evaluatePassword} from "../../Frontend/public/assets/js/modules/core/password-policy.js";
import {normalize256,normalizeSecretKey} from './vault-secret-key.mjs';
const encoder = new TextEncoder();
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


function context({uid, generation, keyringBox}, purpose) {
    if (typeof uid !== 'string' || !uid || uid.length > 128 ||
        !Number.isSafeInteger(generation) || generation < 1) throw Error('INVALID_CONTEXT');
    const parts = ['CodiciPassword', 'vault-envelope', 2, purpose, uid, generation];
    if (keyringBox) parts.push('CPVK2-sidecar-v1');
    return encoder.encode(JSON.stringify(parts));
}

async function wrappingKey(purpose, factors, salt, aad, usage) {
    const security = encoder.encode(normalize256(factors.secretKey));
    let second, combined;
    try {
        if (purpose === 'unlock') {
            if (typeof factors.password !== 'string' || !factors.password.length) throw Error('PASSWORD_REQUIRED');
            const passwordBytes = encoder.encode(factors.password);
            try {
                const password = await crypto.subtle.importKey('raw', passwordBytes, 'PBKDF2', false, ['deriveBits']);
                second = new Uint8Array(await crypto.subtle.deriveBits(
                    {name:'PBKDF2', hash:'SHA-256', iterations:650000, salt}, password, 256));
            } finally { passwordBytes.fill(0); }
        } else if (purpose === 'recovery') {
            second = encoder.encode(normalizeSecretKey(factors.recoveryCode));
        } else throw Error('INVALID_PURPOSE');
        // Both inputs are fixed length. HKDF info separates the two protocols.
        combined = new Uint8Array(security.length + second.length);
        combined.set(security);
        combined.set(second, security.length);
        const input = await crypto.subtle.importKey('raw', combined, 'HKDF', false, ['deriveKey']);
        return await crypto.subtle.deriveKey({name:'HKDF', hash:'SHA-256', salt, info:aad},
            input, {name:'AES-GCM', length:256}, false, [usage]);
    } finally {
        security.fill(0);
        second?.fill(0);
        combined?.fill(0);
    }
}

async function seal(material, account, purpose, factors) {
    const aad = context(account, purpose);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await wrappingKey(purpose, factors, salt, aad, 'encrypt');
    const clear = readBase64(material, 32);
    try {
        const cipher = await crypto.subtle.encrypt({name:'AES-GCM', iv, additionalData:aad}, key, clear);
        return {version:2, purpose, salt:base64(salt), iv:base64(iv), wrappedKey:base64(new Uint8Array(cipher))};
    } finally { clear.fill(0); }
}

async function openWrappingMaterial(envelope, account, purpose, factors) {
    if (envelope?.version !== 2 || envelope.purpose !== purpose) throw Error('INVALID_ENVELOPE');
    const aad = context(account, purpose);
    const key = await wrappingKey(purpose, factors, readBase64(envelope.salt, 16), aad, 'decrypt');
    const clear = new Uint8Array(await crypto.subtle.decrypt(
        {name:'AES-GCM', iv:readBase64(envelope.iv, 12), additionalData:aad}, key, readBase64(envelope.wrappedKey, 48)));
    try { return base64(clear); } finally { clear.fill(0); }
}

async function ringKey(raw, usage) {
    return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, [usage]);
}

export async function open(envelope, account, purpose, factors) {
    const material = await openWrappingMaterial(envelope, account, purpose, factors);
    if (!account.keyringBox) return material;
    const {version, iv, ciphertext} = account.keyringBox;
    if (version !== 1 || typeof ciphertext !== 'string' || ciphertext.length > 24000) throw Error('INVALID_KEYRING_BOX');
    const raw = readBase64(material, 32);
    let clear;
    try {
        const cipher = Uint8Array.from(atob(ciphertext), c => c.charCodeAt(0));
        clear = new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM', iv:readBase64(iv,12),
            additionalData:context(account,'keyring')}, await ringKey(raw,'decrypt'), cipher));
        const ring = new TextDecoder('utf-8',{fatal:true}).decode(clear);
        if (!ring.startsWith('CPVK2:')) throw Error('INVALID_KEYRING_BOX');
        return ring;
    } finally { raw.fill(0); clear?.fill(0); }
}

export async function preparePasswordChange(state, oldPassword, newPassword, secretKey) {
    if (!evaluatePassword(newPassword,'account').valid) throw Error('PASSWORD_POLICY');
    const material = await openWrappingMaterial(state.envelope,state,'unlock',{password:oldPassword,secretKey});
    return {...state,envelope:await seal(material,state,'unlock',{password:newPassword,secretKey})};
}

export async function sealRestoredVault(material, account, factors) {
    if (!evaluatePassword(factors.password, 'account').valid) throw Error('PASSWORD_POLICY');
    if (normalize256(factors.secretKey) === normalizeSecretKey(factors.recoveryCode)) throw Error('SEPARATE_CODES_REQUIRED');
    let keyringBox;
    if (material.startsWith('CPVK2:')) {
        const raw = crypto.getRandomValues(new Uint8Array(32));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const clear = encoder.encode(material);
        try {
            if (clear.length > 16384) throw Error('KEYRING_TOO_LARGE');
            const cipher = await crypto.subtle.encrypt({name:'AES-GCM', iv,
                additionalData:context({...account,keyringBox:true},'keyring')}, await ringKey(raw,'encrypt'), clear);
            keyringBox = {version:1, iv:base64(iv), ciphertext:base64(new Uint8Array(cipher))};
            account = {...account,keyringBox};
            material = base64(raw);
        } finally { raw.fill(0); clear.fill(0); }
    }
    return {
        ...(keyringBox ? {keyringBox} : {}),
        secretKeyEnvelope: await seal(material, account, 'unlock', factors),
        recovery: await seal(material, account, 'recovery', factors)
    };
}
