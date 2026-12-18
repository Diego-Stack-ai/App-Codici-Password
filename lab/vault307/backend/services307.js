var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// app/functions/verified-email-identity.js
var require_verified_email_identity = __commonJS({
  "app/functions/verified-email-identity.js"(exports2, module2) {
    "use strict";
    function normalizeEmail(value) {
      return String(value || "").trim().toLowerCase();
    }
    function verifiedRequestEmail(request, HttpsError) {
      const token = request?.auth?.token || {};
      const email = normalizeEmail(token.email);
      if (token.email_verified !== true || !email) {
        throw new HttpsError("permission-denied", "Verifica l'indirizzo email prima di continuare.");
      }
      return email;
    }
    async function verifiedUserByEmail(auth, email) {
      try {
        const user = await auth.getUserByEmail(normalizeEmail(email));
        return user.emailVerified === true ? user : null;
      } catch (error) {
        if (error?.code === "auth/user-not-found") return null;
        throw error;
      }
    }
    module2.exports = { normalizeEmail, verifiedRequestEmail, verifiedUserByEmail };
  }
});

// app/functions/recovery-security.js
var require_recovery_security = __commonJS({
  "app/functions/recovery-security.js"(exports2, module2) {
    var crypto = require("crypto");
    var RECOVERY_CODE_LENGTH = 16;
    var RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var RECOVERY_WINDOW_MS = 15 * 60 * 1e3;
    var RECOVERY_BLOCK_MS = 30 * 60 * 1e3;
    var RECOVERY_MAX_ATTEMPTS = 5;
    function hasRecentAuthentication(token, now = Date.now()) {
      const seconds = token?.auth_time;
      if (!Number.isSafeInteger(seconds) || seconds <= 0 || !Number.isSafeInteger(now) || now < 0) return false;
      const currentSeconds = Math.floor(now / 1e3);
      return seconds <= currentSeconds && currentSeconds - seconds <= 300;
    }
    function normalizeRecoveryCode(value) {
      return String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    }
    function recoveryCodeHash(value) {
      return crypto.createHash("sha256").update(normalizeRecoveryCode(value), "utf8").digest("hex");
    }
    function generateRecoveryCode() {
      let raw = "";
      for (let i = 0; i < RECOVERY_CODE_LENGTH; i += 1) {
        raw += RECOVERY_ALPHABET[crypto.randomInt(RECOVERY_ALPHABET.length)];
      }
      return raw.match(/.{1,4}/g).join("-");
    }
    function recoveryAttemptId(email, ipAddress) {
      const normalizedEmail = String(email || "").trim().toLowerCase();
      const normalizedIp = String(ipAddress || "unknown").trim();
      return crypto.createHash("sha256").update(`${normalizedEmail}
${normalizedIp}`, "utf8").digest("hex");
    }
    function nextRecoveryAttemptState(previous, now = Date.now()) {
      const validInteger = (value) => Number.isSafeInteger(value) && value >= 0;
      if (!validInteger(now) || now > Number.MAX_SAFE_INTEGER - RECOVERY_BLOCK_MS) {
        throw new Error("RECOVERY_ATTEMPT_STATE");
      }
      const state = previous == null ? { attempts: 0, windowStartedAt: now, blockedUntil: 0 } : previous;
      if (typeof state !== "object" || Array.isArray(state) || !validInteger(state.attempts) || !validInteger(state.windowStartedAt) || !validInteger(state.blockedUntil) || state.attempts >= Number.MAX_SAFE_INTEGER) {
        throw new Error("RECOVERY_ATTEMPT_STATE");
      }
      if (state.blockedUntil > now) {
        return { allowed: false, attempts: state.attempts, windowStartedAt: state.windowStartedAt, blockedUntil: state.blockedUntil };
      }
      const sameWindow = state.windowStartedAt > now - RECOVERY_WINDOW_MS;
      const attempts = (sameWindow ? state.attempts : 0) + 1;
      const windowStartedAt = sameWindow ? state.windowStartedAt : now;
      if (attempts > RECOVERY_MAX_ATTEMPTS) {
        return { allowed: false, attempts, windowStartedAt, blockedUntil: now + RECOVERY_BLOCK_MS };
      }
      return { allowed: true, attempts, windowStartedAt, blockedUntil: 0 };
    }
    module2.exports = {
      RECOVERY_CODE_LENGTH,
      hasRecentAuthentication,
      generateRecoveryCode,
      nextRecoveryAttemptState,
      normalizeRecoveryCode,
      recoveryAttemptId,
      recoveryCodeHash
    };
  }
});

// app/functions/offline-sync-service.js
var require_offline_sync_service = __commonJS({
  "app/functions/offline-sync-service.js"(exports2, module2) {
    var ID_PATTERN = /^[A-Za-z0-9:_-]{1,180}$/;
    var MAX_CIPHERTEXT_LENGTH = 3e5;
    function validateOfflineMutation(value) {
      const operation = value || {};
      if (typeof operation.operationId !== "string" || !ID_PATTERN.test(operation.operationId) || typeof operation.recordId !== "string" || !ID_PATTERN.test(operation.recordId) || typeof operation.deviceId !== "string" || !ID_PATTERN.test(operation.deviceId) || !Number.isSafeInteger(operation.expectedRevision) || operation.expectedRevision < 0 || operation.expectedRevision >= Number.MAX_SAFE_INTEGER || operation.schemaVersion !== 1 || typeof operation.encryptedPayload !== "string" || operation.encryptedPayload.length < 16 || operation.encryptedPayload.length > MAX_CIPHERTEXT_LENGTH) {
        throw new Error("OFFLINE_MUTATION_INVALID");
      }
      return {
        schemaVersion: 1,
        operationId: operation.operationId,
        recordId: operation.recordId,
        deviceId: operation.deviceId,
        expectedRevision: operation.expectedRevision,
        encryptedPayload: operation.encryptedPayload
      };
    }
    function mutationDecision(currentRevision, operation, previousResult = null) {
      if (previousResult) return { ...previousResult, duplicate: true };
      if (currentRevision !== operation.expectedRevision) {
        return { status: "conflict", operationId: operation.operationId, currentRevision, duplicate: false };
      }
      return { status: "applied", operationId: operation.operationId, revision: currentRevision + 1, duplicate: false };
    }
    module2.exports = { MAX_CIPHERTEXT_LENGTH, mutationDecision, validateOfflineMutation };
  }
});

// app/functions/invite-acceptance-receipt.js
var require_invite_acceptance_receipt = __commonJS({
  "app/functions/invite-acceptance-receipt.js"(exports2, module2) {
    "use strict";
    var SEGMENT = /^[A-Za-z0-9_-]{1,120}$/;
    var NONCE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    var INPUT_KEYS = ["nonce", "guestUid", "ownerUid", "accountId", "kind", "companyId", "cycle"];
    var RECEIPT_KEYS = ["schemaVersion", ...INPUT_KEYS];
    var RECEIPT_KINDS = Object.freeze(["private", "company"]);
    var REVOCATION_REASONS = Object.freeze(Object.fromEntries([
      "ELIGIBLE",
      "RECEIPT_ABSENT",
      "RECEIPT_INVALID",
      "BEFORE_INVALID",
      "BINDING_MISMATCH",
      "BEFORE_NOT_ACCEPTED",
      "BEFORE_SUSPENDED",
      "CURRENT_INVITE_PRESENT",
      "CURRENT_INVITE_STATE_INVALID",
      "ACCOUNT_MISSING",
      "ACCOUNT_ARCHIVED",
      "ACCOUNT_SHAPE_INVALID",
      "ACCOUNT_CYCLE_INVALID",
      "ACCOUNT_CYCLE_MISMATCH",
      "GUEST_STILL_ACTIVE"
    ].map((code) => [code, code])));
    function fail(code) {
      return Object.assign(new Error(code), { code });
    }
    function record(value) {
      return value !== null && typeof value === "object" && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
    }
    function exactKeys(value, keys) {
      if (!record(value) || Object.keys(value).length !== keys.length || Object.keys(value).some((key) => !keys.includes(key))) throw fail("RECEIPT_INVALID");
    }
    function segment(value, code) {
      if (typeof value !== "string" || !SEGMENT.test(value)) throw fail(code);
      return value;
    }
    function validCycle(value) {
      return Number.isSafeInteger(value) && value >= 0;
    }
    function buildAcceptanceReceipt(input) {
      exactKeys(input, INPUT_KEYS);
      if (typeof input.nonce !== "string" || !NONCE.test(input.nonce)) throw fail("RECEIPT_NONCE_INVALID");
      if (!RECEIPT_KINDS.includes(input.kind)) throw fail("RECEIPT_KIND_INVALID");
      const companyId = input.companyId === null ? null : segment(input.companyId, "RECEIPT_COMPANY_INVALID");
      if (input.kind === "private" !== (companyId === null)) throw fail("RECEIPT_COMPANY_INVALID");
      if (!validCycle(input.cycle)) throw fail("RECEIPT_CYCLE_INVALID");
      return Object.freeze({
        schemaVersion: 1,
        nonce: input.nonce,
        guestUid: segment(input.guestUid, "RECEIPT_GUEST_INVALID"),
        ownerUid: segment(input.ownerUid, "RECEIPT_OWNER_INVALID"),
        accountId: segment(input.accountId, "RECEIPT_ACCOUNT_INVALID"),
        kind: input.kind,
        companyId,
        cycle: input.cycle
      });
    }
    function validateAcceptanceReceipt(value) {
      exactKeys(value, RECEIPT_KEYS);
      if (value.schemaVersion !== 1) throw fail("RECEIPT_VERSION_INVALID");
      return buildAcceptanceReceipt(Object.fromEntries(INPUT_KEYS.map((key) => [key, value[key]])));
    }
    function isValidAcceptanceReceipt(value) {
      try {
        validateAcceptanceReceipt(value);
        return true;
      } catch {
        return false;
      }
    }
    function deny(reason) {
      return { eligible: false, reason };
    }
    function acceptanceRevocationEligibility(input) {
      const value = input || {};
      if (!value.receipt) return deny("RECEIPT_ABSENT");
      let receipt;
      try {
        receipt = validateAcceptanceReceipt(value.receipt);
      } catch {
        return deny("RECEIPT_INVALID");
      }
      const before = value.before;
      if (!record(before)) return deny("BEFORE_INVALID");
      const cycle = before.cycle === void 0 ? 0 : before.cycle;
      const companyId = before.aziendaId === void 0 || before.aziendaId === null ? null : before.aziendaId;
      if (typeof before.ownerId !== "string" || !SEGMENT.test(before.ownerId) || typeof before.accountId !== "string" || !SEGMENT.test(before.accountId) || !validCycle(cycle) || companyId !== null && (typeof companyId !== "string" || !SEGMENT.test(companyId))) return deny("BEFORE_INVALID");
      if (receipt.ownerUid !== before.ownerId || receipt.accountId !== before.accountId || receipt.cycle !== cycle || receipt.companyId !== companyId) return deny("BINDING_MISMATCH");
      if (value.currentInviteExists !== false) return deny(value.currentInviteExists === true ? "CURRENT_INVITE_PRESENT" : "CURRENT_INVITE_STATE_INVALID");
      if (before.sharingState === "suspended") return deny("BEFORE_SUSPENDED");
      if (before.status !== "accepted") return deny("BEFORE_NOT_ACCEPTED");
      const account = value.currentAccount;
      if (!record(account) || account.exists !== true) return deny("ACCOUNT_MISSING");
      if (account.isArchived !== false) return deny(account.isArchived === true ? "ACCOUNT_ARCHIVED" : "ACCOUNT_SHAPE_INVALID");
      const accountCycle = account.sharingCycle === void 0 ? 0 : account.sharingCycle;
      if (!validCycle(accountCycle)) return deny("ACCOUNT_CYCLE_INVALID");
      if (accountCycle !== receipt.cycle) return deny("ACCOUNT_CYCLE_MISMATCH");
      if (!Array.isArray(account.sharedWithUids) || account.sharedWithUids.some((uid) => typeof uid !== "string" || !SEGMENT.test(uid)) || !record(account.sharedWith)) return deny("ACCOUNT_SHAPE_INVALID");
      if (account.sharedWithUids.includes(receipt.guestUid)) return deny("GUEST_STILL_ACTIVE");
      for (const entry of Object.values(account.sharedWith)) {
        if (!record(entry)) return deny("ACCOUNT_SHAPE_INVALID");
        if (entry.status !== "accepted") continue;
        if (typeof entry.uid !== "string" || !SEGMENT.test(entry.uid)) return deny("ACCOUNT_SHAPE_INVALID");
        if (entry.uid === receipt.guestUid) return deny("GUEST_STILL_ACTIVE");
      }
      return { eligible: true, reason: "ELIGIBLE" };
    }
    var RETENTION_MS = 30 * 24 * 60 * 60 * 1e3;
    var MARKER_KIND = "n1-invite-revocation-marker";
    var MARKER_PREFIX = "n1rev-m-";
    var NOTIFICATION_PREFIX = "n1rev-n-";
    var MAX_TIME = 253402300799999;
    function validTime(value) {
      return Number.isSafeInteger(value) && value > 0 && value <= MAX_TIME;
    }
    function acceptanceEventWindow(eventTimeMillis, nowMillis) {
      const no = (reason) => ({ inWindow: false, reason, expiresAt: null });
      if (!validTime(eventTimeMillis) || !validTime(nowMillis) || eventTimeMillis + RETENTION_MS > MAX_TIME) return no("EVENT_TIME_INVALID");
      if (eventTimeMillis > nowMillis) return no("EVENT_TIME_FUTURE");
      if (nowMillis - eventTimeMillis >= RETENTION_MS) return no("EVENT_TIME_EXPIRED");
      return { inWindow: true, reason: "IN_WINDOW", expiresAt: eventTimeMillis + RETENTION_MS };
    }
    function acceptanceNonce(value) {
      if (typeof value !== "string" || !NONCE.test(value)) throw fail("RECEIPT_NONCE_INVALID");
      return value;
    }
    function acceptanceMarkerId(nonce) {
      return MARKER_PREFIX + acceptanceNonce(nonce);
    }
    function acceptanceNotificationId(nonce) {
      return NOTIFICATION_PREFIX + acceptanceNonce(nonce);
    }
    function acceptanceMarkerPayload({ eventAt, expiresAt }) {
      if (!validTime(eventAt) || !validTime(expiresAt) || expiresAt !== eventAt + RETENTION_MS) {
        throw fail("MARKER_PAYLOAD_INVALID");
      }
      return Object.freeze({ kind: MARKER_KIND, schemaVersion: 1, eventAt, expiresAt });
    }
    function isAcceptanceMarker(value) {
      try {
        exactKeys(value, ["kind", "schemaVersion", "eventAt", "expiresAt"]);
        acceptanceMarkerPayload(value);
        return value.kind === MARKER_KIND && value.schemaVersion === 1;
      } catch {
        return false;
      }
    }
    function acceptanceNotificationPayload() {
      return Object.freeze({
        type: "share_revoked",
        title: "Accesso revocato",
        message: "Il tuo accesso a un account condiviso e' terminato.",
        read: false,
        n1Protocol: "n1-invite-revocation"
      });
    }
    function acceptanceNotificationPlan({
      receipt,
      before,
      currentInviteExists,
      currentAccount,
      eventTimeMillis,
      nowMillis,
      markerRecordExists,
      notificationExists
    }) {
      if (markerRecordExists === true) return { action: "skip", reason: "MARKER_PRESENT" };
      if (markerRecordExists !== false) return { action: "skip", reason: "MARKER_STATE_INVALID" };
      if (typeof notificationExists !== "boolean") return { action: "skip", reason: "NOTIFICATION_STATE_INVALID" };
      const window = acceptanceEventWindow(eventTimeMillis, nowMillis);
      if (!window.inWindow) return { action: "skip", reason: window.reason };
      const eligible = acceptanceRevocationEligibility({ receipt, before, currentInviteExists, currentAccount });
      if (!eligible.eligible) return { action: "skip", reason: eligible.reason };
      return {
        action: "write",
        reason: "ELIGIBLE",
        markerId: acceptanceMarkerId(receipt.nonce),
        notificationId: acceptanceNotificationId(receipt.nonce),
        markerPayload: acceptanceMarkerPayload({ eventAt: eventTimeMillis, expiresAt: window.expiresAt }),
        notificationPayload: acceptanceNotificationPayload(),
        writeNotification: !notificationExists
      };
    }
    module2.exports = {
      ACCEPTANCE_RETENTION_MS: RETENTION_MS,
      ACCEPTANCE_MARKER_KIND: MARKER_KIND,
      ACCEPTANCE_MARKER_PREFIX: MARKER_PREFIX,
      ACCEPTANCE_NOTIFICATION_PREFIX: NOTIFICATION_PREFIX,
      acceptanceEventWindow,
      acceptanceMarkerId,
      acceptanceNotificationId,
      acceptanceMarkerPayload,
      isAcceptanceMarker,
      acceptanceNotificationPayload,
      acceptanceNotificationPlan,
      ACCEPTANCE_RECEIPT_KINDS: RECEIPT_KINDS,
      ACCEPTANCE_RECEIPT_SCHEMA_VERSION: 1,
      REVOCATION_REASONS,
      buildAcceptanceReceipt,
      validateAcceptanceReceipt,
      isValidAcceptanceReceipt,
      acceptanceRevocationEligibility
    };
  }
});

// app/functions/mutation-result-binding.js
var require_mutation_result_binding = __commonJS({
  "app/functions/mutation-result-binding.js"(exports2, module2) {
    var { createHash } = require("node:crypto");
    function invalid(code) {
      const error = new Error(code);
      error.code = code;
      throw error;
    }
    function canonicalJson(value) {
      if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
      if (typeof value === "number" && Number.isFinite(value)) return JSON.stringify(value);
      if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
      if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
        return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
      }
      return invalid("OPERATION_BINDING_INVALID");
    }
    function createMutationBinding({ uid, domain, operation }) {
      if (typeof uid !== "string" || !uid || !["private-account", "offline-sync"].includes(domain) || !operation || typeof operation !== "object") invalid("OPERATION_BINDING_INVALID");
      const operationHash = createHash("sha256").update(canonicalJson({ bindingVersion: 1, ownerUid: uid, domain, operation })).digest("hex");
      return Object.freeze({
        bindingVersion: 1,
        operationHash,
        ownerUid: uid,
        domain,
        operationId: operation.operationId,
        recordId: operation.recordId,
        deviceId: operation.deviceId,
        expectedRevision: operation.expectedRevision
      });
    }
    function verifyMutationResult(previous, binding) {
      if (!previous || previous.bindingVersion !== 1 || typeof previous.operationHash !== "string" || !/^[a-f0-9]{64}$/.test(previous.operationHash)) {
        invalid("OPERATION_RESULT_UNATTESTED");
      }
      if (Object.entries(binding).some(([field, value]) => previous[field] !== value)) invalid("OPERATION_BINDING_MISMATCH");
      const applied = previous.status === "applied" && Number.isSafeInteger(previous.revision) && previous.revision === binding.expectedRevision + 1;
      const conflict = binding.domain === "offline-sync" && previous.status === "conflict" && Number.isSafeInteger(previous.currentRevision) && previous.currentRevision >= 0 && previous.currentRevision !== binding.expectedRevision;
      if (!applied && !conflict || previous.duplicate !== false) invalid("OPERATION_RESULT_UNATTESTED");
      return previous;
    }
    function currentMutationRevision(record) {
      const revision = record && Object.hasOwn(record, "revision") ? record.revision : 0;
      if (!Number.isSafeInteger(revision) || revision < 0) invalid("MUTATION_REVISION_INVALID");
      return revision;
    }
    module2.exports = { createMutationBinding, verifyMutationResult, currentMutationRevision };
  }
});

// app/functions/private-account-write-scope.js
var require_private_account_write_scope = __commonJS({
  "app/functions/private-account-write-scope.js"(exports2, module2) {
    function deny() {
      throw new Error("PRIVATE_ACCOUNT_SCOPE_UNSUPPORTED");
    }
    var own = (value, key) => Object.hasOwn(value, key);
    var emptyList = (value) => value == null || Array.isArray(value) && value.length === 0;
    var emptyMap = (value) => value == null || typeof value === "object" && !Array.isArray(value) && [Object.prototype, null].includes(Object.getPrototypeOf(value)) && Object.keys(value).length === 0;
    var emptyText = (value) => value == null || value === "";
    function assertPrivateAccountWriteScope({ uid, record }) {
      if (typeof uid !== "string" || !uid || !record || typeof record !== "object" || Array.isArray(record)) deny();
      if (own(record, "ownerId") && record.ownerId !== uid) deny();
      if (own(record, "visibility") && record.visibility !== "private") deny();
      if (own(record, "type") && !["account", "memo", "memorandum"].includes(record.type)) deny();
      for (const field of ["shared", "isMemoShared", "_isGuest", "isBanking", "isArchived"]) {
        if (own(record, field) && record[field] !== false) deny();
      }
      if (!emptyMap(record.sharedWith) || !emptyList(record.sharedWithUids) || !emptyMap(record.sharedWithEmailByUid) || !emptyList(record.sharedWithEmails) || !emptyText(record.recipientEmail) || record.acceptedCount != null && record.acceptedCount !== 0) deny();
      if (!emptyList(record.banking) || !emptyText(record.iban) || !emptyList(record.cards) || !emptyText(record.passwordDispositiva)) deny();
      if (record.linkedProfileField != null || record.linkedCompanyProfileField != null || !emptyList(record.linkedProfileFields) || !emptyList(record.linkedCompanyProfileFields)) deny();
    }
    function assertPrivateAccountReferenceScope({ recordId, record, profile, companies }) {
      const map = (value) => {
        if (!value || typeof value !== "object" || Array.isArray(value)) deny();
        const prototype = Object.getPrototypeOf(value);
        if (prototype !== null && prototype.constructor?.name !== "Object") deny();
        return value;
      };
      const list = (value) => {
        if (value === void 0) return [];
        if (!Array.isArray(value)) deny();
        return value;
      };
      const contact = (value) => {
        map(value);
        for (const field of ["linkedAccountId", "linkedAccountCompanyId"]) {
          if (own(value, field) && value[field] !== null && typeof value[field] !== "string") deny();
        }
        if (value.linkedAccountId === recordId && !value.linkedAccountCompanyId) deny();
      };
      if (typeof recordId !== "string" || !recordId) deny();
      if (record && own(record, "id") && record.id !== recordId) deny();
      map(profile);
      for (const field of ["contactEmails", "contactPhones", "documenti"]) list(profile[field]).forEach(contact);
      for (const address of list(profile.userAddresses)) {
        map(address);
        list(address.utilities).forEach(contact);
      }
      for (const company of list(companies)) {
        map(company);
        if (company.emails !== void 0) {
          map(company.emails);
          for (const slot of ["pec", "amministrazione", "personale"]) {
            if (company.emails[slot] !== void 0) contact(company.emails[slot]);
          }
          list(company.emails.extra).forEach(contact);
        }
        if (company.phoneAccountLinks !== void 0) {
          map(company.phoneAccountLinks);
          for (const slot of ["telefonoAzienda", "faxAzienda", "referenteCellulare"]) {
            if (company.phoneAccountLinks[slot] !== void 0) contact(company.phoneAccountLinks[slot]);
          }
        }
      }
    }
    module2.exports = { assertPrivateAccountWriteScope, assertPrivateAccountReferenceScope };
  }
});

