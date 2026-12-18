const {canonicalJson}=require('./vault-envelope');
const {createHash}=require('node:crypto');
const {assertTransactionGlobalPurgeUnlocked}=require('./prova-locks');
const digest=x=>createHash('sha256').update(canonicalJson(x)).digest('hex');
module.exports=({onCall,getFirestore,HttpsError})=>onCall({region:'europe-west1'},async req=>{
 const deny=()=>{throw new HttpsError('failed-precondition','Migration unavailable')};
 const uid=req.auth?.uid,t=req.auth?.token,d=req.data;
 if(process.env.GCLOUD_PROJECT!=='appcodici-vault-prova'||
 !/^demo-[0-9a-f-]{36}$/.test(uid)||t.email!==uid+'@example.invalid'||!t.email_verified||!Number.isInteger(t.auth_time)||Math.abs(Date.now()/1000-t.auth_time)>300)deny();
 const db=getFirestore(),vault=db.doc('vaultEnvelopes/'+uid),lab=db.doc('labMigrations/'+uid),security=db.doc('users/'+uid+'/settings/security'),account=db.doc('users/'+uid+'/accounts/fixture');
 const bucket=require('firebase-admin/storage').getStorage(require('firebase-admin/app').getApp('prova307')).bucket('appcodici-vault-prova.firebasestorage.app');
 const records=require('./demo-records')(db,bucket,uid);
 async function inspect(tx,prepared){

  await assertTransactionGlobalPurgeUnlocked(tx,db,uid);
  const [v,l,s,a]=await tx.getAll(vault,lab,security,account);
  const batch=l.data(),state=v.data();
  if(!batch||batch.layout!==2||batch.uid!==uid)deny();
  const snapshot=await records.read(tx);
  batch.data=snapshot.data;
  if(!batch||batch.uid!==uid||!state||!a.exists||a.data().username!==batch.data.fields['private-account'])deny();
  if(state.unlockMode==='secret-key'&&batch.complete&&d.action==='verify')return {response:{data:batch.data},snapshot};
  if(batch.complete||state.unlockMode!=='legacy'||state.generation!==1||!s.exists||digest(s.data())!==digest({verifier:state.verifier,vaultKeyEnvelope:state.envelope}))deny();
  const version=digest([state,snapshot.version,a.data()]);
  if(d.action==='read')return {snapshot,response:{version,data:batch.data,before:{mode:'legacy',revision:0,uid,envelope:state.envelope,verifier:state.verifier}}};
  const n=d.state;
  if(d.action!=='commit'||d.version!==version||typeof d.proof!=='string'||digest(d.proof)!==batch.proofHash||
    n?.uid!==uid||n.generation!==2||n.credential?.alg!=='ML-DSA-65'||n.credential.enrolledAt!==1||
    n.secretKeyEnvelope?.purpose!=='unlock'||n.recovery?.purpose!=='recovery'||!(/^[0-9a-f]{64}$/.test(n.authHash)))deny();
  const data=d.data;
  if(!data||JSON.stringify(data).length>600000||data.pub!==batch.data.pub||!data.identity?.startsWith('CPFE2.'))deny();
  for(const key of ['fields','shares','files']){
   if(!data[key]||digest(Object.keys(data[key]).sort())!==digest(Object.keys(batch.data[key]).sort()))deny();
   for(const name of Object.keys(data[key])){
    const x=data[key][name];
    if(digest(x)===digest(batch.data[key][name])||(key==='fields'&&!x?.startsWith('CPFE2.'))||
      (key==='files'&&(!Array.isArray(x)||x.length!==2))||(key==='shares'&&x.grant?.alg!=='ML-KEM-768'))deny();
   }
  }
  if(!prepared)return {ready:true};
  prepared.write(tx);
  tx.set(vault,{uid,schemaVersion:1,unlockMode:'secret-key',generation:2,secretKeyEnvelopeGeneration:2,passwordRevision:1,
   authHash:n.authHash,secretKeyEnvelope:n.secretKeyEnvelope,recovery:n.recovery,credential:n.credential});

  tx.delete(security);
  tx.set(lab,{uid,layout:2,complete:true,receipt:prepared.receipt});
  return {committed:true};
 }
 const pre=await db.runTransaction(tx=>inspect(tx));
 if(pre.response){
  await pre.snapshot.download();
  return pre.response;
 }
 const prepared=await records.stage(d.data);
 prepared.receipt=require('node:crypto').randomUUID();
 try{return await db.runTransaction(tx=>inspect(tx,prepared));}
 catch(error){
  // Never delete files after an ambiguous acknowledgement.
  const current=(await lab.get()).data();
  if(current?.receipt===prepared.receipt)return {committed:true};
  if(error.code==='failed-precondition'||current?.complete)await prepared.discard();
  throw error;
 }
});
