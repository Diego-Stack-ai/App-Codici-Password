const assert=require('node:assert/strict');
const fs=require('node:fs');
const api=require('./backend');
const names=fs.readFileSync(__dirname+'/functions.txt','utf8').trim().split('\n');
assert.equal(names.length,25);
assert.deepEqual(Object.keys(api).sort(),names);
assert(!names.includes('transferAccountAttachment'));
for(const name of names) {
 assert(/^[a-zA-Z][a-zA-Z0-9]+$/.test(name));
 assert.deepEqual(api[name].__endpoint.region,['europe-west1']);
 assert(api[name].__endpoint.callableTrigger);
}
for(const f of fs.readdirSync(__dirname+'/backend').filter(x=>/\.m?js$/.test(x))){
 const src=fs.readFileSync(__dirname+'/backend/'+f,'utf8');
 assert(!/appcodici-password|demo-vault-a2|enforceAppCheck\s*:\s*false|firebase-admin\/messaging|nodemailer|PRIVATE KEY/.test(src),f);
}
(async()=>{
 for(const fn of Object.values(api)){
  await assert.rejects(fn.run({data:{}}),e=>e.code==='permission-denied');
 }
 console.log('PASS 25 callable europe-west1, isolation and missing identity');
})().catch(e=>{console.error(e.code);process.exitCode=1});