// app/functions/backup-restore-authority.js
var require_backup_restore_authority = __commonJS({
  "app/functions/backup-restore-authority.js"(exports2, module2) {
    "use strict";
    var SHARING_FIELDS = ["sharedWith", "sharedWithUids", "sharedWithEmailByUid", "acceptedCount", "sharingCycle", "visibility"];
    function preserveRestoreAuthority(path, backup, current = null) {
      if (/^users\/[^/]+\/scadenze\/[^/]+$/.test(path)) {
        const result2 = { ...backup };
        const fields = /* @__PURE__ */ new Set([
          "recipients",
          "emails",
          "email1",
          "email2",
          ...Object.keys(backup).filter((key) => key.startsWith("notif_")),
          ...Object.keys(current || {}).filter((key) => key.startsWith("notif_"))
        ]);
        for (const field of fields) {
          delete result2[field];
          if (current && Object.hasOwn(current, field)) result2[field] = current[field];
        }
        if (!current) {
          result2.recipients = [];
          result2.emails = [];
          result2.email1 = "";
          result2.email2 = "";
        }
        return result2;
      }
      if (/^users\/[^/]+$/.test(path)) {
        const result2 = { ...backup };
        delete result2.settings_biometric;
        if (current && Object.hasOwn(current, "settings_biometric")) {
          result2.settings_biometric = current.settings_biometric;
        }
        return result2;
      }
      if (!/^users\/[^/]+\/(?:aziende\/[^/]+\/)?accounts\/[^/]+$/.test(path)) return backup;
      const result = { ...backup };
      for (const field of SHARING_FIELDS) delete result[field];
      if (current && current.isArchived !== true) {
        for (const field of SHARING_FIELDS) {
          if (Object.hasOwn(current, field)) result[field] = current[field];
        }
      } else if (SHARING_FIELDS.some((field) => Object.hasOwn(backup, field) || current && Object.hasOwn(current, field))) {
        result.sharedWith = {};
        result.sharedWithUids = [];
        result.acceptedCount = 0;
        result.sharingCycle = 0;
        result.visibility = "private";
      }
      return result;
    }
    module2.exports = { preserveRestoreAuthority };
  }
});

// app/functions/backup-restore-preview.js
var require_backup_restore_preview = __commonJS({
  "app/functions/backup-restore-preview.js"(exports2, module2) {
    var { preserveRestoreAuthority } = require_backup_restore_authority();
    function invalid() {
      throw new Error("BACKUP_VERSION_INVALID");
    }
    function validateExpectedVersion(value) {
      if (!value || Object.getPrototypeOf(value) !== Object.prototype || typeof value.exists !== "boolean") invalid();
      if (!value.exists) {
        if (Object.keys(value).some((key) => key !== "exists")) invalid();
        return { exists: false };
      }
      const time = value.updateTime;
      if (Object.keys(value).some((key) => !["exists", "updateTime"].includes(key)) || !time || Object.getPrototypeOf(time) !== Object.prototype || Object.keys(time).some((key) => !["seconds", "nanoseconds"].includes(key)) || !Number.isSafeInteger(time.seconds) || time.seconds < -62135596800 || time.seconds > 253402300799 || !Number.isInteger(time.nanoseconds) || time.nanoseconds < 0 || time.nanoseconds > 999999999) invalid();
      return { exists: true, updateTime: { seconds: time.seconds, nanoseconds: time.nanoseconds } };
    }
    function snapshotVersion(snapshot) {
      return validateExpectedVersion(snapshot.exists ? { exists: true, updateTime: {
        seconds: snapshot.updateTime?.seconds,
        nanoseconds: snapshot.updateTime?.nanoseconds
      } } : { exists: false });
    }
    function encodeBackupComparisonValue(value) {
      if (typeof value === "number" && !Number.isFinite(value)) throw new Error("BACKUP_VALUE_UNSUPPORTED");
      if (value === null || ["string", "number", "boolean"].includes(typeof value)) return value;
      if (value instanceof Date) return { $type: "date", value: value.toISOString() };
      if (value instanceof Uint8Array) return { $type: "bytes", value: Array.from(value) };
      if (Array.isArray(value)) return value.map((item) => item === void 0 ? null : encodeBackupComparisonValue(item));
      if (value && typeof value.toMillis === "function" && Number.isInteger(value.seconds) && Number.isInteger(value.nanoseconds)) {
        return { $type: "timestamp", seconds: value.seconds, nanoseconds: value.nanoseconds };
      }
      if (value && Object.getPrototypeOf(value) === Object.prototype) {
        return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== void 0).map(([key, item]) => [key, encodeBackupComparisonValue(item)]));
      }
      throw new Error("BACKUP_VALUE_UNSUPPORTED");
    }
    function canonical(value) {
      if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
      if (value && typeof value === "object") return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;
      return JSON.stringify(value);
    }
    function buildRestorePreview(records, snapshots) {
      return { previewVersion: 1, entries: records.map((record, index) => {
        const snapshot = snapshots[index], expectedVersion = snapshotVersion(snapshot);
        if (!snapshot.exists) return { index, status: "missing", expectedVersion };
        const data = { ...snapshot.data() };
        delete data.id;
        const encoded = encodeBackupComparisonValue(data);
        const target = preserveRestoreAuthority(record.path, record.data, encoded);
        return { index, status: canonical(encoded) === canonical(target) ? "unchanged" : "changed", expectedVersion };
      }) };
    }
    function staleRestoreIndexes(records, snapshots) {
      return records.flatMap((record, index) => {
        const actual = snapshotVersion(snapshots[index]), expected = record.expectedVersion;
        return expected.exists !== actual.exists || actual.exists && (expected.updateTime.seconds !== actual.updateTime.seconds || expected.updateTime.nanoseconds !== actual.updateTime.nanoseconds) ? [index] : [];
      });
    }
    module2.exports = { validateExpectedVersion, encodeBackupComparisonValue, buildRestorePreview, staleRestoreIndexes };
  }
});

// app/functions/private-account-mutation-service.js
var require_private_account_mutation_service = __commonJS({
  "app/functions/private-account-mutation-service.js"(exports2, module2) {
    var ID_PATTERN = /^[A-Za-z0-9_-]{1,180}$/;
    var OPERATION_PATTERN = /^[A-Za-z0-9:_-]{1,180}$/;
    var MAX_RECORD_BYTES = 3e5;
    var ALLOWED_FIELDS = /* @__PURE__ */ new Set([
      "nomeAccount",
      "username",
      "account",
      "password",
      "url",
      "note",
      "logo",
      "referenteNome",
      "referenteTelefono",
      "referenteCellulare",
      "type",
      "visibility",
      "isBanking",
      "banking",
      "isExplicitMemo",
      "updatedAt",
      "createdAt",
      "_encrypted",
      "sharedWith",
      "sharedWithUids",
      "acceptedCount"
    ]);
    function isCiphertext(value) {
      return typeof value === "string" && (value.length >= 30 && /^[A-Za-z0-9+/]+={0,2}$/.test(value) || value.length >= 80 && /^CPFE2\.(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value));
    }
    function isCiphertextOrEmpty(value) {
      return value === "" || isCiphertext(value);
    }
    function validatePrivateAccountMutation(input) {
      const operation = input || {};
      if (operation.schemaVersion !== 1 || typeof operation.operationId !== "string" || !OPERATION_PATTERN.test(operation.operationId) || typeof operation.recordId !== "string" || !ID_PATTERN.test(operation.recordId) || typeof operation.deviceId !== "string" || !OPERATION_PATTERN.test(operation.deviceId) || !Number.isSafeInteger(operation.expectedRevision) || operation.expectedRevision < 0 || operation.expectedRevision >= Number.MAX_SAFE_INTEGER || !operation.record || typeof operation.record !== "object" || Array.isArray(operation.record)) {
        throw new Error("PRIVATE_ACCOUNT_MUTATION_INVALID");
      }
      const record = operation.record;
      const isAccount = record.type === "account";
      const isPrivateMemo = record.type === "memo";
      if (Object.keys(record).some((key) => !ALLOWED_FIELDS.has(key)) || !isAccount && !isPrivateMemo || record.visibility !== "private" || record._encrypted !== true || typeof record.nomeAccount !== "string" || !record.nomeAccount.trim() || record.nomeAccount.length > 240 || !isCiphertextOrEmpty(record.username) || !isCiphertextOrEmpty(record.account) || !isCiphertextOrEmpty(record.password) || !isCiphertextOrEmpty(record.note) || isPrivateMemo && [record.username, record.account, record.password].some((value) => value !== "") || record.isBanking === true || Array.isArray(record.banking) && record.banking.length > 0 || Object.keys(record.sharedWith || {}).length !== 0 || (record.sharedWithUids || []).length !== 0 || Number(record.acceptedCount || 0) !== 0) {
        throw new Error("PRIVATE_ACCOUNT_MUTATION_INVALID");
      }
      const serialized = JSON.stringify(record);
      if (Buffer.byteLength(serialized, "utf8") > MAX_RECORD_BYTES) {
        throw new Error("PRIVATE_ACCOUNT_MUTATION_TOO_LARGE");
      }
      return {
        schemaVersion: 1,
        operationId: operation.operationId,
        recordId: operation.recordId,
        deviceId: operation.deviceId,
        expectedRevision: operation.expectedRevision,
        record: JSON.parse(serialized)
      };
    }
    function privateAccountMutationDecision({ exists, currentRevision, expectedRevision, previous }) {
      if (previous) return { ...previous, duplicate: true };
      if (!exists && expectedRevision !== 0 || exists && currentRevision !== expectedRevision) {
        return { status: "conflict", currentRevision: exists ? currentRevision : 0, duplicate: false };
      }
      return { status: "applied", revision: (exists ? currentRevision : 0) + 1, duplicate: false };
    }
    module2.exports = { MAX_RECORD_BYTES, privateAccountMutationDecision, validatePrivateAccountMutation };
  }
});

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

// app/functions/maturity-rollout-policy.js
var require_maturity_rollout_policy = __commonJS({
  "app/functions/maturity-rollout-policy.js"(exports2, module2) {
    "use strict";
    var MATURITY_TEST_EMAIL = "codex-collaudo-20261009@example.invalid";
    function isMaturityTestActor(auth) {
      return Boolean(auth && typeof auth.uid === "string" && auth.uid.length > 0 && typeof auth.token?.email === "string" && auth.token.email.toLowerCase() === MATURITY_TEST_EMAIL && auth.token.firebase?.sign_in_provider === "password");
    }
    module2.exports = { MATURITY_TEST_EMAIL, isMaturityTestActor };
  }
});

// app/functions/backup-restore-service.js
var require_backup_restore_service = __commonJS({
  "app/functions/backup-restore-service.js"(exports2, module2) {
    var IDENTIFIER_PATTERN = /^[A-Za-z0-9._:-]{1,160}$/;
    var { validateExpectedVersion } = require_backup_restore_preview();
    var MAX_RECORDS_PER_CHUNK = 400;
    var MAX_RECORD_BYTES = 800 * 1024;
    var MAX_CHUNK_BYTES = 7 * 1024 * 1024;
    var SCOPES = /* @__PURE__ */ new Set([
      "profile",
      "settings",
      "private-account",
      "company",
      "company-account",
      "private-account-attachment",
      "company-account-attachment",
      "private-account-widget",
      "company-account-widget",
      "account-widget-profile",
      "shared-vault-data",
      "shared-vault-data-link",
      "deadline",
      "contact",
      "profile-widget"
    ]);
    function identifier(value) {
      const normalized = String(value || "").trim();
      if (!IDENTIFIER_PATTERN.test(normalized)) throw new Error("BACKUP_IDENTIFIER_INVALID");
      return normalized;
    }
    function plainObject(value) {
      if (!value || Object.getPrototypeOf(value) !== Object.prototype) {
        throw new Error("BACKUP_RECORD_DATA_INVALID");
      }
      return value;
    }
    function restorePath(uid, record) {
      const owner = identifier(uid);
      if (!SCOPES.has(record.scope)) throw new Error("BACKUP_SCOPE_INVALID");
      const id = record.scope === "profile" ? owner : identifier(record.id);
      if (record.scope === "settings" && id === "security") {
        const error = new Error("BACKUP_SECURITY_SETTINGS_EXCLUDED");
        error.code = "BACKUP_SECURITY_SETTINGS_EXCLUDED";
        throw error;
      }
      const root = `users/${owner}`;
      const paths = {
        profile: root,
        settings: `${root}/settings/${id}`,
        "private-account": `${root}/accounts/${id}`,
        company: `${root}/aziende/${id}`,
        deadline: `${root}/scadenze/${id}`,
        contact: `${root}/contacts/${id}`,
        "profile-widget": `${root}/profileWidgets/${id}`,
        "account-widget-profile": `${root}/accountWidgetProfiles/${id}`
      };
      if (record.scope === "company-account") {
        return `${root}/aziende/${identifier(record.companyId)}/accounts/${id}`;
      }
      if (record.scope === "private-account-attachment") {
        return `${root}/accounts/${identifier(record.accountId)}/attachments/${id}`;
      }
      if (record.scope === "company-account-attachment") {
        return `${root}/aziende/${identifier(record.companyId)}/accounts/${identifier(record.accountId)}/attachments/${id}`;
      }
      if (record.scope === "private-account-widget") {
        identifier(record.accountId);
        return `${root}/accountWidgets/${id}`;
      }
      if (record.scope === "company-account-widget") {
        identifier(record.companyId);
        identifier(record.accountId);
        return `${root}/accountWidgets/${id}`;
      }
      if (record.scope === "shared-vault-data") {
        return `${root}/sharedVaultData/${id}`;
      }
      if (record.scope === "shared-vault-data-link") {
        identifier(record.sharedDataId);
        return `${root}/sharedVaultLinks/${id}`;
      }
      return paths[record.scope];
    }
    function validateRestoreChunk(input = {}, uid) {
      if (typeof input?.expectedOwnerUid !== "string" || !uid || input.expectedOwnerUid !== uid) {
        const error = new Error("BACKUP_OWNER_MISMATCH");
        error.code = "BACKUP_OWNER_MISMATCH";
        throw error;
      }
      const operationId = identifier(input.operationId);
      const backupId = identifier(input.backupId);
      const chunkIndex = Number(input.chunkIndex);
      const chunkCount = Number(input.chunkCount);
      if (!Number.isInteger(chunkIndex) || !Number.isInteger(chunkCount) || chunkIndex < 0 || chunkCount < 1 || chunkIndex >= chunkCount || chunkCount > 1e4) {
        throw new Error("BACKUP_CHUNK_INVALID");
      }
      if (!Array.isArray(input.records) || input.records.length < 1 || input.records.length > MAX_RECORDS_PER_CHUNK) {
        throw new Error("BACKUP_RECORD_COUNT_INVALID");
      }
      const paths = /* @__PURE__ */ new Set();
      let chunkBytes = 0;
      const records = input.records.map((record) => {
        plainObject(record);
        const data = structuredClone(plainObject(record.data));
        const path = restorePath(uid, record);
        if (paths.has(path)) throw new Error("BACKUP_RECORD_DUPLICATE");
        paths.add(path);
        const recordBytes = Buffer.byteLength(JSON.stringify(data), "utf8");
        chunkBytes += recordBytes;
        if (recordBytes > MAX_RECORD_BYTES) {
          throw new Error("BACKUP_RECORD_TOO_LARGE");
        }
        return { path, data, ...input.mode === "apply" ? { expectedVersion: validateExpectedVersion(record.expectedVersion) } : {} };
      });
      if (chunkBytes > MAX_CHUNK_BYTES) throw new Error("BACKUP_CHUNK_TOO_LARGE");
      const mode = input.mode === "preview" ? "preview" : input.mode === "apply" ? "apply" : null;
      if (!mode) throw new Error("BACKUP_MODE_INVALID");
      return {
        operationId,
        backupId,
        chunkIndex,
        chunkCount,
        records,
        mode,
        overwriteExisting: input.overwriteExisting === true,
        overwriteConfirmed: input.confirmation === "RESTORE_SELECTED_OVERWRITE",
        confirmed: input.confirmation === "RESTORE_VALIDATED" || input.confirmation === "RESTORE_SELECTED_OVERWRITE"
      };
    }
    function decodeFirestoreValue(value, types = {}) {
      if (Array.isArray(value)) return value.map((item) => decodeFirestoreValue(item, types));
      if (!value || typeof value !== "object") return value;
      if (value.$type === "timestamp") {
        if (Object.keys(value).sort().join(",") !== "$type,nanoseconds,seconds" || !Number.isSafeInteger(value.seconds) || value.seconds < -62135596800 || value.seconds > 253402300799 || !Number.isInteger(value.nanoseconds) || value.nanoseconds < 0 || value.nanoseconds > 999999999) {
          throw new Error("BACKUP_TYPED_VALUE_INVALID");
        }
        if (value.nanoseconds % 1e3 !== 0) throw new Error("BACKUP_TIMESTAMP_PRECISION_UNSUPPORTED");
        if (!types.timestamp) throw new Error("BACKUP_TIMESTAMP_FACTORY_REQUIRED");
        return types.timestamp(value.seconds, value.nanoseconds);
      }
      if (value.$type === "date") {
        if (Object.keys(value).sort().join(",") !== "$type,value" || typeof value.value !== "string" || !Number.isFinite(Date.parse(value.value)) || new Date(value.value).toISOString() !== value.value) {
          throw new Error("BACKUP_TYPED_VALUE_INVALID");
        }
        return new Date(value.value);
      }
      if (value.$type === "bytes") {
        if (Object.keys(value).sort().join(",") !== "$type,value" || !Array.isArray(value.value) || Object.keys(value.value).length !== value.value.length || value.value.some((byte) => !Number.isInteger(byte) || byte < 0 || byte > 255)) {
          throw new Error("BACKUP_TYPED_VALUE_INVALID");
        }
        for (let index = 0; index < value.value.length; index++) {
          if (!Object.hasOwn(value.value, index)) throw new Error("BACKUP_TYPED_VALUE_INVALID");
        }
        if (!types.bytes) throw new Error("BACKUP_BYTES_FACTORY_REQUIRED");
        return types.bytes(Uint8Array.from(value.value));
      }
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decodeFirestoreValue(item, types)]));
    }
    function restoreChunkDecision({ previous, collisions = [], overwriteExisting = false }) {
      if (previous?.status === "applied") return { status: "applied", duplicate: true };
      if (collisions.length && !overwriteExisting) {
        return { status: "collision", duplicate: false, collisionCount: collisions.length };
      }
      return { status: "ready", duplicate: false };
    }
    function safeRestoreAudit({ uid, operationId, backupId, chunkIndex, recordCount }) {
      return {
        action: "backup-restore-chunk",
        actorUid: identifier(uid),
        operationId: identifier(operationId),
        backupId: identifier(backupId),
        chunkIndex: Number(chunkIndex),
        recordCount: Number(recordCount)
      };
    }
    module2.exports = {
      MAX_RECORDS_PER_CHUNK,
      decodeFirestoreValue,
      restoreChunkDecision,
      restorePath,
      safeRestoreAudit,
      validateRestoreChunk
    };
  }
});

// app/functions/backup-restore-receipt.js
var require_backup_restore_receipt = __commonJS({
  "app/functions/backup-restore-receipt.js"(exports2, module2) {
    var { createHash } = require("node:crypto");
    function invalid(code) {
      const error = new Error(code);
      error.code = code;
      throw error;
    }
    function canonicalJson(value) {
      if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
      if (typeof value === "number" && Number.isFinite(value)) return JSON.stringify(value);
      if (Array.isArray(value)) {
        if (Object.keys(value).length !== value.length) invalid("BACKUP_OPERATION_BINDING_INVALID");
        return `[${value.map(canonicalJson).join(",")}]`;
      }
      if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
        const descriptors = Object.getOwnPropertyDescriptors(value);
        if (Reflect.ownKeys(value).some((key) => typeof key !== "string" || !descriptors[key].enumerable || !Object.hasOwn(descriptors[key], "value"))) invalid("BACKUP_OPERATION_BINDING_INVALID");
        return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(descriptors[key].value)}`).join(",")}}`;
      }
      return invalid("BACKUP_OPERATION_BINDING_INVALID");
    }
    function createBackupRestoreBinding({ uid, command }) {
      if (typeof uid !== "string" || !uid || !command || command.mode !== "apply" || typeof command.operationId !== "string" || !command.operationId || typeof command.backupId !== "string" || !command.backupId || !Number.isSafeInteger(command.chunkIndex) || command.chunkIndex < 0 || !Number.isSafeInteger(command.chunkCount) || command.chunkCount <= command.chunkIndex || !Array.isArray(command.records) || command.records.length < 1) invalid("BACKUP_OPERATION_BINDING_INVALID");
      const domain = "backup-restore";
      const operationHash = createHash("sha256").update(canonicalJson({ bindingVersion: 1, ownerUid: uid, domain, command })).digest("hex");
      return Object.freeze({
        bindingVersion: 1,
        domain,
        ownerUid: uid,
        operationId: command.operationId,
        backupId: command.backupId,
        chunkIndex: command.chunkIndex,
        chunkCount: command.chunkCount,
        recordCount: command.records.length,
        operationHash
      });
    }
    function verifyBackupRestoreReceipt(previous, binding) {
      if (!previous || previous.bindingVersion !== 1 || typeof previous.operationHash !== "string" || !/^[a-f0-9]{64}$/.test(previous.operationHash)) invalid("BACKUP_OPERATION_RESULT_UNATTESTED");
      if (!binding || binding.domain !== "backup-restore" || Object.entries(binding).some(([field, value]) => previous[field] !== value)) invalid("BACKUP_OPERATION_BINDING_MISMATCH");
      if (previous.status !== "applied" || previous.duplicate !== false || !Number.isSafeInteger(previous.recordCount) || previous.recordCount < 1 || previous.recordCount !== binding.recordCount) invalid("BACKUP_OPERATION_RESULT_UNATTESTED");
      return Object.freeze({ status: "applied", duplicate: true, recordCount: previous.recordCount });
    }
    module2.exports = { createBackupRestoreBinding, verifyBackupRestoreReceipt };
  }
});

// app/functions/backup-restore-v2-service.js
var require_backup_restore_v2_service = __commonJS({
  "app/functions/backup-restore-v2-service.js"(exports2, module2) {
    function isBackupRestoreV2Suspended() {
      return false;
    }
    function requireBackupRestoreV2Disabled() {
      if (isBackupRestoreV2Suspended()) {
        const error = new Error("BACKUP_RESTORE_V2_SUSPENDED");
        error.code = "BACKUP_RESTORE_V2_SUSPENDED";
        throw error;
      }
    }
    module2.exports = { isBackupRestoreV2Suspended, requireBackupRestoreV2Disabled };
  }
});

// app/functions/backup-restore-v2-adapter.js
var require_backup_restore_v2_adapter = __commonJS({
  "app/functions/backup-restore-v2-adapter.js"(exports2, module2) {
    var { requireBackupRestoreV2Disabled } = require_backup_restore_v2_service();
    var UID = /^[A-Za-z0-9._:-]{1,160}$/;
    var fail = (code) => {
      const error = new Error(code);
      error.code = code;
      throw error;
    };
    async function runBackupRestoreV2(request, dependencies = {}) {
      const uid = request?.auth?.uid;
      if (typeof uid !== "string" || !UID.test(uid)) fail("BACKUP_RESTORE_V2_UNAUTHENTICATED");
      const expectedOwnerUid = request?.data?.expectedOwnerUid;
      if (typeof expectedOwnerUid !== "string" || !UID.test(expectedOwnerUid)) fail("BACKUP_RESTORE_V2_INVALID_OWNER");
      if (expectedOwnerUid !== uid) fail("BACKUP_RESTORE_V2_OWNER_MISMATCH");
      if (!request.app) fail("BACKUP_RESTORE_V2_APP_CHECK_REQUIRED");
      requireBackupRestoreV2Disabled();
      if (typeof dependencies.execute !== "function") fail("BACKUP_RESTORE_V2_NOT_CONFIGURED");
      return dependencies.execute({ uid, data: request.data });
    }
    module2.exports = { runBackupRestoreV2 };
  }
});

