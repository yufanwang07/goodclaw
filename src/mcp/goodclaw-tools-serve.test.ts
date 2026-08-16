// GoodClaw MCP tools tests cover core tool server startup and registration.
import { afterEach, describe, expect, it, vi } from "vitest";
import { hashSystemAgentOperation } from "../agents/tools/system-agent-tool.js";
import {
  buildSystemAgentToolsMcpServerConfig,
  GOODCLAW_TOOLS_MCP_SYSTEM_AGENT_APPROVAL_ARMED_ENV,
  GOODCLAW_TOOLS_MCP_SYSTEM_AGENT_PROPOSAL_ENV,
  GOODCLAW_TOOLS_MCP_SYSTEM_AGENT_SURFACE_ENV,
  GOODCLAW_TOOLS_MCP_TOOLS_ENV,
  resolveGoodClawToolsMcpSystemAgentSurface,
  resolveGoodClawToolsMcpToolSelection,
} from "./goodclaw-tools-serve-config.js";
import {
  GOODCLAW_TOOLS_MCP_AGENT_SESSION_KEY_ENV,
  resolveGoodClawToolsForMcp,
  resolveGoodClawToolsMcpAgentSessionKey,
} from "./goodclaw-tools-serve.js";
import { createPluginToolsMcpHandlers } from "./plugin-tools-handlers.js";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("GoodClaw tools MCP server", () => {
  it("exposes cron", async () => {
    const handlers = createPluginToolsMcpHandlers(
      resolveGoodClawToolsForMcp({ agentSessionKey: "agent:worker:main" }),
    );

    const listed = await handlers.listTools();
    expect(listed.tools.map((tool) => tool.name)).toContain("automations");
  });

  it("gates cron trigger surfaces by the host config", () => {
    const jobKeys = (config: unknown) => {
      const [tool] = resolveGoodClawToolsForMcp({
        agentSessionKey: "agent:worker:main",
        config: config as never,
      });
      if (!tool) {
        throw new Error("expected the automations tool to be resolved");
      }
      const parameters = tool.parameters as unknown as {
        properties: { job: { properties: Record<string, unknown> } };
      };
      return Object.keys(parameters.properties.job.properties);
    };

    expect(jobKeys({ cron: { triggers: { enabled: false } } })).not.toContain("trigger");
    expect(jobKeys({ cron: {} })).not.toContain("trigger");
    expect(jobKeys({ cron: { triggers: { enabled: true } } })).toContain("trigger");
  });

  it("requires the managed bridge to pass a real agent session key", () => {
    expect(() => resolveGoodClawToolsForMcp({ agentSessionKey: "" })).toThrow(
      GOODCLAW_TOOLS_MCP_AGENT_SESSION_KEY_ENV,
    );
  });

  it("reads the managed bridge agent session key from env", () => {
    expect(
      resolveGoodClawToolsMcpAgentSessionKey({
        [GOODCLAW_TOOLS_MCP_AGENT_SESSION_KEY_ENV]: " agent:worker:main ",
      }),
    ).toBe("agent:worker:main");
  });

  it("serves the ring-zero goodclaw tool without an agent session key", async () => {
    const handlers = createPluginToolsMcpHandlers(
      resolveGoodClawToolsForMcp({ tools: ["goodclaw"], systemAgentSurface: "cli" }),
    );

    const listed = await handlers.listTools();
    expect(listed.tools.map((tool) => tool.name)).toEqual(["goodclaw"]);
  });

  it("returns approved CLI MCP mutations to the host instead of applying them", async () => {
    const operation = { kind: "config-set", path: "gateway.port", value: "19001" } as const;
    vi.stubEnv(GOODCLAW_TOOLS_MCP_SYSTEM_AGENT_APPROVAL_ARMED_ENV, "1");
    vi.stubEnv(GOODCLAW_TOOLS_MCP_SYSTEM_AGENT_PROPOSAL_ENV, hashSystemAgentOperation(operation));
    const handlers = createPluginToolsMcpHandlers(
      resolveGoodClawToolsForMcp({ tools: ["goodclaw"], systemAgentSurface: "cli" }),
    );

    const result = await handlers.callTool({
      name: "goodclaw",
      arguments: {
        action: "config_set",
        path: "gateway.port",
        value: "19001",
        approved: true,
      },
    });

    expect(JSON.stringify(result)).toContain("directive:approved-operation:");
  });

  it("parses the served tool selection from env and defaults to cron", () => {
    expect(resolveGoodClawToolsMcpToolSelection({})).toEqual(["cron"]);
    expect(
      resolveGoodClawToolsMcpToolSelection({
        [GOODCLAW_TOOLS_MCP_TOOLS_ENV]: " goodclaw , cron ",
      }),
    ).toEqual(["goodclaw", "cron"]);
    expect(() =>
      resolveGoodClawToolsMcpToolSelection({ [GOODCLAW_TOOLS_MCP_TOOLS_ENV]: "exec" }),
    ).toThrow(GOODCLAW_TOOLS_MCP_TOOLS_ENV);
  });

  it("parses the goodclaw surface from env and defaults to cli", () => {
    expect(resolveGoodClawToolsMcpSystemAgentSurface({})).toBe("cli");
    expect(
      resolveGoodClawToolsMcpSystemAgentSurface({
        [GOODCLAW_TOOLS_MCP_SYSTEM_AGENT_SURFACE_ENV]: "gateway",
      }),
    ).toBe("gateway");
    expect(() =>
      resolveGoodClawToolsMcpSystemAgentSurface({
        [GOODCLAW_TOOLS_MCP_SYSTEM_AGENT_SURFACE_ENV]: "remote",
      }),
    ).toThrow(GOODCLAW_TOOLS_MCP_SYSTEM_AGENT_SURFACE_ENV);
  });

  it("builds a goodclaw-only stdio server config under the goodclaw name", () => {
    const config = buildSystemAgentToolsMcpServerConfig({ surface: "gateway" });

    expect(Object.keys(config.mcpServers)).toEqual(["goodclaw"]);
    const server = config.mcpServers.goodclaw as {
      command?: string;
      args?: string[];
      env?: Record<string, string>;
    };
    expect(server.command).toBe(process.execPath);
    expect(server.args?.at(-1)).toMatch(/goodclaw-tools-serve\.(js|ts)$/);
    expect(server.env).toEqual({
      [GOODCLAW_TOOLS_MCP_TOOLS_ENV]: "goodclaw",
      [GOODCLAW_TOOLS_MCP_SYSTEM_AGENT_SURFACE_ENV]: "gateway",
    });
  });
});
