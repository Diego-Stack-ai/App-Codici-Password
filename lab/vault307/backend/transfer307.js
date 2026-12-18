var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// app/functions/archive-purge-service.js
var require_archive_purge_service = __commonJS({
  "app/functions/archive-purge-service.js"(exports2, module2) {
    var IDENTIFIER_PATTERN = /^[A-Za-z0-9._:-]{1,160}$/;
    function isArchivePurgeSuspended() {
      return false;
    }
    function requireIdentifier(value) {
      if (typeof value !== "string") throw new Error("INVALID_IDENTIFIER");
      const normalized = value;
      if (!IDENTIFIER_PATTERN.test(normalized)) throw new Error("INVALID_IDENTIFIER");
      return normalized;
    }
    function validatePurgeCommand(input = {}) {
      const context = input.context === "private" ? "private" : input.context === "company" ? "company" : null;
      if (!context) throw new Error("INVALID_CONTEXT");
      const command = {
        accountId: requireIdentifier(input.accountId),
        operationId: requireIdentifier(input.operationId),
        context,
        companyId: context === "company" ? requireIdentifier(input.companyId) : null,
        expectedRevision: input.expectedRevision,
        confirmation: input.confirmation === "DELETE_FOREVER"
      };
      if (!Number.isSafeInteger(command.expectedRevision) || command.expectedRevision < 0) {
        throw new Error("INVALID_REVISION");
      }
      return command;
    }
    function accountPath(uid, command) {
      const owner = requireIdentifier(uid);
      if (command.context === "private") return `users/${owner}/accounts/${command.accountId}`;
      return `users/${owner}/aziende/${command.companyId}/accounts/${command.accountId}`;
    }
    function allowedAttachmentPrefix(uid, command) {
      return `${accountPath(uid, command)}/attachments/`;
    }
    function isSafeAttachmentPath(uid, command, storagePath) {
      return typeof storagePath === "string" && storagePath.startsWith(allowedAttachmentPrefix(uid, command)) && !storagePath.includes("..") && storagePath.length <= 1024;
    }
    function attachmentStoragePaths(attachment) {
      if (!attachment || typeof attachment !== "object" || Array.isArray(attachment)) return [void 0];
      const paths = [];
      if (Object.hasOwn(attachment, "storagePath")) paths.push(attachment.storagePath);
      if (attachment.encryption?.chunked === true) {
        if (!Array.isArray(attachment.chunks) || attachment.chunks.length === 0) return [void 0];
        paths.push(...attachment.chunks.map((chunk) => chunk?.storagePath));
      }
      return paths.length ? [...new Set(paths)] : [void 0];
    }
    function purgeDecision({ record, expectedRevision, confirmed, previous }) {
      if (previous?.status === "purged") return { status: "purged", duplicate: true };
      if (previous?.status === "processing" && !record) return { status: "resume", duplicate: false };
      if (!record) return { status: "not-found", duplicate: false };
      if (record.isArchived !== true) return { status: "not-archived", duplicate: false };
      const currentRevision = Object.hasOwn(record, "revision") ? record.revision : 0;
      if (!Number.isSafeInteger(currentRevision) || currentRevision < 0) return { status: "invalid-revision", duplicate: false };
      if (currentRevision !== expectedRevision) return { status: "conflict", duplicate: false, revision: currentRevision };
      if (!confirmed) return { status: "confirmation-required", duplicate: false };
      return { status: "ready", duplicate: false, revision: currentRevision };
    }
    function planProfileReferenceCleanup(source, command, { company = false } = {}) {
      const invalid = () => {
        throw new Error("PROFILE_REFERENCE_SHAPE_UNSUPPORTED");
      };
      const object = (value) => {
        if (!value || typeof value !== "object" || Array.isArray(value)) invalid();
        return value;
      };
      object(source);
      const targetCompany = command.context === "private" ? "" : requireIdentifier(command.companyId);
      if (!["private", "company"].includes(command.context)) invalid();
      const accountId = requireIdentifier(command.accountId);
      const contact = (value) => {
        object(value);
        for (const field of ["linkedAccountId", "linkedAccountCompanyId"]) {
          if (value[field] != null && typeof value[field] !== "string") invalid();
        }
        return value.linkedAccountId === accountId && (value.linkedAccountCompanyId || "") === targetCompany ? { ...value, linkedAccountId: "", linkedAccountCompanyId: "" } : value;
      };
      const array = (values, transform) => {
        if (!Array.isArray(values)) invalid();
        const next = values.map(transform);
        return next.some((value, index) => value !== values[index]) ? next : values;
      };
      const patch = {};
      if (!company) {
        for (const field of ["contactEmails", "contactPhones", "documenti"]) {
          if (source[field] === void 0) continue;
          const next = array(source[field], contact);
          if (next !== source[field]) patch[field] = next;
        }
        if (source.userAddresses !== void 0) {
          const next = array(source.userAddresses, (address) => {
            object(address);
            if (address.utilities === void 0) return address;
            const utilities = array(address.utilities, contact);
            return utilities === address.utilities ? address : { ...address, utilities };
          });
          if (next !== source.userAddresses) patch.userAddresses = next;
        }
      } else {
        if (source.emails !== void 0) {
          const emails = object(source.emails), next = { ...emails };
          for (const slot of ["pec", "amministrazione", "personale"]) {
            if (emails[slot] !== void 0) next[slot] = contact(emails[slot]);
          }
          if (emails.extra !== void 0) next.extra = array(emails.extra, contact);
          if (Object.keys(next).some((key) => next[key] !== emails[key])) patch.emails = next;
        }
        if (source.siteUtilities !== void 0) {
          const next = array(source.siteUtilities, contact);
          if (next !== source.siteUtilities) patch.siteUtilities = next;
        }
        if (source.phoneAccountLinks !== void 0) {
          const links = object(source.phoneAccountLinks), next = { ...links };
          for (const slot of ["telefonoAzienda", "faxAzienda", "referenteCellulare"]) {
            if (links[slot] !== void 0) next[slot] = contact(links[slot]);
          }
          if (Object.keys(next).some((key) => next[key] !== links[key])) patch.phoneAccountLinks = next;
        }
      }
      return patch;
    }
    function assertNoExternalAccountReferences(command, widgets, links) {
      const invalid = () => {
        throw new Error("ARCHIVE_PURGE_EXTERNAL_REFERENCES_UNVERIFIED");
      };
      const identity = (value) => {
        if (!value || typeof value !== "object" || Array.isArray(value)) invalid();
        if (!["private", "company"].includes(value.context)) invalid();
        if (typeof value.accountId !== "string" || !IDENTIFIER_PATTERN.test(value.accountId)) invalid();
        if (value.context === "company") {
          if (typeof value.companyId !== "string" || !IDENTIFIER_PATTERN.test(value.companyId)) invalid();
        } else if (value.companyId != null && value.companyId !== "") invalid();
        return value;
      };
      identity(command);
      if (!Array.isArray(widgets) || !Array.isArray(links)) invalid();
      for (const records of [widgets, links]) {
        for (const record of records) {
          identity(record);
          if (record.context === command.context && record.accountId === command.accountId && (command.context === "private" || record.companyId === command.companyId)) invalid();
        }
      }
    }
    module2.exports = {
      isArchivePurgeSuspended,
      assertNoExternalAccountReferences,
      accountPath,
      attachmentStoragePaths,
      isSafeAttachmentPath,
      purgeDecision,
      planProfileReferenceCleanup,
      validatePurgeCommand
    };
  }
});