// app/functions/backup-restore-v2-plan.js
var require_backup_restore_v2_plan = __commonJS({
  "app/functions/backup-restore-v2-plan.js"(exports2, module2) {
    var { createHash } = require("node:crypto");
    var { validateRestoreChunk } = require_backup_restore_service();
    var { createBackupRestoreBinding } = require_backup_restore_receipt();
    var RESUME_PLAN_DURATION_MS = 30 * 24 * 60 * 60 * 1e3;
    var IDENTIFIER = /^[A-Za-z0-9._:-]{1,160}$/;
    function fail(code) {
      const error = new Error(code);
      error.code = code;
      throw error;
    }
    function canonical(value) {
      if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
      if (typeof value === "number" && Number.isFinite(value)) return JSON.stringify(value);
      if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
      if (value && Object.getPrototypeOf(value) === Object.prototype) {
        return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;
      }
      fail("BACKUP_RESTORE_V2_VALUE_INVALID");
    }
    function validId(value) {
      return typeof value === "string" && IDENTIFIER.test(value);
    }
    function validClock(value) {
      if (!Number.isSafeInteger(value) || value < 0 || !Number.isSafeInteger(value + RESUME_PLAN_DURATION_MS)) {
        fail("BACKUP_RESTORE_V2_CLOCK_INVALID");
      }
    }
    function prepareBackupRestoreV2Plan(uid, planId, inputs, now) {
      validClock(now);
      if (!validId(uid) || !validId(planId) || !Array.isArray(inputs) || !inputs.length || inputs.length > 1e4) {
        fail("BACKUP_RESTORE_V2_PLAN_INVALID");
      }
      const paths = /* @__PURE__ */ new Set();
      const operations = /* @__PURE__ */ new Set();
      let backupId = null;
      const chunks = inputs.map((input, index) => {
        const command = validateRestoreChunk(input, uid);
        if (command.mode !== "apply" || !command.confirmed || command.chunkIndex !== index || command.chunkCount !== inputs.length || operations.has(command.operationId)) {
          fail("BACKUP_RESTORE_V2_PLAN_INVALID");
        }
        operations.add(command.operationId);
        backupId ??= command.backupId;
        if (backupId !== command.backupId) fail("BACKUP_RESTORE_V2_PLAN_INVALID");
        const binding = createBackupRestoreBinding({ uid, command });
        const records = command.records.map((record) => {
          if (paths.has(record.path)) fail("BACKUP_RESTORE_V2_DUPLICATE_TARGET");
          paths.add(record.path);
          return { path: record.path, expectedVersion: structuredClone(record.expectedVersion) };
        });
        return { operationId: command.operationId, operationHash: binding.operationHash, records };
      });
      const identity = { schemaVersion: 1, ownerUid: uid, planId, backupId, chunks };
      if (Buffer.byteLength(canonical(identity), "utf8") > 800 * 1024) fail("BACKUP_RESTORE_V2_PLAN_CAPACITY");
      const planHash = createHash("sha256").update(canonical(identity)).digest("hex");
      return { ...identity, planHash, createdAtMs: now, expiresAtMs: now + RESUME_PLAN_DURATION_MS };
    }
    function verifyBackupRestoreV2Plan(stored, uid, planId, inputs, now) {
      validClock(now);
      if (!stored || !Number.isSafeInteger(stored.createdAtMs) || stored.createdAtMs > now) {
        fail("BACKUP_RESTORE_V2_PLAN_INVALID");
      }
      const expected = prepareBackupRestoreV2Plan(uid, planId, inputs, stored.createdAtMs);
      if (canonical(stored) !== canonical(expected)) fail("BACKUP_RESTORE_V2_PLAN_MISMATCH");
      if (now >= expected.expiresAtMs) fail("BACKUP_RESTORE_V2_PLAN_EXPIRED");
      return structuredClone(expected);
    }
    function reconstructBackupRestoreV2Commands(stored, uid, planId, backupId, records, now) {
      validClock(now);
      if (!stored || stored.ownerUid !== uid || stored.planId !== planId || stored.backupId !== backupId || !Array.isArray(stored.chunks) || !stored.chunks.length || !Array.isArray(records) || !records.length) {
        fail("BACKUP_RESTORE_V2_BACKUP_MISMATCH");
      }
      const source = /* @__PURE__ */ new Map();
      for (const record of structuredClone(records)) {
        const validated = validateRestoreChunk({
          expectedOwnerUid: uid,
          operationId: "reconstruct",
          backupId,
          chunkIndex: 0,
          chunkCount: 1,
          mode: "preview",
          records: [record]
        }, uid).records[0];
        if (source.has(validated.path)) fail("BACKUP_RESTORE_V2_DUPLICATE_TARGET");
        source.set(validated.path, record);
      }
      const inputs = stored.chunks.map((chunk, chunkIndex) => {
        const selected = chunk.records.map(({ path, expectedVersion }) => {
          const record = source.get(path);
          if (!record) fail("BACKUP_RESTORE_V2_BACKUP_MISMATCH");
          return { ...record, expectedVersion: structuredClone(expectedVersion) };
        });
        for (const overwriteExisting of [false, true]) {
          for (const confirmation of ["RESTORE_VALIDATED", "RESTORE_SELECTED_OVERWRITE"]) {
            const input = {
              expectedOwnerUid: uid,
              operationId: chunk.operationId,
              backupId,
              chunkIndex,
              chunkCount: stored.chunks.length,
              mode: "apply",
              overwriteExisting,
              confirmation,
              records: selected
            };
            const command = validateRestoreChunk(input, uid);
            if (createBackupRestoreBinding({ uid, command }).operationHash === chunk.operationHash) return input;
          }
        }
        fail("BACKUP_RESTORE_V2_BACKUP_MISMATCH");
      });
      verifyBackupRestoreV2Plan(stored, uid, planId, inputs, now);
      return { inputs, expiresAtMs: stored.expiresAtMs };
    }
    module2.exports = {
      RESUME_PLAN_DURATION_MS,
      prepareBackupRestoreV2Plan,
      reconstructBackupRestoreV2Commands,
      verifyBackupRestoreV2Plan
    };
  }
});

// app/functions/backup-restore-v2-runtime.js
var require_backup_restore_v2_runtime = __commonJS({
  "app/functions/backup-restore-v2-runtime.js"(exports2, module2) {
    var { createHash } = require("node:crypto");
    var { createBackupRestoreBinding, verifyBackupRestoreReceipt } = require_backup_restore_receipt();
    var { validateRestoreChunk } = require_backup_restore_service();
    var {
      prepareBackupRestoreV2Plan,
      reconstructBackupRestoreV2Commands,
      verifyBackupRestoreV2Plan
    } = require_backup_restore_v2_plan();
    function fail(code) {
      const error = new Error(code);
      error.code = code;
      throw error;
    }
    function digest(value) {
      return createHash("sha256").update(String(value)).digest("hex");
    }
    function deterministicPlanId(uid, inputs) {
      if (!Array.isArray(inputs) || !inputs.length) fail("BACKUP_RESTORE_V2_PLAN_INVALID");
      const identity = `${uid}
${inputs.map((input) => `${input?.backupId || ""}:${input?.operationId || ""}`).join("\n")}`;
      return digest(identity);
    }
    function createBackupRestoreV2Runtime({ db, now = Date.now }) {
      if (!db || typeof db.doc !== "function" || typeof db.runTransaction !== "function") {
        fail("BACKUP_RESTORE_V2_NOT_CONFIGURED");
      }
      const ref = (uid, planId) => db.doc(`backupRestorePlans/${uid}/plans/${digest(planId)}`);
      const receiptRef = (uid, operationId) => db.doc(`mutationResults/${uid}/operations/${operationId}`);
      const load = async (uid, planId) => {
        const snapshot = await ref(uid, planId).get();
        if (!snapshot.exists) fail("BACKUP_RESTORE_V2_PLAN_MISSING");
        return snapshot.data();
      };
      return Object.freeze({
        async execute(uid, data) {
          if (!data || data.expectedOwnerUid !== uid || typeof data.action !== "string") {
            fail("BACKUP_RESTORE_V2_REQUEST_INVALID");
          }
          const allowed = (names) => Object.keys(data).every((key) => names.includes(key));
          if (data.action === "create") {
            if (!allowed(["expectedOwnerUid", "action", "inputs"])) fail("BACKUP_RESTORE_V2_REQUEST_INVALID");
            return this.create(uid, data.inputs);
          }
          if (data.action === "reconstruct") {
            if (!allowed(["expectedOwnerUid", "action", "planId", "backupId", "records"])) {
              fail("BACKUP_RESTORE_V2_REQUEST_INVALID");
            }
            return this.reconstruct(uid, data.planId, data.backupId, data.records);
          }
          if (data.action === "inspect") {
            if (!allowed(["expectedOwnerUid", "action", "planId", "inputs"])) {
              fail("BACKUP_RESTORE_V2_REQUEST_INVALID");
            }
            return this.inspect(uid, data.planId, data.inputs);
          }
          if (data.action === "removeExpired") {
            if (!allowed(["expectedOwnerUid", "action", "planId"])) fail("BACKUP_RESTORE_V2_REQUEST_INVALID");
            return this.removeExpired(uid, data.planId);
          }
          fail("BACKUP_RESTORE_V2_REQUEST_INVALID");
        },
        async create(uid, inputs) {
          const commands = structuredClone(inputs);
          const planId = deterministicPlanId(uid, commands);
          const candidate = prepareBackupRestoreV2Plan(uid, planId, commands, now());
          const reference = ref(uid, planId);
          return db.runTransaction(async (transaction) => {
            const snapshot = await transaction.get(reference);
            if (snapshot.exists) {
              const plan = verifyBackupRestoreV2Plan(snapshot.data(), uid, planId, commands, now());
              return { planId, expiresAtMs: plan.expiresAtMs, duplicate: true };
            }
            transaction.create(reference, candidate);
            return { planId, expiresAtMs: candidate.expiresAtMs, duplicate: false };
          });
        },
        async reconstruct(uid, planId, backupId, records) {
          return reconstructBackupRestoreV2Commands(
            await load(uid, planId),
            uid,
            planId,
            backupId,
            structuredClone(records),
            now()
          );
        },
        async inspect(uid, planId, inputs) {
          const commands = structuredClone(inputs);
          verifyBackupRestoreV2Plan(await load(uid, planId), uid, planId, commands, now());
          const snapshots = await Promise.all(commands.map((input) => receiptRef(uid, input.operationId).get()));
          return { chunks: commands.map((input, index) => {
            if (!snapshots[index].exists) return { operationId: input.operationId, status: "unconfirmed" };
            const command = validateRestoreChunk(input, uid);
            try {
              verifyBackupRestoreReceipt(snapshots[index].data(), createBackupRestoreBinding({ uid, command }));
              return { operationId: input.operationId, status: "confirmed" };
            } catch {
              fail("BACKUP_RESTORE_V2_RECEIPT_INVALID");
            }
          }) };
        },
        async removeExpired(uid, planId) {
          const reference = ref(uid, planId);
          return db.runTransaction(async (transaction) => {
            const snapshot = await transaction.get(reference);
            if (!snapshot.exists) return { status: "absent" };
            const plan = snapshot.data();
            if (plan.ownerUid !== uid || plan.planId !== planId || !Number.isSafeInteger(plan.expiresAtMs)) {
              fail("BACKUP_RESTORE_V2_PLAN_INVALID");
            }
            if (now() < plan.expiresAtMs) return { status: "retained" };
            transaction.delete(reference);
            return { status: "removed" };
          });
        }
      });
    }
    module2.exports = { createBackupRestoreV2Runtime, deterministicPlanId };
  }
});

// app/functions/backup-restore-v2-callable.js
var require_backup_restore_v2_callable = __commonJS({
  "app/functions/backup-restore-v2-callable.js"(exports2, module2) {
    var { runBackupRestoreV2 } = require_backup_restore_v2_adapter();
    var { createBackupRestoreV2Runtime } = require_backup_restore_v2_runtime();
    var OPTIONS = Object.freeze({ region: "europe-west1", enforceAppCheck: true });
    function createBackupRestoreV2Callable({ onCall, getFirestore, now = Date.now }) {
      if (typeof onCall !== "function" || typeof getFirestore !== "function") {
        const error = new Error("BACKUP_RESTORE_V2_NOT_CONFIGURED");
        error.code = "BACKUP_RESTORE_V2_NOT_CONFIGURED";
        throw error;
      }
      const runtime = createBackupRestoreV2Runtime({ db: getFirestore(), now });
      return onCall(OPTIONS, (request) => runBackupRestoreV2(request, {
        execute: ({ uid, data }) => runtime.execute(uid, data)
      }));
    }
    module2.exports = { createBackupRestoreV2Callable, OPTIONS };
  }
});

