import {ml_dsa65} from '../../vendor/vault-signatures.js';
import {normalize256,normalizeSecretKey} from './vault-secret-key.js';
const encode=value=>new TextEncoder().encode(JSON.stringify(value));
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const b64=data=>btoa(String.fromCharCode(...new Uint8Array(data)));
const bytes=text=>Uint8Array.from(atob(text),c=>c.charCodeAt(0));
async function key(input,salt,aad,usage){
 const material=await crypto.subtle.importKey('raw',input,'HKDF',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt,info:aad},material,{name:'AES-GCM',length:256},false,[usage]);
}
async function seal(input,clear,aad){
 const salt=random(32),iv=random(12);
 // The complete context remains authenticated as AES-GCM additionalData.
 const info=await crypto.subtle.digest('SHA-256',aad);
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},await key(input,salt,info,'encrypt'),clear);
 return {kdf:'HKDF-SHA256-context-digest-v1',salt:b64(salt),iv:b64(iv),ciphertext:b64(ciphertext)};
}
async function open(input,box,aad){
 if(box.kdf!==undefined && box.kdf!=='HKDF-SHA256-context-digest-v1')throw Error('Unsupported KDF');
 const info=box.kdf===undefined?aad:await crypto.subtle.digest('SHA-256',aad);
 return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(box.iv),additionalData:aad},await key(input,bytes(box.salt),info,'decrypt'),bytes(box.ciphertext)));
}
const recovery='ML-DSA-65',sharing='ML-KEM-768';
function factors(f){
 const sk=normalize256(f.secretKey),code=normalizeSecretKey(f.recoveryCode);
 if(sk===code)throw Error('Separate factors required');
 return encode([sk,code]);
}
async function enrollInternal(uid,generation,f){
 const pair=ml_dsa65.keygen(),pub=b64(pair.publicKey),input=factors(f);
 try{return {v:2,alg:recovery,pub,box:await seal(input,pair.secretKey,encode(['recovery',2,recovery,uid,generation,pub]))};}
 finally{input.fill(0);pair.secretKey.fill(0);}
}
async function proveInternal(credential,uid,generation,f,challenge){
 if(credential.v!==2||credential.alg!==recovery)throw Error('Unsupported credential');
 const input=factors(f);let secret;
 try{secret=await open(input,credential.box,encode(['recovery',2,recovery,uid,generation,credential.pub]));
 return b64(ml_dsa65.sign(encode(['recover',2,recovery,uid,generation,challenge]),secret));}
 finally{input.fill(0);secret?.fill(0);}
}

export const enroll=async(uid,factors)=>({...await enrollInternal(uid,1,factors),enrolledAt:1});
export const prove=(uid,cred,factors,message)=>proveInternal(cred,uid,cred.enrolledAt,factors,btoa(String.fromCharCode(...message)));
