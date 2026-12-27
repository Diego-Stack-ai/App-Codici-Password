'use strict';
const appId='1:343696844738:web:3e62fa1fdd9375535b985b';
const project='appcodici-password';
async function authorize(req,scope,{db,tx,projectId,HttpsError,now=Date.now()}) {
 const deny=()=>{throw new HttpsError('permission-denied','Accesso non disponibile')};
 const {uid,token}=req.auth||{};
 if(projectId!==project || req.app?.appId!==appId ||
    !['unlock','revoke','migration','recovery'].includes(scope)||typeof uid!=='string'||!/^[-_A-Za-z0-9]{1,128}$/.test(uid)||uid.startsWith('demo-')||
    token?.email_verified!==true||typeof token.email!=='string'||!token.email||
    token.firebase?.sign_in_provider!=='password'||!Number.isSafeInteger(token.auth_time)||
    token.auth_time*1000>now+5000||now-token.auth_time*1000>=300000)deny();
 const [membership,recovery,purge]=await (tx||db).getAll(...['access312','vaultRecoveryLocks','archivePurgeLocks'].map(c=>db.doc(c+'/'+uid)));
 const access=membership.data();
 if((['migration','recovery'].includes(scope)&&access?.[scope]!==true)||!membership.exists||access?.enabled!==true||access.email!==token.email||
    !Number.isSafeInteger(access.expiresAt?.toMillis?.())||access.expiresAt.toMillis()<=now||
    (access.requireMfa!==false&&(typeof token.firebase.sign_in_second_factor!=='string'||!token.firebase.sign_in_second_factor))||
    recovery.exists||purge.exists)deny();
 if(tx){const rev=await tx.get(db.doc("sessionRevocations/"+uid));if(rev.exists&&(!Number.isSafeInteger(rev.get("validAfterSeconds"))||rev.get("validAfterSeconds")<0||token.auth_time<rev.get("validAfterSeconds")))deny();return;}
 await require('./session-revocation').assertNotRevoked(req,{getFirestore:()=>db,HttpsError});
}
module.exports={authorize,project,appId};
