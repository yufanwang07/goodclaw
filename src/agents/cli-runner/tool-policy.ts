import type { CliBackendToolAvailability } from "../../plugins/cli-backend.types.js";
import { normalizeToolPolicyName } from "../tool-policy.js";

/** Transport prefix CLI harnesses use for loopback GoodClaw MCP tool names. */
const GOODCLAW_MCP_TOOL_PREFIX = "mcp__goodclaw__";

/** Strips the loopback MCP transport prefix so observers see gateway tool names. */
export function stripGoodClawMcpToolPrefix(toolName: string): string {
  return toolName.startsWith(GOODCLAW_MCP_TOOL_PREFIX)
    ? toolName.slice(GOODCLAW_MCP_TOOL_PREFIX.length)
    : toolName;
}

/** Builds the public backend contract plus the shipped beta MCP-name projection. */
export function buildCliBackendToolAvailability(availability: {
  native: readonly string[];
  goodClaw: readonly string[];
}): CliBackendToolAvailability {
  return {
    native: availability.native,
    goodClaw: availability.goodClaw,
    mcp: availability.goodClaw.map((toolName) => `${GOODCLAW_MCP_TOOL_PREFIX}${toolName}`),
  };
}

/** Keeps only explicit runtime caps for backend-owned exact translation. */
export function resolveCliRuntimeToolsAllow(
  toolsAllow?: string[],
  _toolsAllowIsDefault?: boolean,
): string[] | undefined {
  if (toolsAllow === undefined) {
    return undefined;
  }
  return toolsAllow.some((toolName) => normalizeToolPolicyName(toolName) === "*")
    ? undefined
    : toolsAllow;
}
