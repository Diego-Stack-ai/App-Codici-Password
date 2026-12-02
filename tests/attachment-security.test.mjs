import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {webcrypto} from 'node:crypto';

globalThis.File = class File {
  constructor(name, type, size, bytes = null) {
    this.name = name;
    this.type = type;
    this.size = size;
    this.bytes = bytes || new Uint8Array(size);
  }
  arrayBuffer() { return Promise.resolve(this.bytes.buffer.slice(0)); }
  slice(start, end) {
    const bytes = this.bytes.slice(start, end);
    return {arrayBuffer: () => Promise.resolve(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))};
  }
};

const policySource = await readFile(new URL('../Frontend/public/assets/js/modules/shared/attachment-content-policy.mjs', import.meta.url), 'utf8');
const policyUrl = `data:text/javascript;base64,${Buffer.from(policySource).toString('base64')}`;
const securitySource = (await readFile(
  new URL('../Frontend/public/assets/js/modules/shared/attachment-security.js', import.meta.url), 'utf8',
)).replace("from './attachment-content-policy.mjs'", `from '${policyUrl}'`);
const securityUrl = `data:text/javascript;base64,${Buffer.from(securitySource).toString('base64')}`;
const security = await import(securityUrl);
const chunkedSource = (await readFile(
  new URL('../Frontend/public/assets/js/modules/shared/chunked-attachment-security.js', import.meta.url), 'utf8',
)).replace("from './attachment-security.js'", `from '${securityUrl}'`);
const chunkedSecurity = await import(`data:text/javascript;base64,${Buffer.from(chunkedSource.replace("from './attachment-content-policy.mjs'", `from '${policyUrl}'`)).toString('base64')}`);

for (const phase of ['load', 'write', 'file', 'detach', 'stream-error']) test(`large attachment dispatch is blocked during ${phase}`, async () => {
  const input = new Uint8Array([1, 2, 3]), stored = [];
  const sealed = await chunkedSecurity.encryptAttachmentFileInChunks(new File('video.mov', 'video/quicktime', input.length, input), 'fixture', {
    binding: 'revocation-fixture', onChunk: async chunk => { stored.push(new Uint8Array(await chunk.blob.arrayBuffer())); return {storagePath: `fixture/${chunk.index}`}; }
  });
  const attachment = {encryption: sealed.metadata, chunks: sealed.chunks};
  const key = await security.unwrapAttachmentFileKey(sealed.metadata, 'fixture');
  let active = true, dispatched = 0, removed = 0, aborted = 0;
  const handle = {createWritable: async () => ({write: async () => {if (phase === 'write') active = false;}, close: async () => {}, abort: async () => {aborted++;}}),
    getFile: async () => {if (phase === 'file') active = false; return phase === 'detach'
      ? {stream() {active = false; return new Blob([input]).stream();}}
      : phase === 'stream-error' ? {stream() {return new ReadableStream({start(controller) {controller.error(new Error('STREAM_READ_FAILED'));}});}}
      : new Blob([input]);}};
  const directory = {getFileHandle: async () => handle, removeEntry: async () => {removed++;}};
  const saved = new Map(['navigator', 'window', 'document'].map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));
  Object.defineProperty(globalThis, 'navigator', {configurable: true, value: {storage: {getDirectory: async () => ({getDirectoryHandle: async () => directory})}}});
  globalThis.window = {open() {dispatched++;}};
  globalThis.document = {createElement() {dispatched++; throw Error('UNEXPECTED_DOWNLOAD');}};
  try {
    await assert.rejects(chunkedSecurity.openChunkedDecryptedAttachment({attachment, fileKeyBytes: key, isActive: () => active,
      loadChunk: async chunk => {if (phase === 'load') active = false; return stored[chunk.index];}}), error => phase === 'stream-error'
        ? error.message === 'STREAM_READ_FAILED' : error.code === 'ATTACHMENT_SESSION_INVALIDATED');
    assert.equal(dispatched, 0); assert.equal(removed, 1); assert.equal(aborted, ['file','detach','stream-error'].includes(phase) ? 0 : 1);
  } finally {
    key.fill(0);
    for (const [name, descriptor] of saved) {if (descriptor) Object.defineProperty(globalThis, name, descriptor); else delete globalThis[name];}
  }
});

async function withCryptoProbe(fault, run) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
  const captured = [];
  const calls = {};
  const subtle = new Proxy(webcrypto.subtle, {get(target, name) {
    const method = target[name];
    if (typeof method !== 'function') return method;
    return async (...args) => {
      const call = `${name}:${calls[name] = (calls[name] || 0) + 1}`;
      if (name === 'importKey') captured.push(args[1]);
      if (name === 'encrypt' && calls[name] === 1) captured.push(args[2]);
      if (call === fault) throw new Error('INJECTED');
      return method.apply(target, args);
    };
  }});
  Object.defineProperty(globalThis, 'crypto', {configurable: true, value: {
    subtle, getRandomValues: webcrypto.getRandomValues.bind(webcrypto),
  }});
  try { await run(captured, calls); }
  finally { Object.defineProperty(globalThis, 'crypto', descriptor); }
}

