// Matrix API module exposes the plugin public contract.
export {
  DEFAULT_ACCOUNT_ID,
  normalizeAccountId,
  normalizeOptionalAccountId,
} from "goodclaw/plugin-sdk/account-id";
export {
  createActionGate,
  jsonResult,
  readNumberParam,
  readPositiveIntegerParam,
  readReactionParams,
  readStringArrayParam,
  readStringParam,
  ToolAuthorizationError,
} from "goodclaw/plugin-sdk/channel-actions";
export { buildChannelConfigSchema } from "goodclaw/plugin-sdk/channel-config-schema";
export type { ChannelPlugin } from "goodclaw/plugin-sdk/channel-core";
export type {
  BaseProbeResult,
  ChannelDirectoryEntry,
  ChannelGroupContext,
  ChannelMessageActionAdapter,
  ChannelMessageActionContext,
  ChannelMessageActionName,
  ChannelMessageToolDiscovery,
  ChannelOutboundAdapter,
  ChannelResolveKind,
  ChannelResolveResult,
  ChannelToolSend,
} from "goodclaw/plugin-sdk/channel-contract";
export {
  formatLocationText,
  toLocationContext,
  type NormalizedLocation,
} from "goodclaw/plugin-sdk/channel-inbound";
export { logInboundDrop } from "goodclaw/plugin-sdk/channel-inbound";
export { logTypingFailure } from "goodclaw/plugin-sdk/channel-outbound";
export { resolveAckReaction } from "goodclaw/plugin-sdk/channel-feedback";
export type { ChannelSetupInput } from "goodclaw/plugin-sdk/setup";
export type {
  GoodClawConfig,
  ContextVisibilityMode,
  DmPolicy,
  GroupPolicy,
} from "goodclaw/plugin-sdk/config-contracts";
export type { GroupToolPolicyConfig } from "goodclaw/plugin-sdk/config-contracts";
export type { WizardPrompter } from "goodclaw/plugin-sdk/setup";
export type { SecretInput } from "goodclaw/plugin-sdk/secret-input";
export {
  GROUP_POLICY_BLOCKED_LABEL,
  resolveAllowlistProviderRuntimeGroupPolicy,
  resolveDefaultGroupPolicy,
  warnMissingProviderGroupPolicyFallbackOnce,
} from "goodclaw/plugin-sdk/runtime-group-policy";
export {
  addWildcardAllowFrom,
  formatDocsLink,
  hasConfiguredSecretInput,
  mergeAllowFromEntries,
  moveSingleAccountChannelSectionToDefaultAccount,
  promptAccountId,
  promptChannelAccessConfig,
  splitSetupEntries,
} from "goodclaw/plugin-sdk/setup";
export type { RuntimeEnv } from "goodclaw/plugin-sdk/runtime";
export {
  assertHttpUrlTargetsPrivateNetwork,
  closeDispatcher,
  createPinnedDispatcher,
  isPrivateOrLoopbackHost,
  resolvePinnedHostnameWithPolicy,
  ssrfPolicyFromDangerouslyAllowPrivateNetwork,
  type LookupFn,
  type SsrFPolicy,
} from "goodclaw/plugin-sdk/ssrf-runtime";
export {
  ensureConfiguredAcpBindingReady,
  resolveConfiguredAcpBindingRecord,
} from "goodclaw/plugin-sdk/acp-binding-runtime";
export {
  buildProbeChannelStatusSummary,
  collectStatusIssuesFromLastError,
  PAIRING_APPROVED_MESSAGE,
} from "goodclaw/plugin-sdk/channel-status";
export {
  getSessionBindingService,
  resolveThreadBindingIdleTimeoutMsForChannel,
  resolveThreadBindingMaxAgeMsForChannel,
} from "goodclaw/plugin-sdk/conversation-runtime";
export { resolveOutboundSendDep } from "goodclaw/plugin-sdk/channel-outbound";
export { resolveAgentIdFromSessionKey } from "goodclaw/plugin-sdk/routing";
export { chunkTextForOutbound } from "goodclaw/plugin-sdk/text-chunking";
export { createChannelMessageReplyPipeline } from "goodclaw/plugin-sdk/channel-outbound";
export { loadOutboundMediaFromUrl } from "goodclaw/plugin-sdk/outbound-media";
export { normalizePollInput, type PollInput } from "goodclaw/plugin-sdk/poll-runtime";
export { writeJsonFileAtomically } from "goodclaw/plugin-sdk/json-store";
export {
  buildChannelKeyCandidates,
  resolveChannelEntryMatch,
} from "goodclaw/plugin-sdk/channel-targets";
export { buildTimeoutAbortSignal } from "./matrix/sdk/timeout-abort-signal.js";
export { formatZonedTimestamp } from "goodclaw/plugin-sdk/time-runtime";
export type { PluginRuntime, RuntimeLogger } from "goodclaw/plugin-sdk/plugin-runtime";
export type { ReplyPayload } from "goodclaw/plugin-sdk/reply-runtime";
// resolveMatrixAccountStringValues already comes from the Matrix API barrel.
// Re-exporting auth-precedence here makes TS source loaders define the export twice.
