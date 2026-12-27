// A permit lives for one foreground session. Never store an envelope or credential.
export function onlineOnly({uid,read,current,lock,timeout=8000,interval=20000}){
 let epoch=0,timer,active=false;
 const life=new AbortController();
 function stop(){
  epoch++;active=false;clearTimeout(timer);
 }
 function deny(){
  const wasActive=active;
  stop();
  if(wasActive)lock();
 }
 function check(n){
  if(n!==epoch||life.signal.aborted||document.hidden||navigator.onLine!==true||!current())throw Error('ONLINE_REQUIRED');
 }
 async function fresh(n){
  check(n);
  let expiry;
  try{
   const state=await Promise.race([read(),new Promise((_,reject)=>{
    expiry=setTimeout(()=>reject(Error('SERVER_TIMEOUT')),timeout);
   })]);
   check(n);
   if(state?.uid!==uid||state.mode!=='secret-key'||state.pending||
      !Number.isSafeInteger(state.generation)||state.generation<1||
      state.generation!==state.envelopeGeneration||state.envelope?.version!==2||
      !Number.isSafeInteger(state.revision)||state.revision<1)throw Error('INVALID_STATE');
   return state;
  }finally{clearTimeout(expiry)}
 }
 async function start(unseal){
  if(active)throw Error('ALREADY_ACTIVE');
  active=true;
  const n=++epoch;
  try{
   const state=await fresh(n);
   const {generation,revision}=state;
   const result=await unseal(state);
   check(n);
   if(!result)throw Error('LOCKED');
   async function refresh(){
    const next=await fresh(n);
    if(next.generation!==generation||next.revision!==revision)throw Error('STALE');
    timer=setTimeout(()=>refresh().catch(()=>{if(n===epoch)deny()}),interval);
   }
   await refresh();
   check(n);
   return result;
  }catch(e){if(n===epoch)deny();throw e}
 }
 const opts={signal:life.signal};
 for(const event of ['offline','pagehide'])window.addEventListener(event,deny,opts);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)deny()},opts);
 document.addEventListener('freeze',deny,opts);
 window.addEventListener('pageshow',e=>{if(e.persisted)deny()},opts);
 return {start,stop,dispose(){stop();life.abort()}};
}
