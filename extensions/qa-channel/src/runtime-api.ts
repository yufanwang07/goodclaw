// Qa Channel API module exposes the plugin public contract.
export type {
  ChannelMessageActionAdapter,
  ChannelMessageActionName,
  ChannelGatewayContext,
} from "goodclaw/plugin-sdk/channel-contract";
export type { ChannelPlugin } from "goodclaw/plugin-sdk/channel-core";
export type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
export type { RuntimeEnv } from "goodclaw/plugin-sdk/runtime";
export type { PluginRuntime } from "goodclaw/plugin-sdk/runtime-store";
export {
  buildChannelConfigSchema,
  buildChannelOutboundSessionRoute,
  createChatChannelPlugin,
  defineChannelPluginEntry,
} from "goodclaw/plugin-sdk/channel-core";
export { jsonResult, readStringParam } from "goodclaw/plugin-sdk/channel-actions";
export { getChatChannelMeta } from "goodclaw/plugin-sdk/channel-plugin-common";
export {
  createComputedAccountStatusAdapter,
  createDefaultChannelRuntimeState,
} from "goodclaw/plugin-sdk/status-helpers";
export { createPluginRuntimeStore } from "goodclaw/plugin-sdk/runtime-store";
export { createChannelMessageReplyPipeline } from "goodclaw/plugin-sdk/channel-outbound";
