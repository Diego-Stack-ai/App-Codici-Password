import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source = await readFile(
  new URL('../Frontend/public/assets/js/modules/core/crypto-utils.js', import.meta.url),
  'utf8',
);
const {
  createVaultVerifier,
  verifyVaultVerifier,
  VERIFIER_ITERATIONS,
  wrapVaultKey,
  unwrapVaultKey,
  encrypt,
  decrypt,
  decryptRequiredValue,
  createVaultKeyring,
} = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

const MARKER = 'APP_CODICI_PASSWORD_VAULT_VERIFIER_V1';

test('legacy 100000-iteration format remains readable with CPVK2 fallback',async()=>{
  const password='  Synthetic-e\u0301-password  ',normalized='Synthetic-é-password',plain='SYNTHETIC legacy payload';
  const derive=async salt=>{
    const encoded=new TextEncoder().encode(normalized);
    let material;try{material=await crypto.subtle.importKey('raw',encoded,'PBKDF2',false,['deriveKey']);}finally{encoded.fill(0);}
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:100000,hash:'SHA-256'},material,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  };
  const salt=new Uint8Array(16).fill(17),iv=new Uint8Array(12).fill(23);
  // Fixed salt/IV only for this synthetic, one-shot compatibility fixture.
  const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await derive(salt),new TextEncoder().encode(plain)));
  const fixture=Buffer.concat([salt,iv,cipher]).toString('base64');
  assert.equal(await decrypt(fixture,password),plain);
  assert.equal(await decrypt(fixture,createVaultKeyring('synthetic-new-key',password)),plain);

  const uid = 'synthetic-legacy-user';
  const nextKey = Buffer.alloc(32, 9).toString('base64');
  const oldKeyring = createVaultKeyring(Buffer.alloc(32, 7).toString('base64'), password);
  const upgraded = await encrypt(await decryptRequiredValue(fixture, oldKeyring), nextKey);
  assert.ok(upgraded.startsWith('CPFE2.'));

  const secret = generateSecretKey();
  const envelope = await wrapVaultKeyWithSecretKey(nextKey, secret, uid);
  const recovered = await unwrapVaultKeyWithSecretKey(envelope, secret, uid);
  assert.equal(await decryptRequiredValue(upgraded, recovered), plain);
  await assert.rejects(decryptRequiredValue(upgraded, oldKeyring), /Dato non leggibile/);
});

test('runtime CPFE2 legge il formato corrente e scrive nuove cifrature CPFE2',async()=>{
  const password='Synthetic-CPFE2-password',plain='SYNTHETIC CPFE2 payload';
  const salt=new Uint8Array(16).fill(31),iv=new Uint8Array(12).fill(47);
  const encoded=new TextEncoder().encode(password);
  let material;
  try{material=await crypto.subtle.importKey('raw',encoded,'PBKDF2',false,['deriveKey']);}
  finally{encoded.fill(0);}
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,
    {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(plain)));
  const envelope={version:2,kdf:'PBKDF2-SHA256',iterations:600000,cipher:'AES-GCM-256',
    salt:Buffer.from(salt).toString('base64'),iv:Buffer.from(iv).toString('base64'),
    ciphertext:Buffer.from(ciphertext).toString('base64')};
  const cpfe2=`CPFE2.${Buffer.from(JSON.stringify(envelope)).toString('base64')}`;
  assert.equal(await decrypt(cpfe2,password),plain);
  const generated = await encrypt(plain,password);
  assert.equal(generated.startsWith('CPFE2.'),true);
  assert.equal(await decrypt(generated,password),plain);
});