// app/functions/vault-recovery-fence.js
var require_vault_recovery_fence = __commonJS({
  "app/functions/vault-recovery-fence.js"(exports2, module2) {
    var crypto = require("node:crypto");
    var RECOVERY_FENCE_SCHEMA_VERSION = 1;
    var ID = /^[A-Za-z0-9._:-]{1,160}$/;
    var SHA256 = /^[a-f0-9]{64}$/;
    function fail(code) {
      const error = new Error(code);
      error.code = code;
      throw error;
    }
    function identifier(value) {
      if (typeof value !== "string" || !ID.test(value)) fail("RECOVERY_FENCE_INVALID");
      return value;
    }
    function vaultRecoveryFenceRef(db, uid) {
      if (!db || typeof db.doc !== "function") fail("RECOVERY_FENCE_ADAPTER_INVALID");
      return db.doc(`vaultRecoveryLocks/${identifier(uid)}`);
    }
    function createVaultRecoveryBinding({ uid, operationId, planDigest } = {}) {
      const ownerUid = identifier(uid);
      identifier(operationId);
      if (typeof planDigest !== "string" || !SHA256.test(planDigest)) fail("RECOVERY_FENCE_INVALID");
      const digest = crypto.createHash("sha256").update(JSON.stringify([RECOVERY_FENCE_SCHEMA_VERSION, ownerUid, operationId, planDigest])).digest("hex");
      return Object.freeze({ schemaVersion: RECOVERY_FENCE_SCHEMA_VERSION, ownerUid, operationId, planDigest, digest });
    }
    function normalize(value, uid) {
      if (!value || typeof value !== "object" || Array.isArray(value) || value.schemaVersion !== RECOVERY_FENCE_SCHEMA_VERSION || !["active", "released"].includes(value.status)) {
        fail("RECOVERY_FENCE_CORRUPT");
      }
      let binding;
      try {
        binding = createVaultRecoveryBinding({ uid: value.ownerUid, operationId: value.operationId, planDigest: value.planDigest });
      } catch {
        fail("RECOVERY_FENCE_CORRUPT");
      }
      if (binding.digest !== value.digest || uid !== void 0 && binding.ownerUid !== uid) fail("RECOVERY_FENCE_CORRUPT");
      return { ...binding, status: value.status };
    }
    function same(left, right) {
      return left.digest === right.digest && left.ownerUid === right.ownerUid && left.operationId === right.operationId && left.planDigest === right.planDigest;
    }
    function checkedBinding(binding) {
      return normalize({ ...binding, status: "active" });
    }
    function acquireVaultRecoveryFence(current, binding) {
      const expected = checkedBinding(binding);
      if (current == null) return { duplicate: false, record: expected };
      const lock = normalize(current, expected.ownerUid);
      if (lock.status === "active") {
        if (!same(lock, expected)) fail("RECOVERY_FENCE_BUSY");
        return { duplicate: true, record: lock };
      }
      if (same(lock, expected)) fail("RECOVERY_FENCE_REPLAY_BLOCKED");
      return { duplicate: false, record: expected };
    }
    function assertVaultRecoveryUnlocked(current, uid) {
      if (current == null) return true;
      if (normalize(current, uid).status === "active") fail("RECOVERY_FENCE_ACTIVE");
      return true;
    }
    function assertVaultRecoveryFenceHeld(current, binding) {
      const expected = checkedBinding(binding), lock = normalize(current, expected.ownerUid);
      if (lock.status !== "active" || !same(lock, expected)) fail("RECOVERY_FENCE_NOT_HELD");
      return lock;
    }
    function releaseVaultRecoveryFence(current, binding) {
      const expected = checkedBinding(binding), lock = normalize(current, expected.ownerUid);
      if (!same(lock, expected)) fail("RECOVERY_FENCE_NOT_HELD");
      return { duplicate: lock.status === "released", record: { ...lock, status: "released" } };
    }
    async function assertTransactionVaultRecoveryUnlocked(transaction, db, uid) {
      const snapshot = await transaction.get(vaultRecoveryFenceRef(db, uid));
      if (!snapshot || typeof snapshot.exists !== "boolean") fail("RECOVERY_FENCE_ADAPTER_INVALID");
      return assertVaultRecoveryUnlocked(snapshot.exists ? snapshot.data() : null, uid);
    }
    async function assertTransactionRecoveryAcquirable(transaction, db, uid) {
      const { assertGlobalPurgeUnlocked, globalPurgeLockRef } = require_archive_purge_global_lock();
      const purge = await transaction.get(globalPurgeLockRef(db, uid));
      if (!purge || typeof purge.exists !== "boolean") fail("RECOVERY_FENCE_ADAPTER_INVALID");
      assertGlobalPurgeUnlocked(purge.exists ? purge.data() : null);
      const pending = await transaction.get(db.collection("users").doc(uid).collection("profileDocumentAttachments").where("status", "in", ["reserved", "deleting"]).limit(1));
      if (!pending || !Number.isInteger(pending.size)) fail("RECOVERY_FENCE_ADAPTER_INVALID");
      if (pending.size) fail("RECOVERY_FENCE_STORAGE_PENDING");
    }
    async function acquireTransactionVaultRecoveryFence(transaction, db, binding) {
      checkedBinding(binding);
      await assertTransactionRecoveryAcquirable(transaction, db, binding.ownerUid);
      const ref = vaultRecoveryFenceRef(db, binding.ownerUid), snapshot = await transaction.get(ref);
      if (!snapshot || typeof snapshot.exists !== "boolean") fail("RECOVERY_FENCE_ADAPTER_INVALID");
      const result = acquireVaultRecoveryFence(snapshot.exists ? snapshot.data() : null, binding);
      if (!result.duplicate) transaction.set(ref, result.record);
      return result;
    }
    async function assertTransactionVaultRecoveryFenceHeld(transaction, db, binding) {
      const snapshot = await transaction.get(vaultRecoveryFenceRef(db, binding.ownerUid));
      if (!snapshot || typeof snapshot.exists !== "boolean") fail("RECOVERY_FENCE_ADAPTER_INVALID");
      return assertVaultRecoveryFenceHeld(snapshot.exists ? snapshot.data() : null, binding);
    }
    async function releaseTransactionVaultRecoveryFence(transaction, db, binding) {
      const ref = vaultRecoveryFenceRef(db, binding.ownerUid), snapshot = await transaction.get(ref);
      if (!snapshot || typeof snapshot.exists !== "boolean") fail("RECOVERY_FENCE_ADAPTER_INVALID");
      const result = releaseVaultRecoveryFence(snapshot.exists ? snapshot.data() : null, binding);
      if (!result.duplicate) transaction.set(ref, result.record);
      return result;
    }
    module2.exports = {
      RECOVERY_FENCE_SCHEMA_VERSION,
      vaultRecoveryFenceRef,
      createVaultRecoveryBinding,
      acquireVaultRecoveryFence,
      releaseVaultRecoveryFence,
      assertVaultRecoveryUnlocked,
      assertVaultRecoveryFenceHeld,
      assertTransactionVaultRecoveryUnlocked,
      assertTransactionRecoveryAcquirable,
      acquireTransactionVaultRecoveryFence,
      releaseTransactionVaultRecoveryFence,
      assertTransactionVaultRecoveryFenceHeld
    };
  }
});

