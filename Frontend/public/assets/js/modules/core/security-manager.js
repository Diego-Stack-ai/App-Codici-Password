import {beginFrameCleanup, finishFrameCleanup} from '../../frame-navigation.js';

import {vaultFrameClient, confirmFrameAction, frameMediaLifetime} from './vault-frame-client.js';
import {authSessionFence} from '../../auth-session-fence.js';
import { encrypt, decrypt, isEncryptedValue, generateVaultKey, createVaultKeyring, wrapVaultKey, unwrapVaultKey, createVaultVerifier, verifyVaultVerifier } from './crypto-utils.js';
import { showInputModal, showToast, showConfirmModal } from '../../ui-core-v129.js';
import { db, auth } from '../../firebase-config.js?v=1.2.301';
import { doc, setDoc, updateDoc, runTransaction } from "/assets/js/vendor/firebase-runtime.js";
import { onAuthStateChanged } from "/assets/js/vendor/firebase-runtime.js";
import { setupWebAuthnPrf, getPrfOutput, deriveHkdfKey, encryptVaultSecret, decryptVaultSecret, generateHkdfSalt, isWebAuthnSupported } from './webauthn-manager.js';
import { saveVaultSession, restoreVaultSession, clearVaultSession, getVaultSessionExpiry, logErrorLabel } from './vault-session.js';
import { evaluatePassword, firstPasswordPolicyError, passwordPolicyMessage } from './password-policy.js';
import { getFirstCompany, getFirstPrivateAccount, getUserProfile, getUserSetting } from '../data/vault-repository.js';

let _vaultKeyMaterial = null;
let _vaultAutoUnlock = false;
let _isSoftLocked = false;
let _unlockPromise = null;
let _sessionGeneration = 0;
let _frameExpiry = null, _frameFencePermit = null;
// A2 owner uses the same manager; its only expiry authority is the broker.
export function setFrameExpiryAuthority(readExpiry) { _frameExpiry = readExpiry; }


function invalidatePendingUnlock() {
    _sessionGeneration++;
    _unlockPromise = null;
}

function assertCurrentSession(uid, generation, signal) {
    if (signal?.aborted) {
        const error = new Error('Sblocco Vault annullato.');
        error.name = 'AbortError';
        throw error;
    }
    if (!uid || auth.currentUser?.uid !== uid || generation !== _sessionGeneration) {
        const error = new Error('Sblocco Vault scaduto. Riprova.');
        error.code = 'vault/session-invalidated';
        throw error;
    }
}
const updateGlobalState = () => {};

const STORAGE_PREFIX = 'codex_vault_secret_';

// Il vecchio contenitore non era protetto da WebAuthn PRF. Viene soltanto
// eliminato: non deve più essere letto, decodificato o usato per lo sblocco.
function purgeDeprecatedVaultSecrets(uid = null) {
    localStorage.removeItem('codex_vault_secret');
    const scopedKey = getStorageKey(uid);
    const scopedValue = scopedKey ? localStorage.getItem(scopedKey) : null;
    if (scopedValue && !scopedValue.startsWith('{')) localStorage.removeItem(scopedKey);
}

purgeDeprecatedVaultSecrets();


// --- VAULT VERIFIER ---
const VERIFIER_STORAGE_PREFIX = 'codex_vault_verifier_';
const VERIFIER_MARKER = 'APP_CODICI_PASSWORD_VAULT_VERIFIER_V1';
const ENVELOPE_STORAGE_PREFIX = 'codex_vault_envelope_';

function getVerifierStorageKey(uid) {
    return uid ? `${VERIFIER_STORAGE_PREFIX}${uid}` : null;
}

async function createVerifier(masterPassword, uid) {
    const verifier = await createVaultVerifier(VERIFIER_MARKER, masterPassword);
    
    try {
        await setDoc(doc(db, 'users', uid, 'settings', 'security'), { verifier: verifier }, { merge: true });
    } catch (e) {
        console.error('Firestore verifier write failed:', logErrorLabel(e));
        throw e;
    }
    
    localStorage.setItem(getVerifierStorageKey(uid), JSON.stringify(verifier));
    return verifier;
}

