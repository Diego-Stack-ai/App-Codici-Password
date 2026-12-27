import test from 'node:test';
import assert from 'node:assert/strict';
import {resumeGuard} from './resume.mjs';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
for(const mode of ['double','offline','pagehide','visibilitychange','revoked','expired','remount','network'])test(mode,async()=>{
 globalThis.window=new EventTarget();
 window.navigator={onLine:true};
 Object.defineProperty(globalThis,'navigator',{value:window.navigator,configurable:true});
 globalThis.document=new EventTarget();
 const resume=Object.assign(new EventTarget(),{setAttribute(){},removeAttribute(){}});
 const notice={},life=new AbortController();
 let count=0,calls=0,finish;
 const delay=new Promise(r=>finish=r);
 resumeGuard({resume,notice,current:()=>true,user:{getIdTokenResult:async()=>({claims:{auth_time:Math.floor(Date.now()/1000)-(mode==='expired'?300:0)}})},signal:life.signal,owner:()=>({resume(){count++;return true}}),verify:async()=>{
 calls++;await delay;
 if(mode==='revoked')throw {code:'functions/unauthenticated',details:{reason:'session-revoked'}};
 if(mode==='network')throw Error();
 }});
 const click=()=>resume.dispatchEvent(new Event('click'));
 click();click();await tick();
 if(mode==='remount')life.abort();
 if(mode==='visibilitychange')document.dispatchEvent(new Event(mode));
 if(['pagehide','offline'].includes(mode))window.dispatchEvent(new Event(mode));
 finish();await tick();
 assert.equal(count,mode==='double'?1:0);
 assert.equal(calls,mode==='expired'?0:1);
 if(['revoked','expired'].includes(mode))assert.ok(resume.hidden);
 life.abort();click();await tick();assert.equal(count,mode==='double'?1:0);
});
