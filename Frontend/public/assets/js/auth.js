import {beginFrameLogout} from './frame-navigation.js';
import { getDocSmart as getDoc } from "/assets/js/offline-firestore.js";
import { auth, db } from './firebase-config.js?v=1.2.312';
import { LOG } from './logger.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile, sendPasswordResetEmail, sendEmailVerification, setPersistence, browserLocalPersistence, browserSessionPersistence, getMultiFactorResolver, TotpMultiFactorGenerator } from "/assets/js/vendor/firebase-runtime.js";
import { doc, setDoc } from "/assets/js/vendor/firebase-runtime.js";
import { showToast } from './ui-core-v129.js';
import { logError } from './utils.js';
import { ACCOUNT_PASSWORD_POLICY_VERSION, evaluatePassword, firstPasswordPolicyError } from './modules/core/password-policy.js';
import { authSessionFence } from './auth-session-fence.js';
import {ONLINE_VAULT_ENABLED, hasCompleteRecoveryIntent, COMPLETE_RECOVERY_ENABLED, COMPLETE_RECOVERY_PATH, COMPLETE_RECOVERY_LOGIN_PATH} from './app-env.js';
const FIRST_CONFIGURATION_VERSION = 1;
const normalizeLanguage = (value, fallback = 'it') => {
    const code = String(value || '').trim().toLowerCase().split('-')[0];
    return ['it', 'en', 'es', 'fr', 'de', 'zh', 'hi', 'pt'].includes(code) ? code : fallback;
};

let pendingMfaResolver = null;
let pendingLoginPermit = null;
// Durante login e MFA la navigazione spetta al form.
let explicitLoginPending = false;
const RESET_POLICY_MARKER = 'codex_password_reset_policy_v1';

async function consumePasswordResetPolicyMarker(user) {
    let marker = null;
    try {
        marker = JSON.parse(localStorage.getItem(RESET_POLICY_MARKER) || 'null');
    } catch {
        localStorage.removeItem(RESET_POLICY_MARKER);
        return;
    }
    if (!marker) return;

    const sameEmail = marker.email === user.email?.trim().toLowerCase();
    const recent = Date.now() - Number(marker.completedAt) < 30 * 60 * 1000;
    if (!sameEmail || !recent || marker.version !== ACCOUNT_PASSWORD_POLICY_VERSION) {
        localStorage.removeItem(RESET_POLICY_MARKER);
        return;
    }

    await setDoc(doc(db, 'users', user.uid), {
        passwordPolicyVersion: ACCOUNT_PASSWORD_POLICY_VERSION
    }, { merge: true });
    localStorage.removeItem(RESET_POLICY_MARKER);
}

/**
 * Centrialized Auth Observer
 * @param {Function} callback - Function to run when auth state changes
 */
export function observeAuth(callback) {
    onAuthStateChanged(auth, (user) => {
        const path = window.location.pathname.toLowerCase();
        const authPages = ['login.html', 'registrati.html', 'reset_password.html', 'imposta_nuova_password.html'];
        const isAuthPage = authPages.some(p => path.includes(p)) || path === '/' || path.endsWith('/');

        if (!user) {
            // Se non siamo in una pagina di auth, reindirizza al login
            if (!isAuthPage) {
                window.location.href = hasCompleteRecoveryIntent(window.location) ? COMPLETE_RECOVERY_LOGIN_PATH : 'login.html';
                return;
            }
        }
        if (callback) callback(user);
    });
}

/**
 * Registers a new user using Firebase Auth.
 * @param {string} nome - User's first name.
 * @param {string} cognome - User's last name.
 * @param {string} email - User's email.
 * @param {string} password - User's password.
 */