// app/functions/archive-purge-global-lock.js
var require_archive_purge_global_lock = __commonJS({
  "app/functions/archive-purge-global-lock.js"(exports2, module2) {
    var crypto = require("node:crypto");
    var { accountPath } = require_archive_purge_service();
    var { assertTransactionVaultRecoveryUnlocked } = require_vault_recovery_fence();
    var IDENTIFIER = /^[A-Za-z0-9._:-]{1,160}$/;
    var LOCK_SCHEMA_VERSION = 1;
    function fail(code) {
      const error = new Error(code);
      error.code = code;
      throw error;
    }
    function identifier(value) {
      if (typeof value !== "string" || !IDENTIFIER.test(value)) fail("PURGE_LOCK_INVALID");
      return value;
    }
    function globalPurgeLockPath(uid) {
      return `archivePurgeLocks/${identifier(uid)}`;
    }
    function globalPurgeLockRef(db, uid) {
      if (!db || typeof db.doc !== "function") fail("PURGE_LOCK_ADAPTER_INVALID");
      return db.doc(globalPurgeLockPath(uid));
    }
    function createGlobalPurgeLockBinding({ uid, command } = {}) {
      const ownerUid = identifier(uid);
      const operationId = identifier(command?.operationId);
      let targetPath;
      try {
        targetPath = accountPath(ownerUid, command);
      } catch {
        fail("PURGE_LOCK_INVALID");
      }
      const digest = crypto.createHash("sha256").update(JSON.stringify([LOCK_SCHEMA_VERSION, ownerUid, operationId, targetPath])).digest("hex");
      return Object.freeze({ schemaVersion: LOCK_SCHEMA_VERSION, ownerUid, operationId, targetPath, digest });
    }
    function isPlainObject(value) {
      return value !== null && typeof value === "object" && !Array.isArray(value) && Object.prototype.toString.call(value) === "[object Object]";
    }
    function normalizeLock(value) {
      if (!isPlainObject(value) || value.schemaVersion !== LOCK_SCHEMA_VERSION || !["active", "released"].includes(value.status)) fail("PURGE_LOCK_CORRUPT");
      const normalized = {
        schemaVersion: value.schemaVersion,
        ownerUid: identifier(value.ownerUid),
        operationId: identifier(value.operationId),
        targetPath: value.targetPath,
        digest: value.digest,
        status: value.status
      };
      if (typeof normalized.targetPath !== "string" || normalized.targetPath.length > 1024 || !/^[A-Fa-f0-9]{64}$/.test(normalized.digest)) fail("PURGE_LOCK_CORRUPT");
      return normalized;
    }
    function sameBinding(lock, binding) {
      return lock.schemaVersion === binding.schemaVersion && lock.ownerUid === binding.ownerUid && lock.operationId === binding.operationId && lock.targetPath === binding.targetPath && lock.digest === binding.digest;
    }
    function acquireGlobalPurgeLock(current, binding) {
      if (current == null) return Object.freeze({ status: "active", duplicate: false, record: { ...binding, status: "active" } });
      const lock = normalizeLock(current);
      if (lock.status === "released") {
        if (sameBinding(lock, binding)) fail("PURGE_LOCK_REPLAY_BLOCKED");
        return Object.freeze({ status: "active", duplicate: false, record: { ...binding, status: "active" } });
      }
      if (!sameBinding(lock, binding)) fail("PURGE_LOCK_BUSY");
      return Object.freeze({ status: "active", duplicate: true, record: lock });
    }
    function assertGlobalPurgeUnlocked(current) {
      if (current == null) return true;
      const lock = normalizeLock(current);
      if (lock.status === "active") fail("PURGE_LOCK_ACTIVE");
      return true;
    }
    function assertGlobalPurgeLockHeld(current, binding) {
      const lock = normalizeLock(current);
      if (lock.status !== "active" || !sameBinding(lock, binding)) fail("PURGE_LOCK_NOT_HELD");
      return lock;
    }
    function releaseGlobalPurgeLock(current, binding) {
      const lock = normalizeLock(current);
      if (!sameBinding(lock, binding)) fail("PURGE_LOCK_NOT_HELD");
      if (lock.status === "released") return Object.freeze({ status: "released", duplicate: true, record: lock });
      return Object.freeze({ status: "released", duplicate: false, record: { ...lock, status: "released" } });
    }
    async function assertTransactionGlobalPurgeUnlocked2(transaction, db, uid) {
      if (!transaction || typeof transaction.get !== "function") fail("PURGE_LOCK_ADAPTER_INVALID");
      const snapshot = await transaction.get(globalPurgeLockRef(db, uid));
      assertGlobalPurgeUnlocked(snapshot?.exists ? snapshot.data() : null);
      await assertTransactionVaultRecoveryUnlocked(transaction, db, uid);
      return true;
    }
    async function fencedUserWrite(db, uids, write) {
      return db.runTransaction(async (transaction) => {
        for (const uid of new Set(uids)) await assertTransactionGlobalPurgeUnlocked2(transaction, db, uid);
        return write(transaction);
      });
    }
    module2.exports = {
      fencedUserWrite,
      LOCK_SCHEMA_VERSION,
      acquireGlobalPurgeLock,
      assertGlobalPurgeLockHeld,
      assertGlobalPurgeUnlocked,
      assertTransactionGlobalPurgeUnlocked: assertTransactionGlobalPurgeUnlocked2,
      createGlobalPurgeLockBinding,
      globalPurgeLockPath,
      globalPurgeLockRef,
      releaseGlobalPurgeLock
    };
  }
});

