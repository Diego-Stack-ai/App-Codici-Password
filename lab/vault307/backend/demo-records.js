'use strict';
const {createHash,randomUUID}=require('node:crypto');
const hash=b=>createHash('sha256').update(b).digest('hex');
const keys={
 profile:['','labProfile'],settings:['settings/demo','labValue'],
 'private-account':['accounts/fixture','username'],company:['aziende/company','labNote'],
 'company-account':['aziende/company/accounts/item','username'],deadline:['scadenze/date','labValue'],
 contact:['contacts/demo','labValue'],'profile-widget':['profileWidgets/demo','labValue'],
 'private-account-widget':['accountWidgets/private','labValue'],'company-account-widget':['accountWidgets/company','labValue'],
 'account-widget-profile':['accountWidgetProfiles/demo','labValue'],'shared-vault-data':['sharedVaultData/demo','labValue'],
 'shared-vault-data-link':['sharedVaultLinks/demo','labValue'],
 'private-account-attachment':['accounts/fixture/attachments/demo0','labValue'],
 'company-account-attachment':['aziende/company/accounts/item/attachments/demo0','labValue'],
 'profile-document-attachment':['profileDocumentAttachments/demo0','labValue']
};
const locations={
 'private-account-attachment':['accounts/fixture/attachments','accounts/fixture/attachments'],
 'company-account-attachment':['aziende/company/accounts/item/attachments','aziende/company/accounts/item/attachments'],
 'profile-document-attachment':['profileDocumentAttachments','profile-documents/demo/attachments'],
 company:['aziende/company','aziende_allegati','allegati'],deadline:['scadenze/date','scadenze/date','attachments']
};
const shared=['private-account','company-account','deadline'];
function check(ok){if(!ok)throw Error('DEMO_INVENTORY_INVALID');}
const exact=(obj,expected)=>check(Object.keys(obj).sort().join()===expected.sort().join());
function records(db,bucket,uid){
 check(/^demo-[a-f0-9-]{36}$/.test(uid)&&process.env.GCLOUD_PROJECT==='appcodici-vault-prova'&&
 bucket.name==='appcodici-vault-prova.firebasestorage.app');
 const root='users/'+uid,ref=p=>db.doc(p?root+'/'+p:root);
 const identity=db.doc('pqRecipientKeys/'+uid);
 const grant=n=>ref(keys[n][0]+'/pqLabPayloads/demo-recipient');
 const all=new Map();
 function add(r){all.set(r.path,r);}
 for(const [p] of Object.values(keys))add(ref(p));
 for(const [p,,embedded] of Object.values(locations))if(!embedded)add(ref(p+'/demo1'));
 shared.forEach(n=>add(grant(n)));add(identity);
 function path(name,id){check(/^[0-9a-f-]{36}$/.test(id));return root+'/'+locations[name][1]+'/'+id+'.bin';}
 async function read(tx){
  const docs=await tx.getAll(...all.values());
  const byPath=new Map(docs.map(x=>[x.ref.path,x.data()]));
  const get=p=>byPath.get(ref(p).path);
  const fields={},files={},shares={};
  for(const [n,[p,k]] of Object.entries(keys)){fields[n]=get(p)[k];check(typeof fields[n]==='string');}
  const downloads=[],paths=[];
  for(const [name,[p,,embedded]] of Object.entries(locations)){
   const items=embedded?get(p)[embedded]:[0,1].map(i=>get(p+'/demo'+i));
   check(items.length===2);
   files[name]=items.map(item=>{
    check(item.storagePath===path(name,item.labObject));
    const file={type:item.type,metadata:item.encryption};
    paths.push(item.storagePath);
    downloads.push(async()=>{
     const [buf]=await bucket.file(item.storagePath).download({validation:false});
     check(hash(buf)===item.labDigest);file.bytes=[...buf];
    });
    return file;
   });
  }
  for(const name of shared)shares[name]=byPath.get(grant(name).path).sealed;
  const {pub,box}=byPath.get(identity.path);
  return {paths,data:{fields,files,shares,pub,identity:box},version:docs.map(s=>[s.ref.path,s.updateTime.seconds,s.updateTime.nanoseconds]),
    async download(){await Promise.all(downloads.map(fn=>fn()));}};
 }
 async function stage(data,interrupt=0){
  exact(data.fields,Object.keys(keys));exact(data.files,Object.keys(locations));exact(data.shares,[...shared]);
  const staged=[],patches=new Map();
  function patch(r,v){patches.set(r.path,{...patches.get(r.path),...v});}
  const discard=async()=>{for(const obj of staged)await obj.delete({ignoreNotFound:true});};
  try{
   for(const [name,[p,k]] of Object.entries(keys))patch(ref(p),{[k]:data.fields[name]});
   for(const [name,[p,,embedded]] of Object.entries(locations)){
    const items=[];
    check(data.files[name].length===2);
    for(const [i,file] of data.files[name].entries()){
     check(file.type===(i?'text/plain':'image/jpeg')&&file.metadata.version===1&&Array.isArray(file.bytes)&&file.bytes.length>16&&file.bytes.length<=65536&&file.bytes.every(v=>Number.isInteger(v)&&v>=0&&v<=255));
     const bytes=Buffer.from(file.bytes),labObject=randomUUID(),storagePath=path(name,labObject);
     const obj=bucket.file(storagePath);
     await obj.save(bytes,{resumable:false,preconditionOpts:{ifGenerationMatch:0},metadata:{contentType:'application/octet-stream'}});
     staged.push(obj);
     if(staged.length===interrupt)throw Error('INTERRUPTED');
     check((await obj.download({validation:false}))[0].equals(bytes));
     const entry={labObject,storagePath,labDigest:hash(bytes),name:i?'note.txt':'sample.jpg',type:file.type,size:bytes.length-16,encryption:file.metadata};
     if(embedded)items.push(entry);else patch(ref(p+'/demo'+i),entry);
    }
    if(embedded)patch(ref(p),{[embedded]:items});
   }
   for(const name of shared)patch(grant(name),{sealed:data.shares[name]});
   patch(identity,{pub:data.pub,box:data.identity});
   return {discard,write(tx){for(const [p,changes] of patches)tx.set(db.doc(p),changes,{mergeFields:Object.keys(changes)});}};
  }catch(e){await discard();throw e;}
 }
 return {read,stage};
}
module.exports=records;
