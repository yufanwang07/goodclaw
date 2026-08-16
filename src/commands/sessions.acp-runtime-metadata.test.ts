// Sessions ACP runtime metadata tests cover session-owned runtime overlays.
import { describe, expect, it } from "vitest";
import { resolveModelAgentRuntimeMetadata } from "../agents/agent-runtime-metadata.js";
import type { GoodClawConfig } from "../config/types.goodclaw.js";
import { parseAgentSessionKey } from "../routing/session-key.js";

const ACP_SESSION_KEY = "agent:copilot:acp:86b7b5af-3773-4a56-b244-069d6c5d3db9";
const NON_ACP_SESSION_KEY = "agent:main:main";

function buildConfigWithoutAgentRuntimePolicy(): GoodClawConfig {
  return {
    agents: {
      list: [{ id: "copilot" }, { id: "main", default: true }],
      defaults: {},
    },
  } as GoodClawConfig;
}

function computeSessionAgentRuntime(params: {
  cfg: GoodClawConfig;
  sessionKey: string;
  fallbackAgentId: string;
  acpRuntime?: boolean;
  acpBackend?: string;
}): ReturnType<typeof resolveModelAgentRuntimeMetadata> {
  const agentId = parseAgentSessionKey(params.sessionKey)?.agentId ?? params.fallbackAgentId;
  return resolveModelAgentRuntimeMetadata({
    cfg: params.cfg,
    agentId,
    sessionKey: params.sessionKey,
    acpRuntime: params.acpRuntime,
    acpBackend: params.acpBackend,
  });
}

describe("session ACP runtime metadata", () => {
  it("prefers an explicit ACP backend", () => {
    const agentRuntime = computeSessionAgentRuntime({
      cfg: buildConfigWithoutAgentRuntimePolicy(),
      sessionKey: ACP_SESSION_KEY,
      fallbackAgentId: "copilot",
      acpRuntime: true,
      acpBackend: "custom-backend",
    });

    expect(agentRuntime).toEqual({ id: "custom-backend", source: "session-key" });
  });

  it("falls back to acpx when ACP metadata has no backend", () => {
    const agentRuntime = computeSessionAgentRuntime({
      cfg: buildConfigWithoutAgentRuntimePolicy(),
      sessionKey: ACP_SESSION_KEY,
      fallbackAgentId: "copilot",
      acpRuntime: true,
    });

    expect(agentRuntime).toEqual({ id: "acpx", source: "session-key" });
  });

  it("does not overlay ACP-shaped bridge sessions without ACP metadata", () => {
    const agentRuntime = computeSessionAgentRuntime({
      cfg: buildConfigWithoutAgentRuntimePolicy(),
      sessionKey: ACP_SESSION_KEY,
      fallbackAgentId: "copilot",
      acpRuntime: false,
    });

    expect(agentRuntime.id).not.toBe("acpx");
    expect(agentRuntime.source).not.toBe("session-key");
  });

  it("preserves locked Codex ownership ahead of stale GoodClaw session metadata", () => {
    const agentRuntime = resolveModelAgentRuntimeMetadata({
      cfg: {
        agents: {
          defaults: {
            models: {
              "openai/gpt-5.5": { agentRuntime: { id: "goodclaw" } },
            },
          },
        },
      } as GoodClawConfig,
      agentId: "main",
      provider: "openai",
      model: "gpt-5.5",
      sessionKey: NON_ACP_SESSION_KEY,
      sessionEntry: {
        agentHarnessId: "codex",
        agentRuntimeOverride: "goodclaw",
        modelSelectionLocked: true,
      },
    });

    expect(agentRuntime).toEqual({ id: "codex", source: "session" });
  });
});
