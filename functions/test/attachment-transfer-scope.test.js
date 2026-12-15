'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const transfer=require('../account-attachment-transfer');
test('Identical attachment IDs on two accounts preserve both uploads',async()=>{
 const docs=new Map(['users/test/accounts/sample','users/test/aziende/office','users/test/aziende/office/accounts/sample'].map(path=>[path,{}]));
 const objects=new Map();
 function doc(path){return {path,collection:name=>({doc:id=>doc(path+'/'+name+'/'+id)}),parent:{parent:{path:path.split('/').slice(0,-2).join('/')}}}}
 const tx={get:async r=>({exists:docs.has(r.path),data:()=>docs.get(r.path)}),
 create(r,v){assert.ok(!docs.has(r.path),'duplicate transfer');docs.set(r.path,v)},
 update(r,v){Object.assign(docs.get(r.path),v)}};
 const db={doc,runTransaction:async fn=>fn(tx)};
 const bucket={file:path=>({save:async bytes=>objects.set(path,bytes)})};
 for(const company of [null,'office']){
  const data={company,account:'sample',id:'labjpg',op:'write',offset:0,size:454,type:'image/jpeg',name:'sample.jpg',
   encryption:{originalSize:454,originalType:'image/jpeg',version:1,cipher:'AES-GCM-256'},body:Buffer.alloc(470,company?2:1).toString('base64')};
  const request={auth:{uid:'test',token:{email_verified:true}},data};
  assert.equal((await transfer(request,{db,bucket})).ok,true);
  await assert.rejects(transfer(request,{db,bucket}),{code:'permission-denied'});
 }
 assert.equal(objects.size,2);
 for(const [path,value] of objects)assert.equal(value[0],path.includes('/aziende/')?2:1);
 assert.equal([...docs.values()].filter(v=>v.status==='ready').length,2);
});