// app/functions/archive-purge-receipt.js
var require_archive_purge_receipt = __commonJS({
  "app/functions/archive-purge-receipt.js"(exports2, module2) {
    var { createHash } = require("node:crypto");
    var IDENTIFIER = /^[A-Za-z0-9._:-]{1,160}$/;
    function invalid(code) {
      const error = new Error(code);
      error.code = code;
      throw error;
    }
    function canonicalJson(value, ancestors = /* @__PURE__ */ new Set()) {
      if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
      if (typeof value === "number" && Number.isFinite(value)) return JSON.stringify(value);
      if (!value || typeof value !== "object" || ancestors.has(value)) return invalid("ARCHIVE_OPERATION_BINDING_INVALID");
      const descriptors = Object.getOwnPropertyDescriptors(value);
      const keys = Reflect.ownKeys(value);
      const array = Array.isArray(value);
      if (!array && Object.getPrototypeOf(value) !== Object.prototype || keys.some((key) => typeof key !== "string" || !descriptors[key].enumerable && !(array && key === "length") || !Object.hasOwn(descriptors[key], "value"))) return invalid("ARCHIVE_OPERATION_BINDING_INVALID");
      if (array && (keys.length !== value.length + 1 || Array.from({ length: value.length }, (_, index) => String(index)).some((key) => !Object.hasOwn(descriptors, key)))) {
        return invalid("ARCHIVE_OPERATION_BINDING_INVALID");
      }
      ancestors.add(value);
      const encoded = array ? `[${value.map((item) => canonicalJson(item, ancestors)).join(",")}]` : `{${keys.sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(descriptors[key].value, ancestors)}`).join(",")}}`;
      ancestors.delete(value);
      return encoded;
    }
    function validIdentity(value) {
      return typeof value === "string" && IDENTIFIER.test(value);
    }
    function validFields(value) {
      return value && validIdentity(value.ownerUid) && validIdentity(value.operationId) && validIdentity(value.accountId) && (value.context === "private" ? value.companyId === null : value.context === "company" && validIdentity(value.companyId)) && Number.isSafeInteger(value.expectedRevision) && value.expectedRevision >= 0 && value.confirmation === true;
    }
    function createArchivePurgeBinding({ uid, command }) {
      if (!command || !validFields({ ...command, ownerUid: uid })) return invalid("ARCHIVE_OPERATION_BINDING_INVALID");
      const domain = "archive-account-purge";
      const operationHash = createHash("sha256").update(canonicalJson({ bindingVersion: 1, ownerUid: uid, domain, command })).digest("hex");
      return Object.freeze({
        bindingVersion: 1,
        domain,
        ownerUid: uid,
        operationId: command.operationId,
        accountId: command.accountId,
        context: command.context,
        companyId: command.companyId,
        expectedRevision: command.expectedRevision,
        confirmation: true,
        operationHash
      });
    }
    function verifyArchivePurgeReceipt(previous, binding) {
      if (!binding || binding.bindingVersion !== 1 || binding.domain !== "archive-account-purge" || !validFields(binding) || typeof binding.operationHash !== "string" || !/^[a-f0-9]{64}$/.test(binding.operationHash)) {
        return invalid("ARCHIVE_OPERATION_BINDING_INVALID");
      }
      if (!previous || previous.bindingVersion !== 1 || typeof previous.operationHash !== "string" || !/^[a-f0-9]{64}$/.test(previous.operationHash) || !["processing", "purged"].includes(previous.status)) {
        return invalid("ARCHIVE_OPERATION_RESULT_UNATTESTED");
      }
      if (Object.entries(binding).some(([key, value]) => previous[key] !== value)) {
        return invalid("ARCHIVE_OPERATION_BINDING_MISMATCH");
      }
      return Object.freeze({ status: previous.status, duplicate: previous.status === "purged" });
    }
    module2.exports = { createArchivePurgeBinding, verifyArchivePurgeReceipt };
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
    async function assertTransactionGlobalPurgeUnlocked(transaction, db, uid) {
      if (!transaction || typeof transaction.get !== "function") fail("PURGE_LOCK_ADAPTER_INVALID");
      const snapshot = await transaction.get(globalPurgeLockRef(db, uid));
      assertGlobalPurgeUnlocked(snapshot?.exists ? snapshot.data() : null);
      await assertTransactionVaultRecoveryUnlocked(transaction, db, uid);
      return true;
    }
    async function fencedUserWrite(db, uids, write) {
      return db.runTransaction(async (transaction) => {
        for (const uid of new Set(uids)) await assertTransactionGlobalPurgeUnlocked(transaction, db, uid);
        return write(transaction);
      });
    }
    module2.exports = {
      fencedUserWrite,
      LOCK_SCHEMA_VERSION,
      acquireGlobalPurgeLock,
      assertGlobalPurgeLockHeld,
      assertGlobalPurgeUnlocked,
      assertTransactionGlobalPurgeUnlocked,
      createGlobalPurgeLockBinding,
      globalPurgeLockPath,
      globalPurgeLockRef,
      releaseGlobalPurgeLock
    };
  }
});

// app/functions/shared-attachment-service.js
var require_shared_attachment_service = __commonJS({
  "app/functions/shared-attachment-service.js"(exports2, module2) {
    var crypto = require("crypto");
    var { assertTransactionGlobalPurgeUnlocked } = require_archive_purge_global_lock();
    var SAFE_ID = /^[A-Za-z0-9_-]{1,180}$/;
    var BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
    var BASE64URL = /^[A-Za-z0-9_-]+$/;
    function invalid(HttpsError, message = "Richiesta allegati condivisi non valida.") {
      throw new HttpsError("invalid-argument", message);
    }
    function exactKeys(value, keys) {
      return value && typeof value === "object" && !Array.isArray(value) && Object.keys(value).every((key) => keys.includes(key)) && keys.every((key) => key in value);
    }
    function validId(value) {
      return typeof value === "string" && SAFE_ID.test(value);
    }
    function expectedKeyId(publicJwk) {
      const canonical = JSON.stringify({ crv: publicJwk.crv, kty: publicJwk.kty, x: publicJwk.x, y: publicJwk.y });
      return crypto.createHash("sha256").update(canonical).digest("base64url");
    }
    function validatePublicIdentity(value, uid, HttpsError) {
      const keys = ["schemaVersion", "agreement", "uid", "keyId", "publicJwk", "createdAt"];
      if (!exactKeys(value, keys) || value.schemaVersion !== 1 || value.agreement !== "ECDH-P256" || value.uid !== uid || !BASE64URL.test(value.keyId || "") || !Number.isSafeInteger(value.createdAt) || !exactKeys(value.publicJwk, ["key_ops", "ext", "kty", "x", "y", "crv"]) || value.publicJwk.kty !== "EC" || value.publicJwk.crv !== "P-256" || value.publicJwk.ext !== true || !Array.isArray(value.publicJwk.key_ops) || value.publicJwk.key_ops.length !== 0 || !BASE64URL.test(value.publicJwk.x || "") || !BASE64URL.test(value.publicJwk.y || "") || expectedKeyId(value.publicJwk) !== value.keyId) invalid(HttpsError, "Identit\xE0 pubblica non valida.");
    }
    function validatePrivateEnvelope(value, uid, keyId, HttpsError) {
      const keys = ["schemaVersion", "cipher", "uid", "keyId", "salt", "iv", "ciphertext", "createdAt"];
      if (!exactKeys(value, keys) || value.schemaVersion !== 1 || value.cipher !== "HKDF-SHA256+A256GCM" || value.uid !== uid || value.keyId !== keyId || !Number.isSafeInteger(value.createdAt) || !BASE64.test(value.salt || "") || !BASE64.test(value.iv || "") || !BASE64.test(value.ciphertext || "") || value.salt.length > 100 || value.iv.length > 40 || value.ciphertext.length > 2048) {
        invalid(HttpsError, "Busta privata non valida.");
      }
    }
    function validateRecipientEnvelope(value, recipientUid, HttpsError) {
      const keys = ["version", "agreement", "keyWrap", "recipientId", "salt", "iv", "wrappedKey", "ephemeralPublicKey"];
      if (!exactKeys(value, keys) || value.version !== 1 || value.agreement !== "ECDH-P256" || value.keyWrap !== "HKDF-SHA256+A256GCM" || value.recipientId !== recipientUid || !BASE64.test(value.salt || "") || !BASE64.test(value.iv || "") || !BASE64.test(value.wrappedKey || "") || value.salt.length > 100 || value.iv.length > 40 || value.wrappedKey.length > 160 || !exactKeys(value.ephemeralPublicKey, ["key_ops", "ext", "kty", "x", "y", "crv"]) || value.ephemeralPublicKey.kty !== "EC" || value.ephemeralPublicKey.crv !== "P-256" || value.ephemeralPublicKey.ext !== true || !Array.isArray(value.ephemeralPublicKey.key_ops) || value.ephemeralPublicKey.key_ops.length !== 0 || !BASE64URL.test(value.ephemeralPublicKey.x || "") || !BASE64URL.test(value.ephemeralPublicKey.y || "")) {
        invalid(HttpsError, "Busta destinatario non valida.");
      }
    }
    function sameIdentity(left, right) {
      return left?.uid === right.uid && left?.keyId === right.keyId && JSON.stringify(left?.publicJwk) === JSON.stringify(right.publicJwk);
    }
    function createSharedAttachmentService({ db, deleteField, HttpsError }) {
      async function register(request) {
        if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
        const uid = request.auth.uid;
        const publicIdentity = request.data?.publicIdentity;
        const privateEnvelope = request.data?.privateEnvelope;
        validatePublicIdentity(publicIdentity, uid, HttpsError);
        validatePrivateEnvelope(privateEnvelope, uid, publicIdentity.keyId, HttpsError);
        const publicRef = db.collection("cryptoPublicKeys").doc(uid);
        const privateRef = db.collection("users").doc(uid).collection("cryptoIdentity").doc("current");
        return db.runTransaction(async (transaction) => {
          await assertTransactionGlobalPurgeUnlocked(transaction, db, uid);
          const [currentPublic, currentPrivate] = await Promise.all([
            transaction.get(publicRef),
            transaction.get(privateRef)
          ]);
          if (currentPublic.exists !== currentPrivate.exists) {
            throw new HttpsError("failed-precondition", "Identit\xE0 crittografica incompleta.");
          }
          if (currentPublic.exists) {
            if (!sameIdentity(currentPublic.data(), publicIdentity) || currentPrivate.data()?.keyId !== publicIdentity.keyId) {
              throw new HttpsError("failed-precondition", "La sostituzione dell\u2019identit\xE0 richiede recupero esplicito.");
            }
            return { created: false, keyId: publicIdentity.keyId };
          }
          transaction.create(publicRef, publicIdentity);
          transaction.create(privateRef, privateEnvelope);
          return { created: true, keyId: publicIdentity.keyId };
        });
      }
      async function publish(request) {
        if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
        const { scope, accountId, attachmentId, companyId, envelopes } = request.data || {};
        if (!["private", "company"].includes(scope) || !validId(accountId) || !validId(attachmentId) || (scope === "private" ? companyId !== void 0 : !validId(companyId)) || !envelopes || typeof envelopes !== "object" || Array.isArray(envelopes)) invalid(HttpsError);
        const entries = Object.entries(envelopes);
        if (!entries.length || entries.length > 20) invalid(HttpsError);
        for (const [recipientUid, envelope] of entries) {
          if (!validId(recipientUid)) invalid(HttpsError);
          validateRecipientEnvelope(envelope, recipientUid, HttpsError);
        }
        const ownerRoot = db.collection("users").doc(request.auth.uid);
        const accountRef = scope === "private" ? ownerRoot.collection("accounts").doc(accountId) : ownerRoot.collection("aziende").doc(companyId).collection("accounts").doc(accountId);
        const attachmentRef = accountRef.collection("attachments").doc(attachmentId);
        return db.runTransaction(async (transaction) => {
          await assertTransactionGlobalPurgeUnlocked(transaction, db, request.auth.uid);
          const [accountSnapshot, attachmentSnapshot] = await Promise.all([
            transaction.get(accountRef),
            transaction.get(attachmentRef)
          ]);
          if (!accountSnapshot.exists || !attachmentSnapshot.exists) {
            throw new HttpsError("not-found", "Account o allegato non trovato.");
          }
          const account = accountSnapshot.data();
          const accepted = new Set(Array.isArray(account.sharedWithUids) ? account.sharedWithUids : []);
          if (account.isArchived === true || entries.some(([recipientUid]) => !accepted.has(recipientUid))) {
            throw new HttpsError("failed-precondition", "Destinatario non attivo per questo Account.");
          }
          const attachment = attachmentSnapshot.data();
          if (!attachment.encryption || attachment.encryption.version !== 1) {
            throw new HttpsError("failed-precondition", "Allegato non cifrato nel formato supportato.");
          }
          const merged = {};
          for (const [recipientUid, envelope] of Object.entries(attachment.recipientKeyEnvelopes || {})) {
            if (accepted.has(recipientUid)) merged[recipientUid] = envelope;
          }
          for (const [recipientUid, envelope] of entries) merged[recipientUid] = envelope;
          transaction.update(attachmentRef, {
            recipientKeyEnvelopes: merged,
            sharedReadyRecipientUids: Object.keys(merged),
            url: deleteField()
          });
          return { updated: entries.length };
        });
      }
      return { register, publish };
    }
    module2.exports = { createSharedAttachmentService, expectedKeyId };
  }
});

// app/functions/backup-attachment-stage.js
var require_backup_attachment_stage = __commonJS({
  "app/functions/backup-attachment-stage.js"(exports2, module2) {
    var { createHash } = require("node:crypto");
    var MAX_BYTES = 32 * 1024 * 1024 + 1024;
    var STAGE_TTL_MS = 7 * 24 * 60 * 60 * 1e3;
    var hash = (value) => createHash("sha256").update(value).digest("hex");
    var fail = (code) => {
      throw Object.assign(new Error(code), { code });
    };
    function stageIdentity(uid, input) {
      if (typeof uid !== "string" || !/^[A-Za-z0-9._:-]{1,160}$/.test(uid) || input?.expectedOwnerUid !== uid) fail("BACKUP_OWNER_MISMATCH");
      const path = input.storagePath;
      if (typeof path !== "string" || !path.startsWith(`users/${uid}/`) || path.length > 1024 || path.includes("\\") || /[\u0000-\u001f\u007f%]/.test(path) || path.split("/").some((part) => !part || part === "." || part === "..")) fail("BACKUP_STORAGE_PATH_INVALID");
      if (typeof input.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(input.sha256) || !Number.isSafeInteger(input.size) || input.size < 1 || input.size > MAX_BYTES || typeof input.operationId !== "string" || !/^[A-Za-z0-9._:-]{1,160}$/.test(input.operationId)) fail("BACKUP_STAGE_INVALID");
      const sourceHash = hash(path);
      const id = hash(JSON.stringify([uid, input.operationId, sourceHash, input.sha256, input.size]));
      return {
        id,
        operationId: input.operationId,
        sourceHash,
        sha256: input.sha256,
        size: input.size,
        storagePath: `users/${uid}/restoreObjects/${id}`
      };
    }
    function stageRef(store, uid, id) {
      return store.collection("backupObjects").doc(uid).collection("items").doc(id);
    }
    function verifyStageDescriptor(value, identity) {
      if (!value || !["pending", "published"].includes(value.status) || ["id", "operationId", "sourceHash", "sha256", "size", "storagePath"].some((key) => value[key] !== identity[key])) {
        fail("BACKUP_STAGE_UNVERIFIED");
      }
      return value;
    }
    async function readStageMetadata(bucket, identity) {
      let metadata;
      try {
        [metadata] = await bucket.file(identity.storagePath).getMetadata();
      } catch (error) {
        if (Number(error.code) === 404) return null;
        throw error;
      }
      if (String(metadata.size) !== String(identity.size) || typeof metadata.generation !== "string" || !/^[1-9][0-9]*$/.test(metadata.generation)) {
        fail("BACKUP_STAGE_UNVERIFIED");
      }
      return metadata;
    }
    async function prepareStage({ store, bucket, uid, input, now, timestamp }) {
      if (!Number.isSafeInteger(now) || now < 0 || !Number.isSafeInteger(now + STAGE_TTL_MS)) fail("BACKUP_STAGE_INVALID");
      const identity = stageIdentity(uid, input), reference = stageRef(store, uid, identity.id);
      const descriptor = await store.runTransaction(async (tx) => {
        const snapshot = await tx.get(reference);
        if (snapshot.exists) {
          const previous = verifyStageDescriptor(snapshot.data(), identity);
          if (previous.status === "pending") {
            const expiry = previous.expiresAt?.toMillis?.();
            if (!Number.isSafeInteger(expiry) || expiry <= now) fail("BACKUP_STAGE_EXPIRED");
          }
          return previous;
        }
        const value = { ...identity, status: "pending", createdAt: timestamp(now), expiresAt: timestamp(now + STAGE_TTL_MS) };
        tx.create(reference, value);
        return value;
      });
      const metadata = await readStageMetadata(bucket, identity);
      if (!metadata && descriptor.status === "published") fail("BACKUP_STAGE_PUBLISHED_MISSING");
      return { ...identity, uploadRequired: !metadata };
    }
    async function verifyStageBytes(bucket, identity) {
      const metadata = await readStageMetadata(bucket, identity);
      if (!metadata) fail("BACKUP_STAGE_MISSING");
      const [bytes] = await generationFile(bucket, identity.storagePath, metadata.generation).download();
      try {
        if (bytes.length !== identity.size || hash(bytes) !== identity.sha256) fail("BACKUP_STAGE_DIGEST_MISMATCH");
      } finally {
        bytes.fill(0);
      }
      return metadata.generation;
    }
    async function uploadStage({ store, bucket, uid, input, bytes, now, timestamp, assertUploadAllowed = () => {
    }, beforeUpload = async () => {
    } }) {
      if (typeof assertUploadAllowed !== "function" || typeof beforeUpload !== "function") fail("BACKUP_STAGE_INVALID");
      const identity = stageIdentity(uid, input);
      if (!Buffer.isBuffer(bytes) || bytes.length !== identity.size || hash(bytes) !== identity.sha256) {
        fail("BACKUP_STAGE_DIGEST_MISMATCH");
      }
      const prepared = await prepareStage({ store, bucket, uid, input, now, timestamp });
      if (prepared.uploadRequired) {
        await beforeUpload();
        assertUploadAllowed();
        try {
          await bucket.file(identity.storagePath).save(bytes, {
            resumable: false,
            preconditionOpts: { ifGenerationMatch: 0 },
            metadata: { contentType: "application/octet-stream" }
          });
        } catch (error) {
          if (Number(error.code) !== 412) throw error;
        }
      }
      const generation = await verifyStageBytes(bucket, identity);
      return { ...identity, generation };
    }
    function generationFile(bucket, path, generation) {
      if (typeof generation !== "string" || !/^[1-9][0-9]*$/.test(generation)) fail("BACKUP_STAGE_UNVERIFIED");
      const file = bucket.file(path, { generation });
      if ("generation" in file && String(file.generation) !== generation) {
        if (!Array.isArray(file.interceptors)) fail("BACKUP_STAGE_GENERATION_UNSUPPORTED");
        file.interceptors.push({ request(options) {
          if (options.method && options.method !== "GET") fail("BACKUP_STAGE_GENERATION_UNSUPPORTED");
          return { ...options, qs: { ...options.qs, generation } };
        } });
      }
      return file;
    }
    async function deleteStageGeneration(bucket, identity, generation) {
      if (!identity || typeof identity.storagePath !== "string" || typeof generation !== "string" || !/^[1-9][0-9]*$/.test(generation)) fail("BACKUP_STAGE_UNVERIFIED");
      const file = bucket.file(identity.storagePath, { generation });
      if ("generation" in file && String(file.generation) !== generation) fail("BACKUP_STAGE_GENERATION_UNSUPPORTED");
      if (typeof file.delete !== "function") fail("BACKUP_STAGE_GENERATION_UNSUPPORTED");
      try {
        await file.delete({ generation, ifGenerationMatch: generation });
        return { deleted: true, missing: false, generation };
      } catch (error) {
        if (Number(error?.code) === 404) return { deleted: false, missing: true, generation };
        throw error;
      }
    }
    module2.exports = {
      MAX_BYTES,
      STAGE_TTL_MS,
      stageIdentity,
      stageRef,
      verifyStageDescriptor,
      generationFile,
      deleteStageGeneration,
      prepareStage,
      verifyStageBytes,
      uploadStage
    };
  }
});

// app/functions/profile-document-attachment-service.js
var require_profile_document_attachment_service = __commonJS({
  "app/functions/profile-document-attachment-service.js"(exports2, module2) {
    var crypto = require("crypto");
    var { deleteStageGeneration } = require_backup_attachment_stage();
    var MAX_CLEAR_BYTES = 32 * 1024 * 1024;
    var MAX_CIPHER_BYTES = MAX_CLEAR_BYTES + 64;
    var MAX_PER_DOCUMENT = 10;
    var ID = /^[A-Za-z0-9_-]{1,256}$/;
    var MIME = /* @__PURE__ */ new Set([
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "image/heic",
      "image/heif",
      "video/mp4",
      "video/quicktime",
      "video/webm",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/plain"
    ]);
    var B64 = /^[A-Za-z0-9+/]+={0,2}$/;
    var ENCRYPTION_FIELDS = ["version", "cipher", "keyWrap", "contentIv", "wrapSalt", "wrapIv", "wrappedFileKey", "originalType", "originalSize"];
    function failure(HttpsError, code, message, reason) {
      throw new HttpsError(code, message, reason ? { reason } : void 0);
    }
    function validBase64(value, minimum, maximum) {
      return typeof value === "string" && value.length >= minimum && value.length <= maximum && value.length % 4 === 0 && B64.test(value);
    }
    function canonicalEncryption(value, mimeType, size) {
      if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).length !== ENCRYPTION_FIELDS.length || Object.keys(value).some((key) => !ENCRYPTION_FIELDS.includes(key)) || value.version !== 1 || value.cipher !== "AES-GCM-256" || value.keyWrap !== "HKDF-SHA256+A256GCM" || value.originalType !== mimeType || value.originalSize !== size || !validBase64(value.contentIv, 16, 16) || !validBase64(value.wrapIv, 16, 16) || !validBase64(value.wrapSalt, 44, 44) || !validBase64(value.wrappedFileKey, 64, 128)) {
        throw new Error("ENCRYPTION_INVALID");
      }
      return Object.fromEntries(ENCRYPTION_FIELDS.map((key) => [key, value[key]]));
    }
    function decodePayload(value) {
      if (!validBase64(value, 1, Math.ceil(MAX_CIPHER_BYTES / 3) * 4 + 4)) throw new Error("PAYLOAD_INVALID");
      const bytes = Buffer.from(value, "base64");
      if (!bytes.length || bytes.length > MAX_CIPHER_BYTES || bytes.toString("base64") !== value) throw new Error("PAYLOAD_INVALID");
      return bytes;
    }
    function expectedStoragePath(uid, documentId, attachmentId) {
      return `users/${uid}/profile-documents/${documentId}/attachments/${attachmentId}`;
    }
    function profileContainsDocument(profile, documentId) {
      const documents = Array.isArray(profile?.documenti) ? profile.documenti : [];
      return documents.filter((item) => item && item.id === documentId).length === 1;
    }
    function createProfileDocumentAttachmentService({ db, bucket, timestamp, assertUnlocked, HttpsError }) {
      if (!db || !bucket || !timestamp || !assertUnlocked || !HttpsError) throw new Error("PROFILE_DOCUMENT_ATTACHMENT_SERVICE_INVALID");
      const requireOwner = (request) => {
        if (!request.auth?.uid) failure(HttpsError, "unauthenticated", "Accesso richiesto.");
        return request.auth.uid;
      };
      async function upload(request) {
        const uid = requireOwner(request);
        const data = request.data || {};
        const { documentId, attachmentId, mimeType, size, storagePath, encryptedName } = data;
        if (!ID.test(documentId || "") || !ID.test(attachmentId || "") || !MIME.has(mimeType) || !Number.isSafeInteger(size) || size <= 0 || size > MAX_CLEAR_BYTES || storagePath !== expectedStoragePath(uid, documentId, attachmentId) || typeof encryptedName !== "string" || encryptedName.length < 8 || encryptedName.length > 4096) {
          failure(HttpsError, "invalid-argument", "Allegato non valido.", "ATTACHMENT_INVALID");
        }
        let encryption, bytes;
        try {
          encryption = canonicalEncryption(data.encryption, mimeType, size);
          bytes = decodePayload(data.payloadBase64);
          if (bytes.length !== size + 16) throw new Error("PAYLOAD_SIZE_MISMATCH");
        } catch {
          failure(HttpsError, "invalid-argument", "Allegato cifrato non valido.", "ATTACHMENT_INVALID");
        }
        const digest = crypto.createHash("sha256").update(bytes).digest("hex");
        const userRef = db.collection("users").doc(uid);
        const recordRef = userRef.collection("profileDocumentAttachments").doc(attachmentId);
        const reservationId = crypto.randomUUID();
        const reservation = await db.runTransaction(async (transaction) => {
          await assertUnlocked(transaction, db, uid);
          const [profile, existing, attachments] = await Promise.all([
            transaction.get(userRef),
            transaction.get(recordRef),
            transaction.get(userRef.collection("profileDocumentAttachments").where("documentId", "==", documentId).limit(MAX_PER_DOCUMENT + 1))
          ]);
          if (!profile.exists || !profileContainsDocument(profile.data(), documentId)) {
            failure(HttpsError, "failed-precondition", "Il documento non \xE8 pi\xF9 disponibile.", "DOCUMENT_NOT_FOUND");
          }
          if (existing.exists) {
            const current = existing.data();
            if (current.digest === digest && current.storagePath === storagePath && current.status === "ready") return { duplicate: true };
            failure(HttpsError, "already-exists", "Identificatore allegato gi\xE0 utilizzato.", "ATTACHMENT_EXISTS");
          }
          if (attachments.size >= MAX_PER_DOCUMENT) failure(HttpsError, "resource-exhausted", "Limite allegati raggiunto.", "ATTACHMENT_LIMIT");
          transaction.create(recordRef, {
            ownerId: uid,
            documentId,
            storagePath,
            mimeType,
            size,
            encryptedName,
            encryption,
            digest,
            reservationId,
            status: "reserved",
            schemaVersion: 1,
            createdAt: timestamp()
          });
          return { duplicate: false };
        });
        if (reservation.duplicate) {
          bytes.fill(0);
          return { status: "confirmed", attachmentId };
        }
        const file = bucket.file(storagePath);
        let generation;
        const ownsReservation = (current) => current?.reservationId === reservationId && current.digest === digest && current.storagePath === storagePath && current.status === "reserved";
        try {
          await file.save(bytes, {
            resumable: false,
            contentType: "application/octet-stream",
            metadata: { metadata: { encrypted: "v1", reservationId, digest } },
            preconditionOpts: { ifGenerationMatch: 0 }
          });
          const [metadata] = await file.getMetadata();
          if (metadata.metadata?.reservationId !== reservationId || metadata.metadata?.digest !== digest || typeof metadata.generation !== "string" || !/^[1-9][0-9]*$/.test(metadata.generation)) {
            failure(HttpsError, "aborted", "Caricamento non verificabile.", "ATTACHMENT_STATE_CHANGED");
          }
          generation = metadata.generation;
          await db.runTransaction(async (transaction) => {
            await assertUnlocked(transaction, db, uid);
            const snapshot = await transaction.get(recordRef);
            if (!snapshot.exists || !ownsReservation(snapshot.data())) {
              failure(HttpsError, "aborted", "Caricamento non confermabile.", "ATTACHMENT_STATE_CHANGED");
            }
            transaction.update(recordRef, { status: "ready", generation, readyAt: timestamp() });
          });
          return { status: "confirmed", attachmentId };
        } catch (error) {
          if (generation) {
            try {
              const owned = await db.runTransaction(async (transaction) => {
                await assertUnlocked(transaction, db, uid);
                const snapshot = await transaction.get(recordRef);
                return snapshot.exists && ownsReservation(snapshot.data());
              });
              if (owned) {
                await deleteStageGeneration(bucket, { storagePath }, generation);
                await db.runTransaction(async (transaction) => {
                  await assertUnlocked(transaction, db, uid);
                  const snapshot = await transaction.get(recordRef);
                  if (snapshot.exists && ownsReservation(snapshot.data())) transaction.delete(recordRef);
                });
              }
            } catch {
            }
          }
          if (error instanceof HttpsError) throw error;
          failure(HttpsError, "internal", "Caricamento non completato.", "ATTACHMENT_UPLOAD_FAILED");
        } finally {
          bytes.fill(0);
        }
      }
      async function remove(request) {
        const uid = requireOwner(request);
        const { attachmentId } = request.data || {};
        if (!ID.test(attachmentId || "")) failure(HttpsError, "invalid-argument", "Allegato non valido.");
        const recordRef = db.collection("users").doc(uid).collection("profileDocumentAttachments").doc(attachmentId);
        const record = await db.runTransaction(async (transaction) => {
          await assertUnlocked(transaction, db, uid);
          const snapshot = await transaction.get(recordRef);
          if (!snapshot.exists) return null;
          const current = snapshot.data();
          if (current.ownerId !== uid || current.storagePath !== expectedStoragePath(uid, current.documentId, attachmentId) || !["ready", "deleting"].includes(current.status) || typeof current.generation !== "string" || !/^[1-9][0-9]*$/.test(current.generation) || typeof current.digest !== "string" || !/^[a-f0-9]{64}$/.test(current.digest) || current.status === "deleting" && (typeof current.deletionId !== "string" || !/^[a-f0-9-]{36}$/i.test(current.deletionId))) {
            failure(HttpsError, "failed-precondition", "Allegato non eliminabile.", "ATTACHMENT_STATE_INVALID");
          }
          if (current.status === "deleting") return current;
          const deleting = { ...current, status: "deleting", deletionId: crypto.randomUUID() };
          transaction.update(recordRef, { status: "deleting", deletionId: deleting.deletionId, deletingAt: timestamp() });
          return deleting;
        });
        if (!record) return { status: "confirmed", attachmentId };
        const ownsDeletion = (current) => current?.ownerId === uid && current.status === "deleting" && current.deletionId === record.deletionId && current.storagePath === record.storagePath && current.generation === record.generation && current.digest === record.digest;
        try {
          await deleteStageGeneration(bucket, { storagePath: record.storagePath }, record.generation);
          let absent = false;
          try {
            await bucket.file(record.storagePath).getMetadata();
          } catch (error) {
            if (Number(error?.code) === 404) absent = true;
            else throw error;
          }
          if (!absent) failure(HttpsError, "aborted", "Oggetto allegato cambiato.", "ATTACHMENT_STORAGE_CHANGED");
          await db.runTransaction(async (transaction) => {
            await assertUnlocked(transaction, db, uid);
            const snapshot = await transaction.get(recordRef);
            if (!snapshot.exists) return;
            if (!ownsDeletion(snapshot.data())) {
              failure(HttpsError, "aborted", "Eliminazione non confermabile.", "ATTACHMENT_STATE_CHANGED");
            }
            transaction.delete(recordRef);
          });
          return { status: "confirmed", attachmentId };
        } catch {
          failure(HttpsError, "aborted", "Eliminazione non completata. Riprova.", "ATTACHMENT_DELETE_FAILED");
        }
      }
      return Object.freeze({ upload, remove });
    }
    module2.exports = { createProfileDocumentAttachmentService, expectedStoragePath, MAX_CLEAR_BYTES, MAX_PER_DOCUMENT };
  }
});

// app/functions/audit-event-service.js
var require_audit_event_service = __commonJS({
  "app/functions/audit-event-service.js"(exports2, module2) {
    var SCHEMA_VERSION = 1;
    var IDENTIFIER = /^[A-Za-z0-9_-]{1,120}$/;
    var AUDIT_REF = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    var ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
    var EVENT_ID = /^[A-Za-z0-9:_-]{1,160}$/;
    var MAX_EVENT_ID_LENGTH = 160;
    var ACCOUNT_TYPES = Object.freeze(["privato", "azienda"]);
    var AUDIT_EVENT_ACTIONS = Object.freeze([
      "invite-created",
      "invite-accepted",
      "invite-rejected",
      "invite-removed",
      "account-archived",
      "account-restored",
      // PR-A1 (issue #373): busta della Vault. Solo uid, generazioni e codici fissi:
      // mai chiavi, impronte, buste o verificatori.
      "vault-auth-registered",
      "vault-envelope-initialized",
      "vault-envelope-replaced",
      "vault-envelope-restored",
      "vault-envelope-history-read",
      "vault-auth-rejected",
      "vault-auth-contested",
      "vault-auth-contest-resolved"
    ]);
    var ACTION_SET = new Set(AUDIT_EVENT_ACTIONS);
    var INVITE_REQUIRED = ["actorUid", "accountId", "context", "cycle"];
    var GUEST_REQUIRED = [...INVITE_REQUIRED, "guestKnown"];
    var ACTION_FIELDS = Object.freeze({
      "invite-created": Object.freeze({ required: INVITE_REQUIRED, optional: ["inviteCreatedAt"] }),
      "invite-accepted": Object.freeze({ required: GUEST_REQUIRED, optional: ["guestUid"] }),
      "invite-rejected": Object.freeze({ required: GUEST_REQUIRED, optional: ["guestUid"] }),
      "invite-removed": Object.freeze({ required: GUEST_REQUIRED, optional: ["guestUid"] }),
      "account-archived": Object.freeze({
        required: [...INVITE_REQUIRED, "revision", "sharingCycle", "suspendedSharingEntries"],
        optional: []
      }),
      "account-restored": Object.freeze({
        required: [...INVITE_REQUIRED, "revision", "sharingCycle", "neutralizedSharingEntries", "neutralized"],
        optional: []
      }),
      "vault-auth-registered": Object.freeze({ required: ["actorUid", "generation"], optional: [] }),
      "vault-envelope-initialized": Object.freeze({ required: ["actorUid", "generation"], optional: [] }),
      // `context` è il motivo in forma fissa (master-change, secret-key, kdf-upgrade, legacy-reconcile).
      "vault-envelope-replaced": Object.freeze({ required: ["actorUid", "generation", "context"], optional: ["removedGenerations"] }),
      "vault-envelope-restored": Object.freeze({ required: ["actorUid", "generation", "sourceGeneration"], optional: [] }),
      "vault-envelope-history-read": Object.freeze({ required: ["actorUid", "generation"], optional: [] }),
      // `context` è il codice del rifiuto in minuscolo (auth-mismatch, already-registered, digest-mismatch, registration-contested, contest-code).
      "vault-auth-rejected": Object.freeze({ required: ["actorUid", "context"], optional: [] }),
      // D5, opzione C: registrazione contestata e annullamento con codice di recupero MFA.
      "vault-auth-contested": Object.freeze({ required: ["actorUid", "generation"], optional: [] }),
      "vault-auth-contest-resolved": Object.freeze({ required: ["actorUid", "generation", "sourceGeneration"], optional: [] })
    });
    var AUDIT_PAYLOAD_KEYS = Object.freeze([
      "schemaVersion",
      "action",
      ...[...new Set(Object.values(ACTION_FIELDS).flatMap((fields) => [...fields.required, ...fields.optional]))]
    ].sort());
    function fail(code) {
      return Object.assign(new Error(code), { code });
    }
    function identifier(value) {
      if (typeof value !== "string" || !IDENTIFIER.test(value)) throw fail("AUDIT_FIELD_INVALID");
      return value;
    }
    function auditRef(value, code = "AUDIT_REF_INVALID") {
      if (typeof value !== "string" || !AUDIT_REF.test(value)) throw fail(code);
      return value;
    }
    function count(value) {
      if (!Number.isSafeInteger(value) || value < 0) throw fail("AUDIT_FIELD_INVALID");
      return value;
    }
    function boolean(value) {
      if (typeof value !== "boolean") throw fail("AUDIT_FIELD_INVALID");
      return value;
    }
    function responseStatus(value) {
      if (value !== "accepted" && value !== "rejected") throw fail("AUDIT_FIELD_INVALID");
      return value;
    }
    function createdAt(value) {
      if (typeof value !== "string" || !ISO_TIMESTAMP.test(value)) throw fail("AUDIT_FIELD_INVALID");
      return value;
    }
    function ensureEventId(value) {
      if (typeof value !== "string" || value.length > MAX_EVENT_ID_LENGTH) throw fail("AUDIT_ID_TOO_LONG");
      if (!EVENT_ID.test(value)) throw fail("AUDIT_ID_INVALID");
      return value;
    }
    function isAuditEventId(value) {
      return typeof value === "string" && EVENT_ID.test(value);
    }
    var FIELD_VALIDATORS = Object.freeze({
      actorUid: identifier,
      accountId: identifier,
      context: identifier,
      cycle: count,
      revision: count,
      sharingCycle: count,
      suspendedSharingEntries: count,
      neutralizedSharingEntries: count,
      neutralized: boolean,
      guestKnown: boolean,
      guestUid: identifier,
      inviteCreatedAt: createdAt,
      generation: count,
      sourceGeneration: count,
      removedGenerations: count
    });
    function buildAuditEvent(action, fields = {}) {
      if (!ACTION_SET.has(action)) throw fail("AUDIT_EVENT_INVALID");
      const { required, optional } = ACTION_FIELDS[action];
      const allowed = [...required, ...optional];
      const payload = { schemaVersion: SCHEMA_VERSION, action };
      for (const [name, value] of Object.entries(fields)) {
        if (!allowed.includes(name)) throw fail("AUDIT_FIELD_INVALID");
        payload[name] = FIELD_VALIDATORS[name](value);
      }
      for (const name of required) {
        if (!(name in payload)) throw fail("AUDIT_FIELD_INVALID");
      }
      if ("guestKnown" in payload && payload.guestKnown !== "guestUid" in payload) {
        throw fail("AUDIT_FIELD_INVALID");
      }
      return Object.freeze(payload);
    }
    function inviteRefOf(invite) {
      if (!invite || typeof invite !== "object") return null;
      if (invite.auditRef === void 0 || invite.auditRef === null) return null;
      return auditRef(invite.auditRef);
    }
    function removalRefOf(invite) {
      if (!invite || typeof invite !== "object") return null;
      if (invite.auditRef !== void 0 && invite.auditRef !== null) return auditRef(invite.auditRef);
      if (invite.responseAuditRef !== void 0 && invite.responseAuditRef !== null) {
        return auditRef(invite.responseAuditRef);
      }
      return null;
    }
    function invitedEventId(ref) {
      return ensureEventId(`${auditRef(ref)}__invited`);
    }
    function responseEventId(ref, status) {
      return ensureEventId(`${auditRef(ref)}__${responseStatus(status)}`);
    }
    function removedEventId(ref) {
      return ensureEventId(`${auditRef(ref)}__removed`);
    }
    function accountIdentityOf(descriptor) {
      if (!descriptor || typeof descriptor !== "object") throw fail("AUDIT_FIELD_INVALID");
      if (!ACCOUNT_TYPES.includes(descriptor.type)) throw fail("AUDIT_FIELD_INVALID");
      const accountId = identifier(descriptor.accountId);
      if (descriptor.type === "privato") {
        if (descriptor.companyId !== void 0 && descriptor.companyId !== null) {
          throw fail("AUDIT_FIELD_INVALID");
        }
        return { type: "privato", accountId };
      }
      return { type: "azienda", companyId: identifier(descriptor.companyId), accountId };
    }
    function accountEventKey(descriptor) {
      const identity = accountIdentityOf(descriptor);
      if (identity.type === "privato") return ensureEventId(`privato:${identity.accountId}`);
      return ensureEventId(`azienda:${identity.companyId}:${identity.accountId}`);
    }
    function accountEventId(descriptor, revision) {
      return ensureEventId(`${accountEventKey(descriptor)}:${count(revision)}`);
    }
    function instanceRefOrNull(invite) {
      if (!invite || typeof invite !== "object") return null;
      if (invite.auditRef === void 0 || invite.auditRef === null) return null;
      return AUDIT_REF.test(invite.auditRef) ? invite.auditRef : null;
    }
    function removalRefOrNull(invite) {
      if (!invite || typeof invite !== "object") return null;
      const instance = instanceRefOrNull(invite);
      if (instance) return instance;
      if (invite.responseAuditRef === void 0 || invite.responseAuditRef === null) return null;
      return AUDIT_REF.test(invite.responseAuditRef) ? invite.responseAuditRef : null;
    }
    function unusableRefReason(invite) {
      return invite && typeof invite === "object" && invite.auditRef !== void 0 && invite.auditRef !== null ? "AUDIT_REF_INVALID" : "AUDIT_REF_MISSING";
    }
    function inviteTransition(before, after) {
      const had = before !== null && before !== void 0;
      const has = after !== null && after !== void 0;
      if (!had && has) {
        const ref = instanceRefOrNull(after);
        return ref ? { kind: "invite-created", ref } : { kind: "none", reason: unusableRefReason(after) };
      }
      if (had && has) {
        const previous = instanceRefOrNull(before);
        const next = instanceRefOrNull(after);
        if (next === null) return { kind: "none", reason: unusableRefReason(after) };
        if (previous === next) return { kind: "none", reason: "AUDIT_REF_UNCHANGED" };
        return { kind: "invite-reinvited", ref: next };
      }
      if (had && !has) {
        const ref = removalRefOrNull(before);
        if (ref) return { kind: "invite-removed", ref };
        return { kind: "none", reason: unusableRefReason(before) };
      }
      return { kind: "none", reason: "AUDIT_TRANSITION_INVALID" };
    }
    function accountTransition(before, after) {
      const had = before !== null && before !== void 0;
      const has = after !== null && after !== void 0;
      if (!had && has) return { kind: "none", reason: "AUDIT_TRANSITION_CREATED" };
      if (had && !has) return { kind: "none", reason: "AUDIT_TRANSITION_DELETED" };
      if (!had && !has) return { kind: "none", reason: "AUDIT_TRANSITION_INVALID" };
      const archived = (value) => value.isArchived === true;
      if (!archived(before) && archived(after)) return { kind: "account-archived" };
      if (archived(before) && !archived(after)) return { kind: "account-restored" };
      return { kind: "none", reason: "AUDIT_TRANSITION_UNCHANGED" };
    }
    function auditWriteDecision(exists, effect) {
      if (typeof exists !== "boolean") throw fail("AUDIT_DECISION_INVALID");
      if (exists) return Object.freeze({ write: false, reason: "AUDIT_EVENT_PRESENT" });
      if (!effect || typeof effect !== "object" || typeof effect.id !== "string" || !effect.id) {
        throw fail("AUDIT_DECISION_INVALID");
      }
      if (!effect.payload || typeof effect.payload !== "object") throw fail("AUDIT_DECISION_INVALID");
      return Object.freeze({
        write: true,
        reason: "AUDIT_EVENT_ABSENT",
        id: effect.id,
        payload: effect.payload
      });
    }
    module2.exports = {
      ACCOUNT_TYPES,
      AUDIT_EVENT_ACTIONS,
      AUDIT_PAYLOAD_KEYS,
      MAX_EVENT_ID_LENGTH,
      SCHEMA_VERSION,
      accountEventId,
      accountEventKey,
      accountTransition,
      auditWriteDecision,
      buildAuditEvent,
      inviteRefOf,
      inviteTransition,
      invitedEventId,
      isAuditEventId,
      removalRefOf,
      removedEventId,
      responseEventId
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
    function isTokenRevoked(token, validAfterSeconds) {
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
    async function assertNotRevoked(request, { getFirestore, HttpsError }) {
      const uid = request?.auth?.uid;
      if (!uid) return;
      let validAfterSeconds;
      try {
        validAfterSeconds = await readValidAfterSeconds(uid, getFirestore);
      } catch {
        throw new HttpsError("unavailable", "Verifica della sessione non disponibile. Riprova.");
      }
      if (validAfterSeconds === null) return;
      if (isTokenRevoked(request.auth.token, validAfterSeconds)) {
        throw new HttpsError("unauthenticated", "Sessione revocata. Accedi di nuovo.", { reason: "session-revoked" });
      }
    }
    function createRevocationAwareOnCall({ baseOnCall, getFirestore, HttpsError }) {
      if ([baseOnCall, getFirestore, HttpsError].some((value) => typeof value !== "function")) {
        throw new TypeError("REVOCATION_ON_CALL_CONFIG");
      }
      return (options, handler) => {
        if (typeof handler !== "function") throw new TypeError("REVOCATION_ON_CALL_HANDLER");
        const { revocationExempt = false, ...firebaseOptions } = options || {};
        if (revocationExempt === true) return baseOnCall(firebaseOptions, handler);
        return baseOnCall(firebaseOptions, async (request) => {
          await assertNotRevoked(request, { getFirestore, HttpsError });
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
      if (Number.isSafeInteger(savedSeconds) && isTokenRevoked(request.auth.token, savedSeconds)) {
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
      isTokenRevoked,
      assertNotRevoked,
      createRevocationAwareOnCall,
      revokeSessions,
      REVOCATION_EXEMPT_CALLABLES
    };
  }
});

// app/functions/shared-vault-service.js
var require_shared_vault_service = __commonJS({
  "app/functions/shared-vault-service.js"(exports2, module2) {
    "use strict";
    var IDENTIFIER_PATTERN = /^[A-Za-z0-9._:-]{1,160}$/;
    var HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
    var FIELD_TYPES = /* @__PURE__ */ new Set([
      "text",
      "textarea",
      "number",
      "date",
      "phone",
      "email",
      "address",
      "url",
      "select",
      "boolean",
      "identifier",
      "sensitive",
      "expiry",
      "account-link",
      "address-link"
    ]);
    var ACTIONS = /* @__PURE__ */ new Set(["create", "update", "link", "unlink", "delete"]);
    var MAX_FIELDS = 30;
    function plainObject(value, code) {
      if (!value || Object.getPrototypeOf(value) !== Object.prototype) throw new Error(code);
      return value;
    }
    function identifier(value, code = "SHARED_VAULT_IDENTIFIER_INVALID") {
      const normalized = String(value || "").trim();
      if (!IDENTIFIER_PATTERN.test(normalized)) throw new Error(code);
      return normalized;
    }
    function shortText(value, maximum, code, { required = false } = {}) {
      if (typeof value !== "string") throw new Error(code);
      const normalized = value.trim();
      if (required && !normalized || normalized.length > maximum) throw new Error(code);
      return normalized;
    }
    function optionalText(value, maximum, code) {
      if (value === void 0) return "";
      return shortText(value, maximum, code);
    }
    function fieldValue(field) {
      if (field.encrypted === true) {
        if (typeof field.valueEnc !== "string" || field.valueEnc.length > 2e4 || "value" in field) {
          throw new Error("SHARED_VAULT_FIELD_ENCRYPTION_INVALID");
        }
        return { valueEnc: field.valueEnc };
      }
      if ("valueEnc" in field) throw new Error("SHARED_VAULT_FIELD_ENCRYPTION_INVALID");
      const value = field.value ?? "";
      if (!["string", "number", "boolean"].includes(typeof value) || typeof value === "string" && value.length > 1e4) {
        throw new Error("SHARED_VAULT_FIELD_VALUE_INVALID");
      }
      return { value };
    }
    function validateField(input, index) {
      const field = plainObject(input, "SHARED_VAULT_FIELD_INVALID");
      const type = String(field.type || "").trim().toLowerCase();
      if (!FIELD_TYPES.has(type)) throw new Error("SHARED_VAULT_FIELD_TYPE_INVALID");
      const encrypted = field.encrypted === true;
      if (type === "sensitive" && !encrypted) throw new Error("SHARED_VAULT_FIELD_ENCRYPTION_REQUIRED");
      if (encrypted && (field.includeInQr === true || field.copyable === true)) {
        throw new Error("SHARED_VAULT_FIELD_EXPOSURE_INVALID");
      }
      return {
        id: identifier(field.id, "SHARED_VAULT_FIELD_ID_INVALID"),
        label: shortText(field.label, 120, "SHARED_VAULT_FIELD_LABEL_INVALID", { required: true }),
        type,
        order: Number.isInteger(field.order) && field.order >= 0 ? field.order : index,
        sensitivity: encrypted ? "secret" : "normal",
        encrypted,
        preview: encrypted ? false : field.preview !== false,
        copyable: encrypted ? false : field.copyable !== false,
        includeInQr: encrypted ? false : field.includeInQr === true,
        deadlineEnabled: !encrypted && (type === "date" || type === "expiry") && field.deadlineEnabled === true,
        qrLabel: optionalText(field.qrLabel, 120, "SHARED_VAULT_FIELD_QR_LABEL_INVALID"),
        qrOrder: Number.isInteger(field.qrOrder) && field.qrOrder >= 0 ? field.qrOrder : index,
        ...fieldValue(field)
      };
    }
    function validateFields(fields) {
      if (!Array.isArray(fields) || fields.length < 1 || fields.length > MAX_FIELDS) {
        throw new Error("SHARED_VAULT_FIELDS_INVALID");
      }
      const normalized = fields.map(validateField);
      if (new Set(normalized.map((field) => field.id)).size !== normalized.length) {
        throw new Error("SHARED_VAULT_FIELD_DUPLICATE");
      }
      return normalized;
    }
    function validateSharedData(input) {
      const data = plainObject(input, "SHARED_VAULT_DATA_INVALID");
      return {
        title: shortText(data.title, 120, "SHARED_VAULT_TITLE_INVALID", { required: true }),
        description: optionalText(data.description, 500, "SHARED_VAULT_DESCRIPTION_INVALID"),
        icon: optionalText(data.icon ?? "key", 80, "SHARED_VAULT_ICON_INVALID") || "key",
        color: HEX_COLOR_PATTERN.test(data.color || "") ? data.color : "#3b82f6",
        fields: validateFields(data.fields),
        schemaVersion: 1
      };
    }
    function validateLink(input) {
      const link = plainObject(input, "SHARED_VAULT_LINK_INVALID");
      const context = link.context === "private" ? "private" : link.context === "company" ? "company" : null;
      if (!context) throw new Error("SHARED_VAULT_CONTEXT_INVALID");
      const normalized = {
        context,
        accountId: identifier(link.accountId, "SHARED_VAULT_ACCOUNT_ID_INVALID"),
        order: Number.isInteger(link.order) && link.order >= 0 ? link.order : 0,
        collapsed: link.collapsed === true
      };
      if (context === "company") {
        normalized.companyId = identifier(link.companyId, "SHARED_VAULT_COMPANY_ID_INVALID");
      }
      return normalized;
    }
    function validateSharedVaultCommand(input = {}) {
      const command = plainObject(input, "SHARED_VAULT_COMMAND_INVALID");
      const action = String(command.action || "");
      if (!ACTIONS.has(action)) throw new Error("SHARED_VAULT_ACTION_INVALID");
      const normalized = {
        operationId: identifier(command.operationId, "SHARED_VAULT_OPERATION_ID_INVALID"),
        action,
        sharedDataId: identifier(command.sharedDataId, "SHARED_VAULT_DATA_ID_INVALID")
      };
      if (["update", "link", "unlink", "delete"].includes(action)) {
        if (!Number.isInteger(command.expectedRevision) || command.expectedRevision < 1) {
          throw new Error("SHARED_VAULT_REVISION_INVALID");
        }
        normalized.expectedRevision = command.expectedRevision;
      }
      if (["create", "update"].includes(action)) normalized.data = validateSharedData(command.data);
      if (["link", "unlink"].includes(action)) {
        normalized.linkId = identifier(command.linkId, "SHARED_VAULT_LINK_ID_INVALID");
        normalized.widgetId = identifier(command.widgetId, "SHARED_VAULT_WIDGET_ID_INVALID");
        normalized.link = validateLink(command.link);
      }
      return normalized;
    }
    function accountPath(uid, link) {
      const owner = identifier(uid, "SHARED_VAULT_OWNER_INVALID");
      return link.context === "company" ? `users/${owner}/aziende/${link.companyId}/accounts/${link.accountId}` : `users/${owner}/accounts/${link.accountId}`;
    }
    function sharedVaultPaths(uid, command) {
      const owner = identifier(uid, "SHARED_VAULT_OWNER_INVALID");
      const root = `users/${owner}`;
      const paths = {
        data: `${root}/sharedVaultData/${command.sharedDataId}`,
        operation: `${root}/operationResults/${command.operationId}`
      };
      if (command.linkId) paths.link = `${root}/sharedVaultLinks/${command.linkId}`;
      if (command.widgetId) paths.widget = `${root}/accountWidgets/${command.widgetId}`;
      if (command.link) paths.account = accountPath(owner, command.link);
      return paths;
    }
    function revisionDecision({ exists, currentRevision = 0, expectedRevision, previous, action }) {
      if (previous) return { status: previous.status, duplicate: true, revision: previous.revision };
      if (action === "create") {
        return exists ? { status: "conflict", duplicate: false, revision: currentRevision } : { status: "applied", duplicate: false, revision: 1 };
      }
      if (!exists) return { status: "missing", duplicate: false, revision: 0 };
      if (currentRevision !== expectedRevision) {
        return { status: "conflict", duplicate: false, revision: currentRevision };
      }
      return { status: "applied", duplicate: false, revision: currentRevision + 1 };
    }
    function sharedVaultUnlinkMatches(command, link, widget) {
      const object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
      const validId = (value) => typeof value === "string" && IDENTIFIER_PATTERN.test(value);
      const empty = (value) => value === void 0 || value === null || value === "";
      if (!object(command) || !object(command.link) || !object(link) || !object(widget)) return false;
      const identity = command.link;
      if (!["private", "company"].includes(identity.context) || !validId(identity.accountId)) return false;
      if (identity.context === "company" ? !validId(identity.companyId) : !empty(identity.companyId)) return false;
      if (![command.sharedDataId, command.linkId, command.widgetId].every(validId)) return false;
      const matches = (record) => record.context === identity.context && record.accountId === identity.accountId && (identity.context === "company" ? record.companyId === identity.companyId : empty(record.companyId));
      return matches(link) && matches(widget) && link.sharedDataId === command.sharedDataId && widget.sharedDataId === command.sharedDataId && link.widgetId === command.widgetId && widget.linkId === command.linkId && widget.kind === "shared-reference";
    }
    module2.exports = {
      sharedVaultUnlinkMatches,
      MAX_FIELDS,
      accountPath,
      revisionDecision,
      sharedVaultPaths,
      validateFields,
      validateSharedData,
      validateSharedVaultCommand
    };
  }
});

// app/functions/widget-text-policy.js
var require_widget_text_policy = __commonJS({
  "app/functions/widget-text-policy.js"(exports2, module2) {
    "use strict";
    function structuralTitleCase(value) {
      return String(value ?? "").trim().replace(/\s+/gu, " ").toLocaleLowerCase("it-IT").replace(new RegExp("\\p{L}[\\p{L}\\p{M}]*", "gu"), (word) => word.charAt(0).toLocaleUpperCase("it-IT") + word.slice(1));
    }
    function normalizeStructuralFields(fields = []) {
      return fields.map((field) => ({ ...field, label: structuralTitleCase(field?.label) }));
    }
    module2.exports = { normalizeStructuralFields, structuralTitleCase };
  }
});

// app/functions/account-widget-service.js
var require_account_widget_service = __commonJS({
  "app/functions/account-widget-service.js"(exports2, module2) {
    "use strict";
    var { accountPath, revisionDecision, validateFields } = require_shared_vault_service();
    var { normalizeStructuralFields, structuralTitleCase } = require_widget_text_policy();
    var IDENTIFIER_PATTERN = /^[A-Za-z0-9._:-]{1,160}$/;
    var HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
    var ACTIONS = /* @__PURE__ */ new Set(["create", "update", "delete"]);
    function identifier(value, code) {
      const normalized = String(value || "").trim();
      if (!IDENTIFIER_PATTERN.test(normalized)) throw new Error(code);
      return normalized;
    }
    function text(value, maximum, code, required = false) {
      if (typeof value !== "string") throw new Error(code);
      const normalized = value.trim();
      if (required && !normalized || normalized.length > maximum) throw new Error(code);
      return normalized;
    }
    function widgetContext(input = {}) {
      const context = input.context === "private" ? "private" : input.context === "company" ? "company" : null;
      if (!context) throw new Error("ACCOUNT_WIDGET_CONTEXT_INVALID");
      const result = { context, accountId: identifier(input.accountId, "ACCOUNT_WIDGET_ACCOUNT_INVALID") };
      if (context === "company") result.companyId = identifier(input.companyId, "ACCOUNT_WIDGET_COMPANY_INVALID");
      return result;
    }
    function widgetData(input = {}) {
      if (!input || Object.getPrototypeOf(input) !== Object.prototype) throw new Error("ACCOUNT_WIDGET_DATA_INVALID");
      let bankId;
      if (Object.hasOwn(input, "bankId")) {
        if (input.bankId !== null && typeof input.bankId !== "string") throw new Error("ACCOUNT_WIDGET_BANK_INVALID");
        bankId = input.bankId === null ? null : identifier(input.bankId, "ACCOUNT_WIDGET_BANK_INVALID");
      }
      const profileId = Object.hasOwn(input, "profileId") ? identifier(input.profileId, "ACCOUNT_WIDGET_PROFILE_INVALID") : void 0;
      const profileCategory = input.profileCategory === "account" || input.profileCategory === "bank" ? input.profileCategory : profileId ? null : void 0;
      if (profileId && !profileCategory) throw new Error("ACCOUNT_WIDGET_PROFILE_CATEGORY_INVALID");
      if (profileCategory === "bank" && (bankId === void 0 || bankId === null)) {
        throw new Error("ACCOUNT_WIDGET_PROFILE_PLACEMENT_INVALID");
      }
      if (profileCategory === "account" && typeof bankId === "string") {
        throw new Error("ACCOUNT_WIDGET_PROFILE_PLACEMENT_INVALID");
      }
      return {
        kind: "embedded",
        title: structuralTitleCase(text(input.title, 120, "ACCOUNT_WIDGET_TITLE_INVALID", true)),
        description: text(input.description ?? "", 500, "ACCOUNT_WIDGET_DESCRIPTION_INVALID"),
        icon: text(input.icon ?? "widgets", 80, "ACCOUNT_WIDGET_ICON_INVALID") || "widgets",
        color: HEX_COLOR_PATTERN.test(input.color || "") ? input.color : "#3b82f6",
        order: Number.isInteger(input.order) && input.order >= 0 ? input.order : 0,
        collapsed: input.collapsed === true,
        fields: normalizeStructuralFields(validateFields(input.fields)),
        schemaVersion: 1,
        ...bankId === void 0 ? {} : { bankId },
        ...profileId === void 0 ? {} : { profileId, profileCategory }
      };
    }
    function validateAccountWidgetCommand(input = {}) {
      if (!input || Object.getPrototypeOf(input) !== Object.prototype) throw new Error("ACCOUNT_WIDGET_COMMAND_INVALID");
      const action = String(input.action || "");
      if (!ACTIONS.has(action)) throw new Error("ACCOUNT_WIDGET_ACTION_INVALID");
      const command = {
        action,
        operationId: identifier(input.operationId, "ACCOUNT_WIDGET_OPERATION_INVALID"),
        widgetId: identifier(input.widgetId, "ACCOUNT_WIDGET_ID_INVALID"),
        ...widgetContext(input)
      };
      if (action !== "create") {
        if (!Number.isSafeInteger(input.expectedRevision) || input.expectedRevision < 1 || input.expectedRevision >= Number.MAX_SAFE_INTEGER) {
          throw new Error("ACCOUNT_WIDGET_REVISION_INVALID");
        }
        command.expectedRevision = input.expectedRevision;
      }
      if (action !== "delete") command.data = widgetData(input.data);
      return command;
    }
    function accountWidgetPaths(uid, command) {
      const owner = identifier(uid, "ACCOUNT_WIDGET_OWNER_INVALID");
      return {
        account: accountPath(owner, command),
        widget: `users/${owner}/accountWidgets/${command.widgetId}`,
        operation: `users/${owner}/operationResults/${command.operationId}`
      };
    }
    function widgetBelongsToCommand(widget = {}, command) {
      return widget.kind === "embedded" && widget.context === command.context && widget.accountId === command.accountId && (command.context !== "company" || widget.companyId === command.companyId);
    }
    function resolveAccountWidgetBankData(command, account = {}, previousWidget = {}) {
      if (command.action === "delete") return null;
      const data = { ...command.data };
      if (!Object.hasOwn(data, "bankId") && Object.hasOwn(previousWidget, "bankId")) {
        data.bankId = previousWidget.bankId;
      }
      if (!Object.hasOwn(data, "bankId")) return data;
      if (data.bankId === null && Object.hasOwn(command.data, "bankId")) {
        delete data.bankId;
        return data;
      }
      if (typeof data.bankId !== "string" || !IDENTIFIER_PATTERN.test(data.bankId)) {
        throw new Error("ACCOUNT_WIDGET_BANK_INVALID");
      }
      const matches = Array.isArray(account.banking) ? account.banking.filter((bank) => bank && bank.bankId === data.bankId) : [];
      if (matches.length !== 1) throw new Error("ACCOUNT_WIDGET_BANK_TARGET_INVALID");
      return data;
    }
    module2.exports = {
      accountWidgetPaths,
      revisionDecision,
      resolveAccountWidgetBankData,
      validateAccountWidgetCommand,
      widgetBelongsToCommand
    };
  }
});

// app/functions/widget-profile-service.js
var require_widget_profile_service = __commonJS({
  "app/functions/widget-profile-service.js"(exports2, module2) {
    "use strict";
    var { revisionDecision, validateFields } = require_shared_vault_service();
    var { normalizeStructuralFields, structuralTitleCase } = require_widget_text_policy();
    var ID = /^[A-Za-z0-9._:-]{1,160}$/;
    var CATEGORIES = /* @__PURE__ */ new Set(["account", "bank"]);
    var ACTIONS = /* @__PURE__ */ new Set(["create", "update", "delete"]);
    function identifier(value, code) {
      const normalized = String(value || "").trim();
      if (!ID.test(normalized)) throw new Error(code);
      return normalized;
    }
    function text(value, maximum, code, required = false) {
      if (typeof value !== "string") throw new Error(code);
      const normalized = value.trim();
      if (required && !normalized || normalized.length > maximum) throw new Error(code);
      return normalized;
    }
    function profileData(input = {}) {
      if (!input || Object.getPrototypeOf(input) !== Object.prototype) throw new Error("WIDGET_PROFILE_DATA_INVALID");
      const category = String(input.category || "");
      if (!CATEGORIES.has(category)) throw new Error("WIDGET_PROFILE_CATEGORY_INVALID");
      if (!Array.isArray(input.fields) || !input.fields.length) throw new Error("WIDGET_PROFILE_FIELDS_REQUIRED");
      const definitions = input.fields.map((field) => {
        if (!field || Object.getPrototypeOf(field) !== Object.prototype) return field;
        const definition = { ...field };
        delete definition.value;
        delete definition.valueEnc;
        if (definition.encrypted === true) definition.valueEnc = "";
        else definition.value = "";
        return definition;
      });
      const fields = normalizeStructuralFields(validateFields(definitions)).map((field) => {
        const definition = { ...field };
        delete definition.value;
        delete definition.valueEnc;
        return definition;
      });
      return {
        kind: "widget-profile",
        category,
        title: structuralTitleCase(text(input.title, 120, "WIDGET_PROFILE_TITLE_INVALID", true)),
        description: text(input.description ?? "", 500, "WIDGET_PROFILE_DESCRIPTION_INVALID"),
        icon: text(input.icon ?? "widgets", 80, "WIDGET_PROFILE_ICON_INVALID") || "widgets",
        color: /^#[0-9a-fA-F]{6}$/.test(input.color || "") ? input.color : "#3b82f6",
        fields,
        schemaVersion: 1
      };
    }
    function validateWidgetProfileCommand(input = {}) {
      if (!input || Object.getPrototypeOf(input) !== Object.prototype) throw new Error("WIDGET_PROFILE_COMMAND_INVALID");
      const action = String(input.action || "");
      if (!ACTIONS.has(action)) throw new Error("WIDGET_PROFILE_ACTION_INVALID");
      const command = {
        action,
        operationId: identifier(input.operationId, "WIDGET_PROFILE_OPERATION_INVALID"),
        profileId: identifier(input.profileId, "WIDGET_PROFILE_ID_INVALID")
      };
      if (action !== "create") {
        if (!Number.isSafeInteger(input.expectedRevision) || input.expectedRevision < 1) {
          throw new Error("WIDGET_PROFILE_REVISION_INVALID");
        }
        command.expectedRevision = input.expectedRevision;
      }
      if (action !== "delete") command.data = profileData(input.data);
      return command;
    }
    function widgetProfilePaths(uid, command) {
      const owner = identifier(uid, "WIDGET_PROFILE_OWNER_INVALID");
      return {
        profile: `users/${owner}/accountWidgetProfiles/${command.profileId}`,
        operation: `users/${owner}/operationResults/${command.operationId}`
      };
    }
    function sameWidgetTarget(widget = {}, command = {}) {
      if (widget.profileId !== command.data?.profileId || widget.context !== command.context || widget.accountId !== command.accountId) return false;
      if (command.context === "company" && widget.companyId !== command.companyId) return false;
      const requestedBank = command.data?.bankId || null;
      return (widget.bankId || null) === requestedBank;
    }
    module2.exports = { profileData, revisionDecision, sameWidgetTarget, validateWidgetProfileCommand, widgetProfilePaths };
  }
});

// app/functions/shared-vault-receipt.js
var require_shared_vault_receipt = __commonJS({
  "app/functions/shared-vault-receipt.js"(exports2, module2) {
    var { createHash } = require("node:crypto");
    var ID = /^[A-Za-z0-9._:-]{1,160}$/;
    function invalid() {
      throw new Error("SHARED_RESULT_UNVERIFIED");
    }
    function canonicalJson(value, ancestors = /* @__PURE__ */ new Set()) {
      if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
      if (typeof value === "number" && Number.isFinite(value)) return JSON.stringify(value);
      if (!value || typeof value !== "object" || ancestors.has(value)) return invalid();
      const descriptors = Object.getOwnPropertyDescriptors(value), keys = Reflect.ownKeys(value);
      const array = Array.isArray(value);
      if (!array && Object.getPrototypeOf(value) !== Object.prototype || keys.some((key) => typeof key !== "string" || !descriptors[key].enumerable && !(array && key === "length") || !Object.hasOwn(descriptors[key], "value"))) return invalid();
      if (array && (keys.length !== value.length + 1 || Array.from({ length: value.length }, (_, i) => String(i)).some((key) => !Object.hasOwn(descriptors, key)))) return invalid();
      ancestors.add(value);
      const encoded = array ? `[${Array.from({ length: value.length }, (_, i) => canonicalJson(descriptors[i].value, ancestors)).join(",")}]` : `{${keys.sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(descriptors[key].value, ancestors)}`).join(",")}}`;
      ancestors.delete(value);
      return encoded;
    }
    function createSharedVaultBinding(command, uid) {
      const encoded = canonicalJson(command);
      if (![uid, command.operationId, command.sharedDataId].every((value) => typeof value === "string" && ID.test(value)) || !["create", "update", "link", "unlink", "delete"].includes(command.action)) return invalid();
      const expectedRevision = command.action === "create" ? null : command.expectedRevision;
      if (command.action !== "create" && (!Number.isSafeInteger(expectedRevision) || expectedRevision < 1 || expectedRevision >= Number.MAX_SAFE_INTEGER)) return invalid();
      const resultingRevision = command.action === "create" ? 1 : expectedRevision + 1;
      const fields = {
        bindingVersion: 1,
        domain: "shared-vault",
        ownerUid: uid,
        operationId: command.operationId,
        action: command.action,
        sharedDataId: command.sharedDataId,
        expectedRevision,
        resultingRevision
      };
      return Object.freeze({ ...fields, commandDigest: createHash("sha256").update(canonicalJson(fields)).update("\n").update(encoded).digest("hex") });
    }
    function verifySharedVaultReceipt(previous, binding) {
      if (!previous || Object.entries(binding).some(([key, value]) => previous[key] !== value) || previous.status !== "applied" || previous.duplicate !== false || previous.revision !== binding.resultingRevision) return invalid();
      return { status: "applied", duplicate: true, revision: binding.resultingRevision };
    }
    module2.exports = { canonicalJson, createSharedVaultBinding, verifySharedVaultReceipt };
  }
});

