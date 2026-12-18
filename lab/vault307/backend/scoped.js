const {createHash}=require('node:crypto');
const {assertTransactionGlobalPurgeUnlocked}=require('./prova-locks');
module.exports=({getFirestore,HttpsError})=>async req=>{
 const deny=()=>{throw new HttpsError('permission-denied','Unavailable')};
 const d=req.data,uid=req.auth?.uid,email=req.auth?.token?.email;
 const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(x);
 if(![uid,d?.owner,d?.recipient,d?.record].every(id)||!email||req.auth.token.email_verified!==true||d.owner===d.recipient)deny();
 const {owner,recipient,record,company,kind,action}=d;
 if(kind==='company'?!id(company):!['private','deadline'].includes(kind)||company!==undefined)deny();
 if(action==='read'?uid!==recipient:uid!==owner)deny();
 const db=getFirestore(),ref=db.doc('users/'+owner+'/'+(company?'aziende/'+company+'/accounts/':kind==='private'?'accounts/':'scadenze/')+record);
 const out=ref.collection('pqScopedLab').doc(recipient);
 return db.runTransaction(async tx=>{
 for(const who of [owner,recipient])await assertTransactionGlobalPurgeUnlocked(tx,db,who);
 const snap=await tx.get(ref),a=snap.data();
 if(!a||a.isArchived||a.archived||a.deleted)deny();
 let bound,stamp=snap.updateTime;
 if(kind!=='deadline'){
 const org=company?(await tx.get(ref.parent.parent)).data():{};
 if(!org||org.isArchived||org.deleted||!Array.isArray(a.sharedWithUids)||!a.sharedWithUids.includes(recipient))deny();
 bound=a.sharedWithEmailByUid?.[recipient];
 }else{
 const key=createHash('sha256').update(owner+':'+record).digest('hex').slice(0,40);
 const link=await tx.get(db.doc('deadlineShares/'+key)),share=link.data();
 const copy=(await tx.get(db.doc('users/'+recipient+'/receivedDeadlines/'+key))).data();
 if(share?.ownerUid!==owner||share.deadlineId!==record||!Array.isArray(share.recipientUids)||!share.recipientUids.includes(recipient)||copy?.ownerUid!==owner||copy.sourceDeadlineId!==record)deny();
 bound=copy.recipientEmail;stamp=link.updateTime;
 const targets=Array.isArray(a.recipients)&&a.recipients.length?a.recipients:[a.email1,a.email2];
 if(!targets.some(t=>String(t?.email||t?.address||t||"").trim().toLowerCase()===bound?.toLowerCase()))deny();
 }
 if(typeof bound!=='string'||!bound)deny();
 if(action==='withdraw'){
  const prior=(await tx.get(out)).data();
  if(!prior?.stamp?.isEqual(stamp)||!prior.source?.isEqual(snap.updateTime)||prior.env?.ct!==d.ct)deny();
  tx.delete(out);return {withdrawn:true};
 }
 if(action==='read'){
 const saved=(await tx.get(out)).data();
 if(bound.toLowerCase()!==email.toLowerCase()||!saved?.stamp.isEqual(stamp)||!saved.source.isEqual(snap.updateTime))deny();
 return {env:saved.env,payload:saved.payload};
 }
 const pub=(await tx.get(db.doc('pqRecipientKeys/'+recipient))).data()?.pub;
 if(!pub)deny();
 const revision=[stamp,snap.updateTime].map(x=>x.seconds+'.'+x.nanoseconds).join('/');
 if(action==='public')return {pub,revision};
 if(action!=='publish'||d.revision!==revision||d.pub!==pub||d.env?.alg!=='ML-KEM-768'||d.env.v!==2||d.payload?.cipher!=='AES-GCM-256'||JSON.stringify(d).length>60000)deny();
 tx.set(out,{stamp,source:snap.updateTime,env:d.env,payload:d.payload});return {published:true};
 });
};
