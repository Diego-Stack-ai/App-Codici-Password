import {ONLINE_VAULT_ENABLED} from './app-env.js';
import {purgeLocalVaultMaterial} from './local-vault-material.js';
function forgetPrevious(uid){
 for(const name of ['localStorage','sessionStorage']){
  try{if(!purgeLocalVaultMaterial(uid,window[name]).failed.length)continue}catch{}
  phase('Cambio confermato. Pulizia locale incompleta. Verifica le impostazioni del browser.');
  throw Error('LOCAL_STORAGE');
 }
}
import {protect} from './offline-guard.js';
import {migrate} from './modules/core/vault-migrate.js';
import {getMultiFactorResolver,TotpMultiFactorGenerator} from '/assets/js/vendor/firebase-runtime.js';
const migration=!!document.querySelector('[name=master]');
async function login(a,email,password){
 try{return await signInWithEmailAndPassword(a,email,password)}
 catch(e){
  if(e.code!=='auth/multi-factor-auth-required')throw e;
  const r=getMultiFactorResolver(a,e),hint=r.hints.find(h=>h.factorId==='totp');
  if(!hint)throw e;
  const {showInputModal}=await import('./ui-core-v129.js');
  guard.check();
  const code=await showInputModal('Verifica in due passaggi', '', 'Codice a sei cifre',
    'Inserisci il codice corrente dell’app di autenticazione.', {vaultSecret:true,signal:guard.signal});
  guard.check();
  if(!/^\d{6}$/.test(code))throw e;
  return r.resolveSignIn(TotpMultiFactorGenerator.assertionForSignIn(hint.uid,code));
 }
}
import {bindRecovery} from './vault-submit.js';
import { auth, enableSecondaryAppCheck } from '/assets/js/firebase-config.js?v=1.2.312';
import { initializeApp, deleteApp, initializeAuth, inMemoryPersistence, getFunctions, httpsCallable, signInWithEmailAndPassword, updatePassword } from "/assets/js/vendor/firebase-runtime.js";
import {enroll,prove} from './modules/core/credential.mjs';
import {open,sealRestoredVault} from './modules/core/vault-two-factor.js';
function canonical(v){
 if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';
 if(v && typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
 return JSON.stringify(v);
}
const form=document.querySelector('#vault-operation');
import {generateOfflineCode,generateSecretKey} from './modules/core/vault-secret-key.js';
const guard=protect(form);
const el=id=>document.getElementById(id),phase=t=>{if(!guard.locked)el('phase').textContent=t};
const cfg=auth.app.options;
const ensure=v=>{if(!v)throw Error('STOP')};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
await auth.authStateReady();guard.check();
if (!ONLINE_VAULT_ENABLED || !isSecureContext || window.top !== window || !navigator.onLine) {
 phase('Operazione non disponibile. Torna al login.');
 throw Error('VAULT_DISABLED');
}
form.inert=false;
if(auth.currentUser)phase('Usa una nuova sessione privata senza utenti connessi.');
else {phase('Genera i nuovi codici e salvali prima di procedere.');el('generate').disabled=false;}
form.addEventListener('submit',event=>{
 if(!el('generate').disabled||el('kit').hidden){event.preventDefault();event.stopImmediatePropagation();return}
 const fields=new FormData(form);
 if(migration)return;const password=fields.get('next');
 const message=!/^[^@\s]+@[^@\s]+$/.test(fields.get('email').trim())?'Controlla l’indirizzo email completo.'
  :password!==fields.get('repeat')?'Le nuove password non coincidono.'
  :password===fields.get('password')?'Scegli una password diversa da quella attuale.':'';
 if(message){
  event.preventDefault();event.stopImmediatePropagation();
  form.querySelector('output').value='';
  phase(message);
 }
},true);
el('generate').onclick=()=>{
 guard.start();
 el('generate').disabled=true;
 const secretKey=generateSecretKey(),recoveryCode=generateOfflineCode();
 el('secret').textContent=secretKey;el('offline').textContent=recoveryCode;
 el('kit').hidden=false;phase(migration?'Conserva e verifica i due nuovi codici. La password di accesso resta invariata.':'Conserva i nuovi codici. Nei campi sotto inserisci la Secret Key e il codice offline attualmente attivi.');
 for(const [button,value] of [['copyKey',secretKey],['copyCode',recoveryCode]])el(button).onclick=async()=>{
  try{guard.check();await navigator.clipboard.writeText(value);el(button).textContent='Copiato'}catch{el(button).textContent='Seleziona e copia manualmente'}
 };
 bindRecovery(form,async(fields,markSent)=>{
  guard.check();const apps=[];let sent=false;
  async function session(email,password){
   if(!sent)guard.check();
   const app=initializeApp(cfg,'rotate-'+crypto.randomUUID());apps.push(app);
   enableSecondaryAppCheck(app);
   const a=initializeAuth(app,{persistence:inMemoryPersistence});
   const user=(await login(a,email,password)).user;
   ensure(!user.uid.startsWith('demo-')&&user.email===email.toLowerCase()&&user.emailVerified);
   const service=getFunctions(app,'europe-west1');
   return {user,read:async()=>(await httpsCallable(service,'readVaultUnlockState')({})).data,
    recover:async data=>(await httpsCallable(service,'manageVaultKeyRecovery')(data)).data};
  }
  try{
   const email=fields.get('email').trim(),pw=fields.get('password'),password=fields.get('next');
   if(migration){
    phase('Verifica della cassaforte esistente e dei nuovi codici.');
    const a=await session(email,pw);
    const gen=await migrate(async data=>{
     guard.check();if(data.action==='convert'){guard.commit();markSent();}
     return a.recover(data);
    },a.user.uid,fields.get('master'),{password:pw,secretKey,recoveryCode},
    {password:pw,secretKey:fields.get('key'),recoveryCode:fields.get('code')},()=>!guard.locked&&a.user===a.user.auth.currentUser);
    forgetPrevious(a.user.uid);
    phase('Migrazione confermata. Generazione '+gen+'. Accedi di nuovo con password e nuova Secret Key.');
    el('kit')?.remove();return;
   }
   const old={secretKey:fields.get('key'),recoveryCode:fields.get('code')},fresh={password,secretKey,recoveryCode};
   phase('Controlla email, nuova password e conferma.');
   ensure(/^[^@\s]+@[^@\s]+$/.test(email)&&fields.has('saved')&&password===fields.get('repeat')&&pw!==password);
   phase('Verifica dei codici attuali e della cassaforte.');
   const a=await session(email,pw),uid=a.user.uid,id=crypto.randomUUID();
   guard.check();const {challenge:c,recovery,credential,keyringBox}=await a.recover({action:'begin',id});
   const material=await open(recovery,{uid,generation:c.generation,keyringBox},'recovery',old);
   const ctx={uid,generation:c.generation+1};
   const next={...await sealRestoredVault(material,ctx,fresh),credential:await enroll(uid,fresh)};
   ctx.keyringBox=next.keyringBox;
   ensure(await open(next.secretKeyEnvelope,ctx,'unlock',fresh)===material&&await open(next.recovery,ctx,'recovery',fresh)===material);
   const enc=new TextEncoder(),digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(canonical(next)))),x=>x.toString(16).padStart(2,'0')).join('');
   const m=enc.encode(JSON.stringify(['vault312/rotate/v2',uid,id,c.generation,c.revision,c.nonce,c.expires,digest]));
   const payload={id,next,signature:await prove(uid,credential,old,m),newProof:await prove(uid,next.credential,fresh,m)};
   phase('Verifica preventiva e apertura di due sessioni di controllo.');
   guard.check();ensure((await a.recover({...payload,action:'prepare'})).prepared===digest);
   const b=await session(email,pw);
   guard.check();for(const s of [a,b])ensure((await s.read()).generation===c.generation);
   ensure(c.expires>Date.now()+60000);
   phase('Cambio password in corso. Se interrotto, conserva entrambi i gruppi di codici.');
   const changer=await session(email,pw);
   await pause(1500);
   guard.commit();markSent();sent=true;
   await updatePassword(changer.user,password);
   phase('Password aggiornata. Conferma della cassaforte in corso. Conserva entrambi i gruppi di codici.');
   const current=await session(email,password);
   const receipt=await current.recover({...payload,action:'confirm'});
   ensure(receipt.generation===ctx.generation&&receipt.digest===digest);
   forgetPrevious(uid);
   if(guard.locked)return;
   phase('Rotazione confermata. Verifica delle sessioni precedenti in corso.');
   for(const s of [a,b]){
    let denied=false;
    try{await s.read()}catch(e){denied=e.code==='functions/unauthenticated'&&e.details?.reason==='session-revoked'}
    ensure(denied);
   }
   phase('Rotazione confermata. Due sessioni respinte. Controllo del nuovo accesso.');
   await pause(2100);
   if(guard.locked)return;
   const after=await session(email,password),v=await after.read();
   ensure(v.generation===ctx.generation&&await open(v.envelope,{...ctx,keyringBox:v.keyringBox},'unlock',fresh)===material);
   phase('Due sessioni di controllo respinte. Nuovo accesso e chiavi della cassaforte verificati.');
   el('kit')?.remove();
  }finally{await Promise.allSettled(apps.map(app=>deleteApp(app)))}
 });
};
