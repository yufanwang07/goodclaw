// Logger browser import tests cover safe import behavior in browser-like runtimes.
import { importFreshModule } from "goodclaw/plugin-sdk/test-fixtures";
import { afterEach, describe, expect, it, vi } from "vitest";

type LoggerModule = typeof import("./logger.js");

const originalGetBuiltinModule = (
  process as NodeJS.Process & { getBuiltinModule?: (id: string) => unknown }
).getBuiltinModule;

async function importBrowserSafeLogger(params?: {
  resolvePreferredGoodClawTmpDir?: ReturnType<typeof vi.fn>;
}): Promise<{
  module: LoggerModule;
  resolvePreferredGoodClawTmpDir: ReturnType<typeof vi.fn>;
}> {
  const resolvePreferredGoodClawTmpDir =
    params?.resolvePreferredGoodClawTmpDir ??
    vi.fn(() => {
      throw new Error("resolvePreferredGoodClawTmpDir should not run during browser-safe import");
    });

  vi.doMock("../infra/tmp-goodclaw-dir.js", async () => {
    const actual = await vi.importActual<typeof import("../infra/tmp-goodclaw-dir.js")>(
      "../infra/tmp-goodclaw-dir.js",
    );
    return {
      ...actual,
      resolvePreferredGoodClawTmpDir,
    };
  });

  Object.defineProperty(process, "getBuiltinModule", {
    configurable: true,
    value: undefined,
  });

  const module = await importFreshModule<LoggerModule>(
    import.meta.url,
    "./logger.js?scope=browser-safe",
  );
  return { module, resolvePreferredGoodClawTmpDir };
}

describe("logging/logger browser-safe import", () => {
  afterEach(() => {
    vi.doUnmock("../infra/tmp-goodclaw-dir.js");
    Object.defineProperty(process, "getBuiltinModule", {
      configurable: true,
      value: originalGetBuiltinModule,
    });
  });

  it("does not resolve the preferred temp dir at import time when node fs is unavailable", async () => {
    const { module, resolvePreferredGoodClawTmpDir } = await importBrowserSafeLogger();

    expect(resolvePreferredGoodClawTmpDir).not.toHaveBeenCalled();
    expect(module.DEFAULT_LOG_DIR).toBe("/tmp/goodclaw");
    expect(module.DEFAULT_LOG_FILE).toBe("/tmp/goodclaw/goodclaw.log");
  });

  it("disables file logging when imported in a browser-like environment", async () => {
    const { module, resolvePreferredGoodClawTmpDir } = await importBrowserSafeLogger();

    expect(module.getResolvedLoggerSettings()).toStrictEqual({
      level: "silent",
      file: "/tmp/goodclaw/goodclaw.log",
      maxFileBytes: 100 * 1024 * 1024,
    });
    expect(module.isFileLogLevelEnabled("info")).toBe(false);
    expect(module.getLogger().info("browser-safe")).toBeUndefined();
    expect(resolvePreferredGoodClawTmpDir).not.toHaveBeenCalled();
  });
});
