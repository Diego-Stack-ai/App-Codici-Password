import test from 'node:test';
import assert from 'node:assert/strict';
import {onlineOnly} from '../../Frontend/public/assets/js/modules/core/online-only.mjs';
for(const mode of ['success','no-network','stalled','legacy','revoked','pending','stale','wrong-user','interrupted','heartbeat','background','resume']){
 test(mode,async()=>{
  globalThis.window=new EventTarget();
  globalThis.document=new EventTarget();
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:mode!=='no-network'}});
  let locks=0,count=0,opens=0;
  const gate=onlineOnly({uid:'a',timeout:15,interval:10,current:()=>true,lock:()=>locks++,read:async()=>{
   count++;
   if(mode==='stalled')return new Promise(()=>{});
   if(mode==='revoked'&&count===2||mode==='heartbeat'&&count===3)throw Error();
   return {uid:mode==='wrong-user'?'b':'a',mode:mode==='legacy'?'legacy':'secret-key',pending:mode==='pending',generation:2,envelopeGeneration:2,envelope:{version:2},revision:mode==='stale'?count:1};
  }});
  const run=()=>gate.start(async()=>{opens++;if(mode==='interrupted')window.dispatchEvent(new Event('offline'));return 'ok'});
  try{
   if(['success','heartbeat','background','resume'].includes(mode)){
    assert.equal(await run(),'ok');assert.equal(count,2);
    if(mode==='heartbeat')await new Promise(r=>setTimeout(r,45));
    if(mode==='background'){document.hidden=true;document.dispatchEvent(new Event('visibilitychange'))}
    if(mode==='resume'){gate.stop();await run();assert.equal(count,4)}
    assert.equal(locks,['heartbeat','background'].includes(mode)?1:0);
   }else{
    await assert.rejects(run());assert.equal(locks,1);
    if(['no-network','stalled','wrong-user','legacy','pending'].includes(mode))assert.equal(opens,0);
   }
  }finally{gate.dispose()}
 });
}
