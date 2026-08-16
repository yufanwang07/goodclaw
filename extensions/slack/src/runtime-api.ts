// Slack API module exposes the plugin public contract.
export {
  buildComputedAccountStatusSnapshot,
  PAIRING_APPROVED_MESSAGE,
  projectCredentialSnapshotFields,
  resolveConfiguredFromRequiredCredentialStatuses,
} from "goodclaw/plugin-sdk/channel-status";
export { buildChannelConfigSchema, SlackConfigSchema } from "../config-api.js";
export type { ChannelMessageActionContext } from "goodclaw/plugin-sdk/channel-contract";
export { DEFAULT_ACCOUNT_ID } from "goodclaw/plugin-sdk/account-id";
export type {
  ChannelPlugin,
  GoodClawPluginApi,
  PluginRuntime,
} from "goodclaw/plugin-sdk/channel-plugin-common";
export type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
export type { SlackAccountConfig } from "goodclaw/plugin-sdk/config-contracts";
export {
  emptyPluginConfigSchema,
  formatPairingApproveHint,
} from "goodclaw/plugin-sdk/channel-plugin-common";
export { loadOutboundMediaFromUrl } from "goodclaw/plugin-sdk/outbound-media";
export { looksLikeSlackTargetId, normalizeSlackMessagingTarget } from "./target-parsing.js";
export { getChatChannelMeta } from "./channel-api.js";
export {
  createActionGate,
  imageResultFromFile,
  jsonResult,
  readNumberParam,
  readPositiveIntegerParam,
  readReactionParams,
  readStringParam,
  withNormalizedTimestamp,
} from "goodclaw/plugin-sdk/channel-actions";
