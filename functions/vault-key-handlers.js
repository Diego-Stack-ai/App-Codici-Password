'use strict';
const {authorize} = require('./vault-key-authorization');


function createVaultKeyHandlers({onCall, HttpsError, getFirestore, getAuth}) {
 const options = {region:'europe-west1', enforceAppCheck:true};
 async function admit(req,scope) {
  const db=getFirestore(), projectId=process.env.GCLOUD_PROJECT;
  await authorize(req,scope,{db,projectId,HttpsError});
  const uid=req.auth.uid, time=req.auth.token.auth_time;
  const u=await getAuth().getUser(uid);
  const since=Math.floor(Date.parse(u.tokensValidAfterTime)/1000);
  if(u.disabled||!u.emailVerified||u.email!==req.auth.token.email||!Number.isSafeInteger(since)||time<since)
   throw new HttpsError('permission-denied','Unavailable');
  const recheck=tx=>authorize(req,scope,{db,tx,projectId,HttpsError});
  return {uid,time,db,recheck};
 }
 const readVaultUnlockState=onCall(options,async req=>{
  const {uid,db,recheck}=await admit(req,'unlock');
  return db.runTransaction(async tx=>{
   await recheck(tx);
   const v=(await tx.get(db.doc('vaultEnvelopes/'+uid))).data();
   const e=v?.secretKeyEnvelope;
   const valid=(x,n)=>typeof x==='string' && x.length===n && Buffer.from(x,'base64').toString('base64')===x;
   if(v?.schemaVersion!==1 || v.disabled || v.contested || v.pending || v.unlockMode!=='secret-key' ||
      !Number.isSafeInteger(v.generation)||v.generation<1||v.secretKeyEnvelopeGeneration!==v.generation||
      !Number.isSafeInteger(v.passwordRevision)||v.passwordRevision<1||e?.version!==2||
      e.purpose!=='unlock'||Object.keys(e).length!==5||!valid(e.salt,24)||!valid(e.iv,16)||!valid(e.wrappedKey,64))
    throw new HttpsError('failed-precondition','VAULT_UNLOCK_STATE_INVALID');
   return {uid,mode:'secret-key',generation:v.generation,envelopeGeneration:v.generation,
    ...(v.keyringBox ? {keyringBox:v.keyringBox} : {}),envelope:e,revision:v.passwordRevision,pending:null};
  });
 });
 const manageVaultKeyRecovery=onCall(options,async req=>{
 const migration=['inspect','convert'].includes(req.data?.action);
 const {uid,time,db,recheck}=await admit(req,migration?'migration':'recovery');
 const deny=()=>{throw new HttpsError('permission-denied','Recovery unavailable')};
 const {action,id,next,signature,newProof}=req.data||{};
 if(migration){
  try{const result=await (await import('./vault-key-protocol.mjs')).convert(db,uid,req.data,recheck);if(action==='convert')await getAuth().revokeRefreshTokens(uid);return result}
  catch{deny()}
 }
 if(!['begin','prepare','confirm'].includes(action)||typeof id!=='string'||!/^[0-9a-f-]{36}$/.test(id))deny();
 if(action!=='begin'&&(typeof newProof!=='string'||newProof.length>4500||typeof signature!=='string'||signature.length>4500||!next||JSON.stringify(next).length>36000))deny();
 try{

  const protocol=await import('./vault-key-protocol.mjs');
  if(action==='begin'){
   const challenge=await protocol.begin(db,uid,id,time,recheck);
   const {generation,credential,recovery,keyringBox}= (await db.doc('vaultEnvelopes/'+uid).get()).data();
   if(generation!==challenge.generation)deny();
   return {challenge,credential,recovery,keyringBox:keyringBox??null};
  }
  const since=Math.floor(Date.parse((await getAuth().getUser(uid)).tokensValidAfterTime)/1000);
  if(!Number.isSafeInteger(since)||since<=0||time<since)deny();
  const receipt=await protocol.confirm(db,uid,id,next,signature,time,newProof,action==='prepare',since,recheck);
  if(action==='prepare')return receipt;
  await getAuth().revokeRefreshTokens(uid);
  return receipt;
 }catch{deny()}
 });
 return {readVaultUnlockState,manageVaultKeyRecovery};
}
module.exports={createVaultKeyHandlers};
