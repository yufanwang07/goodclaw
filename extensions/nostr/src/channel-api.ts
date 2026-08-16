// Nostr API module exposes the plugin public contract.
export {
  buildChannelConfigSchema,
  DEFAULT_ACCOUNT_ID,
  formatPairingApproveHint,
  type ChannelPlugin,
} from "goodclaw/plugin-sdk/channel-plugin-common";
export type { ChannelOutboundAdapter } from "goodclaw/plugin-sdk/channel-contract";
export {
  collectStatusIssuesFromLastError,
  createDefaultChannelRuntimeState,
} from "goodclaw/plugin-sdk/status-helpers";
