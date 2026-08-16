// Irc API module exposes the plugin public contract.
export { createAccountStatusSink } from "goodclaw/plugin-sdk/channel-outbound";
export { DEFAULT_ACCOUNT_ID } from "goodclaw/plugin-sdk/account-id";
export type { ChannelPlugin } from "goodclaw/plugin-sdk/channel-core";
export { PAIRING_APPROVED_MESSAGE } from "goodclaw/plugin-sdk/channel-status";
export { buildBaseChannelStatusSummary } from "goodclaw/plugin-sdk/status-helpers";
export { chunkTextForOutbound } from "goodclaw/plugin-sdk/text-chunking";