// app/functions/session-revocation.js
var require_session_revocation = __commonJS({
  "app/functions/session-revocation.js"(exports2, module2) {
    "use strict";
    var REVOCATION_COLLECTION = "sessionRevocations";
    var MAX_SAFE = Number.MAX_SAFE_INTEGER;
    function validAfterSecondsOf(userRecord) {
      const milliseconds = Date.parse(userRecord?.tokensValidAfterTime || "");
      if (!Number.isFinite(milliseconds) || milliseconds <= 0) throw new Error("REVOCATION_TIME_UNAVAILABLE");
      return Math.floor(milliseconds / 1e3);
    }
    function isTokenRevoked2(token, validAfterSeconds) {
      if (!Number.isSafeInteger(validAfterSeconds) || validAfterSeconds < 0) return true;
      const authTime = token?.auth_time;
      if (!Number.isSafeInteger(authTime) || authTime <= 0 || authTime > MAX_SAFE) return true;
      return authTime < validAfterSeconds;
    }
    async function readValidAfterSeconds(uid, getFirestore) {
      const snapshot = await getFirestore().collection(REVOCATION_COLLECTION).doc(uid).get();
      if (!snapshot.exists) return null;
      const value = snapshot.data()?.validAfterSeconds;
      return Number.isSafeInteger(value) ? value : -1;
    }
    async function assertNotRevoked(request, { getFirestore, HttpsError: HttpsError2 }) {
      const uid = request?.auth?.uid;
      if (!uid) return;
      let validAfterSeconds;
      try {
        validAfterSeconds = await readValidAfterSeconds(uid, getFirestore);
      } catch {
        throw new HttpsError2("unavailable", "Verifica della sessione non disponibile. Riprova.");
      }
      if (validAfterSeconds === null) return;
      if (isTokenRevoked2(request.auth.token, validAfterSeconds)) {
        throw new HttpsError2("unauthenticated", "Sessione revocata. Accedi di nuovo.", { reason: "session-revoked" });
      }
    }
    function createRevocationAwareOnCall({ baseOnCall, getFirestore, HttpsError: HttpsError2 }) {
      if ([baseOnCall, getFirestore, HttpsError2].some((value) => typeof value !== "function")) {
        throw new TypeError("REVOCATION_ON_CALL_CONFIG");
      }
      return (options, handler) => {
        if (typeof handler !== "function") throw new TypeError("REVOCATION_ON_CALL_HANDLER");
        const { revocationExempt = false, ...firebaseOptions } = options || {};
        if (revocationExempt === true) return baseOnCall(firebaseOptions, handler);
        return baseOnCall(firebaseOptions, async (request) => {
          await assertNotRevoked(request, { getFirestore, HttpsError: HttpsError2 });
          return handler(request);
        });
      };
    }
    async function revokeSessions(request, { auth, getFirestore, FieldValue }) {
      const uid = request?.auth?.uid;
      if (typeof uid !== "string" || !uid) throw new Error("REVOCATION_UID_REQUIRED");
      const db = getFirestore();
      const reference = db.collection(REVOCATION_COLLECTION).doc(uid);
      const saved = await reference.get();
      const savedSeconds = saved.exists ? saved.data()?.validAfterSeconds : null;
      if (Number.isSafeInteger(savedSeconds) && isTokenRevoked2(request.auth.token, savedSeconds)) {
        return { validAfterSeconds: savedSeconds, alreadyRevoked: true };
      }
      await auth.revokeRefreshTokens(uid);
      const validAfterSeconds = validAfterSecondsOf(await auth.getUser(uid));
      const stored = await db.runTransaction(async (transaction) => {
        const current = await transaction.get(reference);
        const previous = current.exists ? current.data()?.validAfterSeconds : null;
        const next = Number.isSafeInteger(previous) ? Math.max(previous, validAfterSeconds) : validAfterSeconds;
        transaction.set(reference, { schemaVersion: 1, validAfterSeconds: next, updatedAt: FieldValue.serverTimestamp() });
        return next;
      });
      return { validAfterSeconds: stored, alreadyRevoked: false };
    }
    var REVOCATION_EXEMPT_CALLABLES = Object.freeze(["revokeAllSessions", "recoverMfaWithCode"]);
    module2.exports = {
      REVOCATION_COLLECTION,
      validAfterSecondsOf,
      isTokenRevoked: isTokenRevoked2,
      assertNotRevoked,
      createRevocationAwareOnCall,
      revokeSessions,
      REVOCATION_EXEMPT_CALLABLES
    };
  }
});

