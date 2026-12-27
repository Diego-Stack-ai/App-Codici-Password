import {deriveVaultAuthKey} from './vault-secret-key.js';
import {enroll,prove} from './credential.mjs';
import {verifyVaultVerifier,unwrapVaultKey} from './crypto-utils.js';
import {open,sealRestoredVault} from './vault-two-factor.js';
function canonical(v){
 if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';
 if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
 return JSON.stringify(v);
}
export async function migrate(call,uid,master,kit,confirm,active){
 const before=await call({action:'inspect'});
 if(before.uid!==uid||!active()||!await verifyVaultVerifier(before.verifier,'APP_CODICI_PASSWORD_VAULT_VERIFIER_V1',master,{migration:true}))throw Error('MASTER');
 const material=await unwrapVaultKey(before.envelope,master,{migration:true});
 const ctx={uid,generation:before.generation+1};
 const next={...await sealRestoredVault(material,ctx,kit),credential:await enroll(uid,kit)};
 ctx.keyringBox=next.keyringBox;
 if(await open(next.secretKeyEnvelope,ctx,'unlock',confirm)!==material||await open(next.recovery,ctx,'recovery',confirm)!==material)throw Error('ROUNDTRIP');
 const enc=new TextEncoder(),digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(canonical(next)))),x=>x.toString(16).padStart(2,'0')).join('');
 const proof=await prove(uid,next.credential,kit,enc.encode(JSON.stringify(['vault312-migrate',uid,before.version,digest])));
 const authKey=await deriveVaultAuthKey(material,uid);
 if(!active())throw Error('STALE');
 const receipt=await call({action:'convert',version:before.version,next,proof,authKey});
 if(receipt.generation!==ctx.generation||receipt.version!==before.version)throw Error('RECHECK');
 return receipt.generation;
}
