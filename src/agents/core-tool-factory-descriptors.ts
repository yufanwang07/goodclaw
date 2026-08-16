/**
 * Static identity for names that select core agent factory families before assembly.
 */

import { AUTOMATIONS_TOOL_NAME } from "./tools/automations-tool-name.js";
import { TASK_VERDICT_TOOL_NAME } from "./tools/task-verdict-tool-name.js";

export type CoreToolFactoryFamily = "base-coding" | "shell" | "goodclaw";

type CoreToolFactoryDescriptor = {
  name: string;
  family: CoreToolFactoryFamily;
};

const CORE_TOOL_FACTORY_DESCRIPTORS = [
  { name: "edit", family: "base-coding" },
  { name: "read", family: "base-coding" },
  { name: "write", family: "base-coding" },
  { name: "apply_patch", family: "shell" },
  { name: "exec", family: "shell" },
  { name: "process", family: "shell" },
  { name: "agents_list", family: "goodclaw" },
  // Static factory identity only; runtime and tools.catalog apply the Swarm config gate.
  { name: "agents_wait", family: "goodclaw" },
  { name: "ask_user", family: "goodclaw" },
  { name: "goodclaw", family: "goodclaw" },
  { name: "computer", family: "goodclaw" },
  { name: "conversations_list", family: "goodclaw" },
  { name: "conversations_send", family: "goodclaw" },
  { name: "conversations_turn", family: "goodclaw" },
  { name: AUTOMATIONS_TOOL_NAME, family: "goodclaw" },
  { name: "dashboard", family: "goodclaw" },
  { name: "gateway", family: "goodclaw" },
  { name: "get_goal", family: "goodclaw" },
  { name: "heartbeat_respond", family: "goodclaw" },
  { name: "image", family: "goodclaw" },
  { name: "image_generate", family: "goodclaw" },
  { name: "message", family: "goodclaw" },
  { name: "mobile_ui", family: "goodclaw" },
  { name: "music_generate", family: "goodclaw" },
  { name: "nodes", family: "goodclaw" },
  { name: "pdf", family: "goodclaw" },
  { name: "session_status", family: "goodclaw" },
  { name: "show_widget", family: "goodclaw" },
  { name: "sessions", family: "goodclaw" },
  { name: "sessions_history", family: "goodclaw" },
  { name: "sessions_list", family: "goodclaw" },
  { name: "sessions_search", family: "goodclaw" },
  { name: "sessions_send", family: "goodclaw" },
  { name: "sessions_spawn", family: "goodclaw" },
  { name: "sessions_yield", family: "goodclaw" },
  { name: "structured_output", family: "goodclaw" },
  { name: TASK_VERDICT_TOOL_NAME, family: "goodclaw" },
  { name: "skill_workshop", family: "goodclaw" },
  { name: "suggest_task", family: "goodclaw" },
  { name: "create_goal", family: "goodclaw" },
  { name: "subagents", family: "goodclaw" },
  { name: "terminal", family: "goodclaw" },
  { name: "portal", family: "goodclaw" },
  { name: "transcripts", family: "goodclaw" },
  { name: "tts", family: "goodclaw" },
  { name: "update_goal", family: "goodclaw" },
  { name: "update_plan", family: "goodclaw" },
  { name: "dismiss_task", family: "goodclaw" },
  { name: "video_generate", family: "goodclaw" },
  { name: "web_fetch", family: "goodclaw" },
  { name: "web_search", family: "goodclaw" },
] as const satisfies readonly CoreToolFactoryDescriptor[];

const CORE_TOOL_FACTORY_FAMILY_BY_NAME = new Map<string, CoreToolFactoryFamily>(
  CORE_TOOL_FACTORY_DESCRIPTORS.map(({ name, family }) => [name, family]),
);

export type GoodClawCodingToolConstructionPlan = {
  includeBaseCodingTools: boolean;
  includeShellTools: boolean;
  includeChannelTools: boolean;
  includeGoodClawTools: boolean;
  includePluginTools: boolean;
};

export function resolveCoreToolFactoryFamily(name: string): CoreToolFactoryFamily | undefined {
  return CORE_TOOL_FACTORY_FAMILY_BY_NAME.get(name);
}

/**
 * Core coding primitives (file + shell families). Tool-search compaction keeps
 * these directly visible: hiding them behind search adds a lookup round-trip to
 * nearly every coding turn.
 */
export function isCoreCodingSurfaceToolName(name: string): boolean {
  const family = CORE_TOOL_FACTORY_FAMILY_BY_NAME.get(name);
  return family === "base-coding" || family === "shell";
}
