export function bindRecovery(form,run){
 const button=form.querySelector('button[value="recover"]'),out=form.querySelector('output');
 let state='ready';
 form.onsubmit=async event=>{
  event.preventDefault();
  if(state!=='ready')return;
  state='busy';
  button.disabled=true;
  button.textContent='Operazione in corso…';
  form.setAttribute('aria-busy','true');
  out.value='Attendi la conferma.';
  let sent=false;
  try{
   const data=new FormData(form);
   for(const input of form.querySelectorAll('input')){input.value='';input.disabled=true}
   await run(data,()=>{sent=true});
   state='done';
   out.value='Operazione completata.';
   button.textContent='Completato';
  }catch{
   if(sent){
    state='uncertain';
    out.value='Controlli incompleti. Conserva i due gruppi di codici e verifica lo stato prima di riprovare.';
    button.textContent='Esito da verificare';
   }else{
    state='ready';
    out.value='Invio interrotto prima della conferma. Verifica i dati e la connessione.';
    button.textContent='Riprova';
   }
  }finally{
   for(const input of form.querySelectorAll('input')){input.value='';input.disabled=state!=='ready'}
   button.disabled=state!=='ready';
   form.removeAttribute('aria-busy');
  }
 };
 button.disabled=false;
}
