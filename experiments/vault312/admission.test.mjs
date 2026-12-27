import test from 'node:test';
import assert from 'node:assert/strict';
import authorization from '../../functions/vault-key-authorization.js';
import handlers from '../../functions/vault-key-handlers.js';

const {authorize,project,appId}=authorization;
class HttpsError extends Error {
    constructor(code,message,details){super(message);Object.assign(this,{code,details});}
}
test('both vault operations require App Check',()=>{
    const options=[];
    handlers.createVaultKeyHandlers({onCall:opt=>options.push(opt)});
    assert.equal(options.length,2);
    for(const o of options)assert.equal(o.enforceAppCheck,true);
});
for (const mode of ['allowed','wrong-project','wrong-app','expired','no-mfa','unverified','revoked','scope','purge','recovery-lock','wrong-email','stale-login']) {
    test('server enrollment / '+mode, async()=>{
        const now=1000000, email='fixture@example.invalid';
        const req={app:{appId:mode==='wrong-app'?'wrong':appId},auth:{uid:'fixture',token:{
            email,email_verified:mode!=='unverified',auth_time:mode==='stale-login'?700:999,
            firebase:{sign_in_provider:'password',sign_in_second_factor:mode==='no-mfa'?null:'totp'}
        }}};
        const membership={enabled:true,email:mode==='wrong-email'?'other':email,
            migration:mode!=='scope',expiresAt:{toMillis:()=>mode==='expired'?now:now+1}};
        const db={doc:path=>path};
        const tx={
            getAll:async()=>[{exists:true,data:()=>membership},{exists:mode==='recovery-lock'},{exists:mode==='purge'}],
            get:async()=>({exists:mode==='revoked',get:()=>1000})
        };
        const attempt=authorize(req,'migration',{db,tx,HttpsError,now,projectId:mode==='wrong-project'?'other':project});
        if(mode==='allowed')await attempt;
        else await assert.rejects(attempt,{code:'permission-denied'});
    });
}
