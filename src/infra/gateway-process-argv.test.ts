// Tests gateway process argv parsing for diagnostics.
import { describe, expect, it } from "vitest";
import {
  isGatewayArgv,
  isGoodClawArgv,
  isGoodClawCommandArgv,
  parseProcCmdline,
} from "./gateway-process-argv.js";

describe("parseProcCmdline", () => {
  it("splits null-delimited argv and trims empty entries", () => {
    expect(parseProcCmdline(" node \0 gateway \0\0 --port \0 18789 \0")).toEqual([
      "node",
      "gateway",
      "--port",
      "18789",
    ]);
  });

  it("keeps non-delimited single arguments and drops whitespace-only entries", () => {
    expect(parseProcCmdline(" gateway ")).toEqual(["gateway"]);
    expect(parseProcCmdline(" \0\t\0 ")).toStrictEqual([]);
  });
});

describe("isGatewayArgv", () => {
  it("requires a gateway token", () => {
    expect(isGatewayArgv(["node", "dist/index.js", "--port", "18789"])).toBe(false);
  });

  it("matches known entrypoints across slash and case variants", () => {
    expect(isGatewayArgv(["NODE", "C:\\GoodClaw\\DIST\\ENTRY.JS", "gateway"])).toBe(true);
    expect(isGatewayArgv(["bun", "/srv/goodclaw/scripts/run-node.mjs", "gateway"])).toBe(true);
    expect(isGatewayArgv(["node", "/srv/goodclaw/goodclaw.mjs", "gateway"])).toBe(true);
    expect(isGatewayArgv(["tsx", "/srv/goodclaw/src/entry.ts", "gateway"])).toBe(true);
    expect(isGatewayArgv(["tsx", "/srv/goodclaw/src/index.ts", "gateway"])).toBe(true);
  });

  it("matches the goodclaw executable but gates the gateway binary behind the opt-in flag", () => {
    expect(isGatewayArgv(["C:\\bin\\goodclaw.cmd", "gateway"])).toBe(true);
    expect(isGatewayArgv(["/usr/local/bin/goodclaw-gateway", "gateway"])).toBe(false);
    expect(isGatewayArgv(["goodclaw-gateway"])).toBe(false);
    expect(
      isGatewayArgv(["/usr/local/bin/goodclaw-gateway", "gateway"], {
        allowGatewayBinary: true,
      }),
    ).toBe(true);
    expect(
      isGatewayArgv(["C:\\bin\\goodclaw-gateway.EXE", "gateway"], {
        allowGatewayBinary: true,
      }),
    ).toBe(true);
    expect(isGatewayArgv(["goodclaw-gateway"], { allowGatewayBinary: true })).toBe(true);
  });

  it("rejects unknown gateway argv even when the token is present", () => {
    expect(isGatewayArgv(["node", "/srv/goodclaw/custom.js", "gateway"])).toBe(false);
    expect(isGatewayArgv(["python", "gateway", "script.py"])).toBe(false);
  });
});

describe("isGoodClawCommandArgv", () => {
  it("matches doctor across source, built, and installed entrypoints", () => {
    expect(isGoodClawCommandArgv(["node", "/srv/goodclaw/goodclaw.mjs", "doctor"], "doctor")).toBe(
      true,
    );
    expect(
      isGoodClawCommandArgv(["NODE", "C:\\GoodClaw\\DIST\\ENTRY.JS", "DOCTOR"], "doctor"),
    ).toBe(true);
    expect(isGoodClawCommandArgv(["C:\\bin\\goodclaw.cmd", "doctor", "--fix"], "doctor")).toBe(
      true,
    );
  });

  it("rejects other GoodClaw commands and unrelated doctor processes", () => {
    expect(isGoodClawCommandArgv(["goodclaw", "gateway"], "doctor")).toBe(false);
    expect(isGoodClawCommandArgv(["python", "doctor", "worker.py"], "doctor")).toBe(false);
  });
});

describe("isGoodClawArgv", () => {
  it.each([
    ["agent exec", ["goodclaw", "agent", "exec", "task"]],
    ["local TUI", ["node", "/srv/goodclaw/goodclaw.mjs", "tui", "--local"]],
    ["models probe", ["goodclaw", "models", "status", "--probe"]],
    ["bare local TUI", ["goodclaw"]],
  ])("recognizes the %s embedded owner", (_label, argv) => {
    expect(isGoodClawArgv(argv)).toBe(true);
  });

  it("rejects an unrelated process", () => {
    expect(isGoodClawArgv(["python", "worker.py"])).toBe(false);
  });
});
