// Lobster API module exposes the plugin public contract.
export { definePluginEntry } from "goodclaw/plugin-sdk/core";
export type {
  AnyAgentTool,
  GoodClawPluginApi,
  GoodClawPluginToolContext,
  GoodClawPluginToolFactory,
} from "goodclaw/plugin-sdk/core";
export {
  applyWindowsSpawnProgramPolicy,
  materializeWindowsSpawnProgram,
  resolveWindowsSpawnProgramCandidate,
} from "goodclaw/plugin-sdk/windows-spawn";
