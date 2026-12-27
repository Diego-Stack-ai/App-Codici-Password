import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {generateSecretKey, generateOfflineCode} from './vault-secret-key.mjs';

// Load the browser ESM sources without changing the app's CommonJS package.
const source = path => readFile(new URL(path, import.meta.url), 'utf8');
const moduleURL = code => 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
const policy = '../../Frontend/public/assets/js/modules/core/password-policy.js';
const {open,sealRestoredVault} = await import(moduleURL((await source('./vault-two-factor.mjs'))
    .replace(policy, moduleURL(await source(policy)))
    .replace('./vault-secret-key.mjs',new URL('./vault-secret-key.mjs',import.meta.url).href)));
const kit = () => ({password:crypto.randomUUID()+'x3!Aa',secretKey:generateSecretKey(),recoveryCode:generateOfflineCode()});

test('rotazione su dati sintetici con verifica di utente, generazione e fattori precedenti', async () => {
    const uid = crypto.randomUUID(), a = kit(), b = kit();
    const material = 'CPVK2:'+btoa(JSON.stringify({primaryKey:btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))}));
    const first = await sealRestoredVault(material,{uid,generation:2},a);
    const restored = await open(first.recovery,{uid,generation:2,keyringBox:first.keyringBox},'recovery',a);
    assert.equal(restored,material);
    const next = await sealRestoredVault(restored,{uid,generation:3},b);
    const ctx = {uid,generation:3,keyringBox:next.keyringBox};
    assert.equal(await open(next.secretKeyEnvelope,ctx,'unlock',b),material);
    assert.equal(await open(next.recovery,ctx,'recovery',b),material);
    for(const wrong of [a,{...b,recoveryCode:a.recoveryCode},{...b,secretKey:a.secretKey}])
        await assert.rejects(open(next.recovery,ctx,'recovery',wrong));
    for(const wrong of [{...b,password:a.password},{...b,secretKey:a.secretKey}])
        await assert.rejects(open(next.secretKeyEnvelope,ctx,'unlock',wrong));
    for(const wrong of [{...ctx,uid:crypto.randomUUID()},{...ctx,generation:2},{...ctx,keyringBox:first.keyringBox}])
        await assert.rejects(open(next.recovery,wrong,'recovery',b));
});
