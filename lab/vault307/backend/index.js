'use strict';
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore}=require('firebase-admin/firestore');
const {getAuth}=require('firebase-admin/auth');
const project='appcodici-vault-prova';
function admitted(req){
 const {uid,token}=req.auth||{},time=token?.auth_time;
 const appId=process.env.PROVA307_APP_ID;
 const deny=()=>{throw new HttpsError('permission-denied','Recovery unavailable')};
 if(process.env.GCLOUD_PROJECT!==project||appId!=='1:210443541281:web:7e5e75dd7e260a6dd53c60'||req.app?.appId!==appId||
 !/^demo-[0-9a-f-]{36}$/.test(uid)||token?.prova307!==true||token.email!==uid+'@example.invalid'||token.email_verified!==true||
 !Number.isSafeInteger(time)||Math.abs(Date.now()/1000-time)>300||time>Date.now()/1000+5)deny();
 return require('firebase-admin/app').getApps().find(a=>a.name==='prova307')||initializeApp({projectId:project},'prova307');
}
exports.prova307Recovery=onCall({region:'europe-west1',enforceAppCheck:true},async req=>{
 const app=admitted(req),uid=req.auth.uid,time=req.auth.token.auth_time;
 const deny=()=>{throw new HttpsError('permission-denied','Recovery unavailable')};
 const {action,id,next,signature}=req.data||{};
 if(!['begin','confirm'].includes(action)||typeof id!=='string'||!/^[0-9a-f-]{36}$/.test(id))deny();
 if(action==='confirm'&&(typeof signature!=='string'||signature.length>4500||!next||JSON.stringify(next).length>36000))deny();
 try{

  const db=getFirestore(app),protocol=await import('./protocol.mjs');
  if(action==='begin'){
   const challenge=await protocol.begin(db,uid,id,time);
   const {generation,credential,recovery,keyringBox}= (await db.doc('vaultEnvelopes/'+uid).get()).data();
   if(generation!==challenge.generation)deny();
   return {challenge,credential,recovery,keyringBox:keyringBox??null};
  }
  const receipt=await protocol.confirm(db,uid,id,next,signature,time);
  await getAuth(app).revokeRefreshTokens(uid);
  return receipt;
 }catch{deny()}
});

const {assertNotRevoked}=require('./session-revocation');
const handlers=require('./vault-envelope').createVaultEnvelopeCallables({
 onCall:(_,handler)=>handler,HttpsError,FieldValue:require('firebase-admin/firestore').FieldValue,
 getFirestore:()=>getFirestore(require('firebase-admin/app').getApp('prova307'))
});
function guarded(handler,limits={}){
 return onCall({...limits,region:'europe-west1',enforceAppCheck:true},async req=>{
  const db=getFirestore(admitted(req)),uid=req.auth.uid;
  await assertNotRevoked(req,{getFirestore:()=>db,HttpsError});
  const locks=await db.getAll(db.doc('vaultRecoveryLocks/'+uid),db.doc('archivePurgeLocks/'+uid));
  if(locks.some(x=>x.exists))throw new HttpsError('permission-denied','Unavailable');
  return handler(req);
 });
}
exports.prova307Unlock=guarded(handlers.readVaultUnlockState);
exports.prova307Change=guarded(handlers.changeVaultPassword);
exports.prova307Revoke=onCall({region:'europe-west1',enforceAppCheck:true},async req=>{
 const app=admitted(req);
 try{
  const result=await require('./session-revocation').revokeSessions(req,{
   auth:getAuth(app),getFirestore:()=>getFirestore(app),FieldValue:require('firebase-admin/firestore').FieldValue
  });
  return {ok:true,alreadyRevoked:result.alreadyRevoked};
 }catch{throw new HttpsError('unavailable','Revoca non confermata')}
});

const syntheticServices={
 HttpsError,
 getFirestore:()=>getFirestore(require('firebase-admin/app').getApp('prova307')),
 onCall:(_,handler)=>handler
};
exports.labNavigationShare=guarded(require('./navigation-sharing')(syntheticServices));
exports.labScoped=guarded(require('./scoped')(syntheticServices));
exports.migrateDemo=guarded(require('./migrate-demo')(syntheticServices));
// Generated services
function services307(){
 const app=require('firebase-admin/app').getApp('prova307');
 return require('./services307')({
 app,getAuth:()=>getAuth(app),getFirestore:()=>getFirestore(app),
 getStorage:()=>({bucket:()=>require('firebase-admin/storage').getStorage(app).bucket('appcodici-vault-prova.firebasestorage.app')})
 });
}
exports.applyOfflineMutation=guarded(async req=>{const result=await services307()['applyOfflineMutation'](req);return result;});
exports.applyPrivateAccountMutation=guarded(async req=>{const result=await services307()['applyPrivateAccountMutation'](req);return result;});
exports.createMfaRecoveryCodes=guarded(async req=>{const result=await services307()['createMfaRecoveryCodes'](req);return result;});
exports.deleteContactIfUnused=guarded(async req=>{const result=await services307()['deleteContactIfUnused'](req);return result;});
exports.manageAccountWidget=guarded(async req=>{const result=await services307()['manageAccountWidget'](req);return result;});
exports.manageBackupRestoreV2=guarded(async req=>{const result=await services307()['manageBackupRestoreV2'](req);return result;});
exports.manageReceivedDeadline=guarded(async req=>{const result=await services307()['manageReceivedDeadline'](req);return result;});
exports.manageSharedVaultData=guarded(async req=>{const result=await services307()['manageSharedVaultData'](req);return result;});
exports.manageWidgetProfile=guarded(async req=>{const result=await services307()['manageWidgetProfile'](req);return result;});
exports.publishSharedAttachmentEnvelopes=guarded(async req=>{const result=await services307()['publishSharedAttachmentEnvelopes'](req);return result;});
exports.purgeArchivedAccount=guarded(async req=>{const result=await services307()['purgeArchivedAccount'](req);return result;});
exports.registerSharingIdentity=guarded(async req=>{const result=await services307()['registerSharingIdentity'](req);return result;});
exports.removeProfileDocumentAttachment=guarded(async req=>{const result=await services307()['removeProfileDocumentAttachment'](req);return result;});
exports.respondToInvitation=guarded(async req=>{const result=await services307()['respondToInvitation'](req);return result;});
exports.restoreBackupChunk=guarded(async req=>{const result=await services307()['restoreBackupChunk'](req);return result;}, {timeoutSeconds:120,memory:'512MiB'});
exports.sendDeadlinePushTest=guarded(async req=>{const result=await services307()['sendDeadlinePushTest'](req);return result;});
exports.uploadProfileDocumentAttachment=guarded(async req=>{const result=await services307()['uploadProfileDocumentAttachment'](req);return result;}, {timeoutSeconds:120,memory:'512MiB'});

exports.prova307Transfer=guarded(async req=>{
 const app=admitted(req);
 if(req.data?.owner!==undefined&&!/^demo-[0-9a-f-]{36}$/.test(req.data.owner))
   throw new HttpsError('permission-denied','Unavailable');
 const bucket=require('firebase-admin/storage').getStorage(app).bucket('appcodici-vault-prova.firebasestorage.app');
 return require('./transfer307')(req,{db:getFirestore(app),bucket});
},{timeoutSeconds:120,memory:'512MiB',concurrency:2});
