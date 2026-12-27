import {createHash,randomBytes} from 'node:crypto';
import {ml_dsa65} from '@noble/post-quantum/ml-dsa.js';
const plainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype;
function canonicalJson(value) {
    if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
    if (plainObject(value)) return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(',')}}`;
    return JSON.stringify(value);
}
const digest = value => createHash('sha256').update(canonicalJson(value)).digest('hex');
export const message = (uid,c,next) => Buffer.from(JSON.stringify([
  'vault312/rotate/v2',uid,c.id,c.generation,c.revision,c.nonce,c.expires,digest(next)
]));
function refs(db,uid,id) {
  if (!/^[0-9a-f-]{36}$/.test(id)) throw Error('Invalid operation');
  const state = db.doc('vaultEnvelopes/'+uid);
  return {state,operation:state.collection('vaultKeyRecoveryOperations').doc(id)};
}
export async function begin(db,uid,id,authTime,recheck) {
  const {state,operation}=refs(db,uid,id);
  return db.runTransaction(async tx=>{
    await recheck(tx);
    const [s,o,lock,purge,revocation]=await tx.getAll(state,operation,db.doc('vaultRecoveryLocks/'+uid),db.doc('archivePurgeLocks/'+uid),db.doc('sessionRevocations/'+uid));
    const boundary=revocation.exists?revocation.get('validAfterSeconds'):0;
    if(lock.exists||purge.exists||!Number.isSafeInteger(authTime)||!Number.isSafeInteger(boundary)||boundary<0||authTime<boundary)throw Error('Unavailable');
    const value=s.data();
    if (!value?.credential || value.disabled || value.pending || value.contested || value.unlockMode!=="secret-key") throw Error('Recovery unavailable');
    if (o.exists) return o.data().challenge;
    const challenge={id,generation:value.generation,revision:value.passwordRevision,nonce:randomBytes(32).toString('hex'),expires:Date.now()+300000};
    tx.create(operation,{challenge});
    return challenge;
  });
}
export async function confirm(db,uid,id,next,signature,authTime,newProof,prepare,since,recheck) {
  const {state,operation}=refs(db,uid,id);
  const k=validateNext(next);
  return db.runTransaction(async tx=>{
    await recheck(tx);
    const [s,o,lock,purge,revocation]=await tx.getAll(state,operation,db.doc('vaultRecoveryLocks/'+uid),db.doc('archivePurgeLocks/'+uid),db.doc('sessionRevocations/'+uid));
    const boundary=revocation.exists?revocation.get('validAfterSeconds'):0;
    if(lock.exists||purge.exists||!Number.isSafeInteger(authTime)||!Number.isSafeInteger(boundary)||boundary<0||authTime<boundary)throw Error('Unavailable');
    const current=s.data(), op=o.data();
    if (!current?.credential || current.contested || current.unlockMode!=="secret-key" || !op) throw Error('Recovery unavailable');
    const c=op.challenge;
    if (!verifyCredential(current.credential,uid,message(uid,c,next),signature)) throw Error('Invalid recovery proof');
    if(current.credential.pub===k.pub||!verifyCredential(k,uid,message(uid,c,next),newProof))throw Error('Missing new proof');
    if(op.receipt){
      if(op.receipt.digest!==digest(next)) throw Error('Operation mismatch');
      return op.receipt;
    }
    if(Boolean(current.keyringBox)!==Boolean(next.keyringBox) || current.disabled || current.contested || current.pending || current.generation!==c.generation || current.passwordRevision!==c.revision || Date.now()>c.expires) throw Error('Stale or unsupported state');
    if(prepare){
      if(op.prepared && (op.prepared!==digest(next)||op.since!==since))throw Error('Different operation');
      tx.update(operation,{prepared:digest(next),since});
      return {prepared:digest(next)};
    }
    if(!Number.isSafeInteger(op.since)||!(since>op.since)||op.prepared!==digest(next))throw Error('Missing preparation');
    const generation=c.generation+1;
    const receipt={generation,digest:digest(next)};
    // Keep stale sessions out even if provider revocation is delayed.
    const fence=db.doc('sessionRevocations/'+uid);
    const prev=revocation;
    const old=prev.exists?prev.get('validAfterSeconds'):0;
    if(!Number.isSafeInteger(old)||old<0) throw Error('Invalid revocation state');
    tx.set(fence,{validAfterSeconds:Math.max(old,Math.floor(Date.now()/1000)+1)},{merge:true});
    tx.update(state,{...next,generation,secretKeyEnvelopeGeneration:generation,passwordRevision:c.revision+1});
    tx.update(operation,{receipt});
    return receipt;
  });
}
function verifyCredential(credential,uid,message,signature){
 if(credential.v!==2 || credential.alg!=='ML-DSA-65' || credential.enrolledAt!==1)return false;
 const raw=Buffer.from(credential.pub,'base64');
 if(raw.length!==1952)return false;
 const sig=Buffer.from(signature,'base64');
 if(sig.length!==3309||sig.toString('base64')!==signature)return false;
 return ml_dsa65.verify(sig,Buffer.from(JSON.stringify(['recover',2,credential.alg,uid,credential.enrolledAt,Buffer.from(message).toString('base64')])),raw);
}

function validateNext(next){
  if (Object.keys(next).sort().join(',')!==(next.keyringBox?'credential,keyringBox,recovery,secretKeyEnvelope':'credential,recovery,secretKeyEnvelope')) throw Error('Unsupported fixture');
  const k=next.credential;
  if(!k || Object.keys(k).sort().join()!=='alg,box,enrolledAt,pub,v'||k.box?.kdf!=='HKDF-SHA256-context-digest-v1'||Object.keys(k.box).sort().join()!=='ciphertext,iv,kdf,salt')throw Error('Invalid credential');
  for(const [v,len] of [[k.pub,1952],[k.box.iv,12],[k.box.ciphertext,4048],[k.box.salt,32]]){
    const raw=Buffer.from(v,'base64');
    if(raw.length!==len||raw.toString('base64')!==v)throw Error('Invalid field');
  }
  if(next.keyringBox) {
    const box=next.keyringBox;
    if(Object.keys(box).sort().join(',')!=='ciphertext,iv,version' || box.version!==1) throw Error('Invalid keyring');
    for(const [field,min,max] of [['iv',12,12],['ciphertext',17,16400]]) {
      if(typeof box[field]!=='string' || box[field].length>24000) throw Error('Invalid keyring size');
      const bytes=Buffer.from(box[field],'base64');
      if(bytes.length<min || bytes.length>max || bytes.toString('base64')!==box[field]) throw Error('Invalid keyring encoding');
    }
  }
  for (const [purpose,envelope] of [['unlock',next.secretKeyEnvelope],['recovery',next.recovery]]) {
    if (Object.keys(envelope).sort().join(',')!=='iv,purpose,salt,version,wrappedKey' || envelope.version!==2 || envelope.purpose!==purpose) throw Error('Invalid envelope');
    for (const [field,size] of [['iv',12],['salt',16],['wrappedKey',48]]) {
      const bytes=Buffer.from(envelope[field],'base64');
      if(bytes.length!==size || bytes.toString('base64')!==envelope[field]) throw Error('Invalid encoding');
    }
  }
  return k;
}
import vault from './vault-envelope.js';
export async function convert(db,uid,d,recheck){
 const ref=db.doc('vaultEnvelopes/'+uid),mirror=db.doc('users/'+uid+'/settings/security');
 const deny=()=>{throw Error('Unavailable')};
 if(!plainObject(d)||JSON.stringify(d).length>42000)deny();
 return db.runTransaction(async tx=>{
  await recheck(tx);
  const [s,l,r]=await tx.getAll(ref,mirror,db.doc("sessionRevocations/"+uid));
  const v=s.data();
  if(!v||v.unlockMode!=='legacy'||v.schemaVersion!==1||v.contested!==false||v.pending||v.disabled||
     !Number.isSafeInteger(v.generation)||v.generation<1||v.generation>=Number.MAX_SAFE_INTEGER||
     ![600000,650000].includes(v.envelope?.iterations)||![600000,650000].includes(v.verifier?.iterations)||!vault.validEnvelope(v.envelope)||!vault.validVerifier(v.verifier)||!vault.sameHash(v.authHash,v.authHash))deny();
  if(l.exists&&(digest(l.get('vaultKeyEnvelope'))!==digest(v.envelope)||digest(l.get('verifier'))!==digest(v.verifier)))deny();
  const version=digest([uid,v.generation,v.envelope,v.verifier]);
  if(d.action==='inspect')return {uid,version,generation:v.generation,envelope:v.envelope,verifier:v.verifier};
  if(d.action!=='convert'||d.version!==version||!vault.sameHash(v.authHash,vault.authHashOf(d.authKey)))deny();
  const k=validateNext(d.next);
  if(!verifyCredential(k,uid,Buffer.from(JSON.stringify(['vault312-migrate',uid,version,digest(d.next)])),d.proof))deny();
  const generation=v.generation+1;
  tx.set(ref,{uid,schemaVersion:1,unlockMode:'secret-key',generation,secretKeyEnvelopeGeneration:generation,
   passwordRevision:1,authHash:v.authHash,...d.next});
  if(l.exists){
   const {FieldValue}=await import('firebase-admin/firestore');
   tx.update(mirror,{vaultKeyEnvelope:FieldValue.delete(),verifier:FieldValue.delete()});
  }
  tx.set(db.doc('sessionRevocations/'+uid),{validAfterSeconds:Math.max(r.get('validAfterSeconds')||0,Math.floor(Date.now()/1000)+1)},{merge:true});
  return {generation,version};
 });
}
