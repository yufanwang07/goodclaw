// Profile CLI tests cover profile selection, persistence, and command wiring.
import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatCliCommand } from "./command-format.js";
import { applyCliProfileEnv, parseCliProfileArgs } from "./profile.js";

describe("parseCliProfileArgs", () => {
  it("leaves gateway --dev for subcommands", () => {
    const res = parseCliProfileArgs([
      "node",
      "goodclaw",
      "gateway",
      "--dev",
      "--allow-unconfigured",
    ]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBeNull();
    expect(res.argv).toEqual(["node", "goodclaw", "gateway", "--dev", "--allow-unconfigured"]);
  });

  it("leaves gateway --dev for subcommands after leading root options", () => {
    const res = parseCliProfileArgs([
      "node",
      "goodclaw",
      "--no-color",
      "gateway",
      "--dev",
      "--allow-unconfigured",
    ]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBeNull();
    expect(res.argv).toEqual([
      "node",
      "goodclaw",
      "--no-color",
      "gateway",
      "--dev",
      "--allow-unconfigured",
    ]);
  });

  it("still accepts global --dev before subcommand", () => {
    const res = parseCliProfileArgs(["node", "goodclaw", "--dev", "gateway"]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBe("dev");
    expect(res.argv).toEqual(["node", "goodclaw", "gateway"]);
  });

  it("parses --profile value and strips it", () => {
    const res = parseCliProfileArgs(["node", "goodclaw", "--profile", "work", "status"]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBe("work");
    expect(res.argv).toEqual(["node", "goodclaw", "status"]);
  });

  it("parses interleaved --profile after the command token", () => {
    const res = parseCliProfileArgs(["node", "goodclaw", "status", "--profile", "work", "--deep"]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBe("work");
    expect(res.argv).toEqual(["node", "goodclaw", "status", "--deep"]);
  });

  it("preserves Matrix QA --profile for the command parser", () => {
    const res = parseCliProfileArgs([
      "node",
      "goodclaw",
      "qa",
      "matrix",
      "--profile",
      "fast",
      "--fail-fast",
    ]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBeNull();
    expect(res.argv).toEqual([
      "node",
      "goodclaw",
      "qa",
      "matrix",
      "--profile",
      "fast",
      "--fail-fast",
    ]);
  });

  it("preserves Matrix QA --profile after leading root options", () => {
    const res = parseCliProfileArgs([
      "node",
      "goodclaw",
      "--no-color",
      "qa",
      "matrix",
      "--profile=fast",
    ]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBeNull();
    expect(res.argv).toEqual(["node", "goodclaw", "--no-color", "qa", "matrix", "--profile=fast"]);
  });

  it("parses qa run --profile smoke-ci as a root profile", () => {
    const res = parseCliProfileArgs([
      "node",
      "goodclaw",
      "qa",
      "run",
      "--profile",
      "smoke-ci",
      "--category",
      "agent-runtime.agent-turn-execution",
    ]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBe("smoke-ci");
    expect(res.argv).toEqual([
      "node",
      "goodclaw",
      "qa",
      "run",
      "--category",
      "agent-runtime.agent-turn-execution",
    ]);
  });

  it("parses qa run --profile=release self-check invocations as root profiles", () => {
    const res = parseCliProfileArgs([
      "node",
      "goodclaw",
      "qa",
      "run",
      "--profile=release",
      "--output",
      "qa-report.md",
    ]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBe("release");
    expect(res.argv).toEqual(["node", "goodclaw", "qa", "run", "--output", "qa-report.md"]);
  });

  it("preserves qa run --qa-profile for the command parser", () => {
    const res = parseCliProfileArgs([
      "node",
      "goodclaw",
      "qa",
      "run",
      "--qa-profile",
      "smoke-ci",
      "--surface",
      "agent-runtime",
    ]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBeNull();
    expect(res.argv).toEqual([
      "node",
      "goodclaw",
      "qa",
      "run",
      "--qa-profile",
      "smoke-ci",
      "--surface",
      "agent-runtime",
    ]);
  });

  it("parses arbitrary qa run --profile values as root profiles", () => {
    const res = parseCliProfileArgs([
      "node",
      "goodclaw",
      "qa",
      "run",
      "--profile",
      "work",
      "--output",
      "qa-report.md",
    ]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBe("work");
    expect(res.argv).toEqual(["node", "goodclaw", "qa", "run", "--output", "qa-report.md"]);
  });

  it("parses arbitrary qa run --profile= values as root profiles", () => {
    const res = parseCliProfileArgs([
      "node",
      "goodclaw",
      "qa",
      "run",
      "--profile=work",
      "--output",
      "qa-report.md",
    ]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBe("work");
    expect(res.argv).toEqual(["node", "goodclaw", "qa", "run", "--output", "qa-report.md"]);
  });

  it("still parses root --profile before qa run", () => {
    const res = parseCliProfileArgs([
      "node",
      "goodclaw",
      "--profile",
      "work",
      "qa",
      "run",
      "--qa-profile",
      "smoke-ci",
    ]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBe("work");
    expect(res.argv).toEqual(["node", "goodclaw", "qa", "run", "--qa-profile", "smoke-ci"]);
  });

  it("still parses root --profile before Matrix QA", () => {
    const res = parseCliProfileArgs([
      "node",
      "goodclaw",
      "--profile",
      "work",
      "qa",
      "matrix",
      "--fail-fast",
    ]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBe("work");
    expect(res.argv).toEqual(["node", "goodclaw", "qa", "matrix", "--fail-fast"]);
  });

  it("parses interleaved --dev after the command token", () => {
    const res = parseCliProfileArgs(["node", "goodclaw", "status", "--dev"]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBe("dev");
    expect(res.argv).toEqual(["node", "goodclaw", "status"]);
  });

  it("rejects missing profile value", () => {
    const res = parseCliProfileArgs(["node", "goodclaw", "--profile"]);
    expect(res.ok).toBe(false);
  });

  it.each([
    ["--dev first", ["node", "goodclaw", "--dev", "--profile", "work", "status"]],
    ["--profile first", ["node", "goodclaw", "--profile", "work", "--dev", "status"]],
    ["interleaved after command", ["node", "goodclaw", "status", "--profile", "work", "--dev"]],
  ])("rejects combining --dev with --profile (%s)", (_name, argv) => {
    const res = parseCliProfileArgs(argv);
    expect(res.ok).toBe(false);
  });
});

describe("applyCliProfileEnv", () => {
  it("fills env defaults for dev profile", () => {
    const env: Record<string, string | undefined> = {};
    applyCliProfileEnv({
      profile: "dev",
      env,
      homedir: () => "/home/peter",
    });
    const expectedStateDir = path.join(path.resolve("/home/peter"), ".goodclaw-dev");
    expect(env.GOODCLAW_PROFILE).toBe("dev");
    expect(env.GOODCLAW_STATE_DIR).toBe(expectedStateDir);
    expect(env.GOODCLAW_CONFIG_PATH).toBe(path.join(expectedStateDir, "goodclaw.json"));
    expect(env.GOODCLAW_GATEWAY_PORT).toBe("19001");
  });

  it("does not override explicit env values", () => {
    const env: Record<string, string | undefined> = {
      GOODCLAW_PROFILE: "prod",
      GOODCLAW_STATE_DIR: "/custom",
      GOODCLAW_GATEWAY_PORT: "19099",
    };
    applyCliProfileEnv({
      profile: "dev",
      env,
      homedir: () => "/home/peter",
    });
    expect(env.GOODCLAW_PROFILE).toBe("dev");
    expect(env.GOODCLAW_STATE_DIR).toBe("/custom");
    expect(env.GOODCLAW_GATEWAY_PORT).toBe("19099");
    expect(env.GOODCLAW_CONFIG_PATH).toBe(path.join("/custom", "goodclaw.json"));
  });

  it.each([
    {
      name: "the default profile without a profile marker",
      inheritedProfile: undefined,
      inheritedStateDir: "/home/peter/.goodclaw",
    },
    {
      name: "the explicitly marked default profile",
      inheritedProfile: "default",
      inheritedStateDir: "/home/peter/.goodclaw",
    },
    {
      name: "another named profile",
      inheritedProfile: "main",
      inheritedStateDir: "/home/peter/.goodclaw-main",
    },
    {
      name: "a home-relative default state directory",
      inheritedProfile: undefined,
      inheritedStateDir: "~/.goodclaw",
    },
  ])(
    "switches inherited canonical state from $name to the requested profile",
    ({ inheritedProfile, inheritedStateDir }) => {
      const env: Record<string, string | undefined> = {
        GOODCLAW_PROFILE: inheritedProfile,
        GOODCLAW_STATE_DIR: inheritedStateDir,
        GOODCLAW_CONFIG_PATH: path.join(inheritedStateDir, "goodclaw.json"),
      };

      applyCliProfileEnv({ profile: "work", env, homedir: () => "/home/peter" });

      const expectedStateDir = path.join(path.resolve("/home/peter"), ".goodclaw-work");
      expect(env.GOODCLAW_PROFILE).toBe("work");
      expect(env.GOODCLAW_STATE_DIR).toBe(expectedStateDir);
      expect(env.GOODCLAW_CONFIG_PATH).toBe(path.join(expectedStateDir, "goodclaw.json"));
    },
  );

  it("preserves an explicit config outside inherited canonical profile state", () => {
    const env: Record<string, string | undefined> = {
      GOODCLAW_PROFILE: "main",
      GOODCLAW_STATE_DIR: "/home/peter/.goodclaw-main",
      GOODCLAW_CONFIG_PATH: "/srv/goodclaw/custom.json",
    };

    applyCliProfileEnv({ profile: "work", env, homedir: () => "/home/peter" });

    expect(env.GOODCLAW_STATE_DIR).toBe("/home/peter/.goodclaw-work");
    expect(env.GOODCLAW_CONFIG_PATH).toBe("/srv/goodclaw/custom.json");
  });

  it.each(["goodclaw-gateway-main", "goodclaw-gateway-main.service"])(
    "drops inherited canonical service identities when switching profiles (%s)",
    (systemdUnit) => {
      const env: Record<string, string | undefined> = {
        GOODCLAW_PROFILE: "main",
        GOODCLAW_STATE_DIR: "/home/peter/.goodclaw-main",
        GOODCLAW_CONFIG_PATH: "/home/peter/.goodclaw-main/goodclaw.json",
        GOODCLAW_LAUNCHD_LABEL: "ai.goodclaw.main",
        GOODCLAW_SYSTEMD_UNIT: systemdUnit,
        GOODCLAW_WINDOWS_TASK_NAME: "GoodClaw Gateway (main)",
      };

      applyCliProfileEnv({ profile: "work", env, homedir: () => "/home/peter" });

      expect(env.GOODCLAW_LAUNCHD_LABEL).toBeUndefined();
      expect(env.GOODCLAW_SYSTEMD_UNIT).toBeUndefined();
      expect(env.GOODCLAW_WINDOWS_TASK_NAME).toBeUndefined();
    },
  );

  it("preserves explicit custom service identities when switching profiles", () => {
    const env: Record<string, string | undefined> = {
      GOODCLAW_PROFILE: "main",
      GOODCLAW_LAUNCHD_LABEL: "com.example.gateway",
      GOODCLAW_SYSTEMD_UNIT: "custom-gateway.service",
      GOODCLAW_WINDOWS_TASK_NAME: "Custom Gateway",
    };

    applyCliProfileEnv({ profile: "work", env, homedir: () => "/home/peter" });

    expect(env.GOODCLAW_LAUNCHD_LABEL).toBe("com.example.gateway");
    expect(env.GOODCLAW_SYSTEMD_UNIT).toBe("custom-gateway.service");
    expect(env.GOODCLAW_WINDOWS_TASK_NAME).toBe("Custom Gateway");
  });

  it.each([
    { inheritedProfile: "Main", selectedProfile: "main" },
    { inheritedProfile: "main", selectedProfile: "Main" },
  ])(
    "keeps case-distinct named profiles isolated ($inheritedProfile to $selectedProfile)",
    ({ inheritedProfile, selectedProfile }) => {
      const inheritedStateDir = `/home/peter/.goodclaw-${inheritedProfile}`;
      const env: Record<string, string | undefined> = {
        GOODCLAW_PROFILE: inheritedProfile,
        GOODCLAW_STATE_DIR: inheritedStateDir,
        GOODCLAW_CONFIG_PATH: path.join(inheritedStateDir, "goodclaw.json"),
      };

      applyCliProfileEnv({ profile: selectedProfile, env, homedir: () => "/home/peter" });

      const expectedStateDir = `/home/peter/.goodclaw-${selectedProfile}`;
      expect(env.GOODCLAW_PROFILE).toBe(selectedProfile);
      expect(env.GOODCLAW_STATE_DIR).toBe(expectedStateDir);
      expect(env.GOODCLAW_CONFIG_PATH).toBe(path.join(expectedStateDir, "goodclaw.json"));
    },
  );

  it("treats case variants of the default profile as the same canonical profile", () => {
    const stateDir = "/home/peter/.goodclaw";
    const env: Record<string, string | undefined> = {
      GOODCLAW_PROFILE: "Default",
      GOODCLAW_STATE_DIR: stateDir,
      GOODCLAW_CONFIG_PATH: path.join(stateDir, "goodclaw.json"),
    };

    applyCliProfileEnv({ profile: "default", env, homedir: () => "/home/peter" });

    expect(env.GOODCLAW_PROFILE).toBe("default");
    expect(env.GOODCLAW_STATE_DIR).toBe(stateDir);
    expect(env.GOODCLAW_CONFIG_PATH).toBe(path.join(stateDir, "goodclaw.json"));
  });

  it.each([
    {
      name: "the default profile",
      inheritedProfile: undefined,
      inheritedConfigPath: "/home/peter/.goodclaw/goodclaw.json",
    },
    {
      name: "another named profile",
      inheritedProfile: "main",
      inheritedConfigPath: "/home/peter/.goodclaw-main/goodclaw.json",
    },
    {
      name: "a home-relative named profile",
      inheritedProfile: "main",
      inheritedConfigPath: "~/.goodclaw-main/goodclaw.json",
    },
  ])(
    "switches an inherited $name config when the state directory is absent",
    ({ inheritedProfile, inheritedConfigPath }) => {
      const env: Record<string, string | undefined> = {
        GOODCLAW_PROFILE: inheritedProfile,
        GOODCLAW_CONFIG_PATH: inheritedConfigPath,
      };

      applyCliProfileEnv({ profile: "work", env, homedir: () => "/home/peter" });

      const expectedStateDir = "/home/peter/.goodclaw-work";
      expect(env.GOODCLAW_PROFILE).toBe("work");
      expect(env.GOODCLAW_STATE_DIR).toBe(expectedStateDir);
      expect(env.GOODCLAW_CONFIG_PATH).toBe(path.join(expectedStateDir, "goodclaw.json"));
    },
  );

  it("uses GOODCLAW_HOME when deriving profile state dir", () => {
    const env: Record<string, string | undefined> = {
      GOODCLAW_HOME: "/srv/goodclaw-home",
      HOME: "/home/other",
    };
    applyCliProfileEnv({
      profile: "work",
      env,
      homedir: () => "/home/fallback",
    });

    const resolvedHome = path.resolve("/srv/goodclaw-home");
    expect(env.GOODCLAW_STATE_DIR).toBe(path.join(resolvedHome, ".goodclaw-work"));
    expect(env.GOODCLAW_CONFIG_PATH).toBe(
      path.join(resolvedHome, ".goodclaw-work", "goodclaw.json"),
    );
  });
});

describe("formatCliCommand", () => {
  it.each([
    {
      name: "no profile is set",
      cmd: "goodclaw doctor --fix",
      env: {},
      expected: "goodclaw doctor --fix",
    },
    {
      name: "profile is default",
      cmd: "goodclaw doctor --fix",
      env: { GOODCLAW_PROFILE: "default" },
      expected: "goodclaw doctor --fix",
    },
    {
      name: "profile is Default (case-insensitive)",
      cmd: "goodclaw doctor --fix",
      env: { GOODCLAW_PROFILE: "Default" },
      expected: "goodclaw doctor --fix",
    },
    {
      name: "profile is invalid",
      cmd: "goodclaw doctor --fix",
      env: { GOODCLAW_PROFILE: "bad profile" },
      expected: "goodclaw doctor --fix",
    },
    {
      name: "--profile is already present",
      cmd: "goodclaw --profile work doctor --fix",
      env: { GOODCLAW_PROFILE: "work" },
      expected: "goodclaw --profile work doctor --fix",
    },
    {
      name: "--dev is already present",
      cmd: "goodclaw --dev doctor",
      env: { GOODCLAW_PROFILE: "dev" },
      expected: "goodclaw --dev doctor",
    },
  ])("returns command unchanged when $name", ({ cmd, env, expected }) => {
    expect(formatCliCommand(cmd, env)).toBe(expected);
  });

  it("inserts --profile flag when profile is set", () => {
    expect(formatCliCommand("goodclaw doctor --fix", { GOODCLAW_PROFILE: "work" })).toBe(
      "goodclaw --profile work doctor --fix",
    );
  });

  it("trims whitespace from profile", () => {
    expect(formatCliCommand("goodclaw doctor --fix", { GOODCLAW_PROFILE: "  jbgoodclaw  " })).toBe(
      "goodclaw --profile jbgoodclaw doctor --fix",
    );
  });

  it("handles command with no args after goodclaw", () => {
    expect(formatCliCommand("goodclaw", { GOODCLAW_PROFILE: "test" })).toBe(
      "goodclaw --profile test",
    );
  });

  it("handles pnpm wrapper", () => {
    expect(formatCliCommand("pnpm goodclaw doctor", { GOODCLAW_PROFILE: "work" })).toBe(
      "pnpm goodclaw --profile work doctor",
    );
  });

  it("inserts --container when a container hint is set", () => {
    expect(
      formatCliCommand("goodclaw gateway status --deep", { GOODCLAW_CONTAINER_HINT: "demo" }),
    ).toBe("goodclaw --container demo gateway status --deep");
  });

  it("ignores unsafe container hints", () => {
    expect(
      formatCliCommand("goodclaw gateway status --deep", {
        GOODCLAW_CONTAINER_HINT: "demo; rm -rf /",
      }),
    ).toBe("goodclaw gateway status --deep");
  });

  it("preserves both --container and --profile hints", () => {
    expect(
      formatCliCommand("goodclaw doctor", {
        GOODCLAW_CONTAINER_HINT: "demo",
        GOODCLAW_PROFILE: "work",
      }),
    ).toBe("goodclaw --container demo doctor");
  });

  it("does not prepend --container for update commands", () => {
    expect(formatCliCommand("goodclaw update", { GOODCLAW_CONTAINER_HINT: "demo" })).toBe(
      "goodclaw update",
    );
    expect(
      formatCliCommand("pnpm goodclaw update --channel beta", { GOODCLAW_CONTAINER_HINT: "demo" }),
    ).toBe("pnpm goodclaw update --channel beta");
  });
});
