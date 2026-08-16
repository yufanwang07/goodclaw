// Mattermost API module exposes the plugin public contract.
export { createAccountStatusSink } from "goodclaw/plugin-sdk/channel-outbound";
export type { ChannelPlugin } from "goodclaw/plugin-sdk/core";
export { DEFAULT_ACCOUNT_ID } from "goodclaw/plugin-sdk/core";
export { chunkTextForOutbound } from "goodclaw/plugin-sdk/text-chunking";