async function migrateVerifierV1(masterPassword, uid, legacyVerifier) {
    const securityRef = doc(db, 'users', uid, 'settings', 'security');
    const replacement = await createVaultVerifier(
        VERIFIER_MARKER,
        masterPassword,
        legacyVerifier.createdAt || Date.now()
    );
    let verifierToCache = replacement;
    await runTransaction(db, async transaction => {
        const snap = await transaction.get(securityRef);
        const remote = snap.exists() ? snap.data().verifier : null;
        if (remote?.version === 1 && remote.ciphertext === legacyVerifier.ciphertext) {
            transaction.set(securityRef, { verifier: replacement }, { merge: true });
        } else if (remote?.version === 2) {
            verifierToCache = remote;
        } else {
            throw new Error('VAULT_VERIFIER_CHANGED');
        }
    });
    localStorage.setItem(getVerifierStorageKey(uid), JSON.stringify(verifierToCache));
}

async function verifyMasterPassword(masterPassword, uid) {
    let verifierStr = localStorage.getItem(getVerifierStorageKey(uid));
    let verifier = null;
    
    if (verifierStr) {
        try { verifier = JSON.parse(verifierStr); } catch (e) {}
    }
    
    if (!verifier || verifier.type !== 'vault-verifier' || !verifier.ciphertext) {
        try {
            const security = await getUserSetting(uid, 'security');
            if (security?.verifier) {
                verifier = security.verifier;
                localStorage.setItem(getVerifierStorageKey(uid), JSON.stringify(verifier));
            }
        } catch (e) {
            console.error('Failed to fetch verifier from Firestore', logErrorLabel(e));
            throw new Error('NETWORK_REQUIRED_FOR_SECURITY_SYNC');
        }
    }
    
    if (!verifier || verifier.type !== 'vault-verifier' || !verifier.ciphertext) {
        return 'LEGACY_MIGRATION_NEEDED';
    }
    
    try {
        if (verifier.version === 2) {
            return await verifyVaultVerifier(verifier, VERIFIER_MARKER, masterPassword);
        }
        const decrypted = await decrypt(verifier.ciphertext, masterPassword);
        const verified = decrypted === VERIFIER_MARKER;
        if (verified && verifier.version === 1) {
            // Upgrade opportunistico: un errore di rete non deve impedire lo
            // sblocco offline già verificato con il formato precedente.
            migrateVerifierV1(masterPassword, uid, verifier).catch(error => {
                console.warn('Vault verifier v2 migration deferred:', logErrorLabel(error));
            });
        }
        return verified;
    } catch (e) {
        return false;
    }
}

async function migrateLegacyVault(candidatePassword, uid) {
    try {
        const data = await getUserProfile(uid);
        if (data) {
            const testFields = ['nome', 'cognome', 'cf', 'birth_place', 'note'];
            for (const field of testFields) {
                if (data[field] && isEncryptedValue(data[field])) {
                    const decrypted = await decrypt(data[field], candidatePassword);
                    if (decrypted && decrypted !== '--ERRORE--') {
                        await createVerifier(candidatePassword, uid);
                        return true;
                    } else if (decrypted === '--ERRORE--') {
                        return false;
                    }
                }
            }
        }
        
        const accountData = await getFirstPrivateAccount(uid);
        if (accountData) {
            const testFields = ['username', 'account', 'password', 'note'];
            for (const field of testFields) {
                if (accountData[field] && isEncryptedValue(accountData[field])) {
                    const decrypted = await decrypt(accountData[field], candidatePassword);
                    if (decrypted && decrypted !== '--ERRORE--') {
                        await createVerifier(candidatePassword, uid);
                        return true;
                    } else if (decrypted === '--ERRORE--') {
                        return false;
                    }
                }
            }
            console.warn('Found account but no verifiable encrypted fields.');
            return false;
        }
        
        const firstCompany = await getFirstCompany(uid);
        if (!firstCompany) {
            await createVerifier(candidatePassword, uid);
            return true;
        } else {
            console.warn('Found aziende but did not find accounts to verify. Failing closed.');
            return false;
        }
    } catch (e) {
        console.error('Migration check failed:', logErrorLabel(e));
        throw new Error('NETWORK_REQUIRED_FOR_SECURITY_SYNC');
    }
}
// ----------------------

function getStorageKey(uid) {
    return uid ? `${STORAGE_PREFIX}${uid}` : null;
}

function _clearSessionStorage() {
    clearVaultSession();
    updateGlobalState();
}