// app/functions/account-widget-receipt.js
var require_account_widget_receipt = __commonJS({
  "app/functions/account-widget-receipt.js"(exports2, module2) {
    "use strict";
    var { createHash } = require("node:crypto");
    var { canonicalJson } = require_shared_vault_receipt();
    var ID = /^[A-Za-z0-9._:-]{1,160}$/;
    function invalid() {
      throw new Error("ACCOUNT_WIDGET_RESULT_UNVERIFIED");
    }
    function createAccountWidgetBinding(command, uid) {
      let encoded;
      try {
        encoded = canonicalJson(command);
      } catch {
        return invalid();
      }
      const safe = JSON.parse(encoded);
      if (!safe || typeof safe !== "object" || Array.isArray(safe) || ![uid, safe.operationId, safe.widgetId, safe.accountId].every((v) => typeof v === "string" && ID.test(v)) || !["create", "update", "delete"].includes(safe.action) || !["private", "company"].includes(safe.context) || safe.context === "company" && !(typeof safe.companyId === "string" && ID.test(safe.companyId))) return invalid();
      const expectedRevision = safe.action === "create" ? null : safe.expectedRevision;
      if (safe.action !== "create" && (!Number.isSafeInteger(expectedRevision) || expectedRevision < 1 || expectedRevision >= Number.MAX_SAFE_INTEGER)) return invalid();
      const fields = {
        bindingVersion: 1,
        domain: "account-widget",
        ownerUid: uid,
        operationId: safe.operationId,
        action: safe.action,
        widgetId: safe.widgetId,
        expectedRevision,
        resultingRevision: safe.action === "create" ? 1 : expectedRevision + 1
      };
      return Object.freeze({ ...fields, commandDigest: createHash("sha256").update(canonicalJson(fields)).update("\n").update(encoded).digest("hex") });
    }
    function verifyAccountWidgetReceipt(previous, binding) {
      if (!previous || Object.entries(binding).some(([key, value]) => previous[key] !== value) || previous.status !== "applied" || previous.duplicate !== false || previous.revision !== binding.resultingRevision) return invalid();
      return { status: "applied", duplicate: true, revision: binding.resultingRevision };
    }
    module2.exports = { createAccountWidgetBinding, verifyAccountWidgetReceipt };
  }
});

