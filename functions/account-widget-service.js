"use strict";

const {accountPath, revisionDecision, validateFields} = require("./shared-vault-service");
const {normalizeStructuralFields, structuralTitleCase} = require("./widget-text-policy");

const IDENTIFIER_PATTERN = /^[A-Za-z0-9._:-]{1,160}$/;
const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
const ACTIONS = new Set(["create", "update", "delete"]);

function identifier(value, code) {
  const normalized = String(value || "").trim();
  if (!IDENTIFIER_PATTERN.test(normalized)) throw new Error(code);
  return normalized;
}

function text(value, maximum, code, required = false) {
  if (typeof value !== "string") throw new Error(code);
  const normalized = value.trim();
  if ((required && !normalized) || normalized.length > maximum) throw new Error(code);
  return normalized;
}

function widgetContext(input = {}) {
  const context = input.context === "private" ? "private" : input.context === "company" ? "company" : null;
  if (!context) throw new Error("ACCOUNT_WIDGET_CONTEXT_INVALID");
  const result = {context, accountId: identifier(input.accountId, "ACCOUNT_WIDGET_ACCOUNT_INVALID")};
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
  const profileId = Object.hasOwn(input, "profileId")
    ? identifier(input.profileId, "ACCOUNT_WIDGET_PROFILE_INVALID") : undefined;
  const profileCategory = input.profileCategory === "account" || input.profileCategory === "bank"
    ? input.profileCategory : profileId ? null : undefined;
  if (profileId && !profileCategory) throw new Error("ACCOUNT_WIDGET_PROFILE_CATEGORY_INVALID");
  if (profileCategory === "bank" && (bankId === undefined || bankId === null)) {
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
    ...(bankId === undefined ? {} : {bankId}),
    ...(profileId === undefined ? {} : {profileId, profileCategory})
  };
}

function validateAccountWidgetCommand(input = {}) {
  if (!input || Object.getPrototypeOf(input) !== Object.prototype) throw new Error("ACCOUNT_WIDGET_COMMAND_INVALID");
  // A distinct wire action makes older servers reject a combined deletion.
  const combined = input.action === "deleteWithProfile";
  const action = combined ? "delete" : String(input.action || "");
  if (!ACTIONS.has(action)) throw new Error("ACCOUNT_WIDGET_ACTION_INVALID");
  const command = {
    action,
    operationId: identifier(input.operationId, "ACCOUNT_WIDGET_OPERATION_INVALID"),
    widgetId: identifier(input.widgetId, "ACCOUNT_WIDGET_ID_INVALID"),
    ...widgetContext(input)
  };
  if (action !== "create") {
    if (!Number.isSafeInteger(input.expectedRevision) || input.expectedRevision < 1 ||
        input.expectedRevision >= Number.MAX_SAFE_INTEGER) {
      throw new Error("ACCOUNT_WIDGET_REVISION_INVALID");
    }
    command.expectedRevision = input.expectedRevision;
  }
  if (combined) {
    const revision = input.expectedProfileRevision;
    if (!Number.isSafeInteger(revision) || revision < 1 || revision >= Number.MAX_SAFE_INTEGER) {
      throw new Error("ACCOUNT_WIDGET_PROFILE_REVISION_INVALID");
    }
    command.removeProfile = {
      id: identifier(input.profileId, "ACCOUNT_WIDGET_PROFILE_INVALID"),
      revision
    };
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
  return widget.kind === "embedded" && widget.context === command.context &&
    widget.accountId === command.accountId &&
    (command.context !== "company" || widget.companyId === command.companyId);
}

function resolveAccountWidgetBankData(command, account = {}, previousWidget = {}) {
  if (command.action === "delete") return null;
  const data = {...command.data};
  // Older clients do not send placement metadata. Omission must not silently
  // detach an existing bank widget when those clients save its fields.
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
  const matches = Array.isArray(account.banking)
    ? account.banking.filter(bank => bank && bank.bankId === data.bankId) : [];
  if (matches.length !== 1) throw new Error("ACCOUNT_WIDGET_BANK_TARGET_INVALID");
  return data;
}

module.exports = {
  accountWidgetPaths,
  revisionDecision,
  resolveAccountWidgetBankData,
  validateAccountWidgetCommand,
  widgetBelongsToCommand
};