// FIX 4: Cleanup centralizzato su logout / cambio UID
let _currentUid = null;
onAuthStateChanged(auth, (user) => {
    if (!user) {
        clearSession();
        _currentUid = null;
    } else {
        purgeDeprecatedVaultSecrets(user.uid);
        if (_currentUid && _currentUid !== user.uid) {
            clearSession();
        }
        _currentUid = user.uid;
    }
});

export function softLock() {
    if (vaultFrameClient.isChild()) vaultFrameClient.lock();
    invalidatePendingUnlock();
    _isSoftLocked = true;
    _vaultKeyMaterial = null; _frameFencePermit = null;
    _clearSessionStorage();
    globalThis.dispatchEvent?.(new Event('vault-session-locked'));
    updateGlobalState();
}

export function isAutoUnlockActive() {
    if (_vaultAutoUnlock && _vaultKeyMaterial) {
        updateGlobalState();
        return true;
    }
    const uid = auth.currentUser?.uid;
    const scopedKey = getStorageKey(uid);
    if (scopedKey && localStorage.getItem(scopedKey)) return true;
    return false;
}

// Read-only state check: never prompt or recover a key to authorize an export.
export function isVaultUnlocked() {
    const expiry = _frameExpiry ? _frameExpiry() : getVaultSessionExpiry();
    if (vaultFrameClient.isChild() && (!vaultFrameClient.isUnlocked() || !_frameFencePermit || !authSessionFence.isLocallyCurrent(_frameFencePermit))) return false;
    return Boolean(_vaultKeyMaterial && !_isSoftLocked && _currentUid &&
        auth.currentUser?.uid === _currentUid && (!expiry || Date.now() < expiry));
}

function getEnvelopeStorageKey(uid) {
    return uid ? `${ENVELOPE_STORAGE_PREFIX}${uid}` : null;
}

async function loadVaultEnvelope(uid) {
    const cached = localStorage.getItem(getEnvelopeStorageKey(uid));
    if (cached) {
        try {
            const parsed = JSON.parse(cached);
            if (parsed?.version === 2) return parsed;
        } catch (error) { /* recupera dalla copia remota */ }
    }
    const security = await getUserSetting(uid, 'security');
    const envelope = security?.vaultKeyEnvelope || null;
    if (envelope?.version === 2) localStorage.setItem(getEnvelopeStorageKey(uid), JSON.stringify(envelope));
    return envelope || null;
}

async function saveVaultEnvelope(uid, envelope) {
    await setDoc(doc(db, 'users', uid, 'settings', 'security'), { vaultKeyEnvelope: envelope }, { merge: true });
    localStorage.setItem(getEnvelopeStorageKey(uid), JSON.stringify(envelope));
}

async function resolveVaultKey(masterPassword, uid, newVault) {
    let envelope = await loadVaultEnvelope(uid);
    if (!envelope) {
        // I vault esistenti mantengono inizialmente la chiave dati corrente per evitare
        // una ricifratura non atomica. I vault nuovi ricevono subito 256 bit casuali.
        const vaultKey = newVault
            ? generateVaultKey()
            : createVaultKeyring(generateVaultKey(), masterPassword);
        envelope = await wrapVaultKey(vaultKey, masterPassword, newVault ? 'random' : 'random-with-legacy-fallback');
        await saveVaultEnvelope(uid, envelope);
        return vaultKey;
    }
    return unwrapVaultKey(envelope, masterPassword);
}

async function isNewVault(uid) {
    const [userData, firstAccount, firstCompany] = await Promise.all([
        getUserProfile(uid),
        getFirstPrivateAccount(uid),
        getFirstCompany(uid)
    ]);
    const encryptedProfileFields = ['nome', 'cognome', 'cf', 'birth_place', 'note']
        .some(field => isEncryptedValue(userData?.[field]));
    return !encryptedProfileFields && !firstAccount && !firstCompany;
}

export function isBiometricUnlockConfigured() {
    const uid = auth.currentUser?.uid;
    purgeDeprecatedVaultSecrets(uid);
    const scopedKey = getStorageKey(uid);
    return !!(scopedKey && localStorage.getItem(scopedKey));
}

