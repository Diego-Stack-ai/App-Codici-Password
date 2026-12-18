const {HttpsError}=require('firebase-functions/v2/https');
exports.assertTransactionGlobalPurgeUnlocked=async (tx,db,uid)=>{
 if(!/^demo-[0-9a-f-]{36}$/.test(uid)||process.env.GCLOUD_PROJECT!=='appcodici-vault-prova')
  throw new HttpsError('permission-denied','Unavailable');
 for(const collection of ['archivePurgeLocks','vaultRecoveryLocks']){
  if((await tx.get(db.doc(collection+'/'+uid))).exists!==false)
   throw new HttpsError('permission-denied','Unavailable');
 }
};
