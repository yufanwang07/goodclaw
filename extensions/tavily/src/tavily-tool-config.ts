// Tavily helper module supports tavily tool config behavior.
import type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
import type { GoodClawPluginToolContext } from "goodclaw/plugin-sdk/plugin-entry";
import type { GoodClawPluginApi } from "goodclaw/plugin-sdk/plugin-runtime";

export type TavilyToolConfigContext = Pick<
  GoodClawPluginToolContext,
  "config" | "runtimeConfig" | "getRuntimeConfig"
>;

export function resolveTavilyToolConfig(
  api: GoodClawPluginApi,
  ctx?: TavilyToolConfigContext,
): GoodClawConfig {
  return ctx?.getRuntimeConfig?.() ?? ctx?.runtimeConfig ?? ctx?.config ?? api.config;
}
