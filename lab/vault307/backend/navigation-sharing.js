const {assertTransactionGlobalPurgeUnlocked}=require('./prova-locks');
module.exports=function({onCall,HttpsError,getFirestore}){
 const fail=()=>{throw new HttpsError('permission-denied','Unavailable')};
 const id=s=>typeof s==='string' && /^[A-Za-z0-9_-]{1,128}$/.test(s);
 return async req=>{
 const uid=req.auth?.uid,d=req.data,db=getFirestore();
 if(!id(uid)||req.auth.token.email_verified!==true)fail();
 const self=db.doc('pqRecipientKeys/'+uid);
 if(d.action==='register'){
 if(typeof d.pub!=='string'||Buffer.from(d.pub,'base64').length!==1184||typeof d.box!=='string'||!d.box.startsWith('CPFE2.')||d.box.length>20000)fail();
 return db.runTransaction(async tx=>{await assertTransactionGlobalPurgeUnlocked(tx,db,uid);tx.create(self,{pub:d.pub,box:d.box});return {registered:true};});}
 if(d.action==='identity'){return db.runTransaction(async tx=>{await assertTransactionGlobalPurgeUnlocked(tx,db,uid);const v=(await tx.get(self)).data();if(!v)fail();return v;});}
 if(![d.owner,d.record,d.recipient].every(id))fail();
 const account=db.doc('users/'+d.owner+'/accounts/'+d.record);
 const grants=account.collection('pqGrants').doc(d.recipient).collection('files');
 return db.runTransaction(async tx=>{
 await assertTransactionGlobalPurgeUnlocked(tx,db,d.owner);
 await assertTransactionGlobalPurgeUnlocked(tx,db,d.recipient);
 const a=(await tx.get(account)).data();
 if(!a||a.isArchived||!a.sharedWithUids?.includes(d.recipient))fail();
 const guest=uid===d.recipient && a.sharedWithEmailByUid?.[uid]?.toLowerCase()===req.auth.token.email?.toLowerCase();
 if(d.action==='files' && guest){
 const rows=await tx.get(grants.orderBy('__name__').limit(100));
 return {files:rows.docs.map(row=>({id:row.id,name:row.data().name}))};
 }
 if(!id(d.file))fail();
 const envelope=grants.doc(d.file);
 if(d.action==='public'&&uid===d.owner){const v=(await tx.get(db.doc('pqRecipientKeys/'+d.recipient))).data();if(!v)fail();return {pub:v.pub,ownerBox:a.ownerBox};}
 if(d.action==='publish'&&uid===d.owner){if(d.env?.v!==2||d.env.alg!=='ML-KEM-768'||JSON.stringify(d.env).length>6000)fail();
 const file=(await tx.get(account.collection('attachments').doc(d.file))).data();if(file?.pqRecordShare!==true)fail();
 tx.set(envelope,{env:d.env,name:file.name||d.file});return {published:true};}
 if(d.action==='read'&&uid===d.recipient&&req.auth.token.email_verified===true&&
 a.sharedWithEmailByUid?.[uid]?.toLowerCase()===req.auth.token.email?.toLowerCase()){
 const data=(await tx.get(envelope)).data();if(!data||!id(d.file))fail();
 const item=(await tx.get(account.collection('attachments').doc(d.file))).data();
 if(!item||typeof item.storagePath!=='string'||!item.storagePath.startsWith(account.path+'/attachments/'))fail();
 return {...data,path:item.storagePath};}
 fail();});
 };
};
