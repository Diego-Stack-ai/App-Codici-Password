'use strict';

const {FieldValue} = require('firebase-admin/firestore');
const {envelopeDigest} = require('../vault-envelope');

async function cutoverSyntheticVault({db, current, inventory, ownerAnchor, legacyRef, digest, nextEnvelope, expectedRecords, expectedHistory}) {
    const expectedById = new Map(expectedRecords.map(record => [record.id, record]));
    if (expectedById.size !== expectedRecords.length) throw new Error('SYNTHETIC_MIGRATION_DUPLICATE_SOURCE');
    return db.runTransaction(async tx => {
        const [vault, records, anchor, legacy, history] = await Promise.all([
            tx.get(current), tx.get(inventory), tx.get(ownerAnchor), tx.get(legacyRef), tx.get(current.collection('history'))
        ]);
        if (records.size !== expectedById.size || records.docs.some(source => !expectedById.has(source.id))) {
            throw new Error('SYNTHETIC_MIGRATION_INVENTORY_CHANGED');
        }
        const historyById = new Map(expectedHistory.docs.map(entry => [entry.id, entry.updateTime]));
        if (history.size !== historyById.size ||
            history.docs.some(entry => !historyById.get(entry.id)?.isEqual(entry.updateTime))) {
            throw new Error('SYNTHETIC_MIGRATION_HISTORY_CHANGED');
        }
        if (vault.data()?.unlockMode !== 'legacy' || vault.data().generation !== 1 ||
            envelopeDigest(anchor.data()?.envelope ?? {}) !== digest ||
            envelopeDigest(legacy.data()?.vaultKeyEnvelope ?? {}) !== digest) {
            throw new Error('SYNTHETIC_MIGRATION_CONFLICT');
        }
        for (const source of records.docs) {
            const expected = expectedById.get(source.id);
            if (source.data().revision !== expected.revision || source.data().ciphertext !== expected.ciphertext) {
                throw new Error('SYNTHETIC_MIGRATION_CONFLICT');
            }
            tx.update(source.ref, {ciphertext: expected.replacement, revision: expected.revision + 1});
        }
        tx.update(current, {unlockMode: 'secret-key', generation: 2,
            secretKeyEnvelopeGeneration: 2, secretKeyEnvelope: nextEnvelope,
            envelope: FieldValue.delete(), verifier: FieldValue.delete()});
        for (const entry of history.docs) tx.delete(entry.ref);
        tx.delete(ownerAnchor);
        tx.delete(legacyRef);
    });
}

module.exports = {cutoverSyntheticVault};