test('runtime CPFE2 fallisce chiuso su downgrade, formato alterato e password errata',async()=>{
  const malformed=value=>`CPFE2.${Buffer.from(JSON.stringify(value)).toString('base64')}`;
  const base={version:2,kdf:'PBKDF2-SHA256',iterations:600000,cipher:'AES-GCM-256',
    salt:Buffer.alloc(16).toString('base64'),iv:Buffer.alloc(12).toString('base64'),
    ciphertext:Buffer.alloc(17).toString('base64')};
  for(const patch of [{iterations:100000},{iterations:600001},{kdf:'PBKDF2-SHA1'},{cipher:'AES-CBC-256'},
    {salt:Buffer.alloc(15).toString('base64')},{iv:Buffer.alloc(11).toString('base64')},
    {salt:`${base.salt}\n`},{ciphertext:base.ciphertext.replace(/=$/,'')}])
    assert.equal(await decrypt(malformed({...base,...patch}),'Synthetic-password'),'--ERRORE--');
  assert.equal(await decrypt(`${malformed(base).replace(/=$/,'')}`,'Synthetic-password'),'--ERRORE--');
  assert.equal(await decrypt(malformed(base),'Wrong-password'),'--ERRORE--');
});

test('il confine strict non riclassifica CPFE2 malformato come testo in chiaro',async()=>{
  const {decryptRequiredValue,isEncryptedValue}=await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}#strict-cpfe2`);
  const malformed=`CPFE2.${'A'.repeat(32)}!`;
  assert.equal(isEncryptedValue(malformed),true);
  await assert.rejects(decryptRequiredValue(malformed,'Synthetic-password'),/Dato non leggibile/);
  assert.equal(isEncryptedValue('CPFE2.bad'),true);
  await assert.rejects(decryptRequiredValue('CPFE2.bad','Synthetic-password'),/Dato non leggibile/);
});

for(const operation of ['wrap','verifier','legacy'])for(const failure of [false,true])
test(`${operation} clears imported credential bytes on ${failure?'failure':'success'}`,async t=>{
  const original=crypto.subtle.importKey.bind(crypto.subtle);let retained;
  t.mock.method(crypto.subtle,'importKey',async(...args)=>{retained=args[1];
    if(failure)throw Error('SYNTHETIC_IMPORT_FAILURE');return original(...args);});
  const password='  Synthetic-e\u0301-password  ';
  const pending=operation==='wrap'?wrapVaultKey('synthetic-key',password):operation==='verifier'?
    createVaultVerifier(MARKER,password):encrypt('synthetic-content',password);
  if(failure)await assert.rejects(pending);else await pending;
  assert.ok(retained.length>0);assert.ok(retained.every(byte=>byte===0));
});

for(const failure of [false,true])test(`wrapping clears its encoded Vault Key after encryption ${failure?'failure':'success'}`,async t=>{
  const encrypt=crypto.subtle.encrypt.bind(crypto.subtle);let retained;
  t.mock.method(crypto.subtle,'encrypt',async(...args)=>{retained=args[2];
    if(failure)throw Error('SYNTHETIC_FAILURE');return encrypt(...args);});
  const pending=wrapVaultKey('SYNTHETIC-VAULT-KEY','Synthetic-password');
  if(failure)await assert.rejects(pending,/SYNTHETIC_FAILURE/);else await pending;
  assert.ok(retained.length>0);assert.ok(retained.every(byte=>byte===0));
});

test('unwrapping clears decrypted key bytes while preserving the returned string',async t=>{
  const password='Synthetic-password',key='SYNTHETIC-VAULT-KEY',envelope=await wrapVaultKey(key,password);
  const decrypt=crypto.subtle.decrypt.bind(crypto.subtle);let retained;
  t.mock.method(crypto.subtle,'decrypt',async(...args)=>{retained=await decrypt(...args);return retained;});
  assert.equal(await unwrapVaultKey(envelope,password),key);
  assert.ok(new Uint8Array(retained).every(byte=>byte===0));
});

