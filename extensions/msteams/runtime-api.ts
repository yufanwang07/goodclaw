// Private runtime barrel for the bundled Microsoft Teams extension.
// Keep this barrel thin and aligned with the local extension surface.

export { DEFAULT_ACCOUNT_ID } from "goodclaw/plugin-sdk/account-id";
export type { AllowlistMatch } from "goodclaw/plugin-sdk/allow-from";
export {
  mergeAllowlist,
  resolveAllowlistMatchSimple,
  summarizeMapping,
} from "goodclaw/plugin-sdk/allow-from";
export type {
  BaseProbeResult,
  ChannelDirectoryEntry,
  ChannelGroupContext,
  ChannelMessageActionName,
  ChannelOutboundAdapter,
} from "goodclaw/plugin-sdk/channel-contract";
export type { ChannelPlugin } from "goodclaw/plugin-sdk/channel-core";
export { logTypingFailure } from "goodclaw/plugin-sdk/channel-outbound";
export { createChannelPairingController } from "goodclaw/plugin-sdk/channel-pairing";
export { resolveToolsBySender } from "goodclaw/plugin-sdk/channel-policy";
export { createChannelMessageReplyPipeline } from "goodclaw/plugin-sdk/channel-outbound";
export {
  PAIRING_APPROVED_MESSAGE,
  buildProbeChannelStatusSummary,
  createDefaultChannelRuntimeState,
} from "goodclaw/plugin-sdk/channel-status";
export {
  buildChannelKeyCandidates,
  normalizeChannelSlug,
  resolveChannelEntryMatchWithFallback,
  resolveNestedAllowlistDecision,
} from "goodclaw/plugin-sdk/channel-targets";
export type {
  GroupPolicy,
  GroupToolPolicyConfig,
  MSTeamsChannelConfig,
  MSTeamsCloudName,
  MSTeamsConfig,
  MSTeamsReplyStyle,
  MSTeamsTeamConfig,
  MarkdownTableMode,
  GoodClawConfig,
} from "goodclaw/plugin-sdk/config-contracts";
export { isDangerousNameMatchingEnabled } from "goodclaw/plugin-sdk/dangerous-name-runtime";
export { resolveDefaultGroupPolicy } from "goodclaw/plugin-sdk/runtime-group-policy";
export { withFileLock } from "goodclaw/plugin-sdk/file-lock";
export { keepHttpServerTaskAlive } from "goodclaw/plugin-sdk/channel-outbound";
export {
  detectMime,
  extensionForMime,
  extractOriginalFilename,
  getFileExtension,
  resolveChannelMediaMaxBytes,
} from "goodclaw/plugin-sdk/media-runtime";
export { loadOutboundMediaFromUrl } from "goodclaw/plugin-sdk/outbound-media";
// Deprecated media-legacy-projection surface; the re-export stays until the
// compat record's removeAfter window expires (deleted in retirement PR 4).
export { buildMediaPayload } from "goodclaw/plugin-sdk/reply-payload";
export type { ReplyPayload } from "goodclaw/plugin-sdk/reply-payload";
export type { PluginRuntime } from "goodclaw/plugin-sdk/runtime-store";
export type { RuntimeEnv } from "goodclaw/plugin-sdk/runtime";
export type { SsrFPolicy } from "goodclaw/plugin-sdk/ssrf-runtime";
export { fetchWithSsrFGuard } from "goodclaw/plugin-sdk/ssrf-runtime";
export { normalizeStringEntries } from "goodclaw/plugin-sdk/string-normalization-runtime";
export { chunkTextForOutbound } from "goodclaw/plugin-sdk/text-chunking";
export { DEFAULT_WEBHOOK_MAX_BODY_BYTES } from "goodclaw/plugin-sdk/webhook-ingress";
export { setMSTeamsRuntime } from "./src/runtime.js";
