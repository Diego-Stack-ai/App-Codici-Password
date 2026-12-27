import {readSessionOrPurge} from './vault-session-read.js';
import {onlineOnly} from './online-only.mjs';
import {purgeLocalVaultMaterial} from '../../local-vault-material.js';
import {resumeGuard} from './vault-resume.js';
import {emitFrameDiagnostic} from '../../frame-navigation.js';
import {createProductionFrameAdmission} from './vault-frame-admission.js';
import {collectLockedPair} from './vault-secret-key.js';
import {doc, onSnapshot, httpsCallable} from '/assets/js/vendor/firebase-runtime.js';
import {APP_VERSION} from '../../app-env.js';
import {auth, db, functions} from '../../firebase-config.js?v=1.2.312';
import {authSessionFence} from '../../auth-session-fence.js';
import {getUserProfile} from '../data/vault-repository.js';
import {createVaultFrameOwner} from './vault-frame-owner.mjs';
import {installFramePushNavigation} from './vault-frame-push.mjs';



let pendingEntry=null;
let resumeLifetime;
let mounted = null, mountGeneration = 0;
export async function startVaultFrame({user, securityManager, fenceTicket}) {
  resumeLifetime?.abort();
  pendingEntry?.abort();
  mounted?.dispose();
  const generation = ++mountGeneration;
  mounted = null;
  const epoch = `${fenceTicket.revision}:${fenceTicket.nonce}`;
  const valid = async expected => expected.uid === user.uid && expected.epoch === epoch &&
    auth.currentUser?.uid === user.uid && await authSessionFence.isCurrent(fenceTicket);
  const getIdentity = () => auth.currentUser?.uid === user.uid && authSessionFence.isLocallyAllowed()
    ? {uid: user.uid, epoch} : null;
  let stopPreference = () => {}, stopPush = () => {}, preferenceEpoch = 0;
  const status = document.getElementById('frame-status'), resume = document.getElementById('frame-resume');
  const loading = document.getElementById('frame-loading');
  if (!status.querySelector('#frame-exit')) {
 const again=document.createElement('button');
 again.id='frame-exit';again.type='button';again.textContent='Esci e accedi di nuovo';
 again.onclick=async()=>{
  again.disabled=true;
  try{
   const {logoutWithCleanup}=await import('../../logout-session.js');
   const {auth}=await import('../../firebase-config.js?v=1.2.312');
   const {signOut}=await import('../../vendor/firebase-runtime.js');
   await logoutWithCleanup(()=>signOut(auth));
  }catch{again.disabled=false;again.textContent='Uscita non confermata. Riprova'}
 };
 status.append(again);
  }
  let owner;
  let unlockPending = false;
  let stage='AVVIO';
  status.querySelector('[data-lock-message]')?.remove();
  const notice=document.createElement('p');
  notice.dataset.lockMessage='';
  notice.setAttribute('role','status');
  status.append(notice);
  const showUnlockProgress = pending => {
    if (generation !== mountGeneration || mounted !== owner) return;
    unlockPending = pending;
    if (loading) {
      loading.hidden = !pending;
      if (pending) loading.setAttribute('aria-busy', 'true');
      else loading.removeAttribute('aria-busy');
    }
  };
  // Collect input before creating a private child. The normal admission, identity
  // and unlock checks still run with a fresh server read after submission.
  const entry=new AbortController();
  pendingEntry=entry;
  let pair=null, expected=null, handoff;
  const same=()=>generation===mountGeneration&&auth.currentUser?.uid===user.uid&&authSessionFence.isLocallyCurrent(fenceTicket);
  const wipe=()=>{
    clearTimeout(handoff);
    if(pair)pair.password=pair.secretKey='';
    pair=null;
    entry.abort();
    if(pendingEntry===entry)pendingEntry=null;
  };
  entry.signal.addEventListener('abort',()=>{if(pair)pair.password=pair.secretKey='';pair=null;clearTimeout(handoff)},{once:true});
  try {
    if(!same()||!navigator.onLine)throw Error('INTERRUPTED');
    const {claims}=await user.getIdTokenResult();
    const deadline=claims.auth_time*1000+300000;
    if(!Number.isSafeInteger(claims.auth_time)||Date.now()>=deadline)throw Error('EXPIRED');
    const state=(await readSessionOrPurge(user.uid,()=>httpsCallable(functions,'readVaultUnlockState')({}))).data;
    if(!same()||state?.uid!==user.uid||!await valid({uid:user.uid,epoch}))throw Error('INTERRUPTED');
    if(state.mode!=='secret-key'||state.envelope?.version!==2)throw Error('MIGRATE');
    {
      if(!same()||purgeLocalVaultMaterial(user.uid).failed.length)throw Error('LOCAL_STORAGE');
      expected={generation:state.generation,revision:state.revision};
      if(loading)loading.hidden=true;
      pair=await collectLockedPair({signal:entry.signal,deadline,identity:same});
      const interrupt=()=>{if(pair)wipe()};
      document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()},{signal:entry.signal});
      window.addEventListener('offline',interrupt,{signal:entry.signal});
      window.addEventListener('pagehide',interrupt,{signal:entry.signal});
      handoff=setTimeout(interrupt,15000);
      if(loading)loading.hidden=false;
    }
    if(!same()||document.hidden||!navigator.onLine||entry.signal.aborted)throw Error('INTERRUPTED');
  }catch(e){
    wipe();
    if(generation!==mountGeneration)return;
    if(loading)loading.hidden=true;
    status.hidden=false;
    resume.hidden=true;
    notice.textContent=e.message==='MIGRATE'?'Completa la migrazione online prima di aprire la cassaforte.':e.message==='LOCAL_STORAGE'?'Pulizia locale incompleta. Verifica le impostazioni del browser.':e.message==='EXPIRED'?'Tempo scaduto. Usa «Esci e accedi di nuovo».':'Accesso interrotto. Usa «Esci e accedi di nuovo».';
    return;
  }
  const takePair=state=>{
    if(!pair||!same()||document.hidden||!navigator.onLine||state.generation!==expected.generation||state.revision!==expected.revision){
      wipe();throw Error('VAULT_SESSION');
    }
    const result=pair;pair=null;wipe();return result;
  };
  resume.removeAttribute('aria-busy'); resume.removeAttribute('aria-disabled');
  resumeLifetime=new AbortController();
  const review = resumeGuard({resume,notice,user,signal:resumeLifetime.signal,
    verify:async()=>{
      const state=(await readSessionOrPurge(user.uid,()=>httpsCallable(functions,'readVaultUnlockState',{timeout:10000})({}))).data;
      if(state?.uid!==user.uid||!await valid({uid:user.uid,epoch}))throw Error('IDENTITY');
    },owner:()=>owner,current:()=>Boolean(owner)&&mounted===owner&&generation===mountGeneration&&auth.currentUser?.uid===user.uid&&!status.hidden});
  const admission = createProductionFrameAdmission({user, fenceTicket, onDeny: () => owner?.session.lock('policy-revoked')});
  const gate=onlineOnly({uid:user.uid,current:()=>same()&&mounted===owner,
    read:async()=>(await readSessionOrPurge(user.uid,()=>httpsCallable(functions,'readVaultUnlockState',{timeout:8000})({}))).data,
    lock:()=>owner?.session.lock('policy-revoked')});
  owner = createVaultFrameOwner({onlineOnly:true,window, iframe: document.getElementById('vault-frame'), release: APP_VERSION,
    getIdentity, validateIdentity: valid, readPermit: admission.read, onDiagnostic: emitFrameDiagnostic,
    readTimeout: async () => {
      try { return (await getUserProfile(user.uid))?.lock_timeout; }
      catch (err) {
        if (!['unavailable','deadline-exceeded'].includes(err?.code) || !pair) throw err;
        await new Promise(resolve=>setTimeout(resolve,350));
        if (!pair || !same() || document.hidden || !navigator.onLine || !await valid({uid:user.uid,epoch})) throw err;
        return (await getUserProfile(user.uid))?.lock_timeout;
      }
    },
    unlock: async (uid, {signal}) => {
      showUnlockProgress(true);
      try {
        if (uid !== user.uid || !await valid({uid, epoch}) || signal.aborted) throw Error('FRAME_AUTH_DENIED');
        const cancel = () => securityManager.clearSession();
        signal.addEventListener('abort', cancel, {once: true});
        try {
          stage='VERIFICA';
          const value=await gate.start(state=>{
            if(signal.aborted||!expected||expected.generation!==state.generation||expected.revision!==state.revision)throw Error('SESSION_CHANGED');
            return securityManager.ensureVaultKeyMaterial({signal,forceReload:true,takePair,readUnlockState:async()=>state});
          });
          stage=value?'APERTA':'INTERROTTA';
          return value;
        } catch(e) {
          stage=signal.aborted?'SESSIONE_INTERROTTA':
            e?.name==='OperationError'?'APERTURA_FALLITA':
            e?.message==='Invalid Security Key'?'FORMATO_CHIAVE':
            e?.message==='Chiave di crittografia non fornita.'?'ANNULLATA':
            e?.code==='functions/unauthenticated'?'AUTENTICAZIONE_RICHIESTA':
            e?.code==='functions/permission-denied'?'ACCESSO_NEGATO':
            e?.code==='functions/unavailable'?'SERVIZIO_NON_DISPONIBILE':'VERIFICA_FALLITA';
          throw e;
        }
        finally {signal.removeEventListener('abort', cancel);}
      } finally {showUnlockProgress(false);}
    },
    confirmSensitive: async ({purpose, signal}) => {
      if (signal.aborted || !await valid({uid: user.uid, epoch}) || signal.aborted) return false;
      const cancel = () => securityManager.clearSession();
      signal.addEventListener('abort', cancel, {once: true});
      try {
        await securityManager.ensureVaultKeyMaterial({forceReload: true, promptImmediately: true,
          signal, readUnlockState: async () => {
            const state = (await readSessionOrPurge(user.uid, () => httpsCallable(functions,'readVaultUnlockState',{timeout:8000})({}))).data;
            if (!navigator.onLine || state.pending || state.generation !== expected?.generation || state.revision !== expected?.revision) throw Error('SESSION_CHANGED');
            return state;
          }});
        return !signal.aborted && await valid({uid: user.uid, epoch}) && !signal.aborted;
      } finally {signal.removeEventListener('abort', cancel);}
    }, clearMaterial: () => {gate.stop();wipe();if (generation === mountGeneration) securityManager.clearSession();},
    onDispose: () => {gate.dispose();wipe();stopPush(); stopPreference(); admission.dispose();},
    onState: state => {if (generation !== mountGeneration) return; if (state.locked) {
      if(expected){
        try {
          if(purgeLocalVaultMaterial(user.uid).failed.length)stage='ACCESSO_NEGATO';
        } catch {stage='ACCESSO_NEGATO'}
      }
      if(!resume.hasAttribute('aria-disabled')) notice.textContent=state.reason==='background'
        ? 'Hai lasciato l’app. Sblocca la cassaforte per riprendere.'
        : state.reason==='expired' ? 'La cassaforte si è bloccata per inattività.'
        : stage==='APERTURA_FALLITA' ? 'Verifica la Secret Key e la password utente.'
        : 'I dati sono nascosti. Sblocca la cassaforte per continuare.';
      showUnlockProgress(false); stopPush(); stopPreference(); admission.dispose();} if (loading && (state.locked || (state.visible && !unlockPending))) loading.hidden = true; status.hidden = !state.locked; resume.hidden = !state.locked; if(state.locked)review(stage);}
  });
  mounted = owner;
  stopPush = installFramePushNavigation({window, owner});
  securityManager.setFrameExpiryAuthority(() => owner.session.state().expiresAt);
  const route = new URL(window.location.href).searchParams.get('route') || '/home_page.html';
  let started = false, startupError;
  try {started = await owner.start(route);} catch (error) {startupError=error?.code;}
  if (generation !== mountGeneration || mounted !== owner) {owner.dispose(); return;}
  if (!started) {
    owner.dispose(); mounted=null; securityManager.setFrameExpiryAuthority(null);
    if(loading)loading.hidden=true;
    status.hidden=false; resume.hidden=true;
    notice.textContent = !navigator.onLine || ['unavailable','deadline-exceeded'].includes(startupError)
      ? 'Connessione interrotta. Torna online e accedi di nuovo.'
      : 'Non è stato possibile verificare la sessione. Accedi di nuovo.';
    return;
  }
  stopPreference = onSnapshot(doc(db, 'users', user.uid), snapshot => {
    const preferenceTicket = ++preferenceEpoch;
    void (async () => {
      if (mounted !== owner || generation !== mountGeneration || preferenceTicket !== preferenceEpoch) return;
      const ok = await valid({uid: user.uid, epoch});
      if (mounted !== owner || generation !== mountGeneration || preferenceTicket !== preferenceEpoch) return;
      if (!ok) {owner.session.lock('preference-auth-denied'); return;}
      owner.updatePreference(snapshot.exists() ? snapshot.data().lock_timeout : null);
    })().catch(() => {if (mounted === owner && generation === mountGeneration && preferenceTicket === preferenceEpoch) owner.session.lock('preference-unavailable');});
  }, () => {if (mounted === owner && generation === mountGeneration) {preferenceEpoch++; owner.session.lock('preference-unavailable');}});
}
