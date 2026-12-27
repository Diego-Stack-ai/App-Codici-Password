import {build} from 'esbuild';
import * as p from '../../functions/vault-key-protocol.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';

test('rotation uses the browser bundle and server transaction with synthetic records',async()=>{
const bundle=await build({stdin:{contents:"export * from './vault-secret-key.js';export * from './credential.mjs';export * from './vault-two-factor.js';",resolveDir:process.cwd()+'/Frontend/public/assets/js/modules/core'},bundle:true,format:'esm',write:false});
const {enroll,prove,generateSecretKey,generateOfflineCode,sealRestoredVault,open}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const kit=()=>({secretKey:generateSecretKey(), recoveryCode:generateOfflineCode(),password:crypto.randomUUID()+'x3!Aa'});
const uid=crypto.randomUUID(),id=crypto.randomUUID(), a=kit(), b=kit(), material=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64');
const make=async(f,generation)=>({...await sealRestoredVault(material,{uid,generation},f),credential:await enroll(uid,f)});
const data=new Map([['vaultEnvelopes/'+uid,{...await make(a,2),generation:2,unlockMode:'secret-key',passwordRevision:1}]]);
const doc=k=>({k,collection:c=>({doc:s=>doc(k+'/'+c+'/'+s)})});
const write=({k},v)=>data.set(k,{...data.get(k),...v});
const db={doc,runTransaction:cb=>cb({getAll:(...keys)=>keys.map(({k})=>({exists:data.has(k),get:f=>data.get(k)?.[f],data:()=>data.get(k)})),set:write,create:write,update:write})};
const check=()=>{},time=Math.floor(Date.now()/1000),ch=await p.begin(db,uid,id,time,check);
const next=await make(b,3), m=p.message(uid,ch,next),old=data.get('vaultEnvelopes/'+uid);
const sig=await prove(uid,old.credential,a,m),proof=await prove(uid,next.credential,b,m);
const commit=(prep,since)=>p.confirm(db,uid,id,next,sig,time,proof,prep,since,check);
await commit(true,time-1);
await assert.rejects(commit(false,time-1));
assert.equal((await commit(false,time)).generation,3);
assert.ok(data.get('sessionRevocations/'+uid).validAfterSeconds>time);
const ctx={uid,generation:3};
assert.equal(await open(next.secretKeyEnvelope,ctx,'unlock',b),material);
assert.equal(await open(next.recovery,ctx,'recovery',b),material);
await assert.rejects(open(next.secretKeyEnvelope,ctx,'unlock',a));
await assert.rejects(open(next.recovery,ctx,'recovery',a));
});