// app/functions/reference-callables.js
var require_reference_callables = __commonJS({
  "app/functions/reference-callables.js"(exports2, module2) {
    "use strict";
    var { revisionDecision, sharedVaultPaths, validateSharedVaultCommand, sharedVaultUnlinkMatches } = require_shared_vault_service();
    var { accountWidgetPaths, validateAccountWidgetCommand, widgetBelongsToCommand, resolveAccountWidgetBankData } = require_account_widget_service();
    var { revisionDecision: profileRevisionDecision, sameWidgetTarget, validateWidgetProfileCommand, widgetProfilePaths } = require_widget_profile_service();
    var { createSharedVaultBinding, verifySharedVaultReceipt } = require_shared_vault_receipt();
    var { createAccountWidgetBinding, verifyAccountWidgetReceipt } = require_account_widget_receipt();
    var { assertTransactionGlobalPurgeUnlocked } = require_archive_purge_global_lock();
    function createReferenceCallables({ onCall, getFirestore, FieldValue, HttpsError, requireMutationOwner }) {
      if (typeof requireMutationOwner !== "function") throw new Error("REFERENCE_OWNER_GUARD_REQUIRED");
      const exports3 = {};
      exports3.manageSharedVaultData = onCall(
        { region: "europe-west1", enforceAppCheck: true },
        async (request) => {
          if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
          requireMutationOwner(request, "expectedOwnerUid");
          let command, binding;
          try {
            command = validateSharedVaultCommand(request.data);
            binding = createSharedVaultBinding(command, request.auth.uid);
          } catch {
            throw new HttpsError("invalid-argument", "Operazione Credenziale comune non valida.");
          }
          const store = getFirestore();
          const paths = sharedVaultPaths(request.auth.uid, command);
          const dataRef = store.doc(paths.data);
          const legacyRef = store.doc(paths.operation);
          const operationRef = store.doc(`mutationResults/${request.auth.uid}/operations/${command.operationId}`);
          return store.runTransaction(async (transaction) => {
            await assertTransactionGlobalPurgeUnlocked(transaction, store, request.auth.uid);
            const reads = [transaction.get(dataRef), transaction.get(operationRef)];
            let linkRef = null;
            let widgetRef = null;
            let accountRef = null;
            let linksQuery = null;
            if (paths.link) {
              linkRef = store.doc(paths.link);
              widgetRef = store.doc(paths.widget);
              accountRef = store.doc(paths.account);
              reads.push(transaction.get(linkRef), transaction.get(widgetRef), transaction.get(accountRef));
            }
            if (command.action === "delete") {
              linksQuery = store.collection(`users/${request.auth.uid}/sharedVaultLinks`).where("sharedDataId", "==", command.sharedDataId).limit(1);
              reads.push(transaction.get(linksQuery));
            }
            const snapshots = await Promise.all(reads);
            const legacySnapshot = await transaction.get(legacyRef);
            const dataSnapshot = snapshots[0];
            const operationSnapshot = snapshots[1];
            if (operationSnapshot.exists || legacySnapshot.exists) {
              try {
                if (!operationSnapshot.exists) throw new Error("UNVERIFIED");
                return verifySharedVaultReceipt(operationSnapshot.data(), binding);
              } catch {
                throw new HttpsError(
                  "failed-precondition",
                  "Esito precedente non verificabile.",
                  { reason: "SHARED_RESULT_UNVERIFIED" }
                );
              }
            }
            const decision = revisionDecision({
              exists: dataSnapshot.exists,
              currentRevision: Number(dataSnapshot.data()?.revision || 0),
              expectedRevision: command.expectedRevision,
              previous: null,
              action: command.action
            });
            if (decision.duplicate || decision.status !== "applied") return decision;
            const now = FieldValue.serverTimestamp();
            if (command.action === "create" || command.action === "update") {
              const payload = {
                ...command.data,
                revision: decision.revision,
                updatedAt: now
              };
              const createdAt = command.action === "create" ? now : dataSnapshot.data().createdAt;
              if (createdAt !== void 0) payload.createdAt = createdAt;
              transaction.set(dataRef, payload);
            } else if (command.action === "link") {
              const [linkSnapshot, widgetSnapshot, accountSnapshot] = snapshots.slice(2, 5);
              if (!accountSnapshot.exists) throw new HttpsError("not-found", "Account non trovato.");
              if (linkSnapshot.exists || widgetSnapshot.exists) {
                throw new HttpsError("already-exists", "Credenziale gi\xE0 collegata.");
              }
              const linkPayload = {
                ...command.link,
                sharedDataId: command.sharedDataId,
                widgetId: command.widgetId,
                schemaVersion: 1,
                createdAt: now,
                updatedAt: now
              };
              transaction.set(linkRef, linkPayload);
              transaction.set(widgetRef, {
                ...command.link,
                kind: "shared-reference",
                sharedDataId: command.sharedDataId,
                linkId: command.linkId,
                schemaVersion: 1,
                createdAt: now,
                updatedAt: now
              });
              transaction.update(dataRef, { revision: decision.revision, updatedAt: now });
            } else if (command.action === "unlink") {
              const [linkSnapshot, widgetSnapshot] = snapshots.slice(2, 4);
              if (!linkSnapshot.exists || !widgetSnapshot.exists || !sharedVaultUnlinkMatches(command, linkSnapshot.data(), widgetSnapshot.data())) {
                throw new HttpsError("failed-precondition", "Collegamento non coerente.");
              }
              transaction.delete(linkRef);
              transaction.delete(widgetRef);
              transaction.update(dataRef, { revision: decision.revision, updatedAt: now });
            } else if (command.action === "delete") {
              const linksSnapshot = snapshots[2];
              if (!linksSnapshot.empty) {
                throw new HttpsError("failed-precondition", "Scollega prima tutti gli Account.");
              }
              transaction.delete(dataRef);
            }
            transaction.set(operationRef, {
              ...binding,
              ...decision,
              domain: "shared-vault",
              action: command.action,
              sharedDataId: command.sharedDataId,
              ownerUid: request.auth.uid,
              createdAt: now
            });
            transaction.set(store.collection("users").doc(request.auth.uid).collection("auditEvents").doc(command.operationId), {
              action: `shared-vault-${command.action}`,
              sharedDataId: command.sharedDataId,
              operationId: command.operationId,
              revision: decision.revision,
              createdAt: now
            });
            return decision;
          });
        }
      );
      exports3.manageAccountWidget = onCall(
        { region: "europe-west1", enforceAppCheck: true },
        async (request) => {
          if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
          requireMutationOwner(request, "expectedOwnerUid");
          let command, binding;
          try {
            command = validateAccountWidgetCommand(request.data);
            binding = createAccountWidgetBinding(command, request.auth.uid);
          } catch (error) {
            const validationCode = /^ACCOUNT_WIDGET_|^SHARED_VAULT_/.test(String(error?.message || "")) ? error.message : "ACCOUNT_WIDGET_COMMAND_INVALID";
            console.warn("[ACCOUNT_WIDGET] Comando rifiutato", { validationCode });
            throw new HttpsError(
              "invalid-argument",
              `Operazione Widget Account non valida (${validationCode}).`
            );
          }
          const store = getFirestore();
          const paths = accountWidgetPaths(request.auth.uid, command);
          const accountRef = store.doc(paths.account);
          const widgetRef = store.doc(paths.widget);
          const legacyRef = store.doc(paths.operation);
          const operationRef = store.doc(`mutationResults/${request.auth.uid}/operations/${command.operationId}`);
          return store.runTransaction(async (transaction) => {
            await assertTransactionGlobalPurgeUnlocked(transaction, store, request.auth.uid);
            const widgetsRef = store.collection(`users/${request.auth.uid}/accountWidgets`);
            const profileRef = command.data?.profileId ? store.doc(`users/${request.auth.uid}/accountWidgetProfiles/${command.data.profileId}`) : null;
            const [accountSnapshot, widgetSnapshot, operationSnapshot, legacySnapshot, widgetsSnapshot, profileSnapshot] = await Promise.all([
              transaction.get(accountRef),
              transaction.get(widgetRef),
              transaction.get(operationRef),
              transaction.get(legacyRef),
              transaction.get(widgetsRef),
              profileRef ? transaction.get(profileRef) : Promise.resolve(null)
            ]);
            if (!accountSnapshot.exists) throw new HttpsError("not-found", "Account non trovato.");
            if (widgetSnapshot.exists && !widgetBelongsToCommand(widgetSnapshot.data(), command)) {
              throw new HttpsError("failed-precondition", "Il Widget appartiene a un altro Account.");
            }
            if (operationSnapshot.exists || legacySnapshot.exists) {
              try {
                if (!operationSnapshot.exists) throw new Error("ACCOUNT_WIDGET_RESULT_UNVERIFIED");
                return verifyAccountWidgetReceipt(operationSnapshot.data(), binding);
              } catch {
                throw new HttpsError(
                  "failed-precondition",
                  "Esito operazione non verificabile.",
                  { reason: "ACCOUNT_WIDGET_RESULT_UNVERIFIED" }
                );
              }
            }
            const decision = revisionDecision({
              exists: widgetSnapshot.exists,
              currentRevision: Number(widgetSnapshot.data()?.revision || 0),
              expectedRevision: command.expectedRevision,
              previous: null,
              action: command.action
            });
            if (decision.duplicate || decision.status !== "applied") return decision;
            if (command.data?.profileId) {
              if (!profileSnapshot?.exists || profileSnapshot.data()?.category !== command.data.profileCategory) {
                throw new HttpsError("failed-precondition", "Il profilo Widget non \xE8 disponibile nella categoria richiesta.");
              }
              const duplicate = widgetsSnapshot.docs.some((snapshot) => snapshot.id !== command.widgetId && snapshot.data()?.kind === "embedded" && sameWidgetTarget(snapshot.data(), command));
              if (duplicate) throw new HttpsError(
                "already-exists",
                "Widget gi\xE0 inserito. Crea un nuovo profilo widget.",
                { reason: "WIDGET_PROFILE_ALREADY_ATTACHED" }
              );
            }
            let widgetData;
            try {
              widgetData = resolveAccountWidgetBankData(command, accountSnapshot.data(), widgetSnapshot.data());
            } catch {
              throw new HttpsError("failed-precondition", "Il conto bancario collegato al Widget non \xE8 disponibile.");
            }
            const now = FieldValue.serverTimestamp();
            if (command.action === "delete") transaction.delete(widgetRef);
            else transaction.set(widgetRef, {
              ...widgetData,
              context: command.context,
              accountId: command.accountId,
              ...command.context === "company" ? { companyId: command.companyId } : {},
              revision: decision.revision,
              createdAt: command.action === "create" ? now : widgetSnapshot.data().createdAt,
              updatedAt: now
            });
            transaction.set(operationRef, {
              ...binding,
              ...decision,
              createdAt: now
            });
            transaction.set(store.collection("users").doc(request.auth.uid).collection("auditEvents").doc(command.operationId), {
              action: `account-widget-${command.action}`,
              widgetId: command.widgetId,
              operationId: command.operationId,
              revision: decision.revision,
              createdAt: now
            });
            return decision;
          });
        }
      );
      exports3.manageWidgetProfile = onCall(
        { region: "europe-west1", enforceAppCheck: true },
        async (request) => {
          if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
          requireMutationOwner(request, "expectedOwnerUid");
          let command;
          try {
            command = validateWidgetProfileCommand(request.data);
          } catch (error) {
            throw new HttpsError("invalid-argument", `Profilo Widget non valido (${error.message || "WIDGET_PROFILE_INVALID"}).`);
          }
          const store = getFirestore();
          const paths = widgetProfilePaths(request.auth.uid, command);
          const profileRef = store.doc(paths.profile);
          const operationRef = store.doc(`mutationResults/${request.auth.uid}/operations/${command.operationId}`);
          const widgetsRef = store.collection(`users/${request.auth.uid}/accountWidgets`);
          return store.runTransaction(async (transaction) => {
            await assertTransactionGlobalPurgeUnlocked(transaction, store, request.auth.uid);
            const [profileSnapshot, operationSnapshot, widgetsSnapshot] = await Promise.all([
              transaction.get(profileRef),
              transaction.get(operationRef),
              transaction.get(widgetsRef)
            ]);
            if (operationSnapshot.exists) {
              const previous = operationSnapshot.data();
              if (previous.domain !== "widget-profile" || previous.profileId !== command.profileId || previous.action !== command.action) {
                throw new HttpsError("failed-precondition", "Esito precedente non verificabile.");
              }
              return { ...previous.result, duplicate: true };
            }
            const decision = profileRevisionDecision({
              exists: profileSnapshot.exists,
              currentRevision: Number(profileSnapshot.data()?.revision || 0),
              expectedRevision: command.expectedRevision,
              action: command.action
            });
            if (decision.status !== "applied") return decision;
            if (command.action === "delete" && widgetsSnapshot.docs.some((snapshot) => snapshot.data()?.profileId === command.profileId)) {
              throw new HttpsError("failed-precondition", "Il profilo \xE8 ancora utilizzato da uno o pi\xF9 Widget.");
            }
            const now = FieldValue.serverTimestamp();
            if (command.action === "delete") transaction.delete(profileRef);
            else transaction.set(profileRef, {
              ...command.data,
              revision: decision.revision,
              createdAt: command.action === "create" ? now : profileSnapshot.data().createdAt,
              updatedAt: now
            });
            transaction.set(operationRef, {
              domain: "widget-profile",
              profileId: command.profileId,
              action: command.action,
              result: decision,
              createdAt: now
            });
            transaction.set(store.collection("users").doc(request.auth.uid).collection("auditEvents").doc(command.operationId), {
              action: `widget-profile-${command.action}`,
              profileId: command.profileId,
              operationId: command.operationId,
              revision: decision.revision,
              createdAt: now
            });
            return decision;
          });
        }
      );
      return exports3;
    }
    module2.exports = { createReferenceCallables };
  }
});

