import { normalizeOptionalString } from "@goodclaw/normalization-core/string-coerce";
import { resolveDefaultAgentId } from "../agents/agent-scope.js";
import { tryResolveLegacyCompatibilityAgentId } from "../config/legacy.default-agent-owner.js";
import type { GoodClawConfig } from "../config/types.goodclaw.js";
import { normalizeAgentId } from "../routing/session-key.js";

export function resolveAmbientHeartbeatAgentId(cfg: GoodClawConfig): string {
  return normalizeAgentId(
    normalizeOptionalString(cfg.agents?.defaults?.heartbeat?.agentId) ??
      tryResolveLegacyCompatibilityAgentId(cfg) ??
      resolveDefaultAgentId(cfg, {
        surface: "ambient heartbeat scheduling",
        hint: "Set agents.defaults.heartbeat.agentId to the agent that owns ambient heartbeats.",
      }),
  );
}
