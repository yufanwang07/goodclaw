// Diagnostics Prometheus API module exposes the plugin public contract.
export type {
  DiagnosticEventMetadata,
  DiagnosticEventPayload,
} from "goodclaw/plugin-sdk/diagnostic-runtime";
export { isInternalDiagnosticEventMetadata } from "goodclaw/plugin-sdk/diagnostic-runtime";
export {
  emptyPluginConfigSchema,
  type GoodClawPluginApi,
  type GoodClawPluginHttpRouteHandler,
  type GoodClawPluginService,
  type GoodClawPluginServiceContext,
} from "goodclaw/plugin-sdk/plugin-entry";
export { redactSensitiveText } from "goodclaw/plugin-sdk/security-runtime";
