// Diffs API module exposes the plugin public contract.
export type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
export {
  definePluginEntry,
  type AnyAgentTool,
  type GoodClawPluginApi,
  type GoodClawPluginConfigSchema,
  type GoodClawPluginToolContext,
  type PluginLogger,
} from "goodclaw/plugin-sdk/plugin-entry";
export { resolvePreferredGoodClawTmpDir } from "goodclaw/plugin-sdk/temp-path";
