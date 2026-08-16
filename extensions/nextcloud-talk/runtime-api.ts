// Private runtime barrel for the bundled Nextcloud Talk extension.
// Keep this barrel thin and aligned with the local extension surface.

export type { AllowlistMatch } from "goodclaw/plugin-sdk/allow-from";
export type { ChannelGroupContext } from "goodclaw/plugin-sdk/channel-contract";
export { logInboundDrop } from "goodclaw/plugin-sdk/channel-inbound";
export { createChannelPairingController } from "goodclaw/plugin-sdk/channel-pairing";
export type {
  BlockStreamingCoalesceConfig,
  DmConfig,
  DmPolicy,
  GroupPolicy,
  GroupToolPolicyConfig,
  GoodClawConfig,
} from "goodclaw/plugin-sdk/config-contracts";
export {
  GROUP_POLICY_BLOCKED_LABEL,
  resolveAllowlistProviderRuntimeGroupPolicy,
  resolveDefaultGroupPolicy,
  warnMissingProviderGroupPolicyFallbackOnce,
} from "goodclaw/plugin-sdk/runtime-group-policy";
export { createChannelMessageReplyPipeline } from "goodclaw/plugin-sdk/channel-outbound";
export type { OutboundReplyPayload } from "goodclaw/plugin-sdk/reply-payload";
export { deliverFormattedTextWithAttachments } from "goodclaw/plugin-sdk/reply-payload";
export type { PluginRuntime } from "goodclaw/plugin-sdk/runtime-store";
export type { RuntimeEnv } from "goodclaw/plugin-sdk/runtime";
export type { SecretInput } from "goodclaw/plugin-sdk/secret-input";
export { fetchWithSsrFGuard } from "goodclaw/plugin-sdk/ssrf-runtime";
export { setNextcloudTalkRuntime } from "./src/runtime.js";