export async function ensureVaultKeyMaterial(options = {}) {
    const forceReload = typeof options === 'boolean' ? options : !!options.forceReload;
    if (vaultFrameClient.isChild()) {
        if (_vaultKeyMaterial && !forceReload && isVaultUnlocked()) return _vaultKeyMaterial;
        if (_unlockPromise && !forceReload) return _unlockPromise;
        const frameOperation = ensureFrameMaterial(forceReload);
        _unlockPromise = frameOperation;
        try {return await frameOperation;}
        catch (error) {
            if (_unlockPromise === frameOperation) clearSession({notifyFrame: error?.message !== 'FRAME_HIDDEN'});
            throw error;
        }
        finally {if (_unlockPromise === frameOperation) _unlockPromise = null;}
    }
    if (_vaultKeyMaterial && !isVaultUnlocked()) softLock();
    if (_vaultKeyMaterial && !forceReload && !options.readUnlockState) return _vaultKeyMaterial;
    if (_unlockPromise && !forceReload && !options.readUnlockState) return _unlockPromise;

    const operation = ensureVaultKeyMaterialInternal(options);
    _unlockPromise = operation;
    try {
        return await operation;
    } finally {
        if (_unlockPromise === operation) _unlockPromise = null;
    }
}

async function ensureFrameMaterial(fresh) {
    const uid = auth.currentUser?.uid, generation = _sessionGeneration;
    const transportGeneration = vaultFrameClient.generation();
    const permit = await authSessionFence.readPermit();
    assertCurrentSession(uid, generation);
    if (!permit) throw Error('FRAME_AUTH_DENIED');
    const reply = await vaultFrameClient.request(fresh ? 'rekey' : 'key');
    assertCurrentSession(uid, generation);
    if (!await authSessionFence.isCurrent(permit)) throw Error('FRAME_AUTH_DENIED');
    assertCurrentSession(uid, generation);
    if (transportGeneration !== vaultFrameClient.generation() || !vaultFrameClient.isUnlocked() ||
        reply.kind !== 'key' || typeof reply.material !== 'string' || !reply.material) throw Error('FRAME_KEY_DENIED');
    // Transient child RAM only. No child session-save event or independent timer.
    _frameFencePermit = permit;
    _vaultKeyMaterial = reply.material;
    _isSoftLocked = false; _vaultAutoUnlock = true;
    return _vaultKeyMaterial;
}

async function ensureVaultKeyMaterialInternal(options = {}) {
    if (options.readUnlockState) {
        const uid = auth.currentUser?.uid;
        const generation = _sessionGeneration;
        const assertCurrent = () => assertCurrentSession(uid, generation, options.signal);
        const {unlockVaultFromServer} = await import('./vault-secret-key.js');
        let usedLegacy = false;
        const material = await unlockVaultFromServer({
            uid,
            assertCurrent,
            readUnlockState: options.readUnlockState,
            readSecretKey: async () => (await showInputModal(
                "SBLOCCO VAULT", '', "Secret Key", "Inserisci o incolla la Secret Key dal kit.",
                {vaultSecret: true, signal: options.signal}
            )) || null,
            unlockLegacy: () => {
                usedLegacy = true;
                return ensureLegacyVaultKeyMaterial(options);
            }
        });
        assertCurrent();
        if (!material) throw new Error("Chiave di crittografia non fornita.");
        if (!usedLegacy) {
            _vaultKeyMaterial = material;
            _vaultAutoUnlock = false;
            _isSoftLocked = false;
            updateGlobalState();
        }
        return material;
    }
    return ensureLegacyVaultKeyMaterial(options);
}

