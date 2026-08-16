// Diagnostics Otel API module exposes the plugin public contract.
export {
  createChildDiagnosticTraceContext,
  createDiagnosticTraceContext,
  emitDiagnosticEvent,
  formatDiagnosticTraceparent,
  isValidDiagnosticSpanId,
  isValidDiagnosticTraceFlags,
  isValidDiagnosticTraceId,
  onDiagnosticEvent,
  parseDiagnosticTraceparent,
  type DiagnosticEventMetadata,
  type DiagnosticEventPayload,
  type DiagnosticEventPrivateData,
  type DiagnosticTraceContext,
} from "goodclaw/plugin-sdk/diagnostic-runtime";
export { emptyPluginConfigSchema, type GoodClawPluginApi } from "goodclaw/plugin-sdk/plugin-entry";
export type {
  GoodClawPluginService,
  GoodClawPluginServiceContext,
} from "goodclaw/plugin-sdk/plugin-entry";
export { redactSensitiveText } from "goodclaw/plugin-sdk/security-runtime";