test('envelope v2 rejects altered KDF and cipher declarations instead of silently ignoring them',async()=>{
  const password='Synthetic-Wrapping-Password',key='SYNTHETIC-KEY-MATERIAL';
  const envelope=await wrapVaultKey(key,password);
  assert.equal(await unwrapVaultKey(envelope,password),key);
  for(const patch of [{kdf:'unsupported'},{cipher:'unsupported'},{iterations:100000},{iterations:600001},{iterations:undefined}])
    await assert.rejects(unwrapVaultKey({...envelope,...patch},password),/VAULT_ENVELOPE_INVALID/);
});

test('il verifier v2 usa il KDF rinforzato e verifica la Master Password corretta', async () => {
  const verifier = await createVaultVerifier(MARKER, 'MasterPassword!123456');

  assert.equal(verifier.version, 2);
  assert.equal(verifier.iterations, VERIFIER_ITERATIONS);
  assert.equal(verifier.kdf, 'PBKDF2-SHA256');
  assert.equal(verifier.cipher, 'AES-GCM-256');
  assert.equal(await verifyVaultVerifier(verifier, MARKER, 'MasterPassword!123456'), true);
});

test('il verifier v2 respinge password errata, manomissione e costo KDF ridotto', async () => {
  const verifier = await createVaultVerifier(MARKER, 'MasterPassword!123456');
  assert.equal(await verifyVaultVerifier(verifier, MARKER, 'PasswordErrata!123456'), false);

  const tampered = {...verifier, ciphertext: `${verifier.ciphertext.slice(0, -2)}AA`};
  assert.equal(await verifyVaultVerifier(tampered, MARKER, 'MasterPassword!123456'), false);
  assert.equal(await verifyVaultVerifier({...verifier, iterations: 100000}, MARKER, 'MasterPassword!123456'), false);
});

const secretKeySource = await readFile(
  new URL('../Frontend/public/assets/js/modules/core/vault-secret-key.js', import.meta.url),
  'utf8',
);
const {unlockVaultForManager, unlockVaultFromServer, resolveVaultUnlockMaterial, deriveVaultAuthKey, generateSecretKey, formatSecretKey, normalizeSecretKey, wrapVaultKeyWithSecretKey, unwrapVaultKeyWithSecretKey, prepareSecretKeyEnrollment} = await import(
  `data:text/javascript;base64,${Buffer.from(secretKeySource).toString('base64')}`
);

test('Secret Key format round-trips generated and pasted keys', () => {
  const key = generateSecretKey();
  assert.match(key, /^[A-Z2-7]{32}$/);
  const formatted = formatSecretKey(key);
  assert.match(formatted, /^[A-Z2-7]{4}(?:-[A-Z2-7]{4}){7}$/);
  assert.equal(normalizeSecretKey(formatted.replaceAll('-', ' ')), key);
  assert.equal(normalizeSecretKey(formatted), key);
});

test('Secret Key rejects invalid characters and lengths', () => {
  const key = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  for (const invalid of [null, key.slice(1), key + 'A', key.toLowerCase(), key.replace('2', '0'), key + '\n']) {
    assert.throws(() => normalizeSecretKey(invalid), /SECRET_KEY_INVALID/);
  }
});

test('Vault proof uses only the canonical primary key and binds the account', async () => {
  const {hkdfSync} = await import('node:crypto');
  const primary = Buffer.alloc(32, 7);
  const encoded = primary.toString('base64');
  const legacy = Buffer.alloc(32, 8).toString('base64');
  const uid = 'synthetic-user';
  const expected = Buffer.from(
    hkdfSync('sha256', primary, uid, 'CodiciPassword:vault-auth:v1', 32),
  ).toString('base64url');

  assert.equal(await deriveVaultAuthKey(encoded, uid), expected);
  assert.equal(await deriveVaultAuthKey(createVaultKeyring(encoded, legacy), uid), expected);
  assert.notEqual(await deriveVaultAuthKey(encoded, 'another-user'), expected);
  await assert.rejects(deriveVaultAuthKey(createVaultKeyring(null, legacy), uid), /SECRET_KEY_ENVELOPE_INVALID/);
});

