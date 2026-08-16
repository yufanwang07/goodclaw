import type { GoodClawConfig } from "../../config/types.goodclaw.js";

// Reply completeness is process-local metadata. Keep it off config objects so
// frozen runtime snapshots and identity-keyed caches remain valid.
const replyConfigRuntimeModes = new WeakMap<GoodClawConfig, "fast" | "full">();

export function markReplyConfigRuntimeMode<T extends GoodClawConfig>(
  config: T,
  runtimeMode: "fast" | "full",
): T {
  replyConfigRuntimeModes.set(config, runtimeMode);
  return config;
}

export function isCompleteReplyConfig(config: unknown): config is GoodClawConfig {
  return Boolean(
    config && typeof config === "object" && replyConfigRuntimeModes.has(config as GoodClawConfig),
  );
}

export function usesFullReplyRuntime(config: unknown): boolean {
  if (!config || typeof config !== "object") {
    return false;
  }
  const mode = replyConfigRuntimeModes.get(config as GoodClawConfig);
  return mode === "full";
}