async function register(nome, cognome, email, password, language) {
    try {
        if (!evaluatePassword(password, 'account').valid) {
            throw { code: 'auth/weak-password', message: firstPasswordPolicyError(password, 'account') };
        }
        const selectedLanguage = normalizeLanguage(language, '');
        if (!selectedLanguage) throw { code: 'auth/language-required', message: 'Scegli la lingua prima di registrarti.' };

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update profile with name
        await updateProfile(user, {
            displayName: `${nome} ${cognome}`.trim()
        });

        // CREATE FIRESTORE DOCUMENT (Fix for "Account Not Found" issue)
        await setDoc(doc(db, "users", user.uid), {
            nome: nome,
            cognome: cognome,
            email: email,
            createdAt: new Date(),
            photoURL: "",
            settings: {
                theme: 'system',
                language: selectedLanguage,
                firstConfiguration: {
                    version: FIRST_CONFIGURATION_VERSION,
                    completed: false,
                    startedAt: new Date().toISOString()
                }
            },
            passwordPolicyVersion: ACCOUNT_PASSWORD_POLICY_VERSION
        });

        // Send email verification (optional but recommended)
        await sendEmailVerification(user);
        LOG('Verification email sent');
        showToast("Email di verifica inviata! Controlla la tua casella.", "success");

        showToast("Registrazione avvenuta con successo!", "success");

        return true;

    } catch (error) {
        logError("Auth Registration", error);
        let message = `Errore registrazione: ${error.code || error.message}`;
        if (error.code === 'auth/email-already-in-use') {
            message = "Questa email è già registrata.";
        } else if (error.code === 'auth/weak-password') {
            message = error.message || "La password non rispetta i requisiti di sicurezza.";
        } else if (error.code === 'auth/network-request-failed') {
            message = "Problema di connessione. Riprova.";
        }
        showToast(message, "error");
        return false;
    }
}

/**
 * Logs a user in.
 * @param {string} email - User's email.
 * @param {string} password - User's password.
 */
async function finalizeLogin(user, email, permit) {
    LOG("AUTH SUCCESS");

    await user.reload();
    const updatedUser = auth.currentUser;
    if (updatedUser?.uid !== user.uid) throw Object.assign(new Error('AUTH_SESSION_CHANGED'), {code:'auth/session-changed'});
    if (!updatedUser?.emailVerified) {
        showToast("Verifica l'email prima di accedere alla Vault.", "warning");
        return { user: updatedUser, mfaRequired: false, emailVerificationRequired: true };
    }
    // Server-side sharing trusts the verified ID-token claim, not only the
    // refreshed User profile. Refresh the token after mailbox verification.
    await updatedUser.getIdToken(true);
    if (hasCompleteRecoveryIntent(window.location)) {
        if (auth.currentUser?.uid !== updatedUser.uid) throw Object.assign(new Error('AUTH_SESSION_CHANGED'), {code: 'auth/session-changed'});
        await authSessionFence.completeExplicitLogin(permit, updatedUser);
        sessionStorage.removeItem('codex_explicit_logout');
        pendingMfaResolver = null; pendingLoginPermit = null;
        return {user: updatedUser, mfaRequired: false, profileData: null};
    }
    await consumePasswordResetPolicyMarker(updatedUser);
    const userDocRef = doc(db, "users", updatedUser.uid);
    const userDoc = await getDoc(userDocRef);

    let profileData = null;
    if (!userDoc.exists()) {
        await setDoc(userDocRef, {
            email,
            nome: "Utente",
            cognome: "Ripristinato",
            createdAt: new Date(),
            photoURL: user.photoURL || "",
            recreatedAfterDeletion: true
        });
        showToast("Profilo ripristinato! Benvenuto.", "success");
    } else {
        profileData = userDoc.data();
        showToast("Login effettuato con successo!", "success");
    }

    if (auth.currentUser?.uid !== updatedUser.uid) throw Object.assign(new Error('AUTH_SESSION_CHANGED'), {code:'auth/session-changed'});
    await authSessionFence.completeExplicitLogin(permit, updatedUser);
    sessionStorage.removeItem('codex_explicit_logout');
    pendingMfaResolver = null;
    pendingLoginPermit = null;
    return { user: updatedUser, mfaRequired: false, profileData };
}