test('Secret Key envelope unlocks only for the matching account and key', async () => {
  const secret = generateSecretKey();
  const uid = 'synthetic-user';
  const vaultKey = Buffer.alloc(32, 7).toString('base64');
  const envelope = await wrapVaultKeyWithSecretKey(vaultKey, secret, uid);
  assert.equal(await unwrapVaultKeyWithSecretKey(envelope, formatSecretKey(secret), uid), vaultKey);
  const wrongSecret = (secret[0] === 'A' ? 'B' : 'A') + secret.slice(1);
  await assert.rejects(unwrapVaultKeyWithSecretKey(envelope, wrongSecret, uid));
  await assert.rejects(unwrapVaultKeyWithSecretKey(envelope, secret, 'different-user'));
  const wrappedKey = (envelope.wrappedKey[0] === 'A' ? 'B' : 'A') + envelope.wrappedKey.slice(1);
  await assert.rejects(unwrapVaultKeyWithSecretKey({...envelope, wrappedKey}, secret, uid));
  await assert.rejects(unwrapVaultKeyWithSecretKey({...envelope, version: 2}, secret, uid));
});

test('Secret Key enrollment returns an envelope only after a correct kit entry', async () => {
  const uid = 'synthetic-user';
  const vaultKey = Buffer.alloc(32, 7).toString('base64');
  let savedKit;
  const envelope = await prepareSecretKeyEnrollment(vaultKey, uid, async kit => {
    savedKit = kit;
    return kit.replaceAll('-', ' ');
  });
  assert.equal(await unwrapVaultKeyWithSecretKey(envelope, savedKit, uid), vaultKey);
  assert.equal(await prepareSecretKeyEnrollment(vaultKey, uid, async () => null), null);
  await assert.rejects(prepareSecretKeyEnrollment(vaultKey, uid, async kit => {
    return (kit[0] === 'A' ? 'B' : 'A') + kit.slice(1);
  }));
});

test('Master-to-Secret-Key rotation recovers the migrated record without the old data key', async () => {
  const uid = 'synthetic-migration-user';
  const master = 'Synthetic migration Master only';
  const previousKey = Buffer.alloc(32, 7).toString('base64');
  const nextKey = Buffer.alloc(32, 8).toString('base64');
  const previousEnvelope = await wrapVaultKey(previousKey, master);
  const oldRecord = await encrypt('Synthetic migration record', previousKey);

  const unwrappedPrevious = await unwrapVaultKey(previousEnvelope, master);
  const plaintext = await decryptRequiredValue(oldRecord, unwrappedPrevious);
  const migratedRecord = await encrypt(plaintext, nextKey);
  let savedKit;
  const nextEnvelope = await prepareSecretKeyEnrollment(nextKey, uid, async kit => {
    savedKit = kit;
    return kit;
  });

  const recovered = await unwrapVaultKeyWithSecretKey(nextEnvelope, savedKit, uid);
  assert.equal(await decryptRequiredValue(migratedRecord, recovered), 'Synthetic migration record');
  await assert.rejects(decryptRequiredValue(migratedRecord, unwrappedPrevious), /Dato non leggibile/);
  assert.equal(await decryptRequiredValue(oldRecord, unwrappedPrevious), 'Synthetic migration record');
});

test('unlock selection never falls back to Master for incomplete migrated state', async () => {
  const uid = 'synthetic-user';
  const secret = generateSecretKey();
  const key = Buffer.alloc(32, 7).toString('base64');
  const envelope = await wrapVaultKeyWithSecretKey(key, secret, uid);
  const state = {uid, mode: 'secret-key', generation: 2, envelopeGeneration: 2, envelope};
  let legacyCalls = 0;
  let stillCurrent = true;
  const options = {uid, state, readSecretKey: async () => secret,
    unlockLegacy: async () => {legacyCalls++; return 'legacy';},
    assertCurrent() {if (!stillCurrent) throw new Error('SESSION_CHANGED');}};
  assert.equal(await resolveVaultUnlockMaterial(options), key);
  for (const invalid of [null, {...state, envelope: null}, {...state, envelopeGeneration: 1}, {...state, uid: 'other-user'}]) {
    await assert.rejects(resolveVaultUnlockMaterial({...options, state: invalid}), /VAULT_UNLOCK_STATE_INVALID/);
  }
  await assert.rejects(resolveVaultUnlockMaterial({...options, readSecretKey: async () => {
    stillCurrent = false;
    return secret;
  }}), /SESSION_CHANGED/);
  assert.equal(legacyCalls, 0);
  stillCurrent = true;
  assert.equal(await resolveVaultUnlockMaterial({...options, state: {uid, mode: 'legacy'}}), 'legacy');
  assert.equal(legacyCalls, 1);
});