// app/functions/remove-account-attachment.js
var require_remove_account_attachment = __commonJS({
  "app/functions/remove-account-attachment.js"(exports2, module2) {
    "use strict";
    var { createHash } = require("node:crypto");
    var { HttpsError: HttpsError2 } = require("firebase-functions/v2/https");
    var changed = () => {
      throw new HttpsError2("failed-precondition", "Verifica nuovamente la scheda.");
    };
    function describe(file, prefix, id) {
      const enc = file?.encryption;
      if (enc?.version !== 1 || typeof enc.wrapIv !== "string" || !enc.wrapIv) changed();
      if (enc.chunked) {
        if (enc.chunkBinding !== id || !Array.isArray(file.chunks) || !file.chunks.length || file.chunks.length !== enc.chunkCount || file.chunks.length > 64) changed();
        return file.chunks.map((part, i) => {
          const path2 = prefix + id + "/chunks/" + String(i).padStart(4, "0") + ".bin";
          if (part.index !== i || part.storagePath !== path2) changed();
          return path2;
        });
      }
      const path = file.storagePath;
      if (!path?.startsWith(prefix) || !/^[\w.-]+$/.test(path.slice(prefix.length)) || path.includes("..")) changed();
      return [path];
    }
    module2.exports = async function remove({ db, bucket, check, row, prefix, id, expected }) {
      if (!expected || typeof expected.wrapIv !== "string" || !Array.isArray(expected.paths)) changed();
      const fingerprint = createHash("sha256").update(JSON.stringify([row.path, expected.wrapIv, expected.paths])).digest("hex");
      const receipt = db.collection("accountAttachmentRemovals").doc(fingerprint);
      const inspect = async (tx, snap) => {
        const previous = await tx.get(receipt);
        if (!snap.exists) {
          if (!previous.exists) changed();
          return previous.data();
        }
        const file = snap.data(), paths = describe(file, prefix, id);
        if (previous.exists || file.encryption.wrapIv !== expected.wrapIv || JSON.stringify(paths) !== JSON.stringify(expected.paths)) changed();
        return { paths };
      };
      let plan = await check(inspect);
      if (!plan.status) {
        const objects = [];
        for (const path of plan.paths) {
          const [meta] = await bucket.file(path).getMetadata();
          if (!meta.generation) changed();
          objects.push({ path, generation: String(meta.generation) });
        }
        plan = await check(async (tx, snap) => {
          const current = await inspect(tx, snap);
          if (current.status) return current;
          if (!snap.data().encryption.chunked) {
            const linked = await tx.get(row.parent.where("storagePath", "==", current.paths[0]).limit(2));
            if (linked.docs.some((doc) => doc.id !== row.id)) changed();
          }
          const pending = { status: "pending", objects };
          tx.create(receipt, pending);
          tx.delete(row);
          return pending;
        });
      }
      if (plan.status === "complete") return { ok: true };
      try {
        for (const { path, generation } of plan.objects) {
          await check(async (tx, snap) => {
            if (snap.exists) changed();
            const linked = await tx.get(row.parent.where("storagePath", "==", path).limit(1));
            if (!linked.empty) changed();
          });
          const object = bucket.file(path);
          try {
            const [meta] = await object.getMetadata();
            if (String(meta.generation) !== generation) changed();
            await object.delete({ ifGenerationMatch: generation });
          } catch (error) {
            if (error.code !== 404) throw error;
          }
        }
        await receipt.set({ status: "complete" });
      } catch {
        return { ok: false, cleanupPending: true };
      }
      return { ok: true };
    };
  }
});

