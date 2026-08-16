// Verifies config IO compatibility loading and migration behavior.
import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { withTempDir } from "../test-utils/temp-dir.js";
import { VERSION } from "../version.js";
import { createConfigIO } from "./io.factory.js";
import { normalizeExecSafeBinProfilesInConfig } from "./normalize-exec-safe-bin.js";

vi.mock("../commands/doctor/shared/legacy-config-compat.js", () => ({
  applyLegacyDoctorMigrations: () => {
    throw new Error("config IO compatibility tests must not enter recovery migration");
  },
}));

vi.mock("../plugins/gateway-startup-plugin-ids.js", () => ({
  createConfigValidationMetadataPluginIdScope: (params: {
    config: { plugins?: { entries?: Record<string, unknown> } };
  }) => {
    const configuredPluginIds = Object.keys(params.config.plugins?.entries ?? {}).toSorted();
    const removedPluginIds = new Set(["google-antigravity-auth", "google-gemini-cli-auth"]);
    if (configuredPluginIds.some((pluginId) => !removedPluginIds.has(pluginId))) {
      throw new Error("config IO compatibility tests require real metadata for active plugins");
    }
    return {
      key: `io-compat:${configuredPluginIds.join(",")}`,
      resolve: () => [],
    };
  },
}));

vi.mock("../plugins/plugin-metadata-snapshot.js", () => ({
  rebasePluginMetadataSnapshotManifestRegistry: () => {
    throw new Error("config IO compatibility tests must not materialize metadata snapshots");
  },
  resolvePluginMetadataSnapshot: () => ({
    manifestRegistry: { plugins: [], diagnostics: [] },
  }),
}));

function withTempHome<T>(run: (home: string) => Promise<T>): Promise<T> {
  return withTempDir("goodclaw-config-compat-", run);
}

async function writeConfig(
  home: string,
  dirname: ".goodclaw",
  port: number,
  filename = "goodclaw.json",
) {
  const dir = path.join(home, dirname);
  await fs.mkdir(dir, { recursive: true });
  const configPath = path.join(dir, filename);
  await fs.writeFile(configPath, JSON.stringify({ gateway: { port } }, null, 2));
  return configPath;
}

function createIoForHome(home: string, env: NodeJS.ProcessEnv = {} as NodeJS.ProcessEnv) {
  return createConfigIO({
    env: { HOME: home, ...env },
    homedir: () => home,
  });
}

