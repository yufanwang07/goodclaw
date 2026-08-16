// Verifies chat-facing CLI snippets execute the GoodClaw CLI even from harness-hosted gateways.
import { describe, expect, it } from "vitest";
import {
  buildCurrentGoodClawCliArgv,
  buildCurrentGoodClawCliCommand,
  buildCurrentGoodClawCliExecEnv,
} from "./commands-goodclaw-cli.js";

describe("buildCurrentGoodClawCliArgv", () => {
  it("delegates launch policy while keeping shell rendering local", () => {
    const args = ["sessions", "export-trajectory"];
    const argv = buildCurrentGoodClawCliArgv(args);
    expect(argv.at(-2)).toBe("sessions");
    expect(argv.at(-1)).toBe("export-trajectory");
    expect(buildCurrentGoodClawCliCommand(args)).toBe(argv.map((value) => `'${value}'`).join(" "));
  });

  it("clears inherited Vitest runner environment for CLI child processes", () => {
    expect(
      buildCurrentGoodClawCliExecEnv({
        PATH: "/usr/bin",
        VITEST: "true",
        VITEST_POOL_ID: "pool",
        GOODCLAW_VITEST_MAX_WORKERS: "1",
      }),
    ).toEqual({
      VITEST: "",
      VITEST_POOL_ID: "",
      GOODCLAW_VITEST_MAX_WORKERS: "",
    });
  });
});
