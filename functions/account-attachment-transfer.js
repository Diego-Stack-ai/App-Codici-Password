const {assertTransactionGlobalPurgeUnlocked}=require('./archive-purge-global-lock');
const {isTokenRevoked}=require('./session-revocation');
const {randomUUID}=require('node:crypto');
const valid=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(s);
const requireValid=v=>{if(!v)throw new HttpsError('permission-denied','Operazione non autorizzata.')};

const {HttpsError}=require('firebase-functions/v2/https');
module.exports=async function transferAccountAttachment(request,{db,bucket}){
 try{
  requireValid(request.auth?.token?.email_verified===true);
  const {uid,token}=request.auth;
  const {company,account,id,op,body,encryption,type,name,size}=request.data;
  requireValid(valid(uid)&&valid(account)&&(company===null||valid(company))&&valid(id));
  const owner=request.data.owner??uid;
  const guest=owner!==uid;
  requireValid(valid(owner)&&(!guest||op==='read'||op==='readBlock'));
  const kind=request.data.kind;
  const embedded=kind!==undefined;
  if(embedded)requireValid(!guest&&company===null&&['aziende','scadenze'].includes(kind)&&['read','write'].includes(op));
  const creating=embedded&&request.data.creating===true;
  if(creating)requireValid(op==='write'&&/^new_[a-f0-9-]{36}$/.test(account));
  const root=embedded?db.doc('users/'+uid+'/'+kind+'/'+account):db.doc('users/'+owner+(company?'/aziende/'+company:'')+'/accounts/'+account);
  const row=root.collection('attachments').doc(id);
  const prefix=embedded?'users/'+uid+(kind==='aziende'?'/aziende_allegati/':'/scadenze/'):root.path+'/attachments/';
  // Attachment IDs are local to the parent record. Scope pending chunks and receipts together.
  const transferId=require('node:crypto').createHash('sha256').update(row.path).digest('hex');
  const ticket=db.doc('accountAttachmentTransfers/'+uid+'/requests/'+transferId);
  async function check(fn){
   return db.runTransaction(async tx=>{
    const rev=await tx.get(db.doc('sessionRevocations/'+uid));
    requireValid(!rev.exists||!isTokenRevoked(token,rev.data().validAfterSeconds));
    await assertTransactionGlobalPurgeUnlocked(tx,db,uid);
    if(guest)await assertTransactionGlobalPurgeUnlocked(tx,db,owner);
    if(company){const c=await tx.get(root.parent.parent);requireValid(c.exists&&!c.data().isArchived)}
    const a=await tx.get(root);
    requireValid(creating?!a.exists:a.exists&&!a.data().isArchived);
    if(embedded){
      const items=a.data()?.[kind==='aziende'?'allegati':'attachments'];
      if(op==='write')return fn(tx,null);
      requireValid(Array.isArray(items));
      const entry=items.find(item=>item?.storagePath===request.data.storagePath);
      requireValid(entry&&!entry.linkedSource);
      return fn(tx,entry);
    }
    const record=await tx.get(row);
    if(guest){
      const account=a.data(),file=record.data();
      requireValid((account.isArchived===undefined||account.isArchived===false)&&Array.isArray(account.sharedWithUids)&&account.sharedWithUids.includes(uid));
      requireValid(typeof token.email==='string'&&token.email.length>3&&account.sharedWithEmailByUid?.[uid]?.toLowerCase()===token.email.toLowerCase());
      requireValid(Array.isArray(file?.sharedReadyRecipientUids)&&file.sharedReadyRecipientUids.includes(uid)&&Object.hasOwn(file.recipientKeyEnvelopes||{},uid)&&file.recipientKeyEnvelopes[uid]);
    }
    return fn(tx,record);
   });
  }

  if(op==='remove'){
    requireValid(!embedded&&!guest);
    return await require('./remove-account-attachment')({db,bucket,check,row,prefix,id,expected:request.data.expected});
  }
  const {index,chunks}=request.data;
  const unit=8388608;
  const pathFor=i=>prefix+id+'/chunks/'+String(i).padStart(4,'0')+'.bin';
  if(op==='readBlock'){
    const locate=()=>check((tx,r)=>{
      const a=r.data(),c=a?.chunks?.[index];
      requireValid(Number.isSafeInteger(index)&&index>=0&&a?.encryption?.chunked===true&&a.encryption.chunkBinding===id&&c?.index===index&&c.storagePath===pathFor(index)&&c.encryptedSize<=unit+16);
      return c.encryptedSize;
    });
    const length=await locate(),obj=bucket.file(pathFor(index));
    const [meta]=await obj.getMetadata();requireValid(Number(meta.size)===length);
    const [bytes]=await obj.download();requireValid(bytes.length===length&&await locate()===length);
    return {body:bytes.toString('base64')};
  }
  if(op==='putBlock'||op==='finish'){
    requireValid(Number.isSafeInteger(size)&&size>4*unit&&size<=64*unit&&['video/mp4','video/webm','video/quicktime'].includes(type));
    const count=Math.ceil(size/unit);
    const part=i=>Math.min(unit,size-unit*i);
    const pending=async(tx,r)=>{
      requireValid(!r?.exists);
      const t=(await tx.get(ticket)).data();
      requireValid(t?.status==='uploading'&&t.root===root.path&&t.size===size&&t.type===type);
      return t.next;
    };
    if(op==='putBlock'){
      requireValid(Number.isSafeInteger(index)&&index>=0&&index<count&&typeof body==='string'&&body.length<11200000);
      const bytes=Buffer.from(body,'base64');requireValid(bytes.length===part(index)+16);
      await check(async(tx,r)=>{
        if(index===0){requireValid(!r?.exists);tx.create(ticket,{status:'uploading',root:root.path,size,type,next:0})}
        else requireValid(await pending(tx,r)===index);
      });
      const storagePath=pathFor(index);
      await bucket.file(storagePath).save(bytes,{resumable:false,preconditionOpts:{ifGenerationMatch:0},metadata:{contentType:'application/octet-stream',metadata:{encrypted:'v1',chunk:String(index)}}});
      await check(async(tx,r)=>{requireValid(await pending(tx,r)===index);tx.update(ticket,{next:index+1})});
      return {storagePath};
    }
    requireValid(typeof name==='string'&&name.length<=255&&encryption?.chunked===true&&encryption.chunkVersion===1&&encryption.chunkBinding===id&&encryption.chunkSize===unit&&encryption.chunkCount===count&&encryption.originalType===type&&encryption.originalSize===size&&encryption.version===1&&encryption.cipher==='AES-GCM-256'&&Array.isArray(chunks)&&chunks.length===count&&JSON.stringify(request.data).length<65536);
    requireValid(chunks.every((c,i)=>c.index===i&&c.storagePath===pathFor(i)&&c.clearSize===part(i)&&c.encryptedSize===part(i)+16&&Buffer.from(c.contentIv,'base64').length===12));
    await check(async(tx,r)=>{
      requireValid(await pending(tx,r)===count);
      tx.create(row,{name,type,size,chunks,encryption,createdAt:new Date()});
      tx.update(ticket,{status:'ready'});
    });
    return {ok:true};
  }
  const span=4194320,offset=request.data.offset;
  requireValid(Number.isSafeInteger(offset)&&offset>=0&&offset%span===0&&offset<33554448);
  if(op==='read'){
   const locate=()=>check((tx,r)=>{
    const a=embedded?r:r.data();
    requireValid(a?.encryption?.version===1&&!a.encryption.chunked&&a.storagePath.startsWith(prefix));
    if(request.data.expectedPath!==undefined)requireValid(request.data.expectedPath===a.storagePath);
    const segments=a.storagePath.slice(prefix.length).split('/');
    requireValid(segments.length===(kind==='scadenze'?2:1)&&segments.every(p=>/^[A-Za-z0-9_.-]+$/.test(p)&&!p.includes('..')));
    return a.storagePath;
   });
   const path=await locate(),obj=bucket.file(path);

   const [meta]=await obj.getMetadata(),total=Number(meta.size),generation=String(meta.generation);
   requireValid(total<=33554448&&offset<total&&(!offset||generation===request.data.generation));
   const end=Math.min(total,offset+span)-1;
   const [bytes]=await obj.download({start:offset,end,validation:false});
   requireValid(bytes.length===end-offset+1&&await locate()===path&&String((await obj.getMetadata())[0].generation)===generation);
   return {total,generation,body:bytes.toString('base64')};
  }
  requireValid(op==='write'&&Number.isInteger(size)&&size>0&&size<=33554432&&typeof name==='string'&&name.length<=255&&['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'image/heic', 'image/heif', 'video/quicktime'].includes(type));
  requireValid(encryption?.originalSize===size&&encryption.originalType===type&&encryption.version===1&&encryption.cipher==='AES-GCM-256'&&!encryption.chunked&&JSON.stringify(encryption).length<2048);
  requireValid(typeof body==='string'&&body.length<5600000&&offset<size+16);
  let bytes=Buffer.from(body,'base64');requireValid(bytes.length===Math.min(span,size+16-offset));
  const signature=require('node:crypto').createHash('sha256').update(JSON.stringify([root.path,size,type,name,encryption])).digest('hex');
  const storagePath=await check(async(tx,r)=>{
    requireValid(!r?.exists);
    if(!offset){
     const path=prefix+(kind==='scadenze'?account+'/':'')+randomUUID()+'.bin';
     tx.create(ticket,{status:'pending',storagePath:path,signature,next:0});
     return path;
    }
    const t=(await tx.get(ticket)).data();
    requireValid(t?.status==='pending'&&t.signature===signature&&t.next===offset);
    return t.storagePath;
  });
  const piece=i=>bucket.file('accountAttachmentParts/'+uid+'/'+transferId+'/'+i);
  if(offset+bytes.length<size+16){
    await piece(offset).save(bytes,{resumable:false,preconditionOpts:{ifGenerationMatch:0}});
    const next=offset+bytes.length;
    await check(async(tx,r)=>{
      const t=(await tx.get(ticket)).data();
      requireValid(!r?.exists&&t.status==='pending'&&t.signature===signature&&t.next===offset);
      tx.update(ticket,{next});
    });
    return {next};
  }
  const options={resumable:false,preconditionOpts:{ifGenerationMatch:0},metadata:{contentType:'application/octet-stream',metadata:{encrypted:'v1'}}};
  const destination=bucket.file(storagePath);
  if(offset)await require('./assemble-attachment')({piece,span,offset,bytes,destination,options});
  else await destination.save(bytes,options);
  await check(async(tx,r)=>{
    const t=(await tx.get(ticket)).data();requireValid(!r?.exists&&t.status==='pending'&&t.storagePath===storagePath);
    if(!embedded)tx.create(row,{storagePath,name,type,size,encryption,createdAt:new Date()});
    tx.update(ticket,{status:embedded?'released':'ready'});
  });

  for(let i=0;i<offset;i+=span)await piece(i).delete({ignoreNotFound:true}).catch(()=>{});
  return embedded?{ok:true,storagePath}:{ok:true};
 }catch(error){
  if(error instanceof HttpsError)throw error;
  if(['PURGE_LOCK_ACTIVE','RECOVERY_FENCE_ACTIVE'].includes(error?.code)||['PURGE_LOCK_ACTIVE','RECOVERY_FENCE_ACTIVE'].includes(error?.message))
    throw new HttpsError('permission-denied','Operazione non autorizzata.');
  throw new HttpsError('unavailable','Trasferimento non confermato.');
 }
}
