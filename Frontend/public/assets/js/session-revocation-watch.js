import {doc, onSnapshot, signOut} from '/assets/js/vendor/firebase-runtime.js';
import {auth, db} from './firebase-config.js?v=1.2.312';

// Revoca globale (PR-B, issue #373). Ascolta sessionRevocations/{uid}: se la revoca è
// successiva al login di questa sessione, esce con la pulizia ordinaria. Rules e callable
// respingono comunque il token; l'ascolto serve a uscire subito, anche al ritorno online.
export function isSessionRevoked(authTime, validAfterSeconds) {
    if (!Number.isSafeInteger(validAfterSeconds)) return true;
    return !Number.isSafeInteger(authTime) || authTime < validAfterSeconds;
}

// Avviato da main-v129.js sulle pagine private, solo nel documento principale (non nella cornice).
export function watchSessionRevocation(user, {
    subscribe = (uid, next) => onSnapshot(doc(db, 'sessionRevocations', uid), next, () => {}),
    readAuthTime = async () => Number((await user.getIdTokenResult()).claims.auth_time),
    onRevoked = current => import('./logout-session.js').then(({logoutWithCleanup}) =>
        current() && logoutWithCleanup(() => signOut(auth), '/login.html?reauth=sessions-revoked'))
} = {}) {
    if (!user?.uid || auth.currentUser?.uid !== user.uid) return () => {};
    const session = auth.currentUser;
    const current = () => auth.currentUser === session && session.uid === user.uid;
    let stopped = false, authTime = null, validAfter = null, unsubscribe = () => {};
    const stop = () => {
        if (stopped) return;
        stopped = true;
        unsubscribe();
    };
    const check = () => {
        if (stopped || validAfter === null || authTime === null) return;
        if (!isSessionRevoked(authTime, validAfter)) return;
        stop();
        if (current()) void onRevoked(current);
    };
    unsubscribe = subscribe(user.uid, snapshot => {
        if (stopped || !snapshot.exists()) return;
        const value = snapshot.data()?.validAfterSeconds;
        validAfter = Number.isSafeInteger(value) ? value : Number.NaN;
        check();
    });
    readAuthTime().then(value => {authTime = value; check();}).catch(() => {});
    return stop;
}