// <stdin>
module.exports = function({ app, getAuth, getFirestore, getStorage }) {
  const exports2 = {};
  const { HttpsError } = require("firebase-functions/v2/https");
  const { FieldPath, FieldValue, Timestamp } = require("firebase-admin/firestore");
  const baseOnCall = (opt, handler) => {
    if (opt.enforceAppCheck !== true || opt.region !== "europe-west1") throw Error("Unexpected callable options");
    return handler;
  };
  const getMessaging = () => ({ send: async () => {
    return "simulated";
  } });
  const { verifiedRequestEmail, verifiedUserByEmail } = require_verified_email_identity();
  const crypto = require("crypto");
  const {
    generateRecoveryCode,
    hasRecentAuthentication,
    nextRecoveryAttemptState,
    normalizeRecoveryCode,
    recoveryAttemptId,
    recoveryCodeHash
  } = require_recovery_security();
  const { mutationDecision, validateOfflineMutation } = require_offline_sync_service();
  const { buildAcceptanceReceipt } = require_invite_acceptance_receipt();
  const { createMutationBinding, verifyMutationResult, currentMutationRevision } = require_mutation_result_binding();
  const { assertPrivateAccountWriteScope, assertPrivateAccountReferenceScope } = require_private_account_write_scope();
  const { buildRestorePreview, staleRestoreIndexes } = require_backup_restore_preview();
  const { preserveRestoreAuthority } = require_backup_restore_authority();
  const {
    privateAccountMutationDecision,
    validatePrivateAccountMutation
  } = require_private_account_mutation_service();
  const {
    accountPath,
    attachmentStoragePaths,
    isSafeAttachmentPath,
    purgeDecision,
    planProfileReferenceCleanup,
    validatePurgeCommand,
    isArchivePurgeSuspended
  } = require_archive_purge_service();
  const { isMaturityTestActor } = require_maturity_rollout_policy();
  const {
    decodeFirestoreValue,
    restoreChunkDecision,
    safeRestoreAudit,
    validateRestoreChunk
  } = require_backup_restore_service();
  const { createBackupRestoreBinding, verifyBackupRestoreReceipt } = require_backup_restore_receipt();
  const { createBackupRestoreV2Callable } = require_backup_restore_v2_callable();
  const { createArchivePurgeBinding, verifyArchivePurgeReceipt } = require_archive_purge_receipt();
  const {
    acquireGlobalPurgeLock,
    assertGlobalPurgeLockHeld,
    assertTransactionGlobalPurgeUnlocked,
    fencedUserWrite,
    createGlobalPurgeLockBinding,
    globalPurgeLockRef,
    releaseGlobalPurgeLock
  } = require_archive_purge_global_lock();
  const { assertTransactionVaultRecoveryUnlocked } = require_vault_recovery_fence();
  const { createSharedAttachmentService } = require_shared_attachment_service();
  const { createProfileDocumentAttachmentService } = require_profile_document_attachment_service();
  const {
    accountEventId,
    accountTransition,
    auditWriteDecision,
    buildAuditEvent,
    inviteRefOf,
    inviteTransition,
    invitedEventId,
    removedEventId,
    responseEventId
  } = require_audit_event_service();
  const { createRevocationAwareOnCall, revokeSessions } = require_session_revocation();
  const onCall = createRevocationAwareOnCall({ baseOnCall, getFirestore, HttpsError });
  const firestore = () => getFirestore();
  firestore.FieldValue = FieldValue;
  const admin = { auth: getAuth, firestore, messaging: getMessaging };
  exports2.manageBackupRestoreV2 = createBackupRestoreV2Callable({ onCall, getFirestore });
  const sharedAttachments = createSharedAttachmentService({
    db: getFirestore(),
    deleteField: () => FieldValue.delete(),
    HttpsError
  });
  const profileDocumentAttachments = createProfileDocumentAttachmentService({
    db: getFirestore(),
    bucket: getStorage().bucket(),
    timestamp: () => FieldValue.serverTimestamp(),
    assertUnlocked: assertTransactionGlobalPurgeUnlocked,
    HttpsError
  });
  exports2.registerSharingIdentity = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    (request) => sharedAttachments.register(request)
  );
  exports2.publishSharedAttachmentEnvelopes = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    (request) => sharedAttachments.publish(request)
  );
  exports2.uploadProfileDocumentAttachment = onCall(
    { region: "europe-west1", enforceAppCheck: true, timeoutSeconds: 120, memory: "512MiB" },
    (request) => profileDocumentAttachments.upload(request)
  );
  exports2.removeProfileDocumentAttachment = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    (request) => profileDocumentAttachments.remove(request)
  );
  function verifiedMutationRetry(resultSnapshot, legacySnapshot, binding) {
    if (resultSnapshot.exists) {
      try {
        return verifyMutationResult(resultSnapshot.data(), binding);
      } catch (error) {
        if (error.code === "OPERATION_BINDING_MISMATCH") {
          throw new HttpsError("already-exists", "Identificatore operazione gi\xE0 utilizzato.");
        }
        throw new HttpsError("failed-precondition", "Esito operazione non verificabile.");
      }
    }
    if (legacySnapshot.exists) throw new HttpsError(
      "failed-precondition",
      "Esito precedente da verificare prima di riprovare.",
      { reason: "LEGACY_MUTATION_RESULT_UNVERIFIED" }
    );
    return null;
  }
  function verifiedCurrentRevision(recordSnapshot) {
    try {
      return currentMutationRevision(recordSnapshot.data());
    } catch {
      throw new HttpsError("failed-precondition", "Revisione record non valida.");
    }
  }
  function requireMutationOwner(request, field = "uid") {
    if (typeof request.data?.[field] !== "string" || request.data[field] !== request.auth.uid) {
      throw new HttpsError("failed-precondition", "La sessione della modifica \xE8 cambiata. Riapri il modulo.", {
        reason: "MUTATION_OWNER_MISMATCH"
      });
    }
  }
  exports2.applyOfflineMutation = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    async (request) => {
      if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
      requireMutationOwner(request);
      let operation;
      try {
        operation = validateOfflineMutation(request.data);
      } catch {
        throw new HttpsError("invalid-argument", "Operazione offline non valida.");
      }
      const store = getFirestore();
      const userRef = store.collection("users").doc(request.auth.uid);
      const recordRef = userRef.collection("syncRecords").doc(operation.recordId);
      const resultRef = store.collection("mutationResults").doc(request.auth.uid).collection("operations").doc(operation.operationId);
      const legacyRef = userRef.collection("operationResults").doc(operation.operationId);
      const binding = createMutationBinding({ uid: request.auth.uid, domain: "offline-sync", operation });
      return store.runTransaction(async (transaction) => {
        await assertTransactionGlobalPurgeUnlocked(transaction, store, request.auth.uid);
        const [recordSnapshot, resultSnapshot, legacySnapshot] = await Promise.all([
          transaction.get(recordRef),
          transaction.get(resultRef),
          transaction.get(legacyRef)
        ]);
        const previous = verifiedMutationRetry(resultSnapshot, legacySnapshot, binding);
        const currentRevision = verifiedCurrentRevision(recordSnapshot);
        const decision = mutationDecision(
          currentRevision,
          operation,
          previous
        );
        if (decision.duplicate) return decision;
        if (decision.status === "applied") {
          transaction.set(recordRef, {
            schemaVersion: 1,
            revision: decision.revision,
            encryptedPayload: operation.encryptedPayload,
            lastOperationId: operation.operationId,
            updatedAt: FieldValue.serverTimestamp()
          }, { merge: true });
        }
        transaction.set(resultRef, {
          ...decision,
          ...binding,
          createdAt: FieldValue.serverTimestamp()
        });
        return decision;
      });
    }
  );
  exports2.applyPrivateAccountMutation = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    async (request) => {
      if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
      requireMutationOwner(request);
      let operation;
      try {
        operation = validatePrivateAccountMutation(request.data);
      } catch {
        throw new HttpsError("invalid-argument", "Account privato offline non valido.");
      }
      const store = getFirestore();
      const userRef = store.collection("users").doc(request.auth.uid);
      const recordRef = userRef.collection("accounts").doc(operation.recordId);
      const resultRef = store.collection("mutationResults").doc(request.auth.uid).collection("operations").doc(operation.operationId);
      const legacyRef = userRef.collection("operationResults").doc(operation.operationId);
      const binding = createMutationBinding({ uid: request.auth.uid, domain: "private-account", operation });
      return store.runTransaction(async (transaction) => {
        await assertTransactionGlobalPurgeUnlocked(transaction, store, request.auth.uid);
        const [recordSnapshot, resultSnapshot, legacySnapshot] = await Promise.all([
          transaction.get(recordRef),
          transaction.get(resultRef),
          transaction.get(legacyRef)
        ]);
        const previous = verifiedMutationRetry(resultSnapshot, legacySnapshot, binding);
        if (previous) return { ...previous, duplicate: true };
        const [profileSnapshot, companiesSnapshot] = await Promise.all([
          transaction.get(userRef),
          transaction.get(userRef.collection("aziende"))
        ]);
        try {
          if (recordSnapshot.exists) assertPrivateAccountWriteScope({ uid: request.auth.uid, record: recordSnapshot.data() });
          assertPrivateAccountReferenceScope({
            recordId: operation.recordId,
            record: recordSnapshot.exists ? recordSnapshot.data() : null,
            profile: profileSnapshot.exists ? profileSnapshot.data() : {},
            companies: companiesSnapshot.docs.map((snapshot) => snapshot.data())
          });
        } catch {
          throw new HttpsError(
            "failed-precondition",
            "Questo Account richiede il percorso di modifica completo.",
            { reason: "PRIVATE_ACCOUNT_SCOPE_UNSUPPORTED" }
          );
        }
        const result = privateAccountMutationDecision({
          exists: recordSnapshot.exists,
          currentRevision: verifiedCurrentRevision(recordSnapshot),
          expectedRevision: operation.expectedRevision,
          previous
        });
        if (result.duplicate || result.status === "conflict") return result;
        transaction.set(recordRef, {
          ...operation.record,
          schemaVersion: 1,
          revision: result.revision,
          updatedAt: FieldValue.serverTimestamp()
        }, { merge: recordSnapshot.exists });
        transaction.set(resultRef, {
          ...result,
          ...binding,
          createdAt: FieldValue.serverTimestamp()
        });
        return result;
      });
    }
  );
  exports2.manageSharedVaultData = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    (request) => require_reference_callables().createReferenceCallables({
      onCall: (_options, handler) => handler,
      getFirestore,
      FieldValue,
      HttpsError,
      requireMutationOwner
    }).manageSharedVaultData(request)
  );
  exports2.manageAccountWidget = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    (request) => require_reference_callables().createReferenceCallables({
      onCall: (_options, handler) => handler,
      getFirestore,
      FieldValue,
      HttpsError,
      requireMutationOwner
    }).manageAccountWidget(request)
  );
  exports2.manageWidgetProfile = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    (request) => require_reference_callables().createReferenceCallables({
      onCall: (_options, handler) => handler,
      getFirestore,
      FieldValue,
      HttpsError,
      requireMutationOwner
    }).manageWidgetProfile(request)
  );
  exports2.purgeArchivedAccount = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    async (request) => {
      if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
      requireMutationOwner(request, "expectedOwnerUid");
      if (isArchivePurgeSuspended() && !isMaturityTestActor(request.auth)) {
        throw new HttpsError(
          "failed-precondition",
          "Eliminazione definitiva temporaneamente sospesa per sicurezza. Archivio e ripristino restano disponibili.",
          { reason: "ARCHIVE_PURGE_TEMPORARILY_SUSPENDED" }
        );
      }
      let command;
      try {
        command = validatePurgeCommand(request.data);
      } catch {
        throw new HttpsError("invalid-argument", "Comando di eliminazione non valido.");
      }
      if (!command.confirmation) throw new HttpsError("failed-precondition", "Conferma eliminazione mancante.");
      const ownerUid = request.auth.uid;
      let binding;
      try {
        binding = createArchivePurgeBinding({ uid: ownerUid, command });
      } catch {
        throw new HttpsError("invalid-argument", "Comando di eliminazione non verificabile.");
      }
      let lockBinding;
      try {
        lockBinding = createGlobalPurgeLockBinding({ uid: ownerUid, command });
      } catch {
        throw new HttpsError("invalid-argument", "Blocco globale della cancellazione non verificabile.");
      }
      const verifyReceipt = (snapshot) => {
        try {
          return verifyArchivePurgeReceipt(snapshot.exists ? snapshot.data() : null, binding);
        } catch {
          throw new HttpsError(
            "failed-precondition",
            "Esito della cancellazione non verificabile.",
            { reason: "ARCHIVE_RESULT_UNVERIFIED" }
          );
        }
      };
      const store = getFirestore();
      const userRef = store.collection("users").doc(ownerUid);
      const recordRef = store.doc(accountPath(ownerUid, command));
      const operationRef = store.collection("mutationResults").doc(ownerUid).collection("operations").doc(command.operationId);
      const legacyRef = userRef.collection("archiveOperations").doc(command.operationId);
      const lockRef = globalPurgeLockRef(store, ownerUid);
      const planCascadeCleanup = ({ widgetsSnapshot, sharedDataSnapshot, linksSnapshot, invitesSnapshot }) => {
        const matchesAccount = (value) => value && typeof value === "object" && !Array.isArray(value) && value.accountId === command.accountId && (command.context === "private" ? !value.companyId : value.companyId === command.companyId);
        const widgets = widgetsSnapshot.docs.filter((snapshot) => matchesAccount(snapshot.data()));
        const sharedData = sharedDataSnapshot.docs.filter((snapshot) => matchesAccount(snapshot.data()));
        const sharedDataIds = new Set(sharedData.map((snapshot) => snapshot.id));
        const links = linksSnapshot.docs.filter((snapshot) => {
          const value = snapshot.data();
          return matchesAccount(value) || typeof value?.sharedDataId === "string" && sharedDataIds.has(value.sharedDataId);
        });
        const invites = invitesSnapshot.docs.filter((snapshot) => {
          const value = snapshot.data();
          return value?.ownerId === ownerUid && matchesAccount(value);
        });
        const references = [...widgets, ...sharedData, ...links, ...invites].map((snapshot) => snapshot.ref);
        if (references.length > 440) {
          throw new HttpsError(
            "failed-precondition",
            "Pulizia delle condivisioni troppo estesa.",
            { reason: "ARCHIVE_PURGE_CASCADE_LIMIT" }
          );
        }
        return references;
      };
      const readCascadeSnapshots = (transaction) => Promise.all([
        transaction.get(userRef.collection("accountWidgets")),
        transaction.get(userRef.collection("sharedVaultData")),
        transaction.get(userRef.collection("sharedVaultLinks")),
        transaction.get(store.collection("invites").where("ownerId", "==", ownerUid))
      ]).then(([widgetsSnapshot, sharedDataSnapshot, linksSnapshot, invitesSnapshot]) => ({ widgetsSnapshot, sharedDataSnapshot, linksSnapshot, invitesSnapshot }));
      const planReferenceCleanup = (profileSnapshot, companiesSnapshot) => {
        const cleanup = [];
        const plan = (snapshot, reference, company) => {
          if (!snapshot.exists) return;
          const patch = planProfileReferenceCleanup(snapshot.data(), command, { company });
          if (Object.keys(patch).length) cleanup.push({ reference, patch });
        };
        try {
          plan(profileSnapshot, userRef, false);
          for (const company of companiesSnapshot.docs) plan(company, company.ref, true);
        } catch {
          throw new HttpsError("failed-precondition", "Riferimenti non verificabili: eliminazione interrotta.");
        }
        if (cleanup.length > 450) throw new HttpsError("failed-precondition", "Pulizia riferimenti troppo estesa.");
        return cleanup;
      };
      const preparation = await store.runTransaction(async (transaction) => {
        await assertTransactionVaultRecoveryUnlocked(transaction, store, ownerUid);
        const [recordSnapshot, operationSnapshot, legacySnapshot, lockSnapshot] = await Promise.all([
          transaction.get(recordRef),
          transaction.get(operationRef),
          transaction.get(legacyRef),
          transaction.get(lockRef)
        ]);
        const previous = operationSnapshot.exists ? verifyReceipt(operationSnapshot) : null;
        if (!previous && legacySnapshot.exists) {
          throw new HttpsError(
            "failed-precondition",
            "La precedente cancellazione richiede una verifica.",
            { reason: "LEGACY_ARCHIVE_RESULT_UNVERIFIED" }
          );
        }
        const decision = purgeDecision({
          record: recordSnapshot.exists ? recordSnapshot.data() : null,
          expectedRevision: command.expectedRevision,
          confirmed: command.confirmation,
          previous
        });
        if (decision.duplicate || !["ready", "resume"].includes(decision.status)) return decision;
        const [profileSnapshot, companiesSnapshot] = await Promise.all([
          transaction.get(userRef),
          transaction.get(userRef.collection("aziende"))
        ]);
        planReferenceCleanup(profileSnapshot, companiesSnapshot);
        planCascadeCleanup(await readCascadeSnapshots(transaction));
        const lock = acquireGlobalPurgeLock(lockSnapshot.exists ? lockSnapshot.data() : null, lockBinding);
        if (!lock.duplicate) transaction.set(lockRef, {
          ...lock.record,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp()
        });
        if (decision.status === "resume") return decision;
        transaction.set(operationRef, {
          ...binding,
          status: "processing",
          ...previous ? {} : { createdAt: FieldValue.serverTimestamp() },
          updatedAt: FieldValue.serverTimestamp()
        }, { merge: true });
        return decision;
      });
      if (preparation.duplicate) return preparation;
      if (!["ready", "resume"].includes(preparation.status)) {
        throw new HttpsError("failed-precondition", `Eliminazione non consentita: ${preparation.status}.`);
      }
      const attachments = await recordRef.collection("attachments").get();
      const storagePaths = attachments.docs.flatMap((snapshot) => attachmentStoragePaths(snapshot.data()));
      if (storagePaths.some((path) => !isSafeAttachmentPath(ownerUid, command, path))) {
        throw new HttpsError("failed-precondition", "Percorso allegato non sicuro: eliminazione interrotta.");
      }
      const bucket = getStorage().bucket();
      await Promise.all(storagePaths.map((path) => bucket.file(path).delete({ ignoreNotFound: true })));
      await store.recursiveDelete(recordRef);
      return store.runTransaction(async (transaction) => {
        const [profileSnapshot, companiesSnapshot, receiptSnapshot, currentRecordSnapshot, lockSnapshot, cascadeSnapshots] = await Promise.all([
          transaction.get(userRef),
          transaction.get(userRef.collection("aziende")),
          transaction.get(operationRef),
          transaction.get(recordRef),
          transaction.get(lockRef),
          readCascadeSnapshots(transaction)
        ]);
        const receipt = verifyReceipt(receiptSnapshot);
        if (receipt.status === "purged") {
          releaseGlobalPurgeLock(lockSnapshot.exists ? lockSnapshot.data() : null, lockBinding);
          return receipt;
        }
        assertGlobalPurgeLockHeld(lockSnapshot.exists ? lockSnapshot.data() : null, lockBinding);
        if (currentRecordSnapshot.exists) {
          throw new HttpsError(
            "failed-precondition",
            "Account ricreato: pulizia riferimenti interrotta.",
            { reason: "ARCHIVE_PURGE_ACCOUNT_RECREATED" }
          );
        }
        const cleanup = planReferenceCleanup(profileSnapshot, companiesSnapshot);
        const cascade = planCascadeCleanup(cascadeSnapshots);
        if (cleanup.length + cascade.length > 445) {
          throw new HttpsError(
            "failed-precondition",
            "Pulizia complessiva troppo estesa.",
            { reason: "ARCHIVE_PURGE_CASCADE_LIMIT" }
          );
        }
        for (const { reference, patch } of cleanup) transaction.update(reference, patch);
        for (const reference of cascade) transaction.delete(reference);
        transaction.set(operationRef, { status: "purged", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
        transaction.set(lockRef, {
          ...releaseGlobalPurgeLock(lockSnapshot.data(), lockBinding).record,
          releasedAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp()
        }, { merge: true });
        transaction.set(userRef.collection("auditEvents").doc(command.operationId), {
          action: "account-purged",
          actorUid: ownerUid,
          accountId: command.accountId,
          context: command.context,
          at: FieldValue.serverTimestamp()
        });
        return { status: "purged", duplicate: false };
      });
    }
  );
  exports2.restoreBackupChunk = onCall(
    { region: "europe-west1", enforceAppCheck: true, timeoutSeconds: 120, memory: "512MiB" },
    async (request) => {
      if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
      let command;
      try {
        command = validateRestoreChunk(request.data, request.auth.uid);
      } catch (error) {
        if (error.code === "BACKUP_SECURITY_SETTINGS_EXCLUDED") {
          throw new HttpsError(
            "failed-precondition",
            "Le impostazioni di sicurezza del backup sono escluse: quelle attuali vengono mantenute.",
            { reason: "BACKUP_SECURITY_SETTINGS_EXCLUDED" }
          );
        }
        if (error.code === "BACKUP_OWNER_MISMATCH") {
          throw new HttpsError("failed-precondition", "La sessione del ripristino \xE8 cambiata. Riapri il backup.", {
            reason: "BACKUP_OWNER_MISMATCH"
          });
        }
        throw new HttpsError("invalid-argument", "Chunk di ripristino non valido.");
      }
      const store = getFirestore();
      const userRef = store.collection("users").doc(request.auth.uid);
      const operationRef = store.collection("mutationResults").doc(request.auth.uid).collection("operations").doc(command.operationId);
      const legacyRef = userRef.collection("backupRestoreOperations").doc(command.operationId);
      const binding = command.mode === "apply" ? createBackupRestoreBinding({ uid: request.auth.uid, command }) : null;
      return store.runTransaction(async (transaction) => {
        await assertTransactionGlobalPurgeUnlocked(transaction, store, request.auth.uid);
        const references = command.records.map((record) => store.doc(record.path));
        const [previous, legacy, ...snapshots] = await Promise.all([
          transaction.get(operationRef),
          transaction.get(legacyRef),
          ...references.map((reference) => transaction.get(reference))
        ]);
        if (command.mode === "apply") {
          if (previous.exists) {
            try {
              return verifyBackupRestoreReceipt(previous.data(), binding);
            } catch {
              throw new HttpsError(
                "failed-precondition",
                "Esito del ripristino non compatibile con la richiesta.",
                { reason: "BACKUP_RESULT_UNVERIFIED" }
              );
            }
          }
          if (legacy.exists) {
            throw new HttpsError(
              "failed-precondition",
              "Il precedente ripristino richiede una verifica.",
              { reason: "LEGACY_BACKUP_RESULT_UNVERIFIED" }
            );
          }
        }
        const collisions = snapshots.map((snapshot, index) => snapshot.exists ? command.records[index].path : null).filter(Boolean);
        const decision = restoreChunkDecision({
          previous: null,
          collisions,
          overwriteExisting: command.mode === "apply" && command.overwriteExisting && command.overwriteConfirmed
        });
        if (command.mode === "preview") return { ...decision, ...buildRestorePreview(command.records, snapshots) };
        if (!command.confirmed) throw new HttpsError("failed-precondition", "Conferma ripristino mancante.");
        const staleIndexes = staleRestoreIndexes(command.records, snapshots);
        if (staleIndexes.length) return { status: "stale-preview", duplicate: false, staleCount: staleIndexes.length, staleIndexes };
        if (decision.status !== "ready") return decision;
        command.records.forEach((record, index) => {
          const data = decodeFirestoreValue(record.data, {
            timestamp: (seconds, nanoseconds) => new Timestamp(seconds, nanoseconds),
            bytes: (value) => Buffer.from(value)
          });
          transaction.set(
            references[index],
            preserveRestoreAuthority(
              record.path,
              data,
              snapshots[index].exists ? snapshots[index].data() : null
            ),
            { merge: record.path === `users/${request.auth.uid}` }
          );
        });
        const result = { status: "applied", duplicate: false, recordCount: command.records.length };
        transaction.set(operationRef, {
          ...result,
          ...binding,
          appliedAt: FieldValue.serverTimestamp()
        });
        transaction.set(userRef.collection("auditEvents").doc(command.operationId), {
          ...safeRestoreAudit({
            uid: request.auth.uid,
            operationId: command.operationId,
            backupId: command.backupId,
            chunkIndex: command.chunkIndex,
            recordCount: command.records.length
          }),
          at: FieldValue.serverTimestamp()
        });
        return result;
      });
    }
  );
  exports2.createMfaRecoveryCodes = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    async (request) => {
      if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
      if (!hasRecentAuthentication(request.auth.token)) {
        throw new HttpsError("failed-precondition", "Accedi nuovamente prima di generare i codici.");
      }
      const user = await admin.auth().getUser(request.auth.uid);
      const hasTotp = user.multiFactor?.enrolledFactors?.some((factor) => factor.factorId === "totp");
      if (!hasTotp) throw new HttpsError("failed-precondition", "Attiva prima la 2FA Authenticator.");
      const codes = Array.from({ length: 10 }, generateRecoveryCode);
      await admin.firestore().collection("mfaRecovery").doc(user.uid).set({
        codeHashes: codes.map(recoveryCodeHash),
        remaining: codes.length,
        version: 1,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      return { codes };
    }
  );
  function sanitizeEmail(email) {
    return String(email || "").toLowerCase().replace(/[^a-zA-Z0-9]/g, "_") || "unknown_guest";
  }
  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }
  function deadlineRecipients(scadenza) {
    const source = Array.isArray(scadenza.recipients) && scadenza.recipients.length ? scadenza.recipients : [scadenza.email1, scadenza.email2].filter(Boolean).map((email) => ({ email, sendEmail: true, sendPush: false }));
    const unique = /* @__PURE__ */ new Map();
    for (const item of source) {
      const email = normalizeEmail(item?.email || item?.address || item);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) continue;
      const previous = unique.get(email);
      unique.set(email, {
        email,
        displayName: String(item?.displayName || item?.name || previous?.displayName || "").trim().slice(0, 120),
        sendEmail: previous?.sendEmail === true || item?.sendEmail !== false,
        sendPush: previous?.sendPush === true || item?.sendPush === true,
        canManage: previous?.canManage === true || item?.canManage === true
      });
    }
    return [...unique.values()];
  }
  async function activePushDevices(db, uid, scope = "deadlines") {
    const snap = await db.collection("users").doc(uid).collection("pushDevices").where("enabled", "==", true).get();
    return snap.docs.filter((item) => {
      const data = item.data();
      const scopes = Array.isArray(data.notificationScopes) ? data.notificationScopes : [data.notificationScope];
      return scopes.includes(scope) && data.token;
    });
  }
  exports2.sendDeadlinePushTest = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    async (request) => {
      if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
      const deviceId = String(request.data?.deviceId || "");
      if (!/^[a-f0-9-]{36}$/i.test(deviceId)) throw new HttpsError("invalid-argument", "Dispositivo non valido.");
      const db = admin.firestore();
      const deviceRef = db.collection("users").doc(request.auth.uid).collection("pushDevices").doc(deviceId);
      const device = await deviceRef.get();
      const deviceData = device.data() || {};
      const scopes = Array.isArray(deviceData.notificationScopes) ? deviceData.notificationScopes : [deviceData.notificationScope];
      if (!device.exists || !deviceData.enabled || !deviceData.token || !scopes.includes("deadlines")) {
        throw new HttpsError("failed-precondition", "Notifiche non attive su questo dispositivo.");
      }
      const now = Date.now();
      const lastTest = deviceData.lastTestAt?.toMillis?.() || 0;
      if (now - lastTest < 6e4) {
        return { ok: false, cooldownSeconds: Math.ceil((6e4 - (now - lastTest)) / 1e3) };
      }
      await fencedUserWrite(db, [request.auth.uid], (transaction) => transaction.set(deviceRef, { lastTestAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true }));
      const deadlineId = "";
      const text = {
        title: "Codici & Password",
        body: "Notifica di prova ricevuta correttamente"
      };
      try {
        await admin.messaging().send({
          token: deviceData.token,
          data: {
            eventType: "deadline",
            deadlineId,
            title: text.title,
            body: text.body,
            deliveryTag: `deadline-test-${deviceId}-${now}`
          },
          webpush: { headers: { TTL: "300", Urgency: "high" } }
        });
        return { ok: true, simulated: true, opensDeadline: false };
      } catch (error) {
        if (/^(RECOVERY_FENCE_|PURGE_LOCK_)/.test(String(error?.code || error?.message))) throw error;
        console.error("[PUSH TEST FAILED]", error.code || error.message);
        const invalid = ["messaging/registration-token-not-registered", "messaging/invalid-registration-token"].includes(error.code);
        if (invalid) {
          await db.runTransaction(async (transaction) => {
            await assertTransactionGlobalPurgeUnlocked(transaction, db, request.auth.uid);
            const current = await transaction.get(deviceRef);
            if (!current.exists) return;
            const patch = { lastTestAt: admin.firestore.FieldValue.delete() };
            if (current.data().token === deviceData.token) Object.assign(patch, {
              enabled: false,
              status: "invalid",
              invalidatedAt: admin.firestore.FieldValue.serverTimestamp()
            });
            transaction.set(deviceRef, patch, { merge: true });
          });
          throw new HttpsError(
            "failed-precondition",
            "La registrazione Push del dispositivo non \xE8 pi\xF9 valida. La sto rinnovando: riprova tra pochi secondi.",
            { reason: "push-token-invalid" }
          );
        }
        throw new HttpsError("internal", "Invio della notifica di prova non riuscito.");
      }
    }
  );
  function validFutureIsoDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const candidate = /* @__PURE__ */ new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(candidate.getTime()) || candidate.toISOString().slice(0, 10) !== value) return false;
    const today = /* @__PURE__ */ new Date();
    today.setUTCHours(0, 0, 0, 0);
    return candidate >= today;
  }
  async function notifyDeadlineOwner(db, ownerUid, deadlineId, title, body) {
    const devices = await activePushDevices(db, ownerUid, "deadlines");
    await Promise.allSettled(devices.map((device) => admin.messaging().send({
      token: device.data().token,
      data: {
        eventType: "deadline",
        deadlineId,
        title,
        body,
        deliveryTag: `managed-${deadlineId}-${Date.now()}-${device.id}`
      },
      webpush: { headers: { TTL: "86400", Urgency: "high" } }
    })));
  }
  exports2.manageReceivedDeadline = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    async (request) => {
      if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
      requireMutationOwner(request, "expectedOwnerUid");
      const shareId = String(request.data?.receivedDeadlineId || "");
      const action = String(request.data?.action || "");
      const nextDueDate = String(request.data?.nextDueDate || "");
      if (!/^[a-f0-9]{40}$/.test(shareId) || !["complete", "renew"].includes(action)) {
        throw new HttpsError("invalid-argument", "Operazione sulla scadenza non valida.");
      }
      if (action === "renew" && !validFutureIsoDate(nextDueDate)) {
        throw new HttpsError("invalid-argument", "Inserisci una prossima data valida, da oggi in avanti.");
      }
      const recipientUid = request.auth.uid;
      const recipientEmail = verifiedRequestEmail(request, HttpsError);
      const db = admin.firestore();
      const receivedRef = db.collection("users").doc(recipientUid).collection("receivedDeadlines").doc(shareId);
      let ownerUid;
      let deadlineId;
      let deadlineLabel;
      await db.runTransaction(async (transaction) => {
        const received = await transaction.get(receivedRef);
        if (!received.exists) throw new HttpsError("not-found", "Scadenza ricevuta non trovata.");
        const shared = received.data();
        if (shared.permission !== "manage" || normalizeEmail(shared.recipientEmail) !== recipientEmail) {
          throw new HttpsError("permission-denied", "Non puoi gestire questa scadenza.");
        }
        ownerUid = String(shared.ownerUid || "");
        deadlineId = String(shared.sourceDeadlineId || "");
        const sourceRef = db.collection("users").doc(ownerUid).collection("scadenze").doc(deadlineId);
        await assertTransactionGlobalPurgeUnlocked(transaction, db, recipientUid);
        await assertTransactionGlobalPurgeUnlocked(transaction, db, ownerUid);
        const sourceSnapshot = await transaction.get(sourceRef);
        if (!sourceSnapshot.exists) throw new HttpsError("not-found", "La scadenza originale non esiste pi\xF9.");
        const source = sourceSnapshot.data();
        const stillAuthorized = deadlineRecipients(source).some((recipient) => recipient.email === recipientEmail && recipient.canManage);
        if (!stillAuthorized) throw new HttpsError("permission-denied", "Il permesso di gestione \xE8 stato revocato.");
        deadlineLabel = String(source.type || source.templateText || "la scadenza").slice(0, 120);
        const actor = {
          uid: recipientUid,
          email: recipientEmail,
          name: String(request.auth.token.name || shared.recipientEmail || "Destinatario").slice(0, 120)
        };
        const sourceUpdate = {
          completed: action === "complete",
          lastManagedBy: actor,
          lastManagedAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };
        const receivedUpdate = {
          completed: action === "complete",
          managedAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };
        if (action === "renew") {
          sourceUpdate.dueDate = nextDueDate;
          receivedUpdate.dueDate = nextDueDate;
        }
        transaction.update(sourceRef, sourceUpdate);
        transaction.update(receivedRef, receivedUpdate);
      });
      const actorName = String(request.auth.token.name || recipientEmail || "Il destinatario").slice(0, 120);
      const formattedDate = action === "renew" ? (/* @__PURE__ */ new Date(`${nextDueDate}T00:00:00Z`)).toLocaleDateString("it-IT") : "";
      const body = action === "renew" ? `${actorName} ha aggiornato ${deadlineLabel} al ${formattedDate}.` : `${actorName} ha segnato ${deadlineLabel} come gestita.`;
      await notifyDeadlineOwner(db, ownerUid, deadlineId, "Scadenza condivisa aggiornata", body);
      return { ok: true, action, dueDate: nextDueDate || null };
    }
  );
  exports2.respondToInvitation = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    async (request) => {
      if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
      const inviteId = String(request.data?.inviteId || "");
      const status = String(request.data?.status || "");
      if (!inviteId || !["accepted", "rejected"].includes(status)) {
        throw new HttpsError("invalid-argument", "Risposta invito non valida.");
      }
      const uid = request.auth.uid;
      const email = verifiedRequestEmail(request, HttpsError);
      const firestore2 = admin.firestore();
      const inviteRef = firestore2.collection("invites").doc(inviteId);
      const responseRef = crypto.randomUUID();
      const acceptanceNonce = crypto.randomUUID();
      const auditOutcome = await firestore2.runTransaction(async (transaction) => {
        let auditSkipCode = null;
        const inviteSnap = await transaction.get(inviteRef);
        if (!inviteSnap.exists) throw new HttpsError("not-found", "Invito non trovato.");
        const invite = inviteSnap.data();
        const leavingAcceptedShare = status === "rejected" && invite.status === "accepted" && invite.guestUid === uid;
        if (invite.status !== "pending" && !leavingAcceptedShare) {
          throw new HttpsError("failed-precondition", "Invito gi\xE0 elaborato.");
        }
        if (String(invite.recipientEmail || "").toLowerCase().trim() !== email) {
          throw new HttpsError("permission-denied", "Non sei il destinatario dell'invito.");
        }
        await assertTransactionGlobalPurgeUnlocked(transaction, firestore2, invite.ownerId);
        await assertTransactionGlobalPurgeUnlocked(transaction, firestore2, uid);
        const accountPath2 = invite.aziendaId ? `users/${invite.ownerId}/aziende/${invite.aziendaId}/accounts/${invite.accountId}` : `users/${invite.ownerId}/accounts/${invite.accountId}`;
        const accountRef = firestore2.doc(accountPath2);
        const accountSnap = await transaction.get(accountRef);
        if (!accountSnap.exists) throw new HttpsError("not-found", "Account condiviso non trovato.");
        const account = accountSnap.data();
        if (account.isArchived === true) {
          throw new HttpsError(
            "failed-precondition",
            "Account nell'Archivio: l'invito resta in attesa finch\xE9 l'Account \xE8 sospeso.",
            { reason: "ACCOUNT_ARCHIVED" }
          );
        }
        const cycleOf = (value) => value === void 0 ? 0 : Number.isSafeInteger(value) && value >= 0 ? value : null;
        const inviteCycle = cycleOf(invite.cycle);
        const accountCycle = cycleOf(account.sharingCycle);
        if (inviteCycle === null || accountCycle === null || inviteCycle !== accountCycle) {
          throw new HttpsError(
            "failed-precondition",
            "Invito non pi\xF9 valido: l'Account \xE8 cambiato. Serve un nuovo invito.",
            { reason: "INVITE_CYCLE_STALE" }
          );
        }
        const sharedWith = { ...account.sharedWith || {} };
        const guestKey = sanitizeEmail(email);
        const guest = sharedWith[guestKey];
        if (!guest || String(guest.email || "").toLowerCase().trim() !== email) {
          throw new HttpsError("permission-denied", "Destinatario non presente nella condivisione.");
        }
        sharedWith[guestKey] = { ...guest, status, uid: status === "accepted" ? uid : null };
        const acceptedGuests = Object.values(sharedWith).filter((item) => item?.status === "accepted" && item?.uid);
        const sharedWithUids = [...new Set(acceptedGuests.map((item) => item.uid))];
        const sharedWithEmailByUid = Object.fromEntries(acceptedGuests.filter((item) => normalizeEmail(item.email)).map((item) => [item.uid, normalizeEmail(item.email)]));
        const hasActive = Object.values(sharedWith).some((item) => ["pending", "accepted"].includes(item?.status));
        let auditBase = null;
        try {
          auditBase = inviteRefOf(invite);
        } catch {
          auditBase = null;
        }
        const auditLegacy = auditBase === null;
        if (auditLegacy) auditBase = responseRef;
        let auditPlan = null;
        try {
          const auditFields = {
            actorUid: invite.ownerId,
            accountId: invite.accountId,
            context: invite.aziendaId || "privato",
            cycle: inviteCycle,
            guestKnown: status === "accepted"
          };
          if (status === "accepted") auditFields.guestUid = uid;
          const auditId = responseEventId(auditBase, status);
          auditPlan = {
            id: auditId,
            path: `users/${invite.ownerId}/auditEvents/${auditId}`,
            payload: buildAuditEvent(`invite-${status}`, auditFields)
          };
        } catch (error) {
          auditPlan = null;
          auditSkipCode = String(error && error.code || "AUDIT_EVENT_INVALID");
        }
        let auditWrite = false;
        if (auditPlan) {
          const auditSnapshot = await transaction.get(firestore2.doc(auditPlan.path));
          try {
            auditWrite = auditWriteDecision(auditSnapshot.exists === true, auditPlan).write;
          } catch (error) {
            auditWrite = false;
            auditSkipCode = String(error && error.code || "AUDIT_DECISION_INVALID");
          }
        }
        transaction.update(accountRef, {
          sharedWith,
          sharedWithUids,
          sharedWithEmailByUid,
          acceptedCount: acceptedGuests.length,
          visibility: hasActive ? "shared" : "private",
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        });
        const invitePatch = {
          status,
          guestUid: status === "accepted" ? uid : null,
          respondedAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        if (auditLegacy) invitePatch.responseAuditRef = responseRef;
        invitePatch.acceptanceReceipt = FieldValue.delete();
        if (status === "accepted") {
          try {
            invitePatch.acceptanceReceipt = buildAcceptanceReceipt({
              nonce: acceptanceNonce,
              guestUid: uid,
              ownerUid: invite.ownerId,
              accountId: invite.accountId,
              kind: invite.aziendaId ? "company" : "private",
              companyId: invite.aziendaId || null,
              cycle: inviteCycle
            });
          } catch {
          }
        }
        transaction.update(inviteRef, invitePatch);
        if (auditPlan && auditWrite) {
          transaction.set(firestore2.doc(auditPlan.path), {
            ...auditPlan.payload,
            at: FieldValue.serverTimestamp()
          });
        }
        return { auditSkipCode };
      });
      if (auditOutcome.auditSkipCode) {
        console.warn("[AUDIT] evento saltato", {
          code: auditOutcome.auditSkipCode,
          action: `invite-${status}`,
          correlationId: responseRef
        });
      }
      return { ok: true, status };
    }
  );
  function contactMatchesDeadline(deadline, contactId, email) {
    const recipients = Array.isArray(deadline.recipients) ? deadline.recipients : [];
    if (recipients.some((item) => String(item?.contactId || "") === contactId || normalizeEmail(item?.email || item?.address) === email)) return true;
    const legacy = [deadline.email1, deadline.email2, ...Array.isArray(deadline.emails) ? deadline.emails : []];
    return legacy.some((item) => normalizeEmail(typeof item === "object" ? item?.address : item) === email);
  }
  function contactMatchesShare(account, email) {
    if (Object.values(account.sharedWith || {}).some((item) => normalizeEmail(item?.email) === email)) return true;
    if (Array.isArray(account.sharedWithEmails) && account.sharedWithEmails.some((item) => normalizeEmail(item) === email)) return true;
    return normalizeEmail(account.recipientEmail) === email;
  }
  exports2.deleteContactIfUnused = onCall(
    { region: "europe-west1", enforceAppCheck: true },
    async (request) => {
      if (!request.auth) throw new HttpsError("unauthenticated", "Accesso richiesto.");
      const contactId = String(request.data?.contactId || "").trim();
      if (!/^[A-Za-z0-9_-]{1,160}$/.test(contactId)) throw new HttpsError("invalid-argument", "Destinatario non valido.");
      const uid = request.auth.uid;
      const store = admin.firestore();
      const contactRef = store.collection("users").doc(uid).collection("contacts").doc(contactId);
      const contactSnap = await contactRef.get();
      if (!contactSnap.exists) throw new HttpsError("not-found", "Destinatario non trovato.");
      const email = normalizeEmail(contactSnap.data().emailNormalized || contactSnap.data().email);
      if (!email) throw new HttpsError("failed-precondition", "Il destinatario non possiede un'email valida.");
      const usage = { deadlines: 0, shares: 0, invites: 0 };
      const deadlinesSnap = await store.collection("users").doc(uid).collection("scadenze").get();
      deadlinesSnap.forEach((item) => {
        if (contactMatchesDeadline(item.data(), contactId, email)) usage.deadlines += 1;
      });
      const privateAccountsSnap = await store.collection("users").doc(uid).collection("accounts").get();
      privateAccountsSnap.forEach((item) => {
        if (contactMatchesShare(item.data(), email)) usage.shares += 1;
      });
      const companiesSnap = await store.collection("users").doc(uid).collection("aziende").get();
      for (const company of companiesSnap.docs) {
        const companyAccounts = await company.ref.collection("accounts").get();
        companyAccounts.forEach((item) => {
          if (contactMatchesShare(item.data(), email)) usage.shares += 1;
        });
      }
      const inviteDocs = /* @__PURE__ */ new Map();
      const [ownerInvites, senderInvites] = await Promise.all([
        store.collection("invites").where("ownerId", "==", uid).get(),
        store.collection("invites").where("senderId", "==", uid).get()
      ]);
      [...ownerInvites.docs, ...senderInvites.docs].forEach((item) => inviteDocs.set(item.id, item));
      inviteDocs.forEach((item) => {
        if (normalizeEmail(item.data().recipientEmail) === email) usage.invites += 1;
      });
      if (usage.deadlines || usage.shares || usage.invites) return { deleted: false, usage };
      return store.runTransaction(async (transaction) => {
        await assertTransactionGlobalPurgeUnlocked(transaction, store, uid);
        const current = await transaction.get(contactRef);
        if (!current.exists) return { deleted: true, usage };
        transaction.delete(contactRef);
        return { deleted: true, usage };
      });
    }
  );
  return exports2;
};
