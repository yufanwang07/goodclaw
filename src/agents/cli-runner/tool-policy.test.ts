import { describe, expect, it } from "vitest";
import {
  buildCliBackendToolAvailability,
  resolveCliRuntimeToolsAllow,
  stripGoodClawMcpToolPrefix,
} from "./tool-policy.js";

describe("buildCliBackendToolAvailability", () => {
  it("keeps canonical names and projects the shipped beta MCP transport names", () => {
    expect(
      buildCliBackendToolAvailability({ native: ["Read"], goodClaw: ["message", "write"] }),
    ).toEqual({
      native: ["Read"],
      goodClaw: ["message", "write"],
      mcp: ["mcp__goodclaw__message", "mcp__goodclaw__write"],
    });
  });
});

describe("stripGoodClawMcpToolPrefix", () => {
  it("strips only the loopback transport prefix", () => {
    expect(stripGoodClawMcpToolPrefix("mcp__goodclaw__memory_search")).toBe("memory_search");
    expect(stripGoodClawMcpToolPrefix("memory_search")).toBe("memory_search");
    expect(stripGoodClawMcpToolPrefix("mcp__other__tool")).toBe("mcp__other__tool");
  });
});

describe("resolveCliRuntimeToolsAllow", () => {
  it("keeps every concrete restriction, including server-managed defaults", () => {
    expect(resolveCliRuntimeToolsAllow(undefined)).toBeUndefined();
    expect(resolveCliRuntimeToolsAllow(["memory_search"], true)).toEqual(["memory_search"]);
    expect(resolveCliRuntimeToolsAllow(["*"])).toBeUndefined();
    expect(resolveCliRuntimeToolsAllow(["memory_search"])).toEqual(["memory_search"]);
  });
});
