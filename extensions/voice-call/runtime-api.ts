// Private runtime barrel for the bundled Voice Call extension.
// Keep this barrel thin and aligned with the local extension surface.

export { definePluginEntry } from "goodclaw/plugin-sdk/plugin-entry";
export type { GoodClawPluginApi } from "goodclaw/plugin-sdk/plugin-entry";
export type { GatewayRequestHandlerOptions } from "goodclaw/plugin-sdk/gateway-runtime";
export {
  isRequestBodyLimitError,
  readRequestBodyWithLimit,
  requestBodyErrorToText,
} from "goodclaw/plugin-sdk/webhook-request-guards";
export { fetchWithSsrFGuard, isBlockedHostnameOrIp } from "goodclaw/plugin-sdk/ssrf-runtime";
export type { SessionEntry } from "goodclaw/plugin-sdk/session-store-runtime";
export {
  TtsAutoSchema,
  TtsConfigSchema,
  TtsModeSchema,
  TtsProviderSchema,
} from "goodclaw/plugin-sdk/tts-runtime";
export { sleep } from "goodclaw/plugin-sdk/runtime-env";
