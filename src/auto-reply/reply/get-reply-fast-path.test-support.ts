import type { GoodClawConfig } from "../../config/types.goodclaw.js";
import { markReplyConfigRuntimeMode } from "./reply-config-runtime-mode.js";

export function markCompleteReplyConfig<T extends GoodClawConfig>(
  config: T,
  options?: { runtimeMode?: "fast" | "full" },
): T {
  return markReplyConfigRuntimeMode(config, options?.runtimeMode ?? "fast");
}

export function withFastReplyConfig<T extends GoodClawConfig>(config: T): T {
  return markCompleteReplyConfig(config);
}
