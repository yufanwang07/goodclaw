// Private runtime barrel for the bundled Feishu extension.
// Keep this barrel thin and generic-only.

export type {
  AllowlistMatch,
  AnyAgentTool,
  BaseProbeResult,
  ChannelGroupContext,
  ChannelMessageActionName,
  ChannelMeta,
  ChannelOutboundAdapter,
  ChannelPlugin,
  HistoryEntry,
  GoodClawConfig,
  GoodClawPluginApi,
  OutboundIdentity,
  PluginRuntime,
  ReplyPayload,
} from "goodclaw/plugin-sdk/core";
export type { GoodClawConfig as ClawdbotConfig } from "goodclaw/plugin-sdk/core";
export type RuntimeEnv = {
  log: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
  exit: (code: number) => void;
};
export type { GroupToolPolicyConfig } from "goodclaw/plugin-sdk/config-contracts";
export {
  DEFAULT_ACCOUNT_ID,
  buildChannelConfigSchema,
  createActionGate,
  createDedupeCache,
} from "goodclaw/plugin-sdk/core";
export {
  PAIRING_APPROVED_MESSAGE,
  buildProbeChannelStatusSummary,
  createDefaultChannelRuntimeState,
} from "goodclaw/plugin-sdk/channel-status";
export { createChannelPairingController } from "goodclaw/plugin-sdk/channel-pairing";
export { createReplyPrefixContext } from "goodclaw/plugin-sdk/channel-outbound";
export {
  evaluateSupplementalContextVisibility,
  filterSupplementalContextItems,
  resolveChannelContextVisibilityMode,
} from "goodclaw/plugin-sdk/context-visibility-runtime";
export { getSessionEntry } from "goodclaw/plugin-sdk/session-store-runtime";
export { readJsonFileWithFallback } from "goodclaw/plugin-sdk/json-store";
export { normalizeAgentId } from "goodclaw/plugin-sdk/routing";
export { chunkTextForOutbound } from "goodclaw/plugin-sdk/text-chunking";
export {
  isRequestBodyLimitError,
  readRequestBodyWithLimit,
  requestBodyErrorToText,
} from "goodclaw/plugin-sdk/webhook-ingress";
export { setFeishuRuntime } from "./src/runtime.js";
