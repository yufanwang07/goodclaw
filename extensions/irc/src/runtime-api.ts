// Private runtime barrel for the bundled IRC extension.
// Keep this barrel thin and generic-only.

export type { BaseProbeResult } from "goodclaw/plugin-sdk/channel-contract";
export type { ChannelPlugin } from "goodclaw/plugin-sdk/channel-core";
export type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
export type { PluginRuntime } from "goodclaw/plugin-sdk/runtime-store";
export type { RuntimeEnv } from "goodclaw/plugin-sdk/runtime";
export type {
  BlockStreamingCoalesceConfig,
  DmConfig,
  DmPolicy,
  GroupPolicy,
  GroupToolPolicyBySenderConfig,
  GroupToolPolicyConfig,
  MarkdownConfig,
} from "goodclaw/plugin-sdk/config-contracts";
export type { OutboundReplyPayload } from "goodclaw/plugin-sdk/reply-payload";
export { DEFAULT_ACCOUNT_ID } from "goodclaw/plugin-sdk/account-id";
export { buildChannelConfigSchema } from "goodclaw/plugin-sdk/channel-config-schema";
export {
  PAIRING_APPROVED_MESSAGE,
  buildBaseChannelStatusSummary,
} from "goodclaw/plugin-sdk/channel-status";
export { createChannelPairingController } from "goodclaw/plugin-sdk/channel-pairing";
export { createAccountStatusSink } from "goodclaw/plugin-sdk/channel-outbound";
export { resolveControlCommandGate } from "goodclaw/plugin-sdk/command-auth-native";
export { createChannelMessageReplyPipeline } from "goodclaw/plugin-sdk/channel-outbound";
export { chunkTextForOutbound } from "goodclaw/plugin-sdk/text-chunking";
export {
  deliverFormattedTextWithAttachments,
  formatTextWithAttachmentLinks,
  resolveOutboundMediaUrls,
} from "goodclaw/plugin-sdk/reply-payload";
export {
  GROUP_POLICY_BLOCKED_LABEL,
  resolveAllowlistProviderRuntimeGroupPolicy,
  resolveDefaultGroupPolicy,
  warnMissingProviderGroupPolicyFallbackOnce,
} from "goodclaw/plugin-sdk/runtime-group-policy";
export { isDangerousNameMatchingEnabled } from "goodclaw/plugin-sdk/dangerous-name-runtime";
export { logInboundDrop } from "goodclaw/plugin-sdk/channel-inbound";
