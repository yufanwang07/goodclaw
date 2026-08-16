// Narrow Matrix monitor helper seam.
// Keep monitor internals off the broad package runtime-api barrel so monitor
// tests and shared workers do not pull unrelated Matrix helper surfaces.

export type { NormalizedLocation } from "goodclaw/plugin-sdk/channel-inbound";
export type { PluginRuntime, RuntimeLogger } from "goodclaw/plugin-sdk/plugin-runtime";
export type { BlockReplyContext, ReplyPayload } from "goodclaw/plugin-sdk/reply-runtime";
export type { MarkdownTableMode, GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
export type { RuntimeEnv } from "goodclaw/plugin-sdk/runtime";
export {
  addAllowlistUserEntriesFromConfigEntry,
  buildAllowlistResolutionSummary,
  canonicalizeAllowlistWithResolvedIds,
  patchAllowlistUsersInConfigEntries,
  summarizeMapping,
} from "goodclaw/plugin-sdk/allow-from";
export {
  createReplyPrefixOptions,
  createTypingCallbacks,
} from "goodclaw/plugin-sdk/channel-outbound";
export { formatLocationText, toLocationContext } from "goodclaw/plugin-sdk/channel-inbound";
export { getAgentScopedMediaLocalRoots } from "goodclaw/plugin-sdk/media-local-roots";
export { logInboundDrop } from "goodclaw/plugin-sdk/channel-inbound";
export { logTypingFailure } from "goodclaw/plugin-sdk/channel-outbound";
export { buildChannelKeyCandidates } from "goodclaw/plugin-sdk/channel-targets";
