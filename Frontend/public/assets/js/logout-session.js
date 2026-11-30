import {navigateDocument, beginFrameLogout} from './frame-navigation.js';
import { clearVaultSession } from './modules/core/vault-session.js';
import { purgeLocalVaultMaterial } from './local-vault-material.js';
import { auth } from './firebase-config.js?v=1.2.301';
import './auth-session-fence.js';

const requestingDocument = document;

// Local protection precedes Firebase and survives a failed or stalled signOut.
export async function logoutWithCleanup(signOutOperation, redirect = '/login.html') {
    const frameLogoutToken = beginFrameLogout();
    if (window.document && requestingDocument !== window.document) return;
    window.privateAuthGate?.block();
    window.dispatchEvent(new Event('private-auth-blocked'));
    try { clearVaultSession(); } catch { /* RAM and presentation are already locked. */ }
    try { sessionStorage.setItem('codex_explicit_logout', '1'); } catch { /* Redirect still required. */ }
    // Logout esplicito: via anche il materiale di sblocco ricordato dell'account che esce
    // (copie di busta e verificatore, dispositivo ricordato), dopo il blocco sincrono e prima
    // del sign-out. Il blocco della Vault e la chiusura della scheda non passano di qui e lo
    // conservano. Coda offline cifrata e cache Firestore restano: il riepilogo lo dichiara.
    try {
        // Identità dell'account che esce, letta qui: prima della recinzione e del sign-out.
        // Se non è disponibile o non è valida, nessuna voce viene rimossa e il riepilogo
        // riporta la pulizia per account come non eseguita.
        let uid = null;
        try { uid = auth.currentUser?.uid || null; } catch { /* Identità non disponibile. */ }
        const cleanup = {...purgeLocalVaultMaterial(uid), offlineQueue: 'retained', firestoreCache: 'retained'};
        try { sessionStorage.setItem('codex_logout_cleanup', JSON.stringify(cleanup)); } catch { /* Solo diagnostica. */ }
    } catch { /* La pulizia locale non blocca il logout. */ }
    let timer;
    try {
        // Even a failed SDK signOut leaves a durable deny for fresh/other tabs.
        try { await window.authSessionFence?.deny(); } catch { /* Still attempt SDK logout. */ }
        await Promise.race([
            Promise.resolve().then(signOutOperation),
            new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('SIGN_OUT_TIMEOUT')), 10000); })
        ]);
    } catch {
        // Keep the local deny marker until a new explicit login succeeds.
    } finally {
        clearTimeout(timer);
        if (window.document && requestingDocument !== window.document) return;
        try { if (window.parent !== window) window.parent.vaultFrameNavigation?.finishLogoutFromChild(window, requestingDocument, frameLogoutToken); } catch { /* Standalone. */ }
        if (redirect) navigateDocument(redirect, true);
    }
}