async function login(email, password, rememberDevice = true) {
    explicitLoginPending = true;
    try {
        LOG("LOGIN START");
        pendingMfaResolver = null;
        const permit = await authSessionFence.beginExplicitLogin();
        pendingLoginPermit = permit;
        await setPersistence(auth, !ONLINE_VAULT_ENABLED && rememberDevice ? browserLocalPersistence : browserSessionPersistence);
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const result = await finalizeLogin(userCredential.user, email, permit);
        if (!result?.mfaRequired) explicitLoginPending = false;
        return result;
    } catch (error) {
        explicitLoginPending = false;
        if (error.code === 'auth/multi-factor-auth-required') {
            pendingMfaResolver = getMultiFactorResolver(auth, error);
            const hasTotp = pendingMfaResolver.hints.some(
                hint => hint.factorId === TotpMultiFactorGenerator.FACTOR_ID
            );
            if (!hasTotp) throw new Error("Secondo fattore configurato ma non supportato da questa app.");
            explicitLoginPending = true;
            return { mfaRequired: true };
        }
        logError("Auth Login", error);
        let message = "Credenziali non valide.";
        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
            message = "Email o password errati.";
        } else if (error.code === 'auth/invalid-email') {
            message = "Formato email non valido.";
        } else if (error.code === 'auth/email-not-verified') {
            message = error.message;
        } else if (error.code === 'auth/too-many-requests') {
            message = "Troppi tentativi falliti. Riprova più tardi.";
        } else if (error.code === 'custom/user-deleted') {
            message = error.message;
        }
        showToast(message, "error");
        // Rilanciamo l'errore per permettere al chiamante (login.js) di fermare lo spinner
        throw error;
    }
}

async function completeTotpLogin(code, email) {
    if (!pendingMfaResolver) throw new Error("Sessione 2FA scaduta. Ripeti il login.");
    explicitLoginPending = true;
    try {
        const resolver = pendingMfaResolver;
        const permit = pendingLoginPermit;
        const hint = resolver.hints.find(
            item => item.factorId === TotpMultiFactorGenerator.FACTOR_ID
        );
        const assertion = TotpMultiFactorGenerator.assertionForSignIn(hint.uid, code);
        const credential = await resolver.resolveSignIn(assertion);
        return await finalizeLogin(credential.user, email || credential.user.email, permit);
    } finally {
        explicitLoginPending = false;
    }
}

/**
 * Logs the current user out.
 */
async function logout() {
    beginFrameLogout();
    pendingMfaResolver = null;
    pendingLoginPermit = null;
    window.privateAuthGate?.block();
    try { sessionStorage.setItem('codex_explicit_logout', '1'); } catch { /* Remain locked if storage is unavailable. */ }
    const { logoutWithCleanup } = await import('./logout-session.js');
    await logoutWithCleanup(() => signOut(auth));
}
/**
 * Initiates the password reset process.
 * @param {string} email - The user's email.
 */
async function resetPassword(email) {
    await sendPasswordResetEmail(auth, email);
    return true;
}

/**
 * Checks the user's authentication state and redirects if necessary.
 */
