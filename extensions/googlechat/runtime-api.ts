// Private runtime barrel for the bundled Google Chat extension.
// Keep this barrel thin and avoid broad plugin-sdk surfaces during bootstrap.

export { DEFAULT_ACCOUNT_ID } from "goodclaw/plugin-sdk/account-id";
export {
  createActionGate,
  jsonResult,
  readNumberParam,
  readReactionParams,
  readStringParam,
} from "goodclaw/plugin-sdk/channel-actions";
export { buildChannelConfigSchema, GoogleChatConfigSchema } from "./config-api.js";
export type {
  ChannelMessageActionAdapter,
  ChannelMessageActionName,
  ChannelStatusIssue,
} from "goodclaw/plugin-sdk/channel-contract";
export { missingTargetError } from "goodclaw/plugin-sdk/channel-feedback";
export {
  createAccountStatusSink,
  runPassiveAccountLifecycle,
} from "goodclaw/plugin-sdk/channel-outbound";
export { createChannelPairingController } from "goodclaw/plugin-sdk/channel-pairing";
export { createChannelMessageReplyPipeline } from "goodclaw/plugin-sdk/channel-outbound";
export { PAIRING_APPROVED_MESSAGE } from "goodclaw/plugin-sdk/channel-status";
export { chunkTextForOutbound } from "goodclaw/plugin-sdk/text-chunking";
export type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
export {
  GROUP_POLICY_BLOCKED_LABEL,
  resolveAllowlistProviderRuntimeGroupPolicy,
  resolveDefaultGroupPolicy,
  warnMissingProviderGroupPolicyFallbackOnce,
} from "goodclaw/plugin-sdk/runtime-group-policy";
export { isDangerousNameMatchingEnabled } from "goodclaw/plugin-sdk/dangerous-name-runtime";
export type { PluginRuntime } from "goodclaw/plugin-sdk/runtime-store";
export { fetchWithSsrFGuard } from "goodclaw/plugin-sdk/ssrf-runtime";
export type {
  GoogleChatAccountConfig,
  GoogleChatConfig,
} from "goodclaw/plugin-sdk/config-contracts";
export { extractToolSend } from "goodclaw/plugin-sdk/tool-send";
export { resolveInboundMentionDecision } from "goodclaw/plugin-sdk/channel-inbound";
export { resolveWebhookPath } from "goodclaw/plugin-sdk/webhook-ingress";
export {
  registerWebhookTargetWithPluginRoute,
  resolveWebhookTargetWithAuthOrReject,
  withResolvedWebhookRequestPipeline,
} from "goodclaw/plugin-sdk/webhook-targets";
export {
  createWebhookInFlightLimiter,
  readJsonWebhookBodyOrReject,
  type WebhookInFlightLimiter,
} from "goodclaw/plugin-sdk/webhook-request-guards";
export { setGoogleChatRuntime } from "./src/runtime.js";
