import {purgeLocalVaultMaterial} from '../../local-vault-material.js';
// A network failure alone cannot establish that the account was revoked.
export async function readSessionOrPurge(uid, read, storage) {
    try {
        return await read();
    } catch (error) {
        if (error?.code === 'functions/unauthenticated' && error.details?.reason === 'session-revoked') {
            let result;
            try { result = purgeLocalVaultMaterial(uid, storage); } catch {}
            if (!result || result.failed.length) throw new Error('LOCAL_STORAGE', {cause: error});
        }
        throw error;
    }
}
