// Focused runtime contract for memory plugin config/state/helpers.

export type { AnyAgentTool } from "./host/goodclaw-runtime-agent.js";
export { resolveCronStyleNow } from "./host/goodclaw-runtime-agent.js";
export { DEFAULT_AGENT_COMPACTION_RESERVE_TOKENS_FLOOR } from "./host/goodclaw-runtime-agent.js";
export { resolveDefaultAgentId, resolveSessionAgentId } from "./host/goodclaw-runtime-agent.js";
export { resolveMemorySearchConfig } from "./host/goodclaw-runtime-agent.js";
export {
  asToolParamsRecord,
  jsonResult,
  readNumberParam,
  readStringParam,
} from "./host/goodclaw-runtime-agent.js";
export { SILENT_REPLY_TOKEN } from "./host/goodclaw-runtime-session.js";
export { parseNonNegativeByteSize } from "./host/goodclaw-runtime-config.js";
export {
  getRuntimeConfig,
  /** @deprecated Use getRuntimeConfig(), or pass the already loaded config through the call path. */
  loadConfig,
} from "./host/goodclaw-runtime-config.js";
export { resolveStateDir } from "./host/goodclaw-runtime-config.js";
export { resolveSessionTranscriptsDirForAgent } from "./host/goodclaw-runtime-config.js";
export { emptyPluginConfigSchema } from "./host/goodclaw-runtime-memory.js";
export {
  buildActiveMemoryPromptSection,
  getMemoryCapabilityRegistration,
  listActiveMemoryPublicArtifacts,
} from "./host/goodclaw-runtime-memory.js";
export { parseAgentSessionKey } from "./host/goodclaw-runtime-agent.js";
export type { GoodClawConfig } from "./host/goodclaw-runtime-config.js";
export type { MemoryCitationsMode } from "./host/goodclaw-runtime-config.js";
export type {
  MemoryFlushPlan,
  MemoryFlushPlanResolver,
  MemoryPluginCapability,
  MemoryPluginPublicArtifact,
  MemoryPluginPublicArtifactsProvider,
  MemoryPluginRuntime,
  MemoryPromptSectionBuilder,
} from "./host/goodclaw-runtime-memory.js";
export type { GoodClawPluginApi } from "./host/goodclaw-runtime-memory.js";
