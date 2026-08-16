// Whatsapp API module exposes the plugin public contract.
export { resolveIdentityNamePrefix } from "goodclaw/plugin-sdk/agent-runtime";
export { formatInboundEnvelope } from "goodclaw/plugin-sdk/channel-inbound";
export { resolveInboundSessionEnvelopeContext } from "goodclaw/plugin-sdk/channel-inbound";
export { createChannelMessageReplyPipeline } from "goodclaw/plugin-sdk/channel-outbound";
export {
  isControlCommandMessage,
  shouldComputeCommandAuthorized,
} from "goodclaw/plugin-sdk/command-detection";
export { resolveChannelContextVisibilityMode } from "../config.runtime.js";
export { getAgentScopedMediaLocalRoots } from "goodclaw/plugin-sdk/media-runtime";
export type LoadConfigFn = typeof import("../config.runtime.js").getRuntimeConfig;
export {
  buildHistoryContextFromEntries,
  type HistoryEntry,
} from "goodclaw/plugin-sdk/reply-history";
export { resolveSendableOutboundReplyParts } from "goodclaw/plugin-sdk/reply-payload";
export {
  resolveChunkMode,
  resolveTextChunkLimit,
  type getReplyFromConfig,
  type ReplyPayload,
} from "goodclaw/plugin-sdk/reply-runtime";
export {
  resolveInboundLastRouteSessionKey,
  type resolveAgentRoute,
} from "goodclaw/plugin-sdk/routing";
export { logVerbose, shouldLogVerbose, type getChildLogger } from "goodclaw/plugin-sdk/runtime-env";
export { resolvePinnedMainDmOwnerFromAllowlist } from "goodclaw/plugin-sdk/security-runtime";
export { resolveMarkdownTableMode } from "goodclaw/plugin-sdk/markdown-table-runtime";
export { jidToE164, normalizeE164 } from "../../text-runtime.js";
