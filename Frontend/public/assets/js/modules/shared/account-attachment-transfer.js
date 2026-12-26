import {auth,functions} from '../../firebase-config.js?v=1.2.310';
import {httpsCallable} from '/assets/js/vendor/firebase-runtime.js';
const invoke=httpsCallable(functions,'transferAccountAttachment',{timeout:120000});

export async function transfer(owner,company,account,id,file,encrypted,type,embedded={}){
 const user=auth.currentUser;
 if(!user||(file&&user.uid!==owner))throw Error('session');
 const data={...embedded,owner,company,account,id,op:file?'write':'read'};


 const unit=4*1024*1024+16;
 const call=async input=>{
   if(auth.currentUser!==user)throw Error('session');
   const {data:result}=await invoke(input);
   if(auth.currentUser!==user)throw Error('session');
   return result;
 };
 if(file){
   for(let offset=0;offset<encrypted.blob.size;offset+=unit){
     const body=await new Promise((ok,fail)=>{
       const reader=new FileReader();reader.onerror=fail;
       reader.onload=()=>ok(reader.result.split(',')[1]);reader.readAsDataURL(encrypted.blob.slice(offset,offset+unit));
     });
     const result=await call({...data,offset,body,size:file.size,name:file.name,type,encryption:encrypted.metadata});
     if(offset+unit>=encrypted.blob.size){if(result.ok!==true)throw Error('commit');return embedded.kind?result.storagePath:true}
     if(result.next!==offset+unit)throw Error('offset');
   }
   throw Error('empty');
 }
 let bytes,generation;
 for(let offset=0;offset<33554448;offset+=unit){
   const part=await call({...data,offset,...(offset?{generation}:{})});
   if(!Number.isSafeInteger(part.total)||part.total<17||part.total>33554448)throw Error('size');
   if(!offset){bytes=new Uint8Array(part.total);generation=part.generation}
   const raw=atob(part.body);
   if(part.generation!==generation||part.total!==bytes.length||raw.length!==Math.min(unit,bytes.length-offset))throw Error('range');
   for(let i=0;i<raw.length;i++)bytes[offset+i]=raw.charCodeAt(i);
   if(offset+raw.length===bytes.length)return bytes.buffer;
 }
 throw Error('partial');
}
export async function block(owner,company,account,id,op,index,blob,info={}){
 const user=auth.currentUser;
 if(!user||(op!=='readBlock'&&user.uid!==owner))throw Error('session');
 const data={owner,company,account,id,op,index,...info};
 if(blob)data.body=await new Promise((ok,fail)=>{
   const reader=new FileReader();reader.onerror=fail;
   reader.onload=()=>ok(reader.result.split(',')[1]);reader.readAsDataURL(blob);
 });

 const {data:result}=await invoke(data);
 if(auth.currentUser!==user)throw Error('session');
 if(op!=='readBlock')return result;
 const raw=atob(result.body), out=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
 return out.buffer;
}

export async function uploadEmbedded(uid,kind,recordId,file,encrypted) {
    const storagePath=await transfer(uid,null,recordId||'new_'+crypto.randomUUID(),crypto.randomUUID(),file,encrypted,file.type,{kind,creating:!recordId});
    if(!storagePath)throw Error('ATTACHMENT_UPLOAD_UNCONFIRMED');
    return storagePath;
}

export async function readEmbedded(uid,kind,recordId,attachment) {
    return transfer(uid,null,recordId,'embedded',null,null,null,{kind,storagePath:attachment.storagePath});
}

export async function removeEncrypted(owner,company,account,file,current) {
    const user = auth.currentUser;
    if (!user || user.uid !== owner) throw Error('session');
    const expected = {wrapIv:file.encryption.wrapIv,paths:file.encryption.chunked
        ? file.chunks.map(chunk => chunk.storagePath) : [file.storagePath]};
    if (current) await current();
    if (auth.currentUser !== user) throw Error('session');
    const {data} = await invoke({op:'remove',owner,company,account,id:file.id,expected});
    if (auth.currentUser !== user || (!data?.ok && !data?.cleanupPending)) throw Error('unconfirmed');
    return data;
}
