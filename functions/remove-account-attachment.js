'use strict';
const {createHash} = require('node:crypto');
const {HttpsError} = require('firebase-functions/v2/https');
const changed = () => { throw new HttpsError('failed-precondition', 'Verifica nuovamente la scheda.'); };

function describe(file, prefix, id) {
    const enc = file?.encryption;
    if (enc?.version !== 1 || typeof enc.wrapIv !== 'string' || !enc.wrapIv) changed();
    if (enc.chunked) {
        if (enc.chunkBinding !== id || !Array.isArray(file.chunks) || !file.chunks.length ||
            file.chunks.length !== enc.chunkCount || file.chunks.length > 64) changed();
        return file.chunks.map((part, i) => {
            const path = prefix + id + '/chunks/' + String(i).padStart(4, '0') + '.bin';
            if (part.index !== i || part.storagePath !== path) changed();
            return path;
        });
    }
    const path = file.storagePath;
    if (!path?.startsWith(prefix) || !/^[\w.-]+$/.test(path.slice(prefix.length)) || path.includes('..')) changed();
    return [path];
}

module.exports = async function remove({db,bucket,check,row,prefix,id,expected}) {
    if (!expected || typeof expected.wrapIv !== 'string' || !Array.isArray(expected.paths)) changed();
    const fingerprint = createHash('sha256').update(JSON.stringify([row.path,expected.wrapIv,expected.paths])).digest('hex');
    const receipt = db.collection('accountAttachmentRemovals').doc(fingerprint);
    const inspect = async (tx,snap) => {
        const previous = await tx.get(receipt);
        if (!snap.exists) {
            if (!previous.exists) changed();
            return previous.data();
        }
        const file = snap.data(), paths = describe(file,prefix,id);
        if (previous.exists || file.encryption.wrapIv !== expected.wrapIv ||
            JSON.stringify(paths) !== JSON.stringify(expected.paths)) changed();
        return {paths};
    };
    let plan = await check(inspect);
    if (!plan.status) {
        const objects = [];
        for (const path of plan.paths) {
            const [meta] = await bucket.file(path).getMetadata();
            if (!meta.generation) changed();
            objects.push({path,generation:String(meta.generation)});
        }
        plan = await check(async (tx,snap) => {
            const current = await inspect(tx,snap);
            if (current.status) return current;
            if (!snap.data().encryption.chunked) {
                const linked = await tx.get(row.parent.where('storagePath','==',current.paths[0]).limit(2));
                if (linked.docs.some(doc => doc.id !== row.id)) changed();
            }
            const pending = {status:'pending', objects};
            tx.create(receipt,pending);
            tx.delete(row);
            return pending;
        });
    }
    if (plan.status === 'complete') return {ok:true};
    // Keep an immutable list of versions for retry, never delete an unversioned replacement.
    try {
        for (const {path,generation} of plan.objects) {
            await check(async (tx,snap) => {
                if (snap.exists) changed();
                const linked = await tx.get(row.parent.where('storagePath','==',path).limit(1));
                if (!linked.empty) changed();
            });
            const object = bucket.file(path);
            try {
                const [meta] = await object.getMetadata();
                if (String(meta.generation) !== generation) changed();
                await object.delete({ifGenerationMatch:generation});
            } catch (error) {
                if (error.code !== 404) throw error;
            }
        }
        await receipt.set({status:'complete'});
    } catch {
        return {ok:false,cleanupPending:true};
    }
    return {ok:true};
};
