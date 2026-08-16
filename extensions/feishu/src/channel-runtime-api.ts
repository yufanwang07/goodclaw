// Feishu API module exposes the plugin public contract.
export type {
  ChannelMessageActionName,
  ChannelMeta,
  ChannelPlugin,
  ClawdbotConfig,
} from "../runtime-api.js";

export { DEFAULT_ACCOUNT_ID } from "goodclaw/plugin-sdk/account-resolution";
export { createActionGate } from "goodclaw/plugin-sdk/channel-actions";
export {
  buildProbeChannelStatusSummary,
  createDefaultChannelRuntimeState,
} from "goodclaw/plugin-sdk/status-helpers";
export { PAIRING_APPROVED_MESSAGE } from "goodclaw/plugin-sdk/channel-status";