function assertWiped(buffers) {
  assert.ok(buffers.length > 0);
  for (const buffer of buffers) {
    const bytes = ArrayBuffer.isView(buffer)
      ? new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength) : new Uint8Array(buffer);
    assert.ok(bytes.every(byte => byte === 0), 'owned secret buffer must be zeroed');
  }
}

for (const fault of [null, 'importKey:1', 'encrypt:1', 'importKey:2', 'deriveKey:1', 'encrypt:2', 'read']) {
  test(`encrypt wipes owned buffers on ${fault || 'success'} without changing File`, async () => {
    const clear = new TextEncoder().encode('synthetic attachment');
    const file = new File('test.txt', 'text/plain', clear.length, clear);
    let reads = 0;
    const read = file.arrayBuffer.bind(file);
    file.arrayBuffer = async () => { reads++; if (fault === 'read') throw new Error('INJECTED'); return read(); };
    await withCryptoProbe(fault, async (buffers) => {
      if (fault) await assert.rejects(security.encryptAttachmentFile(file, 'synthetic-key'), /INJECTED/);
      else {
        const result = await security.encryptAttachmentFile(file, 'synthetic-key');
        assertWiped(buffers);
        assert.deepEqual([result.metadata.contentIv, result.metadata.wrapSalt, result.metadata.wrapIv]
          .map(value => Buffer.from(value, 'base64').length), [12, 32, 12]);
        const restored = await security.decryptAttachmentBytes(await result.blob.arrayBuffer(), result.metadata, 'synthetic-key');
        assert.deepEqual(new Uint8Array(restored), clear);
      }
      assertWiped(buffers);
    });
    assert.equal(reads, fault === 'importKey:1' ? 0 : 1);
    assert.deepEqual(file.bytes, new TextEncoder().encode('synthetic attachment'));
  });
}

for (const fault of [null, 'importKey:1', 'deriveKey:1', 'decrypt:1', 'importKey:2', 'decrypt:2', 'wrong-key']) {
  test(`decrypt wipes owned keys on ${fault || 'success'} and preserves caller ciphertext`, async () => {
    const clear = new TextEncoder().encode('synthetic attachment');
    const encrypted = await security.encryptAttachmentFile(new File('test.txt', 'text/plain', clear.length, clear), 'synthetic-key');
    const ciphertext = new Uint8Array(await encrypted.blob.arrayBuffer());
    const before = ciphertext.slice();
    await withCryptoProbe(fault, async (buffers) => {
      const pending = security.decryptAttachmentBytes(ciphertext, encrypted.metadata, fault === 'wrong-key' ? 'wrong' : 'synthetic-key');
      if (fault) await assert.rejects(pending);
      else assert.deepEqual(new Uint8Array(await pending), clear);
      assertWiped(buffers);
      assert.deepEqual(ciphertext, before);
    });
  });
}

test('accetta file previsti e rifiuta dimensioni o MIME pericolosi', () => {
  assert.doesNotThrow(() => security.validateAttachmentFile(new File('doc.pdf', 'application/pdf', 1024)));
  assert.doesNotThrow(() => security.validateAttachmentFile(new File('video.mp4', 'video/mp4', 32 * 1024 * 1024)));
  assert.throws(() => security.validateAttachmentFile(new File('attack.html', 'text/html', 1024)));
  assert.throws(() => security.validateAttachmentFile(new File('large.pdf', 'application/pdf', 32 * 1024 * 1024 + 1)));
  assert.throws(() => security.validateAttachmentFile(new File('avatar.pdf', 'application/pdf', 1024), {imageOnly: true}));
});

test('ammette video fino a 512 MB nel flusso account, senza estendere gli altri formati', () => {
  const video = new File('video.mp4', 'video/mp4', 1);
  video.size = 512 * 1024 * 1024;
  assert.doesNotThrow(() => security.validateAccountAttachmentFile(video));
  video.size += 1;
  assert.throws(() => security.validateAccountAttachmentFile(video));
  const document = new File('documento.pdf', 'application/pdf', 1);
  document.size = 32 * 1024 * 1024 + 1;
  assert.throws(() => security.validateAccountAttachmentFile(document));
});

