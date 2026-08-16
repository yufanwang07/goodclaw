// Config-facing runtime facade for memory host packages.
// This keeps memory plugins off broader core config modules and their private helpers.
export {
  getRuntimeConfig,
  hasConfiguredSecretInput,
  loadConfig,
  normalizeResolvedSecretInputString,
  parseDurationMs,
  parseNonNegativeByteSize,
  resolveSessionTranscriptsDirForAgent,
  resolveStateDir,
} from "./goodclaw-runtime.js";
export type {
  MemoryCitationsMode,
  MemorySearchConfig,
  GoodClawConfig,
  SecretInput,
} from "./goodclaw-runtime.js";
