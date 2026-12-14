// Collaudo sintetico — budget di lookup Firestore cross-service nelle Storage Rules
// Da eseguire con: firebase emulators:exec "node budget-test.js" (richiede rete verso storage.googleapis.com
// per scaricare i binari emulatore la prima volta — NON eseguibile nella sandbox di analisi, bloccata
// dall'allowlist di rete; eseguire sul PC di Diego o in CI).
//
// Non usa dati reali: un solo UID sintetico "qa-budget-test" e documenti fittizi.
'use strict';
const {initializeTestEnvironment} = require('@firebase/rules-unit-testing');
const fs = require('fs');

async function main() {
  const testEnv = await initializeTestEnvironment({
    projectId: 'demo-codici-password',
    firestore: {rules: fs.readFileSync('firestore.rules', 'utf8')},
    storage: {rules: fs.readFileSync('storage.rules', 'utf8')}
  });

  const uid = 'qa-budget-test';
  const authed = testEnv.authenticatedContext(uid, {email_verified: true});

  async function seedFirestore(docs) {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      for (const [path, data] of Object.entries(docs)) {
        if (data === null) continue; // non creare il documento: assenza deliberata
        await db.doc(path).set(data);
      }
    });
  }

  async function tryUpload(label) {
    const bucket = authed.storage();
    const file = bucket.ref(`users/${uid}/aziende_allegati/test-${Date.now()}.txt`);
    try {
      await file.put(new Blob(['synthetic']), {customMetadata: {encrypted: 'v1'}, contentType: 'application/octet-stream'});
      console.log(`[OK]   ${label}: upload riuscito`);
      return true;
    } catch (e) {
      console.log(`[FAIL] ${label}: ${e.code || e.message}`);
      return false;
    }
  }

  // Caso 1: nessun documento di lock/revoca/purge presente (stato "pulito").
  await testEnv.clearFirestore();
  await tryUpload('Nessun documento (baseline, 0 lookup extra oltre isOwner implicito)');

  // Caso 2: vaultRecoveryLocks rilasciato correttamente (stato realistico "sbloccato").
  // NB: adattare lo schema esatto a quanto richiesto da isRecoveryUnlocked() in storage.rules
  // (schemaVersion, ownerUid, status, operationId, planDigest, digest — vedere il file reale).
  await seedFirestore({
    [`vaultRecoveryLocks/${uid}`]: {schemaVersion: 1, ownerUid: uid, status: 'released'}
  });
  await tryUpload('Solo vaultRecoveryLocks rilasciato (2 lookup: recovery + purge-assente)');

  // Caso 3: aggiunge anche sessionRevocations con validAfterSeconds nel passato (non revocato).
  await seedFirestore({
    [`sessionRevocations/${uid}`]: {schemaVersion: 1, validAfterSeconds: 1}
  });
  await tryUpload('vaultRecoveryLocks + sessionRevocations (3 lookup: il caso reale di produzione)');

  // Caso 4: aggiunge anche archivePurgeLocks in stato "non in corso" per completare il quadro.
  await seedFirestore({
    [`archivePurgeLocks/${uid}`]: {schemaVersion: 1, ownerUid: uid, status: 'idle'}
  });
  await tryUpload('vaultRecoveryLocks + sessionRevocations + archivePurgeLocks esplicito (potenziale 4° lookup)');

  await testEnv.cleanup();
}

main().catch(e => { console.error(e); process.exit(1); });
