// Mattermost API module exposes the plugin public contract.
export type {
  BaseProbeResult,
  ChannelAccountSnapshot,
  ChannelDirectoryEntry,
  ChatType,
  HistoryEntry,
  GoodClawConfig,
  GoodClawPluginApi,
  ReplyPayload,
} from "goodclaw/plugin-sdk/core";
export type { RuntimeEnv } from "goodclaw/plugin-sdk/runtime";
export { resolveAllowlistMatchSimple } from "goodclaw/plugin-sdk/allow-from";
export { logInboundDrop } from "goodclaw/plugin-sdk/channel-inbound";
export { createChannelPairingController } from "goodclaw/plugin-sdk/channel-pairing";
export { createChannelMessageReplyPipeline } from "goodclaw/plugin-sdk/channel-outbound";
export { logTypingFailure } from "goodclaw/plugin-sdk/channel-feedback";
export { listSkillCommandsForAgents } from "goodclaw/plugin-sdk/command-auth-native";
export { buildModelsProviderData } from "goodclaw/plugin-sdk/models-provider-runtime";
export { isDangerousNameMatchingEnabled } from "goodclaw/plugin-sdk/dangerous-name-runtime";
export {
  resolveAllowlistProviderRuntimeGroupPolicy,
  resolveDefaultGroupPolicy,
  warnMissingProviderGroupPolicyFallbackOnce,
} from "goodclaw/plugin-sdk/runtime-group-policy";
export { resolveChannelMediaMaxBytes } from "goodclaw/plugin-sdk/media-runtime";
export { loadOutboundMediaFromUrl } from "goodclaw/plugin-sdk/outbound-media";
// Legacy map-helper exports stay for older plugin consumers. New message-turn
// code should use createChannelHistoryWindow.
export {
  DEFAULT_GROUP_HISTORY_LIMIT,
  createChannelHistoryWindow,
} from "goodclaw/plugin-sdk/reply-history";
export { registerPluginHttpRoute } from "goodclaw/plugin-sdk/webhook-targets";
export {
  isRequestBodyLimitError,
  readRequestBodyWithLimit,
} from "goodclaw/plugin-sdk/webhook-ingress";
export { isTrustedProxyAddress, resolveClientIp } from "goodclaw/plugin-sdk/core";