test('riconosce i video iOS dal nome quando il browser dichiara un MIME generico', () => {
  const mov = new File('IMG_2283.MOV', 'application/octet-stream', 1);
  mov.size = 485 * 1000 * 1000;
  assert.equal(security.resolveAccountAttachmentMime(mov), 'video/quicktime');
  assert.doesNotThrow(() => security.validateAccountAttachmentFile(mov));

  const unknown = new File('archivio.bin', 'application/octet-stream', 1);
  unknown.size = 33 * 1024 * 1024;
  assert.throws(() => security.validateAccountAttachmentFile(unknown));
});

test('cifra e ricompone un video in blocchi autenticati e vincolati all’ordine', async () => {
  const clear = new TextEncoder().encode('video sintetico suddiviso in più blocchi');
  const encryptedChunks = [];
  const encrypted = await chunkedSecurity.encryptAttachmentFileInChunks(
    new File('video.mp4', 'video/mp4', clear.length, clear),
    'vault-video',
    {
      binding: 'attachment-fixture',
      chunkSize: 7,
      onChunk: async chunk => {
        encryptedChunks.push(new Uint8Array(await chunk.blob.arrayBuffer()));
        return {storagePath: `users/owner/video/${chunk.index}.bin`};
      }
    }
  );
  assert.equal(encrypted.metadata.chunked, true);
  assert.equal(encrypted.chunks.length, Math.ceil(clear.length / 7));
  const attachment = {encryption: encrypted.metadata, chunks: encrypted.chunks};
  assert.equal(chunkedSecurity.validateChunkedAttachmentManifest(attachment).length, encrypted.chunks.length);
  const fileKey = await security.unwrapAttachmentFileKey(encrypted.metadata, 'vault-video');
  try {
    const restored = [];
    for (const chunk of encrypted.chunks) {
      restored.push(new Uint8Array(await chunkedSecurity.decryptAttachmentChunkBytesWithFileKey(
        encryptedChunks[chunk.index], encrypted.metadata, chunk, fileKey
      )));
    }
    assert.deepEqual(Buffer.concat(restored.map(value => Buffer.from(value))), Buffer.from(clear));
    await assert.rejects(chunkedSecurity.decryptAttachmentChunkBytesWithFileKey(
      encryptedChunks[0], encrypted.metadata, {...encrypted.chunks[0], index: 1}, fileKey
    ));

    const streamed = [];
    let loads = 0;
    for await (const part of chunkedSecurity.streamDecryptedAttachmentChunks({
      attachment,
      fileKeyBytes: fileKey,
      loadChunk: async chunk => {
        loads++;
        return encryptedChunks[chunk.index];
      },
    })) streamed.push(Uint8Array.from(part));
    assert.equal(loads, encrypted.chunks.length);
    assert.deepEqual(Buffer.concat(streamed.map(value => Buffer.from(value))), Buffer.from(clear));

    const invalidSize = structuredClone(attachment);
    invalidSize.chunks[0].encryptedSize += 1;
    await assert.rejects(async () => {
      for await (const ignored of chunkedSecurity.streamDecryptedAttachmentChunks({
        attachment: invalidSize, fileKeyBytes: fileKey,
        loadChunk: async chunk => encryptedChunks[chunk.index],
      })) void ignored;
    }, {code: 'ATTACHMENT_CHUNK_MANIFEST_INVALID'});

    const reordered = structuredClone(attachment);
    reordered.chunks.reverse();
    assert.throws(
      () => chunkedSecurity.validateChunkedAttachmentManifest(reordered),
      {code: 'ATTACHMENT_CHUNK_MANIFEST_INVALID'},
    );
  } finally {
    fileKey.fill(0);
  }
});

test('genera nomi Storage casuali senza includere il nome originale', () => {
  const generated = security.createStorageObjectName(new File('../Segreto Personale.PDF', 'application/pdf', 10));
  assert.match(generated, /^\d+_[a-f0-9-]+\.pdf$/);
  assert.doesNotMatch(generated, /segreto|personale|\.\./i);
});

