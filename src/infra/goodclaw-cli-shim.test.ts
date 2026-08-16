import fs from "node:fs/promises";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createExecTool } from "../agents/bash-tools.js";
import { resolveExecToolConfig } from "../agents/lazy-exec-tool.js";
import type { GoodClawConfig } from "../config/types.goodclaw.js";
import { captureEnv } from "../test-utils/env.js";
import { withTempDir } from "../test-utils/temp-dir.js";
import { clearGatewayAgentCliShim, prepareGatewayAgentCliShim } from "./goodclaw-cli-shim.js";

const envSnapshot = captureEnv(["GOODCLAW_EXEC_SHELL_SNAPSHOT", "GOODCLAW_PROFILE", "PATH"]);

afterEach(() => {
  clearGatewayAgentCliShim();
  envSnapshot.restore();
});

function readExecText(result: Awaited<ReturnType<ReturnType<typeof createExecTool>["execute"]>>) {
  return result.content.find((entry) => entry.type === "text")?.text?.trim() ?? "";
}

describe.skipIf(process.platform === "win32")("Gateway agent CLI shim", () => {
  it.each([
    { profile: "work", expectedArgs: ["--profile", "work", "probe"] },
    { profile: undefined, expectedArgs: ["probe"] },
  ])("pins the running CLI before configured PATH entries (profile=$profile)", async (testCase) => {
    await withTempDir("goodclaw-agent-cli-shim-", async (root) => {
      const entryPath = path.join(root, "gateway-entry.mjs");
      const staleBinDir = path.join(root, "stale-bin");
      const staleCliPath = path.join(staleBinDir, "goodclaw");
      const stateDir = path.join(root, "state");
      await fs.mkdir(staleBinDir, { recursive: true });
      await fs.writeFile(
        entryPath,
        'console.log(JSON.stringify({ source: "gateway", args: process.argv.slice(2), pathHead: process.env.PATH?.split(":")[0] }));\n',
      );
      await fs.writeFile(staleCliPath, "#!/bin/sh\nprintf '%s\\n' '{\"source\":\"stale\"}'\n", {
        mode: 0o700,
      });

      const shim = await prepareGatewayAgentCliShim({
        env: testCase.profile ? { GOODCLAW_PROFILE: testCase.profile } : {},
        invocation: { command: process.execPath, args: [entryPath], cwd: root },
        stateDir,
      });
      const config = {
        tools: { exec: { pathPrepend: [staleBinDir] } },
      } satisfies GoodClawConfig;
      const execConfig = resolveExecToolConfig({ cfg: config });
      expect(execConfig.pathPrepend?.slice(0, 2)).toEqual([shim.binDir, staleBinDir]);

      process.env.GOODCLAW_EXEC_SHELL_SNAPSHOT = "0";
      process.env.PATH = `${staleBinDir}${path.delimiter}${process.env.PATH ?? ""}`;
      delete process.env.GOODCLAW_PROFILE;
      const tool = createExecTool({
        ...execConfig,
        host: "gateway",
        security: "full",
        ask: "off",
        cwd: root,
        notifyOnExit: false,
      });
      const result = await tool.execute("gateway-cli-version-probe", {
        command: "goodclaw probe",
        yieldMs: 120_000,
      });
      expect(JSON.parse(readExecText(result))).toEqual({
        source: "gateway",
        args: testCase.expectedArgs,
        pathHead: shim.binDir,
      });
    });
  });
});

it("renders a Windows PATH launcher for the running CLI", async () => {
  await withTempDir("goodclaw-agent-cli-shim-win-", async (root) => {
    const result = await prepareGatewayAgentCliShim({
      env: { GOODCLAW_PROFILE: "work" },
      invocation: {
        command: "C:\\Program Files\\nodejs\\node.exe",
        args: ["C:\\GoodClaw\\dist\\index.js"],
        cwd: "C:\\GoodClaw",
      },
      platform: "win32",
      stateDir: root,
    });

    expect(path.basename(result.executablePath)).toBe("goodclaw.cmd");
    expect(await fs.readFile(result.executablePath, "utf8")).toBe(
      '@echo off\r\n"C:\\Program Files\\nodejs\\node.exe" C:\\GoodClaw\\dist\\index.js --profile work %*\r\n',
    );
  });
});