async function ensureLegacyVaultKeyMaterial(options) {
    const generation = _sessionGeneration;
    const forceReload = typeof options === 'boolean' ? options : !!options.forceReload;
    const promptImmediately = typeof options === 'object' && options.promptImmediately === true;
    const allowBiometricForReload = typeof options === 'object' && options.allowBiometricForReload === true;

    if (_vaultKeyMaterial && !forceReload) return _vaultKeyMaterial;

    const uid = auth.currentUser?.uid;
    const assertCurrent = () => assertCurrentSession(uid, generation, options.signal);
    assertCurrent();
    if (!forceReload && uid) {
        const sessionKey = await restoreVaultSession(uid);
        assertCurrent();
        if (sessionKey) {
            _vaultKeyMaterial = sessionKey;
            _isSoftLocked = false;
            _vaultAutoUnlock = true;
            updateGlobalState();
            return _vaultKeyMaterial;
        }
    }

    if (!forceReload || allowBiometricForReload) {
        const recovered = await tryBiometricUnlock({signal: options.signal});
        assertCurrent();
        if (recovered) {
            _vaultKeyMaterial = recovered;
            await saveVaultSession(_vaultKeyMaterial, uid);
            assertCurrent();
            updateGlobalState();
            return _vaultKeyMaterial;
        }
    }

    let msg = "Master Password";
    let description = `${passwordPolicyMessage('master')} Deve essere diversa dalla password dell’account. Non è recuperabile.`;

    // Nei flussi su richiesta non bloccare l'apertura del campo con letture Firestore.
    // La verifica completa della Vault resta invariata dopo l'inserimento.
    const offerMasterSuggestion = !promptImmediately
        && !isBiometricUnlockConfigured()
        && await isNewVault(uid);
    assertCurrent();
    const pass = await showInputModal(
        "SBLOCCO VAULT", '', msg, description,
        { vaultSecret: true, signal: options.signal, ...(offerMasterSuggestion ? { suggestPassword: true, length: 24 } : {}) }
    );
    assertCurrent();

    if (pass) {
        const cleanPass = pass.normalize('NFC').trim();
        
        try {
            const verificationResult = await verifyMasterPassword(cleanPass, uid);
            assertCurrent();
            
            if (verificationResult === true) {
                // Success
            } else if (verificationResult === 'LEGACY_MIGRATION_NEEDED') {
                if (await isNewVault(uid)) {
                    if (!evaluatePassword(cleanPass, 'master').valid) {
                        showToast(firstPasswordPolicyError(cleanPass, 'master'), "warning");
                        throw new Error("Master password policy failed");
                    }
                    const confirmation = await showInputModal(
                        "CONFERMA MASTER PASSWORD",
                        '',
                        "Reinserisci la Master Password",
                        "Conservala in un luogo sicuro: non può essere recuperata.",
                        { vaultSecret: true, signal: options.signal }
                    );
                    if (!confirmation || confirmation.normalize('NFC').trim() !== cleanPass) {
                        showToast("Le Master Password non coincidono.", "error");
                        throw new Error("Master password confirmation failed");
                    }
                    await createVerifier(cleanPass, uid);
                } else {
                    const migrated = await migrateLegacyVault(cleanPass, uid);
                    if (!migrated) {
                        showToast("Password errata o migrazione fallita.", "error");
                        throw new Error("Vault verification failed");
                    }
                }
            } else {
                showToast("Password Vault Errata", "error");
                throw new Error("Vault verification failed");
            }
        } catch (e) {
            if (e.message === 'NETWORK_REQUIRED_FOR_SECURITY_SYNC') {
                showToast("Per completare l'aggiornamento di sicurezza è necessaria una connessione.", "error");
            }
            throw e;
        }

        const vaultKey = await resolveVaultKey(cleanPass, uid, await isNewVault(uid));
        assertCurrent();
        _vaultKeyMaterial = vaultKey;
        _isSoftLocked = false;
        _vaultAutoUnlock = true;
        await saveVaultSession(_vaultKeyMaterial, uid);
        assertCurrent();
        updateGlobalState();

        showToast("Vault sbloccata correttamente!", "success");
        return _vaultKeyMaterial;
    }

    throw new Error("Chiave di crittografia non fornita.");
}

export async function resetVault() {
    if (vaultFrameClient.isChild()) await confirmFrameAction('permanent-delete', {scope: 'local-vault'});
    const cleanupToken = vaultFrameClient.isChild() ? beginFrameCleanup('vault-reset') : null;
    try {
    invalidatePendingUnlock();
    _vaultKeyMaterial = null; _frameFencePermit = null;
    _vaultAutoUnlock = false;
    _isSoftLocked = false;
    _clearSessionStorage();
    globalThis.dispatchEvent?.(new Event('vault-session-locked'));
    const uid = auth.currentUser?.uid;
    let syncFailed = false;
    if (uid) {
        localStorage.removeItem(getStorageKey(uid));
        try {
            await updateDoc(doc(db, "users", uid), { settings_biometric: false });
        } catch (error) {
            console.error("Biometric preference cleanup failed", logErrorLabel(error));
            showToast("Accesso biometrico rimosso dal dispositivo; sincronizzazione non riuscita.", "warning");
            syncFailed = true;
        }
    }
    updateGlobalState();
    showToast("Accesso biometrico rimosso. La Vault richiederà la Master Password.", "info");
    setTimeout(() => window.location.reload(), 1500);
    return !syncFailed;
    } finally {if (cleanupToken) finishFrameCleanup(cleanupToken);}
}