describe("config io paths", () => {
  it("uses ~/.goodclaw/goodclaw.json when config exists", async () => {
    await withTempHome(async (home) => {
      const configPath = await writeConfig(home, ".goodclaw", 19001);
      const io = createIoForHome(home);
      expect(io.configPath).toBe(configPath);
    });
  });

  it("defaults to ~/.goodclaw/goodclaw.json when config is missing", async () => {
    await withTempHome(async (home) => {
      const io = createIoForHome(home);
      expect(io.configPath).toBe(path.join(home, ".goodclaw", "goodclaw.json"));
    });
  });

  it("uses GOODCLAW_HOME for default config path", async () => {
    await withTempHome(async (home) => {
      const io = createConfigIO({
        env: { GOODCLAW_HOME: path.join(home, "svc-home") } as NodeJS.ProcessEnv,
        homedir: () => path.join(home, "ignored-home"),
      });
      expect(io.configPath).toBe(path.join(home, "svc-home", ".goodclaw", "goodclaw.json"));
    });
  });

  it("honors explicit GOODCLAW_CONFIG_PATH override", async () => {
    await withTempHome(async (home) => {
      const customPath = await writeConfig(home, ".goodclaw", 20002, "custom.json");
      const io = createIoForHome(home, { GOODCLAW_CONFIG_PATH: customPath } as NodeJS.ProcessEnv);
      expect(io.configPath).toBe(customPath);
    });
  });

  it("keeps canonical custom gateway bind byte-identical during load", async () => {
    await withTempHome(async (home) => {
      const configPath = path.join(home, ".goodclaw", "goodclaw.json");
      await fs.mkdir(path.dirname(configPath), { recursive: true });
      const gateway = {
        mode: "local" as const,
        bind: "custom" as const,
        customBindHost: "127.0.0.1",
      };
      const raw = `${JSON.stringify({ gateway }, null, 2)}\n`;
      await fs.writeFile(configPath, raw, "utf-8");
      const io = createConfigIO({
        configPath,
        env: { HOME: home } as NodeJS.ProcessEnv,
        homedir: () => home,
      });

      const config = io.loadConfig();

      expect(config.gateway).toMatchObject({ bind: "custom", customBindHost: "127.0.0.1" });
      await expect(fs.readFile(configPath, "utf-8")).resolves.toBe(raw);
    });
  });

  it("logs each warning payload once until warnings clear", async () => {
    await withTempHome(async (home) => {
      const configPath = path.join(home, ".goodclaw", "goodclaw.json");
      await fs.mkdir(path.dirname(configPath), { recursive: true });
      const logger = {
        error: vi.fn(),
        warn: vi.fn(),
      };
      const load = () =>
        createConfigIO({
          configPath,
          env: { HOME: home } as NodeJS.ProcessEnv,
          homedir: () => home,
          logger,
        }).loadConfig();
      const writeRemovedPlugin = async (pluginId: string) => {
        await fs.writeFile(
          configPath,
          JSON.stringify({ plugins: { entries: { [pluginId]: { enabled: false } } } }),
        );
      };

      await writeRemovedPlugin("google-antigravity-auth");
      load();
      load();
      expect(logger.warn).toHaveBeenCalledTimes(1);
      expect(logger.warn).toHaveBeenCalledWith(
        "Config warnings:\n- plugins.entries.google-antigravity-auth: plugin removed: google-antigravity-auth (stale config entry ignored; remove it from plugins config)",
      );

      createConfigIO({
        configPath,
        env: { HOME: home } as NodeJS.ProcessEnv,
        homedir: () => home,
        logger,
        pluginValidation: "skip",
      }).loadConfig();
      load();
      expect(logger.warn).toHaveBeenCalledTimes(1);

      await fs.writeFile(
        configPath,
        JSON.stringify({
          gateway: { port: "invalid" },
          plugins: { entries: { "google-antigravity-auth": { enabled: false } } },
        }),
      );
      expect(load).toThrow();
      await writeRemovedPlugin("google-antigravity-auth");
      load();
      expect(logger.warn).toHaveBeenCalledTimes(1);

      await writeRemovedPlugin("google-gemini-cli-auth");
      load();
      expect(logger.warn).toHaveBeenCalledTimes(2);

      await fs.writeFile(configPath, JSON.stringify({}));
      load();
      await writeRemovedPlugin("google-gemini-cli-auth");
      load();
      expect(logger.warn).toHaveBeenCalledTimes(3);

      await fs.writeFile(configPath, "null");
      load();
      await writeRemovedPlugin("google-gemini-cli-auth");
      load();
      expect(logger.warn).toHaveBeenCalledTimes(4);
    });
  });

  it("explains what to check when config was written by a newer GoodClaw", async () => {
    await withTempHome(async (home) => {
      const configPath = path.join(home, ".goodclaw", "goodclaw.json");
      await fs.mkdir(path.dirname(configPath), { recursive: true });
      await fs.writeFile(
        configPath,
        JSON.stringify(
          {
            meta: { lastTouchedVersion: "9999.1.1" },
            gateway: { mode: "local" },
          },
          null,
          2,
        ),
      );
      const logger = {
        error: vi.fn(),
        warn: vi.fn(),
      };

      const io = createConfigIO({
        configPath,
        env: { HOME: home } as NodeJS.ProcessEnv,
        homedir: () => home,
        logger,
      });
      io.loadConfig();

      expect(logger.warn).toHaveBeenCalledWith(
        [
          `Your GoodClaw config was written by version 9999.1.1, but this command is running ${VERSION}.`,
          "Check: `goodclaw --version`, `which goodclaw`, and `goodclaw gateway status --deep`.",
          "If unexpected, update PATH so `goodclaw` points to the version you want, or reinstall the Gateway service from that same GoodClaw install.",
        ].join("\n"),
      );
    });
  });

  it("does not warn about newer config during internal update handoff reads", async () => {
    await withTempHome(async (home) => {
      const configPath = path.join(home, ".goodclaw", "goodclaw.json");
      await fs.mkdir(path.dirname(configPath), { recursive: true });
      await fs.writeFile(
        configPath,
        JSON.stringify(
          {
            meta: { lastTouchedVersion: "9999.1.1" },
            gateway: { mode: "local" },
          },
          null,
          2,
        ),
      );
      const logger = {
        error: vi.fn(),
        warn: vi.fn(),
      };

      const io = createConfigIO({
        configPath,
        env: { HOME: home, GOODCLAW_UPDATE_POST_CORE: "1" } as NodeJS.ProcessEnv,
        homedir: () => home,
        logger,
      });
      io.loadConfig();

      expect(logger.warn).not.toHaveBeenCalled();
    });
  });

  it("normalizes safe-bin config entries at config load time", () => {
    const cfg = {
      tools: {
        exec: {
          safeBinTrustedDirs: [" /custom/bin ", "", "/custom/bin", "/agent/bin"],
          safeBinProfiles: {
            " MyFilter ": {
              allowedValueFlags: ["--limit", " --limit ", ""],
            },
          },
        },
      },
      agents: {
        list: [
          {
            id: "ops",
            tools: {
              exec: {
                safeBinTrustedDirs: [" /ops/bin ", "/ops/bin"],
                safeBinProfiles: {
                  " Custom ": {
                    deniedFlags: ["-f", " -f ", ""],
                  },
                },
              },
            },
          },
        ],
      },
    };
    normalizeExecSafeBinProfilesInConfig(cfg);
    expect(cfg.tools?.exec?.safeBinProfiles).toEqual({
      myfilter: {
        allowedValueFlags: ["--limit"],
      },
    });
    expect(cfg.tools?.exec?.safeBinTrustedDirs).toEqual(["/custom/bin", "/agent/bin"]);
    expect(cfg.agents?.list?.[0]?.tools?.exec?.safeBinProfiles).toEqual({
      custom: {
        deniedFlags: ["-f"],
      },
    });
    expect(cfg.agents?.list?.[0]?.tools?.exec?.safeBinTrustedDirs).toEqual(["/ops/bin"]);
  });
});