test('server unlock stops before either prompt if the session changes during the read', async () => {
  const uid = 'synthetic-user';
  let current = true;
  await assert.rejects(unlockVaultFromServer({
    uid,
    async readUnlockState() {
      current = false;
      return {uid, mode: 'legacy'};
    },
    readSecretKey: async () => assert.fail('Secret Key prompt after session change'),
    unlockLegacy: async () => assert.fail('Master prompt after session change'),
    assertCurrent() {
      if (!current) throw new Error('SESSION_CHANGED');
    }
  }), /SESSION_CHANGED/);
});

test('the manager accepts recovered key material only for an active Secret Key session', async () => {
  const uid = 'synthetic-manager-user';
  const secret = generateSecretKey();
  const key = Buffer.alloc(32, 6).toString('base64');
  const envelope = await wrapVaultKeyWithSecretKey(key, secret, uid);
  const state = {uid, mode: 'secret-key', generation: 2, envelopeGeneration: 2, envelope};
  let current = true;
  let accepted = 0;
  const callbacks = {
    uid,
    options: {readUnlockState: async () => state},
    assertCurrent() {if (!current) throw new Error('SESSION_CHANGED');},
    showInputModal: async () => formatSecretKey(secret),
    accept(material) {accepted++; return material;},
    unlockLegacy: () => assert.fail('Secret Key unlock entered the legacy path'),
  };
  assert.equal(await unlockVaultForManager(callbacks), key);
  await assert.rejects(unlockVaultForManager({...callbacks, showInputModal: async () => {
    current = false;
    return secret;
  }}), /SESSION_CHANGED/);
  assert.equal(accepted, 1);
});

test('rewrapping a sharing identity preserves ECDH with an existing peer', async () => {
  const source = await readFile(
    new URL('../Frontend/public/assets/js/modules/core/sharing-identity.js', import.meta.url),
    'utf8',
  );
  const {createSharingIdentity, openSharingIdentity, rewrapSharingIdentity} = await import(
    `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
  );
  const uid = 'synthetic-sharing-user';
  const vaultKeyMaterial = Buffer.alloc(32, 3).toString('base64');
  const nextVaultKeyMaterial = Buffer.alloc(32, 4).toString('base64');
  const identity = await createSharingIdentity({uid, vaultKeyMaterial});
  const options = {...identity, uid, vaultKeyMaterial};
  const previous = await openSharingIdentity(options);
  const privateEnvelope = await rewrapSharingIdentity(options, nextVaultKeyMaterial);
  const migrated = await openSharingIdentity({...options, privateEnvelope, vaultKeyMaterial: nextVaultKeyMaterial});
  assert.equal(migrated.keyId, previous.keyId);
  const peer = await crypto.subtle.generateKey({name: 'ECDH', namedCurve: 'P-256'}, false, ['deriveBits']);
  const exchange = key => crypto.subtle.deriveBits({name: 'ECDH', public: peer.publicKey}, key, 256);
  assert.deepEqual(await exchange(migrated.privateKey), await exchange(previous.privateKey));
  await assert.rejects(openSharingIdentity({...options, privateEnvelope}), /SHARING_IDENTITY_AUTHENTICITY_INVALID/);
});