// app/functions/assemble-attachment.js
var require_assemble_attachment = __commonJS({
  "app/functions/assemble-attachment.js"(exports2, module2) {
    var { pipeline } = require("node:stream/promises");
    module2.exports = async function assemble({ piece, span, offset, bytes, destination, options }) {
      async function* blocks() {
        for (let i = 0; i < offset; i += span) {
          let read = 0;
          for await (const buf of piece(i).createReadStream()) {
            read += buf.length;
            if (read > span) throw Error("part length");
            yield buf;
          }
          if (read !== span) throw Error("part length");
        }
        yield bytes;
      }
      await pipeline(blocks(), destination.createWriteStream(options));
    };
  }
});

// app/functions/account-attachment-transfer.js
var { assertTransactionGlobalPurgeUnlocked } = require_archive_purge_global_lock();
var { isTokenRevoked } = require_session_revocation();
var { randomUUID } = require("node:crypto");
var valid = (s) => typeof s === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(s);
var requireValid = (v) => {
  if (!v) throw new HttpsError("permission-denied", "Operazione non autorizzata.");
};
var { HttpsError } = require("firebase-functions/v2/https");
module.exports = async function transferAccountAttachment(request, { db, bucket }) {
  try {
    requireValid(request.auth?.token?.email_verified === true);
    const { uid, token } = request.auth;
    const { company, account, id, op, body, encryption, type, name, size } = request.data;
    requireValid(valid(uid) && valid(account) && (company === null || valid(company)) && valid(id));
    const owner = request.data.owner ?? uid;
    const guest = owner !== uid;
    requireValid(valid(owner) && (!guest || op === "read" || op === "readBlock"));
    const kind = request.data.kind;
    const embedded = kind !== void 0;
    if (embedded) requireValid(!guest && company === null && ["aziende", "scadenze"].includes(kind) && ["read", "write"].includes(op));
    const creating = embedded && request.data.creating === true;
    if (creating) requireValid(op === "write" && /^new_[a-f0-9-]{36}$/.test(account));
    const root = embedded ? db.doc("users/" + uid + "/" + kind + "/" + account) : db.doc("users/" + owner + (company ? "/aziende/" + company : "") + "/accounts/" + account);
    const row = root.collection("attachments").doc(id);
    const prefix = embedded ? "users/" + uid + (kind === "aziende" ? "/aziende_allegati/" : "/scadenze/") : root.path + "/attachments/";
    const transferId = require("node:crypto").createHash("sha256").update(row.path).digest("hex");
    const ticket = db.doc("accountAttachmentTransfers/" + uid + "/requests/" + transferId);
    async function check(fn) {
      return db.runTransaction(async (tx) => {
        const rev = await tx.get(db.doc("sessionRevocations/" + uid));
        requireValid(!rev.exists || !isTokenRevoked(token, rev.data().validAfterSeconds));
        await assertTransactionGlobalPurgeUnlocked(tx, db, uid);
        if (guest) await assertTransactionGlobalPurgeUnlocked(tx, db, owner);
        if (company) {
          const c = await tx.get(root.parent.parent);
          requireValid(c.exists && !c.data().isArchived);
        }
        const a = await tx.get(root);
        requireValid(creating ? !a.exists : a.exists && !a.data().isArchived);
        if (embedded) {
          const items = a.data()?.[kind === "aziende" ? "allegati" : "attachments"];
          if (op === "write") return fn(tx, null);
          requireValid(Array.isArray(items));
          const entry = items.find((item) => item?.storagePath === request.data.storagePath);
          requireValid(entry && !entry.linkedSource);
          return fn(tx, entry);
        }
        const record = await tx.get(row);
        if (guest) {
          const account2 = a.data(), file = record.data();
          requireValid((account2.isArchived === void 0 || account2.isArchived === false) && Array.isArray(account2.sharedWithUids) && account2.sharedWithUids.includes(uid));
          requireValid(typeof token.email === "string" && token.email.length > 3 && account2.sharedWithEmailByUid?.[uid]?.toLowerCase() === token.email.toLowerCase());
          requireValid(Array.isArray(file?.sharedReadyRecipientUids) && file.sharedReadyRecipientUids.includes(uid) && Object.hasOwn(file.recipientKeyEnvelopes || {}, uid) && file.recipientKeyEnvelopes[uid]);
        }
        return fn(tx, record);
      });
    }
    if (op === "remove") {
      requireValid(!embedded && !guest);
      return await require_remove_account_attachment()({ db, bucket, check, row, prefix, id, expected: request.data.expected });
    }
    const { index, chunks } = request.data;
    const unit = 8388608;
    const pathFor = (i) => prefix + id + "/chunks/" + String(i).padStart(4, "0") + ".bin";
    if (op === "readBlock") {
      const locate = () => check((tx, r) => {
        const a = r.data(), c = a?.chunks?.[index];
        requireValid(Number.isSafeInteger(index) && index >= 0 && a?.encryption?.chunked === true && a.encryption.chunkBinding === id && c?.index === index && c.storagePath === pathFor(index) && c.encryptedSize <= unit + 16);
        return c.encryptedSize;
      });
      const length = await locate(), obj = bucket.file(pathFor(index));
      const [meta] = await obj.getMetadata();
      requireValid(Number(meta.size) === length);
      const [bytes2] = await obj.download();
      requireValid(bytes2.length === length && await locate() === length);
      return { body: bytes2.toString("base64") };
    }
    if (op === "putBlock" || op === "finish") {
      requireValid(Number.isSafeInteger(size) && size > 4 * unit && size <= 64 * unit && ["video/mp4", "video/webm", "video/quicktime"].includes(type));
      const count = Math.ceil(size / unit);
      const part = (i) => Math.min(unit, size - unit * i);
      const pending = async (tx, r) => {
        requireValid(!r?.exists);
        const t = (await tx.get(ticket)).data();
        requireValid(t?.status === "uploading" && t.root === root.path && t.size === size && t.type === type);
        return t.next;
      };
      if (op === "putBlock") {
        requireValid(Number.isSafeInteger(index) && index >= 0 && index < count && typeof body === "string" && body.length < 112e5);
        const bytes2 = Buffer.from(body, "base64");
        requireValid(bytes2.length === part(index) + 16);
        await check(async (tx, r) => {
          if (index === 0) {
            requireValid(!r?.exists);
            tx.create(ticket, { status: "uploading", root: root.path, size, type, next: 0 });
          } else requireValid(await pending(tx, r) === index);
        });
        const storagePath2 = pathFor(index);
        await bucket.file(storagePath2).save(bytes2, { resumable: false, preconditionOpts: { ifGenerationMatch: 0 }, metadata: { contentType: "application/octet-stream", metadata: { encrypted: "v1", chunk: String(index) } } });
        await check(async (tx, r) => {
          requireValid(await pending(tx, r) === index);
          tx.update(ticket, { next: index + 1 });
        });
        return { storagePath: storagePath2 };
      }
      requireValid(typeof name === "string" && name.length <= 255 && encryption?.chunked === true && encryption.chunkVersion === 1 && encryption.chunkBinding === id && encryption.chunkSize === unit && encryption.chunkCount === count && encryption.originalType === type && encryption.originalSize === size && encryption.version === 1 && encryption.cipher === "AES-GCM-256" && Array.isArray(chunks) && chunks.length === count && JSON.stringify(request.data).length < 65536);
      requireValid(chunks.every((c, i) => c.index === i && c.storagePath === pathFor(i) && c.clearSize === part(i) && c.encryptedSize === part(i) + 16 && Buffer.from(c.contentIv, "base64").length === 12));
      await check(async (tx, r) => {
        requireValid(await pending(tx, r) === count);
        tx.create(row, { name, type, size, chunks, encryption, createdAt: /* @__PURE__ */ new Date() });
        tx.update(ticket, { status: "ready" });
      });
      return { ok: true };
    }
    const span = 4194320, offset = request.data.offset;
    requireValid(Number.isSafeInteger(offset) && offset >= 0 && offset % span === 0 && offset < 33554448);
    if (op === "read") {
      const locate = () => check((tx, r) => {
        const a = embedded ? r : r.data();
        requireValid(a?.encryption?.version === 1 && !a.encryption.chunked && a.storagePath.startsWith(prefix));
        if (request.data.expectedPath !== void 0) requireValid(request.data.expectedPath === a.storagePath);
        const segments = a.storagePath.slice(prefix.length).split("/");
        requireValid(segments.length === (kind === "scadenze" ? 2 : 1) && segments.every((p) => /^[A-Za-z0-9_.-]+$/.test(p) && !p.includes("..")));
        return a.storagePath;
      });
      const path = await locate(), obj = bucket.file(path);
      const [meta] = await obj.getMetadata(), total = Number(meta.size), generation = String(meta.generation);
      requireValid(total <= 33554448 && offset < total && (!offset || generation === request.data.generation));
      const end = Math.min(total, offset + span) - 1;
      const [bytes2] = await obj.download({ start: offset, end, validation: false });
      requireValid(bytes2.length === end - offset + 1 && await locate() === path && String((await obj.getMetadata())[0].generation) === generation);
      return { total, generation, body: bytes2.toString("base64") };
    }
    requireValid(op === "write" && Number.isInteger(size) && size > 0 && size <= 33554432 && typeof name === "string" && name.length <= 255 && ["application/pdf", "image/png", "image/jpeg", "image/webp", "image/gif", "video/mp4", "video/webm", "text/plain", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "image/heic", "image/heif", "video/quicktime"].includes(type));
    requireValid(encryption?.originalSize === size && encryption.originalType === type && encryption.version === 1 && encryption.cipher === "AES-GCM-256" && !encryption.chunked && JSON.stringify(encryption).length < 2048);
    requireValid(typeof body === "string" && body.length < 56e5 && offset < size + 16);
    let bytes = Buffer.from(body, "base64");
    requireValid(bytes.length === Math.min(span, size + 16 - offset));
    const signature = require("node:crypto").createHash("sha256").update(JSON.stringify([root.path, size, type, name, encryption])).digest("hex");
    const storagePath = await check(async (tx, r) => {
      requireValid(!r?.exists);
      if (!offset) {
        const path = prefix + (kind === "scadenze" ? account + "/" : "") + randomUUID() + ".bin";
        tx.create(ticket, { status: "pending", storagePath: path, signature, next: 0 });
        return path;
      }
      const t = (await tx.get(ticket)).data();
      requireValid(t?.status === "pending" && t.signature === signature && t.next === offset);
      return t.storagePath;
    });
    const piece = (i) => bucket.file("accountAttachmentParts/" + uid + "/" + transferId + "/" + i);
    if (offset + bytes.length < size + 16) {
      await piece(offset).save(bytes, { resumable: false, preconditionOpts: { ifGenerationMatch: 0 } });
      const next = offset + bytes.length;
      await check(async (tx, r) => {
        const t = (await tx.get(ticket)).data();
        requireValid(!r?.exists && t.status === "pending" && t.signature === signature && t.next === offset);
        tx.update(ticket, { next });
      });
      return { next };
    }
    const options = { resumable: false, preconditionOpts: { ifGenerationMatch: 0 }, metadata: { contentType: "application/octet-stream", metadata: { encrypted: "v1" } } };
    const destination = bucket.file(storagePath);
    if (offset) await require_assemble_attachment()({ piece, span, offset, bytes, destination, options });
    else await destination.save(bytes, options);
    await check(async (tx, r) => {
      const t = (await tx.get(ticket)).data();
      requireValid(!r?.exists && t.status === "pending" && t.storagePath === storagePath);
      if (!embedded) tx.create(row, { storagePath, name, type, size, encryption, createdAt: /* @__PURE__ */ new Date() });
      tx.update(ticket, { status: embedded ? "released" : "ready" });
    });
    for (let i = 0; i < offset; i += span) await piece(i).delete({ ignoreNotFound: true }).catch(() => {
    });
    return embedded ? { ok: true, storagePath } : { ok: true };
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    if (["PURGE_LOCK_ACTIVE", "RECOVERY_FENCE_ACTIVE"].includes(error?.code) || ["PURGE_LOCK_ACTIVE", "RECOVERY_FENCE_ACTIVE"].includes(error?.message))
      throw new HttpsError("permission-denied", "Operazione non autorizzata.");
    throw new HttpsError("unavailable", "Trasferimento non confermato.");
  }
};
