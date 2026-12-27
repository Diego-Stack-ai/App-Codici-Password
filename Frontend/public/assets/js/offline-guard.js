// Sensitive forms have no offline mode. Invalidation is permanent for this document.
export function protect(form) {
 const lifetime=new AbortController();
 const kit=document.querySelector('#kit'), generate=document.querySelector('#generate');
 let invalid=false, committed=false, deadline=0, timer;
 function lock(){
  invalid=true;
  lifetime.abort();
  clearTimeout(timer);
  for(const field of form.querySelectorAll('input')){
   field.value=''; field.checked=false; field.disabled=true;
  }
  kit.hidden=true;
  for(const code of kit.querySelectorAll('code'))code.textContent='';
  for(const button of kit.querySelectorAll('button'))button.onclick=null;
  generate.disabled=true; generate.onclick=null; form.onsubmit=null;
  const message=document.createElement('p');
  message.setAttribute('role','alert');
  message.textContent=committed
   ? 'Pagina bloccata. Conserva entrambi i gruppi di codici e verifica l’esito online prima di riprovare.'
   : 'Pagina bloccata. Torna online e riapri la pagina per iniziare di nuovo.';
  document.querySelector('main').replaceChildren(message);
 }
 function check(){
  if(invalid || !navigator.onLine || document.hidden || (deadline && Date.now()>=deadline)){
   lock();throw Error('LOCKED');
  }
 }
 for(const event of ['offline','pagehide'])window.addEventListener(event,lock);
 document.addEventListener('freeze',lock);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)lock()});
 window.addEventListener('pageshow',e=>{if(e.persisted)lock()});
 check();
 return {
  check,
  signal:lifetime.signal,
  start(){check();deadline=Date.now()+300000;timer=setTimeout(lock,300000)},
  commit(){check();committed=true},
  get locked(){return invalid}
 };
}