test('normalizza soltanto URL web e respinge protocolli attivi', () => {
  assert.equal(security.normalizeExternalUrl('example.com/path'), 'https://example.com/path');
  assert.equal(security.normalizeExternalUrl('https://example.com/path'), 'https://example.com/path');
  assert.equal(security.normalizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(security.normalizeExternalUrl('data:text/html,test'), null);
});

test('cifra e decifra un allegato soltanto con la chiave Vault corretta', async () => {
  const clear = new TextEncoder().encode('contenuto riservato');
  const file = new File('documento.txt', 'text/plain', clear.length, clear);
  const encrypted = await security.encryptAttachmentFile(file, 'vault-key-corretta');
  const ciphertext = await encrypted.blob.arrayBuffer();
  assert.notDeepEqual(new Uint8Array(ciphertext), clear);
  const decrypted = await security.decryptAttachmentBytes(
    ciphertext, encrypted.metadata, 'vault-key-corretta',
  );
  assert.deepEqual(new Uint8Array(decrypted), clear);
  await assert.rejects(() => security.decryptAttachmentBytes(
    ciphertext, encrypted.metadata, 'vault-key-errata',
  ));
});

test('la chiave-file estratta consente la decifratura destinatario senza esporre la Vault Key', async () => {
  const clear = new TextEncoder().encode('allegato condiviso');
  const encrypted = await security.encryptAttachmentFile(
    new File('condiviso.txt', 'text/plain', clear.length, clear), 'vault-owner'
  );
  const fileKey = await security.unwrapAttachmentFileKey(encrypted.metadata, 'vault-owner');
  try {
    const restored = await security.decryptAttachmentBytesWithFileKey(
      await encrypted.blob.arrayBuffer(), encrypted.metadata, fileKey
    );
    assert.deepEqual(new Uint8Array(restored), clear);
  } finally {
    fileKey.fill(0);
  }
  await assert.rejects(security.unwrapAttachmentFileKey(encrypted.metadata, 'vault-estranea'));
});

test('attachment migration rotates the file key and preserves the recovered bytes', async () => {
  const previousVaultKey = 'synthetic-previous-vault-key';
  const source = await readFile(new URL('../Frontend/public/assets/js/modules/core/vault-secret-key.js', import.meta.url), 'utf8');
  const {prepareSecretKeyEnrollment, unwrapVaultKeyWithSecretKey} = await import(
    `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
  );
  const uid = 'synthetic-attachment-owner';
  const nextVaultKey = Buffer.alloc(32, 7).toString('base64');
  let kit;
  const envelope = await prepareSecretKeyEnrollment(nextVaultKey, uid, async value => {
    kit = value;
    return value;
  });
  const restoredVaultKey = await unwrapVaultKeyWithSecretKey(envelope, kit, uid);
  const clear = new TextEncoder().encode('Synthetic migration attachment');
  const old = await security.encryptAttachmentFile(new File('test.txt', 'text/plain', clear.length, clear), previousVaultKey);
  const oldBytes = await old.blob.arrayBuffer();
  const recovered = await security.decryptAttachmentBytes(oldBytes, old.metadata, previousVaultKey);
  const migrated = await security.encryptAttachmentFile(
    new File('test.txt', 'text/plain', recovered.byteLength, new Uint8Array(recovered)), nextVaultKey
  );
  const migratedBytes = await migrated.blob.arrayBuffer();
  const opened = await security.decryptAttachmentBytes(migratedBytes, migrated.metadata, restoredVaultKey);
  assert.deepEqual(new Uint8Array(opened), clear);

  const oldFileKey = await security.unwrapAttachmentFileKey(old.metadata, previousVaultKey);
  try {
    await assert.rejects(security.decryptAttachmentBytesWithFileKey(migratedBytes, migrated.metadata, oldFileKey));
  } finally {
    oldFileKey.fill(0);
  }
  assert.deepEqual(new Uint8Array(await security.decryptAttachmentBytes(oldBytes, old.metadata, previousVaultKey)), clear);

  const asChunked = async (bytes, key, binding) => {
    const payloads = [];
    const result = await chunkedSecurity.encryptAttachmentFileInChunks(
      new File('video.mp4', 'video/mp4', bytes.length, bytes), key, {
        binding, chunkSize: 7,
        async onChunk(chunk) {
          payloads[chunk.index] = new Uint8Array(await chunk.blob.arrayBuffer());
          return {storagePath: 'users/synthetic/video/' + binding + '/' + chunk.index + '.bin'};
        },
      }
    );
    return {result, payloads};
  };
  const openChunks = async ({result, payloads}, key) => {
    const parts = [];
    for (const chunk of result.chunks) {
      parts.push(Buffer.from(await chunkedSecurity.decryptAttachmentChunkBytesWithFileKey(
        payloads[chunk.index], result.metadata, chunk, key
      )));
    }
    return Buffer.concat(parts);
  };
  const previous = await asChunked(clear, previousVaultKey, 'generation-one');
  const previousFileKey = await security.unwrapAttachmentFileKey(previous.result.metadata, previousVaultKey);
  try {
    const staged = await asChunked(await openChunks(previous, previousFileKey), nextVaultKey, 'generation-two');
    const recoveredFileKey = await security.unwrapAttachmentFileKey(staged.result.metadata, restoredVaultKey);
    try {
      assert.deepEqual(await openChunks(staged, recoveredFileKey), Buffer.from(clear));
      await assert.rejects(openChunks(staged, previousFileKey));
    } finally {recoveredFileKey.fill(0);}
  } finally {previousFileKey.fill(0);}
});
