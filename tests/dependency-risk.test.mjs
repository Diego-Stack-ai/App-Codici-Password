import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {check} from '../scripts/check-dependency-risk.mjs';
const {load}=createRequire(import.meta.url)('js-yaml');
const workflow = file => load(readFileSync('.github/workflows/'+file+'.yml','utf8'));
const report = severity => ({
 status:['high','critical'].includes(severity)?1:0,
 stdout:JSON.stringify({auditReportVersion:2,metadata:{dependencies:{total:9},
 vulnerabilities:{info:0,low:0,moderate:0,critical:0,high:0,[severity]:1,total:1}},vulnerabilities:{sample:{severity}}})
});
test('checks development and runtime dependencies of both projects',()=>{
 const seen=[];
 const result=check((cmd,args,{cwd})=>{
  seen.push([cmd,cwd,args.includes('--include=dev'),args.includes('--audit-level=high')]);
  return report('moderate');
 });
 assert.deepEqual(seen,[['npm','.',true,true],['npm','functions',true,true]]);
 assert.equal(result.failed,false);
});
for (const severity of ['high','critical']) for(const target of ['.','functions']){
 test(severity+' blocks '+target,()=>{
  const result=check((cmd,args,{cwd})=>report(cwd===target?severity:'low'));
  assert.equal(result.failed,true);
  assert.match(result.summary,/BLOCCATO/);
 });
}
test('errors and partial results block release without exposing raw output',()=>{
 for (const bad of [{status:1,stdout:'private raw error'},{status:null,stdout:''},{status:0,stdout:'{}'},
 {status:0,stdout:report('high').stdout},{status:1,stdout:report('low').stdout}]){
  const res=check(()=>bad);
  assert.equal(res.failed,true);
  assert.doesNotMatch(res.summary,/private raw error/);
  assert.equal(res.summary.match(/incompleta/g).length,2);
 }
});
test('audit runs before installation and after approval, also daily',()=>{
 const main=workflow('firebase-deploy'), daily=workflow('dependency-risk');
 assert.equal(main.jobs.deploy.needs,'validate');
 assert.equal(main.jobs.deploy.environment,'production');
 assert.ok(daily.on.schedule.length);
 for (const job of [main.jobs.validate,main.jobs.deploy,daily.jobs.audit]){
  const i=job.steps.findIndex(s=>s.run==='node scripts/check-dependency-risk.mjs');
  assert.ok(i>=0);
  assert.ok(!job.steps[i].if && !job.steps[i]['continue-on-error'] && !job['continue-on-error']);
  assert.ok(!job.steps.slice(0,i).some(s=>s.run?.includes('npm ci')));
 }
});
