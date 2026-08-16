// Real workspace contract for memory engine foundation concerns.

export {
  resolveAgentContextLimits,
  resolveAgentDir,
  resolveAgentWorkspaceDir,
  resolveDefaultAgentId,
  resolveSessionAgentId,
} from "./host/goodclaw-runtime-agent.js";
export {
  resolveMemorySearchConfig,
  resolveMemorySearchSyncConfig,
  type ResolvedMemorySearchConfig,
  type ResolvedMemorySearchSyncConfig,
} from "./host/goodclaw-runtime-agent.js";
export { parseDurationMs } from "./host/goodclaw-runtime-config.js";
export { loadConfig } from "./host/goodclaw-runtime-config.js";
export { resolveStateDir } from "./host/goodclaw-runtime-config.js";
export { resolveSessionTranscriptsDirForAgent } from "./host/goodclaw-runtime-config.js";
export {
  hasConfiguredSecretInput,
  normalizeResolvedSecretInputString,
} from "./host/goodclaw-runtime-config.js";
export { root } from "./host/goodclaw-runtime-io.js";
export { isPathInside } from "./host/fs-utils.js";
export { createSubsystemLogger } from "./host/goodclaw-runtime-io.js";
export { detectMime } from "./host/goodclaw-runtime-io.js";
export { resolveGlobalSingleton } from "./host/goodclaw-runtime-io.js";
export { onSessionTranscriptUpdate } from "./host/goodclaw-runtime-session.js";
export { splitShellArgs } from "./host/goodclaw-runtime-io.js";
export { runTasksWithConcurrency } from "./host/goodclaw-runtime-io.js";
export {
  shortenHomeInString,
  shortenHomePath,
  resolveUserPath,
  truncateUtf16Safe,
} from "./host/goodclaw-runtime-io.js";
export type { GoodClawConfig } from "./host/goodclaw-runtime-config.js";
export type { SecretInput } from "./host/goodclaw-runtime-config.js";
export type { MemoryCitationsMode } from "./host/goodclaw-runtime-config.js";
export type { MemorySearchConfig } from "./host/goodclaw-runtime-config.js";