async function tryBiometricUnlock({signal} = {}) {
    const uid = auth.currentUser?.uid;
    if (!uid) return null;
    const generation = _sessionGeneration;
    const assertCurrent = () => assertCurrentSession(uid, generation, signal);
    assertCurrent();
    
    const encryptedSecret = localStorage.getItem(getStorageKey(uid));
    
    if (!encryptedSecret) return null;

    if (!encryptedSecret.startsWith('{')) {
        return null;
    }

    try {
        const data = JSON.parse(encryptedSecret);
        if (![1, 2].includes(data.version) || !data.credentialId || !(data.encryptedVaultKey || data.encryptedMasterKey)) return null;

        const prfOutput = await getPrfOutput(data.credentialId, data.prfSalt, data.rpId || null, {signal});
        assertCurrent();
        const aesKey = await deriveHkdfKey(prfOutput, data.hkdfSalt);
        assertCurrent();
        const secret = await decryptVaultSecret(data.encryptedVaultKey || data.encryptedMasterKey, data.iv, aesKey);
        assertCurrent();
        
        // VERIFY WITH VAULT VERIFIER
        if (data.version === 2) {
            showToast('Accesso Biometrico Confermato', 'success');
            return secret;
        }

        const verificationResult = await verifyMasterPassword(secret, uid);
        assertCurrent();
        
        if (verificationResult === true) {
            const isNew = await isNewVault(uid);
            assertCurrent();
            const vaultKey = await resolveVaultKey(secret, uid, isNew);
            assertCurrent();
            showToast('Accesso Biometrico Confermato', 'success');
            return vaultKey;
        } else if (verificationResult === 'LEGACY_MIGRATION_NEEDED') {
            const migrated = await migrateLegacyVault(secret, uid);
            assertCurrent();
            if (migrated) {
                const isNew = await isNewVault(uid);
                assertCurrent();
                const vaultKey = await resolveVaultKey(secret, uid, isNew);
                assertCurrent();
                showToast('Accesso Biometrico Confermato (Migrato)', 'success');
                return vaultKey;
            }
        }
        
        console.warn('Biometric PRF decrypted secret but Vault Verifier rejected it.');
        return null;
        
    } catch (e) {
        assertCurrent();
        if (e.message === 'NETWORK_REQUIRED_FOR_SECURITY_SYNC') {
            showToast('Connessione necessaria per verifica sicurezza offline.', 'warning');
        } else {
            console.error('[SECURITY-AUDIT] Biometric recovery failed:', logErrorLabel(e));
        }
        return null;
    }
}

export async function enableBiometricUnlock(pass) {
    if (!pass) return false;
    
    if (!await isWebAuthnSupported()) {
        showToast("WebAuthn non è supportato su questo dispositivo.", "error");
        return false;
    }

    const cleanPass = String(pass).normalize('NFC').trim();
    
    try {
        const user = auth.currentUser;
        if (!user) throw new Error("Utente non loggato");

        const setup = await setupWebAuthnPrf(user.uid, user.email);
        
        // FIX 3: Evitare doppio prompt
        const prfOutput = setup.prfOutput || await getPrfOutput(setup.credentialId, setup.prfSalt, setup.rpId);
        
        const hkdfSalt = generateHkdfSalt();
        const aesKey = await deriveHkdfKey(prfOutput, hkdfSalt);
        
        const encrypted = await encryptVaultSecret(cleanPass, aesKey);

        const container = {
            version: 2,
            credentialId: setup.credentialId,
            rpId: setup.rpId,
            encryptedVaultKey: encrypted.ciphertext,
            iv: encrypted.iv,
            hkdfSalt: hkdfSalt,
            prfSalt: setup.prfSalt,
            algorithm: "AES-GCM-256",
            createdAt: Date.now()
        };

        const scopedKey = getStorageKey(user.uid);
        localStorage.setItem(scopedKey, JSON.stringify(container));
        
        // Aggiorna impostazione su Firebase
        await updateDoc(doc(db, "users", user.uid), { settings_biometric: true });

        showToast("Biometria PRF configurata localmente in modo sicuro", "success");
        return true;
    } catch (e) {
        console.error("Biometric setup failed", logErrorLabel(e));
        if (e.message === 'PRF_NOT_SUPPORTED') {
            showToast("Il dispositivo non supporta l'estensione PRF. Impossibile usare la biometria offline.", "error");
            // Se fallisce, eliminiamo anche la falsa biometria se c'era
            const uid = auth.currentUser?.uid;
            if (uid) localStorage.removeItem(getStorageKey(uid));
        } else {
            showToast("Errore durante la configurazione della biometria.", "error");
        }
        return false;
    }
}

