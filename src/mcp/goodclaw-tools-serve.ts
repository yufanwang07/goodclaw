/**
 * Standalone MCP server for selected built-in GoodClaw tools.
 *
 * Run via: node --import tsx src/mcp/goodclaw-tools-serve.ts
 * Or: bun src/mcp/goodclaw-tools-serve.ts
 */
import { pathToFileURL } from "node:url";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { AUTOMATIONS_TOOL_NAME } from "../agents/tools/automations-tool-name.js";
import type { AnyAgentTool } from "../agents/tools/common.js";
import { createCronTool } from "../agents/tools/cron-tool.js";
import { createSystemAgentTool } from "../agents/tools/system-agent-tool.js";
import type { SystemAgentToolOptions } from "../agents/tools/system-agent-tool.js";
import { getRuntimeConfig } from "../config/config.js";
import type { GoodClawConfig } from "../config/types.goodclaw.js";
import { formatErrorMessage } from "../infra/errors.js";
import {
  GOODCLAW_TOOLS_MCP_AGENT_SESSION_KEY_ENV,
  resolveToolsMcpAgentSessionKey,
} from "./agent-session-env.js";
import {
  resolveGoodClawToolsMcpSystemAgentApproval,
  resolveGoodClawToolsMcpSystemAgentSurface,
  resolveGoodClawToolsMcpToolSelection,
  type GoodClawToolsMcpToolId,
} from "./goodclaw-tools-serve-config.js";
import { connectToolsMcpServerToStdio, createToolsMcpServer } from "./tools-stdio-server.js";

export {
  GOODCLAW_TOOLS_MCP_SYSTEM_AGENT_SURFACE_ENV,
  GOODCLAW_TOOLS_MCP_TOOLS_ENV,
} from "./goodclaw-tools-serve-config.js";

export { GOODCLAW_TOOLS_MCP_AGENT_SESSION_KEY_ENV } from "./agent-session-env.js";

export function resolveGoodClawToolsMcpAgentSessionKey(
  env: NodeJS.ProcessEnv = process.env,
): string | undefined {
  return resolveToolsMcpAgentSessionKey(env);
}

export function resolveGoodClawToolsForMcp(
  params: {
    agentSessionKey?: string;
    tools?: GoodClawToolsMcpToolId[];
    systemAgentSurface?: SystemAgentToolOptions["surface"];
    config?: GoodClawConfig;
  } = {},
): AnyAgentTool[] {
  const selection = params.tools ?? resolveGoodClawToolsMcpToolSelection();
  return selection.map((tool) => {
    if (tool === "goodclaw") {
      return createSystemAgentTool({
        surface: params.systemAgentSurface ?? resolveGoodClawToolsMcpSystemAgentSurface(),
        ...resolveGoodClawToolsMcpSystemAgentApproval(),
      });
    }
    const agentSessionKey = (
      params.agentSessionKey ?? resolveGoodClawToolsMcpAgentSessionKey()
    )?.trim();
    if (!agentSessionKey) {
      throw new Error(`${GOODCLAW_TOOLS_MCP_AGENT_SESSION_KEY_ENV} is required`);
    }
    return createCronTool({
      agentSessionKey,
      // Same host-config resolution as plugin-tools-serve: the advertised cron
      // surface must reflect this deployment's cron.triggers.enabled gate.
      config: params.config ?? getRuntimeConfig(),
      creatorToolAllowlist: [{ name: AUTOMATIONS_TOOL_NAME }],
    });
  });
}

function createGoodClawToolsMcpServer(
  params: {
    tools?: AnyAgentTool[];
  } = {},
): Server {
  const tools = params.tools ?? resolveGoodClawToolsForMcp();
  return createToolsMcpServer({ name: "goodclaw-tools", tools });
}

async function serveGoodClawToolsMcp(): Promise<void> {
  const server = createGoodClawToolsMcpServer();
  await connectToolsMcpServerToStdio(server);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  serveGoodClawToolsMcp().catch((err: unknown) => {
    process.stderr.write(`goodclaw-tools-serve: ${formatErrorMessage(err)}\n`);
    process.exit(1);
  });
}
