// Tests GoodClaw execution environment construction.
import { describe, expect, it } from "vitest";
import { deleteTestEnvValue, setTestEnvValue } from "../test-utils/env.js";
import {
  ensureGoodClawExecMarkerOnProcess,
  markGoodClawExecEnv,
  GOODCLAW_CLI_ENV_VAR,
} from "./goodclaw-exec-env.js";

const GOODCLAW_CLI_ENV_VALUE = "1";

describe("markGoodClawExecEnv", () => {
  it("returns a cloned env object with the exec marker set", () => {
    const env = { PATH: "/usr/bin", GOODCLAW_CLI: "0" };
    const marked = markGoodClawExecEnv(env);

    expect(marked).toEqual({
      PATH: "/usr/bin",
      GOODCLAW_CLI: GOODCLAW_CLI_ENV_VALUE,
    });
    expect(marked).not.toBe(env);
    expect(env.GOODCLAW_CLI).toBe("0");
  });
});

describe("ensureGoodClawExecMarkerOnProcess", () => {
  it.each([
    {
      name: "mutates and returns the provided process env",
      env: { PATH: "/usr/bin" } as NodeJS.ProcessEnv,
    },
    {
      name: "overwrites an existing marker on the provided process env",
      env: { PATH: "/usr/bin", [GOODCLAW_CLI_ENV_VAR]: "0" } as NodeJS.ProcessEnv,
    },
  ])("$name", ({ env }) => {
    expect(ensureGoodClawExecMarkerOnProcess(env)).toBe(env);
    expect(env[GOODCLAW_CLI_ENV_VAR]).toBe(GOODCLAW_CLI_ENV_VALUE);
  });

  it("defaults to mutating process.env when no env object is provided", () => {
    const previous = process.env[GOODCLAW_CLI_ENV_VAR];
    deleteTestEnvValue(GOODCLAW_CLI_ENV_VAR);

    try {
      expect(ensureGoodClawExecMarkerOnProcess()).toBe(process.env);
      expect(process.env[GOODCLAW_CLI_ENV_VAR]).toBe(GOODCLAW_CLI_ENV_VALUE);
    } finally {
      if (previous === undefined) {
        deleteTestEnvValue(GOODCLAW_CLI_ENV_VAR);
      } else {
        setTestEnvValue(GOODCLAW_CLI_ENV_VAR, previous);
      }
    }
  });
});
