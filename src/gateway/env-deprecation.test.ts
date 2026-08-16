// Env deprecation tests ensure legacy prefixed variables warn once without
// leaking secret-shaped names or values.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { captureEnv, deleteTestEnvValue, withEnv } from "../test-utils/env.js";

let warnLegacyGoodClawEnvVars: typeof import("./env-deprecation.js").warnLegacyGoodClawEnvVars;

describe("warnLegacyGoodClawEnvVars", () => {
  let envSnapshot: ReturnType<typeof captureEnv>;
  let emitWarning: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    vi.resetModules();
    ({ warnLegacyGoodClawEnvVars } = await import("./env-deprecation.js"));
    envSnapshot = captureEnv(["NODE_ENV", "VITEST"]);
    emitWarning = vi.spyOn(process, "emitWarning").mockImplementation(() => {});
    deleteTestEnvValue("NODE_ENV");
    deleteTestEnvValue("VITEST");
  });

  afterEach(() => {
    emitWarning.mockRestore();
    envSnapshot.restore();
  });

  it("warns with counts and prefixes instead of secret-shaped env names", () => {
    warnLegacyGoodClawEnvVars({
      CLAWDBOT_GATEWAY_TOKEN: "old-token",
      MOLTBOT_GATEWAY_PASSWORD: "old-password", // pragma: allowlist secret
      "CLAWDBOT_MALICIOUS\nforged": "old-value",
    });

    expect(emitWarning).toHaveBeenCalledOnce();
    const [message, options] = emitWarning.mock.calls.at(0) as [
      string,
      { code: string; type: string },
    ];
    expect(message).toContain("Legacy CLAWDBOT_*, MOLTBOT_* environment variables");
    expect(message).toContain("3 total");
    expect(message).toContain("replacing the legacy prefix with GOODCLAW_");
    expect(message).not.toContain("GATEWAY_TOKEN");
    expect(message).not.toContain("GATEWAY_PASSWORD");
    expect(message).not.toContain("forged");
    expect(options).toEqual({
      code: "GOODCLAW_LEGACY_ENV_VARS",
      type: "DeprecationWarning",
    });
  });

  it("does not warn for current GOODCLAW names", () => {
    warnLegacyGoodClawEnvVars({ GOODCLAW_GATEWAY_TOKEN: "token" });

    expect(emitWarning).not.toHaveBeenCalled();
  });

  it("warns only once after a successful emit", () => {
    warnLegacyGoodClawEnvVars({ CLAWDBOT_GATEWAY_TOKEN: "old-token" });
    warnLegacyGoodClawEnvVars({ MOLTBOT_GATEWAY_TOKEN: "old-token" });

    expect(emitWarning).toHaveBeenCalledOnce();
  });

  it("retries if emitWarning throws before the warning is emitted", () => {
    emitWarning
      .mockImplementationOnce(() => {
        throw new Error("warning sink failed");
      })
      .mockImplementationOnce(() => {});

    expect(() => warnLegacyGoodClawEnvVars({ CLAWDBOT_GATEWAY_TOKEN: "old-token" })).toThrow(
      "warning sink failed",
    );
    warnLegacyGoodClawEnvVars({ CLAWDBOT_GATEWAY_TOKEN: "old-token" });

    expect(emitWarning).toHaveBeenCalledTimes(2);
  });

  it("suppresses warning noise based on the passed env", () => {
    warnLegacyGoodClawEnvVars({
      CLAWDBOT_GATEWAY_TOKEN: "old-token",
      VITEST: "true",
    });

    expect(emitWarning).not.toHaveBeenCalled();
  });

  it("does not let process.env test flags suppress a synthetic env", () => {
    withEnv({ VITEST: "true" }, () => {
      warnLegacyGoodClawEnvVars({ CLAWDBOT_GATEWAY_TOKEN: "old-token" });

      expect(emitWarning).toHaveBeenCalledOnce();
    });
  });
});
