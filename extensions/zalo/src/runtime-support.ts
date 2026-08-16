// Zalo plugin module implements runtime support behavior.
export type { ReplyPayload } from "goodclaw/plugin-sdk/reply-runtime";
export type { GoodClawConfig, GroupPolicy } from "goodclaw/plugin-sdk/config-contracts";
export type { MarkdownTableMode } from "goodclaw/plugin-sdk/config-contracts";
export type { BaseTokenResolution } from "goodclaw/plugin-sdk/channel-contract";
export type {
  BaseProbeResult,
  ChannelAccountSnapshot,
  ChannelMessageActionAdapter,
  ChannelMessageActionName,
  ChannelStatusIssue,
} from "goodclaw/plugin-sdk/channel-contract";
export type { SecretInput } from "goodclaw/plugin-sdk/secret-input";
export type { ChannelPlugin, PluginRuntime, WizardPrompter } from "goodclaw/plugin-sdk/core";
export type { RuntimeEnv } from "goodclaw/plugin-sdk/runtime";
export type { OutboundReplyPayload } from "goodclaw/plugin-sdk/reply-payload";
export {
  DEFAULT_ACCOUNT_ID,
  buildChannelConfigSchema,
  createDedupeCache,
  formatPairingApproveHint,
  jsonResult,
  normalizeAccountId,
  readStringParam,
  resolveClientIp,
} from "goodclaw/plugin-sdk/core";
export {
  applyAccountNameToChannelSection,
  applySetupAccountConfigPatch,
  buildSingleChannelSecretPromptState,
  mergeAllowFromEntries,
  migrateBaseNameToDefaultAccount,
  promptSingleChannelSecretInput,
  runSingleChannelSecretStep,
  setTopLevelChannelDmPolicyWithAllowFrom,
} from "goodclaw/plugin-sdk/setup";
export {
  buildSecretInputSchema,
  hasConfiguredSecretInput,
  normalizeResolvedSecretInputString,
  normalizeSecretInputString,
} from "goodclaw/plugin-sdk/secret-input";
export {
  buildTokenChannelStatusSummary,
  PAIRING_APPROVED_MESSAGE,
} from "goodclaw/plugin-sdk/channel-status";
export { buildBaseAccountStatusSnapshot } from "goodclaw/plugin-sdk/status-helpers";
export { chunkTextForOutbound } from "goodclaw/plugin-sdk/text-chunking";
export {
  formatAllowFromLowercase,
  isNormalizedSenderAllowed,
} from "goodclaw/plugin-sdk/allow-from";
export { addWildcardAllowFrom } from "goodclaw/plugin-sdk/setup";
export { resolveOpenProviderRuntimeGroupPolicy } from "goodclaw/plugin-sdk/runtime-group-policy";
export {
  warnMissingProviderGroupPolicyFallbackOnce,
  resolveDefaultGroupPolicy,
} from "goodclaw/plugin-sdk/runtime-group-policy";
export { createChannelPairingController } from "goodclaw/plugin-sdk/channel-pairing";
export { createChannelMessageReplyPipeline } from "goodclaw/plugin-sdk/channel-outbound";
export { logTypingFailure } from "goodclaw/plugin-sdk/channel-feedback";
export {
  deliverTextOrMediaReply,
  isNumericTargetId,
  sendPayloadWithChunkedTextAndMedia,
} from "goodclaw/plugin-sdk/reply-payload";
export { waitForAbortSignal } from "goodclaw/plugin-sdk/runtime";
export {
  applyBasicWebhookRequestGuards,
  createFixedWindowRateLimiter,
  createWebhookAnomalyTracker,
  readJsonWebhookBodyOrReject,
  registerPluginHttpRoute,
  registerWebhookTarget,
  registerWebhookTargetWithPluginRoute,
  resolveWebhookPath,
  resolveWebhookTargetWithAuthOrRejectSync,
  WEBHOOK_ANOMALY_COUNTER_DEFAULTS,
  WEBHOOK_RATE_LIMIT_DEFAULTS,
  withResolvedWebhookRequestPipeline,
} from "goodclaw/plugin-sdk/webhook-ingress";
export type {
  RegisterWebhookPluginRouteOptions,
  RegisterWebhookTargetOptions,
} from "goodclaw/plugin-sdk/webhook-ingress";