function checkAuthState() {
    const reason = new URLSearchParams(window.location.search).get('reauth');
    if (window.location.pathname.endsWith('/login.html') && ['sessions-revoked','sessions-unconfirmed'].includes(reason)) {
        const form = document.getElementById('login-form');
        if (form && !document.getElementById('revocation-result')) {
            const message = document.createElement('p');
            message.id = 'revocation-result';
            message.setAttribute('role','status');
            message.textContent = reason === 'sessions-revoked'
                ? 'Sessione terminata. Accedi di nuovo per continuare.'
                : 'Revoca non confermata. Accedi di nuovo e verifica le altre postazioni.';
            form.before(message);
        }
        return;
    }
    onAuthStateChanged(auth, async (user) => {
        const path = window.location.pathname.toLowerCase();
        const reauthFlow = new URLSearchParams(window.location.search).get('reauth');
        const authPages = ['login.html', 'registrati.html', 'reset_password.html', 'imposta_nuova_password.html'];
        const isAuthPage = authPages.some(p => path.includes(p)) || path === '/' || path.endsWith('/');

        if (path.includes('login.html') && reauthFlow === 'complete-recovery' && hasCompleteRecoveryIntent(window.location)) return;
        if (path.includes('login.html') && reauthFlow === 'security-settings' && COMPLETE_RECOVERY_ENABLED) return;

        LOG(`[AUTH CHECK] State: ${user ? 'authenticated' : 'guest'}, Path: ${path}, isAuthPage: ${isAuthPage}`);

        if (sessionStorage.getItem('codex_explicit_logout') === '1' || new URLSearchParams(window.location.search).has('authCheck')) return;
        if (explicitLoginPending && isAuthPage) return;
        let permit;
        try { permit = await authSessionFence.readPermit(); } catch { return; }
        if (!permit || (isAuthPage && explicitLoginPending)) return;
        if (user) {
            try {
                await user.reload();
            } catch (error) {
                logError("Auth VerificationRefresh", error);
                if (!isAuthPage) {
                    window.location.replace(hasCompleteRecoveryIntent(window.location) ? COMPLETE_RECOVERY_LOGIN_PATH + '&verifyEmail=1' : '/login.html?verifyEmail=1');
                    return;
                }
            }
            const currentUser = auth.currentUser;
            if (!currentUser?.emailVerified) {
                if (!isAuthPage) {
                    window.location.replace(hasCompleteRecoveryIntent(window.location) ? COMPLETE_RECOVERY_LOGIN_PATH + '&verifyEmail=1' : '/login.html?verifyEmail=1');
                } else {
                    window.dispatchEvent(new CustomEvent('codex:email-verification-required', {
                        detail: { email: currentUser.email || '' }
                    }));
                }
                return;
            }
            if (navigator.onLine) {
                const token = await currentUser.getIdTokenResult();
                if (token.claims.email_verified !== true) await currentUser.getIdToken(true);
            }
            if (auth.currentUser?.uid !== currentUser.uid || !await authSessionFence.isCurrent(permit)) return;
            if (isAuthPage && explicitLoginPending) return;
            if (hasCompleteRecoveryIntent(window.location)) { window.location.replace(COMPLETE_RECOVERY_PATH); return; }
            if (path.includes('login.html') && reauthFlow === 'password-change') {
                LOG("[AUTH] Reauthentication completed, returning to password change");
                window.location.replace('imposta_nuova_password.html?reauthenticated=1');
                return;
            }
            if (path.includes('login.html') && reauthFlow === 'security-settings') {
                LOG("[AUTH] Security reauthentication completed, returning to settings");
                window.location.replace('impostazioni.html');
                return;
            }
            // Utente loggato: se siamo su una pagina di login, spostiamoci sulla home
            // Usiamo percorsi relativi per compatibilità con Live Server
            if (isAuthPage) {
                if (!path.endsWith('/home_page.html')) {
                    LOG("[AUTH] Already logged in, redirecting to home_page.html");
                    window.location.href = 'home_page.html';
                }
            }
        } else {
            // Utente non loggato: se siamo su una pagina protetta, andiamo al login
            if (!isAuthPage) {
                // Evitiamo di ricaricare se siamo già sulla root o sul login versionato.
                if (!path.includes('login.html') && path !== '/' && path !== '') {
                    LOG("[AUTH] No session, redirecting to /login.html");
                    window.location.href = hasCompleteRecoveryIntent(window.location) ? COMPLETE_RECOVERY_LOGIN_PATH : '/login.html';
                }
            }
        }
    });
}

// Resend verification email
async function resendVerificationEmail() {
    const user = auth.currentUser;
    if (!user) {
        showToast('Devi effettuare il login prima di reinviare la verifica.', 'error');
        return;
    }
    try {
        await sendEmailVerification(user);
        showToast('Email di verifica reinviata!', 'success');
    } catch (error) {
        logError("Auth ResendVerification", error);
        showToast('Errore nel reinvio della email di verifica.', 'error');
    }
}

async function refreshEmailVerification() {
    const user = auth.currentUser;
    const permit = pendingLoginPermit;
    if (!user) return false;
    await user.reload();
    if (auth.currentUser?.emailVerified !== true) return false;
    await auth.currentUser.getIdToken(true);
    if (auth.currentUser?.uid !== user.uid) return false;
    if (permit) await finalizeLogin(auth.currentUser, auth.currentUser.email, permit);
    else if (!await authSessionFence.readPermit()) return false;
    return true;
}

export {
    resendVerificationEmail,
    refreshEmailVerification,
    register,
    login,
    completeTotpLogin,
    logout,
    resetPassword,
    checkAuthState
};