export async function changeMasterPassword() {
    const generation = _sessionGeneration;
    const uid = auth.currentUser?.uid;
    const lifetime = frameMediaLifetime();
    const assertCurrent = () => {assertCurrentSession(uid, generation); if (!lifetime.valid()) throw Error('FRAME_CONFIRMATION_REQUIRED');};
    try {
    if (!uid) throw new Error('Utente non autenticato.');
    const oldPassword = await showInputModal('CAMBIA MASTER PASSWORD', '', 'Master Password attuale', 'Verifica la chiave attuale della Vault.', { vaultSecret: true, signal: lifetime.signal });
    assertCurrent();
    if (!oldPassword) return false;
    const cleanOld = oldPassword.normalize('NFC').trim();
    if (await verifyMasterPassword(cleanOld, uid) !== true) throw new Error('Master Password attuale errata.');

    const newPassword = await showInputModal('NUOVA MASTER PASSWORD', '', 'Nuova Master Password', passwordPolicyMessage('master'), { vaultSecret: true, suggestPassword: true, length: 24, passwordType: 'master', signal: lifetime.signal });
    assertCurrent();
    if (!newPassword) return false;
    const cleanNew = newPassword.normalize('NFC').trim();
    if (!evaluatePassword(cleanNew, 'master').valid) throw new Error(firstPasswordPolicyError(cleanNew, 'master'));
    if (cleanNew === cleanOld) throw new Error('La nuova Master Password deve essere diversa dalla precedente.');
    const confirmation = await showInputModal('CONFERMA MASTER PASSWORD', '', 'Reinserisci la nuova Master Password', 'Il cambio non modifica la password di login.', { vaultSecret: true, signal: lifetime.signal });
    assertCurrent();
    if (!confirmation || confirmation.normalize('NFC').trim() !== cleanNew) throw new Error('Le nuove Master Password non coincidono.');

    const envelope = await loadVaultEnvelope(uid);
    const vaultKey = envelope
        ? await unwrapVaultKey(envelope, cleanOld)
        : createVaultKeyring(generateVaultKey(), cleanOld);
    const newEnvelope = await wrapVaultKey(vaultKey, cleanNew, envelope?.keyOrigin || 'random-with-legacy-fallback');
    const verifier = await createVaultVerifier(VERIFIER_MARKER, cleanNew);
    assertCurrent();
    await confirmFrameAction('master-change', {scope: 'vault', uid});
    assertCurrent();
    await setDoc(doc(db, 'users', uid, 'settings', 'security'), { verifier, vaultKeyEnvelope: newEnvelope }, { merge: true });
    // Copie cifrate aggiornate anche dopo logout.
    localStorage.setItem(getVerifierStorageKey(uid), JSON.stringify(verifier));
    localStorage.setItem(getEnvelopeStorageKey(uid), JSON.stringify(newEnvelope));
    localStorage.removeItem(getStorageKey(uid));
    assertCurrent();
    if (vaultFrameClient.isChild()) {clearSession(); return true;}
    _vaultKeyMaterial = vaultKey;
    await saveVaultSession(vaultKey, uid);
    assertCurrent();
    showToast('Master Password modificata. Riattiva la biometria su questo dispositivo.', 'success');
    return true;
    } finally {lifetime.dispose();}
}

window.addEventListener('private-auth-blocked', () => clearSession());
window.addEventListener('pagehide', () => clearSession({notifyFrame: false}));
globalThis.document?.addEventListener('freeze', () => clearSession());
vaultFrameClient.onClear(() => clearSession({notifyFrame: false}));

export function clearSession({notifyFrame = true} = {}) {
    if (notifyFrame && vaultFrameClient.isChild()) vaultFrameClient.lock();
    invalidatePendingUnlock();
    _vaultKeyMaterial = null; _frameFencePermit = null;
    _vaultAutoUnlock = false;
    _isSoftLocked = false;
    _clearSessionStorage();
    globalThis.dispatchEvent?.(new Event('vault-session-locked'));
    updateGlobalState();
}

updateGlobalState();
// Alias di compatibilità: i moduli esistenti migreranno gradualmente al nome canonico.
export const ensureMasterKey = ensureVaultKeyMaterial;
export { encrypt, decrypt };
