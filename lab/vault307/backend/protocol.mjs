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
  'appcodici-vault-prova/rebind/v1',uid,c.id,c.generation,c.revision,c.nonce,c.expires,digest(next)
]));
function refs(db,uid,id) {
  if (!/^[0-9a-f-]{36}$/.test(id)) throw Error('Invalid operation');
  const state = db.doc('vaultEnvelopes/'+uid);
  return {state,operation:state.collection('prova307RecoveryOperations').doc(id)};
}
export async function begin(db,uid,id,authTime) {
  const {state,operation}=refs(db,uid,id);
  return db.runTransaction(async tx=>{
    const [s,o,lock,purge,revocation]=await tx.getAll(state,operation,db.doc('vaultRecoveryLocks/'+uid),db.doc('archivePurgeLocks/'+uid),db.doc('sessionRevocations/'+uid));
    const boundary=revocation.exists?revocation.get('validAfterSeconds'):0;
    if(lock.exists||purge.exists||!Number.isSafeInteger(authTime)||!Number.isSafeInteger(boundary)||boundary<0||authTime<boundary)throw Error('Unavailable');
    const value=s.data();
    if (!value?.credential || value.pending) throw Error('Recovery unavailable');
    if (o.exists) return o.data().challenge;
    const challenge={id,generation:value.generation,revision:value.passwordRevision,nonce:randomBytes(32).toString('hex'),expires:Date.now()+300000};
    tx.create(operation,{challenge});
    return challenge;
  });
}
export async function confirm(db,uid,id,next,signature,authTime) {
  const {state,operation}=refs(db,uid,id);
  if (Object.keys(next).sort().join(',')!==(next.keyringBox?'keyringBox,recovery,secretKeyEnvelope':'recovery,secretKeyEnvelope')) throw Error('Unsupported fixture');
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
  return db.runTransaction(async tx=>{
    const [s,o,lock,purge,revocation]=await tx.getAll(state,operation,db.doc('vaultRecoveryLocks/'+uid),db.doc('archivePurgeLocks/'+uid),db.doc('sessionRevocations/'+uid));
    const boundary=revocation.exists?revocation.get('validAfterSeconds'):0;
    if(lock.exists||purge.exists||!Number.isSafeInteger(authTime)||!Number.isSafeInteger(boundary)||boundary<0||authTime<boundary)throw Error('Unavailable');
    const current=s.data(), op=o.data();
    if (!current?.credential || !op) throw Error('Recovery unavailable');
    const c=op.challenge;
    if (!verifyCredential(current.credential,uid,message(uid,c,next),signature)) throw Error('Invalid recovery proof');
    if(op.receipt){
      if(op.receipt.digest!==digest(next)) throw Error('Operation mismatch');
      return op.receipt;
    }
    if(Boolean(current.keyringBox)!==Boolean(next.keyringBox) || current.pending || current.generation!==c.generation || current.passwordRevision!==c.revision || Date.now()>c.expires) throw Error('Stale or unsupported state');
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
