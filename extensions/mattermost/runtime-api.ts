// Private runtime barrel for the bundled Mattermost extension.
// Keep this barrel thin and generic-only.

export type {
  BaseProbeResult,
  ChannelAccountSnapshot,
  ChannelDirectoryEntry,
  ChannelGroupContext,
  ChannelMessageActionName,
  ChannelPlugin,
  ChatType,
  HistoryEntry,
  GoodClawConfig,
  GoodClawPluginApi,
  PluginRuntime,
} from "goodclaw/plugin-sdk/core";
export type { RuntimeEnv } from "goodclaw/plugin-sdk/runtime";
export type { ReplyPayload } from "goodclaw/plugin-sdk/reply-runtime";
export type { ModelsProviderData } from "goodclaw/plugin-sdk/models-provider-runtime";
export type {
  BlockStreamingCoalesceConfig,
  DmPolicy,
  GroupPolicy,
} from "goodclaw/plugin-sdk/config-contracts";
export {
  DEFAULT_ACCOUNT_ID,
  buildChannelConfigSchema,
  createDedupeCache,
  parseStrictPositiveInteger,
  resolveClientIp,
  isTrustedProxyAddress,
} from "goodclaw/plugin-sdk/core";
export { buildComputedAccountStatusSnapshot } from "goodclaw/plugin-sdk/channel-status";
export { createAccountStatusSink } from "goodclaw/plugin-sdk/channel-outbound";
export {
  listSkillCommandsForAgents,
  resolveControlCommandGate,
  resolveStoredModelOverride,
} from "goodclaw/plugin-sdk/command-auth-native";
export { buildModelsProviderData } from "goodclaw/plugin-sdk/models-provider-runtime";
export {
  GROUP_POLICY_BLOCKED_LABEL,
  resolveAllowlistProviderRuntimeGroupPolicy,
  resolveDefaultGroupPolicy,
  warnMissingProviderGroupPolicyFallbackOnce,
} from "goodclaw/plugin-sdk/runtime-group-policy";
export { isDangerousNameMatchingEnabled } from "goodclaw/plugin-sdk/dangerous-name-runtime";
export { resolveStorePath } from "goodclaw/plugin-sdk/session-store-runtime";
export { formatInboundFromLabel } from "goodclaw/plugin-sdk/channel-inbound";
export { logInboundDrop } from "goodclaw/plugin-sdk/channel-inbound";
export { createChannelPairingController } from "goodclaw/plugin-sdk/channel-pairing";
export { createChannelMessageReplyPipeline } from "goodclaw/plugin-sdk/channel-outbound";
export { logTypingFailure } from "goodclaw/plugin-sdk/channel-feedback";
export { loadOutboundMediaFromUrl } from "goodclaw/plugin-sdk/outbound-media";
export { rawDataToString } from "goodclaw/plugin-sdk/webhook-ingress";
export { chunkTextForOutbound } from "goodclaw/plugin-sdk/text-chunking";
// Legacy map-helper exports stay for older plugin consumers. New message-turn
// code should use createChannelHistoryWindow.
export {
  DEFAULT_GROUP_HISTORY_LIMIT,
  createChannelHistoryWindow,
  buildPendingHistoryContextFromMap,
  clearHistoryEntriesIfEnabled,
  recordPendingHistoryEntryIfEnabled,
} from "goodclaw/plugin-sdk/reply-history";
export { normalizeAccountId, resolveThreadSessionKeys } from "goodclaw/plugin-sdk/routing";
export { resolveAllowlistMatchSimple } from "goodclaw/plugin-sdk/allow-from";
export { registerPluginHttpRoute } from "goodclaw/plugin-sdk/webhook-targets";
export {
  isRequestBodyLimitError,
  readRequestBodyWithLimit,
} from "goodclaw/plugin-sdk/webhook-ingress";
export {
  applyAccountNameToChannelSection,
  applySetupAccountConfigPatch,
  migrateBaseNameToDefaultAccount,
} from "goodclaw/plugin-sdk/setup";
export {
  getAgentScopedMediaLocalRoots,
  resolveChannelMediaMaxBytes,
} from "goodclaw/plugin-sdk/media-runtime";
export { normalizeProviderId } from "goodclaw/plugin-sdk/provider-model-shared";
export { setMattermostRuntime } from "./src/runtime.js";
