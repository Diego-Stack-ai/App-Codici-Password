export function resumeGuard({resume,notice,current,user,owner,verify,signal}) {
 let blocked=false,checking=false,revision=0,expiry;
 if(signal?.aborted)return ()=>{};
 signal?.addEventListener('abort',()=>{
  blocked=true;revision++;clearTimeout(expiry);
 },{once:true});
 function requireLogin(message){
  clearTimeout(expiry);blocked=true;
  notice.textContent=message;
  resume.hidden=true;
  resume.setAttribute('aria-disabled','true');
 }
 async function check(clicked){
  const n=++revision;
  clearTimeout(expiry);let timer;
  const guard=new AbortController();
  let interrupted=false;
  if(clicked){
   const interrupt=()=>{interrupted=true};
   const options={signal:guard.signal};
   document.addEventListener('visibilitychange',interrupt,options);
   window.addEventListener('pagehide',interrupt,options);
   window.addEventListener('offline',interrupt,options);
  }
  try{
   const token=await Promise.race([user.getIdTokenResult(),new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(Error('timeout')),8000);
   })]);
   if(n!==revision||!current()||blocked)return;
   const time=token.claims.auth_time;
   if(!Number.isSafeInteger(time)||time<=0||time>Date.now()/1000+5)
    return requireLogin('Orario di accesso non verificabile.');
   if(Date.now()/1000-time>=300)
    return requireLogin('Sono trascorsi 5 minuti. Accedi di nuovo per continuare.');
   expiry=setTimeout(()=>{
    if(n===revision&&current()&&!blocked)requireLogin('Sono trascorsi 5 minuti. Accedi di nuovo per continuare.');
   },Math.max(1,time*1000+300000-Date.now()));
   expiry.unref?.();
   if(clicked){
    if(interrupted || window.navigator.onLine===false || document.hidden){
     notice.textContent='Cassaforte bloccata. Torna online e riprova.';
     return;
    }
    try {
     await verify();
    } catch(error) {
     if(n!==revision||blocked||!current())return;
     if(error?.code==='functions/unauthenticated' && error.details?.reason==='session-revoked')
      return requireLogin('Sessione revocata dal server. Accedi di nuovo.');
     if(['functions/unauthenticated','functions/permission-denied'].includes(error?.code))
      return requireLogin('Accesso non autorizzato. Accedi di nuovo.');
     notice.textContent='Verifica non riuscita. Controlla la connessione e riprova.';
     return;
    }
    if(n!==revision||blocked||!current() )return;
    if(interrupted||document.hidden||!navigator.onLine){
     notice.textContent='Verifica interrotta. Riprova per continuare.';
     return;
    }
    if(Date.now()>=time*1000+300000)return requireLogin('Sono trascorsi 5 minuti. Accedi di nuovo per continuare.');
    if(!owner().resume())requireLogin('Ripresa non disponibile.');
   }
  }catch{
   if(n===revision&&current()&&!blocked)notice.textContent='Verifica non riuscita. Controlla la connessione e riprova.';
  }finally{
   guard.abort();clearTimeout(timer);
   if(n===revision){checking=false;resume.removeAttribute('aria-busy')}
  }
 }
 resume.addEventListener('click',event=>{
  if(!current())return;
  event.preventDefault();
  if(checking||blocked)return;
  if(window.navigator.onLine===false){
   notice.textContent='Cassaforte bloccata. Torna online e riprova.';
   return;
  }
  checking=true;
  resume.setAttribute('aria-busy','true');
  notice.textContent='Verifica della sessione in corso…';
  void check(true);
 },{signal});
 return stage=>{
  if(blocked){resume.hidden=true;return}
  if(stage==='ACCESSO_NEGATO'||stage==='AUTENTICAZIONE_RICHIESTA'){
   requireLogin('Sessione non valida. Accedi di nuovo.');
  }else if(!checking&&current())void check(false);
 };
}
