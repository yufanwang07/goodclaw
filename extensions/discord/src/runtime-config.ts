// Discord helper module supports runtime config behavior.
import {
  getRuntimeConfigSnapshot,
  getRuntimeConfigSourceSnapshot,
  selectApplicableRuntimeConfig,
} from "goodclaw/plugin-sdk/runtime-config-snapshot";
import type { GoodClawConfig } from "./runtime-api.js";

export function selectDiscordRuntimeConfig(inputConfig: GoodClawConfig): GoodClawConfig {
  return (
    selectApplicableRuntimeConfig({
      inputConfig,
      runtimeConfig: getRuntimeConfigSnapshot(),
      runtimeSourceConfig: getRuntimeConfigSourceSnapshot(),
    }) ?? inputConfig
  );
}
