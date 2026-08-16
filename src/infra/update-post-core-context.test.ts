import { describe, expect, it } from "vitest";
import { buildPostCoreHandoffEnv } from "./update-post-core-context.js";

describe("buildPostCoreHandoffEnv", () => {
  it("replaces only current-run handoff values without mutating the base env", () => {
    const baseEnv: NodeJS.ProcessEnv = {
      PATH: "/usr/bin",
      GOODCLAW_COMPATIBILITY_HOST_VERSION: "stale-version",
      GOODCLAW_UPDATE_POST_CORE_REQUESTED_CHANNEL: "beta",
      GOODCLAW_UPDATE_POST_CORE_SOURCE_CONFIG_PATH: "/tmp/stale-config.json",
      GOODCLAW_UNRELATED: "preserved",
    };

    const absent = buildPostCoreHandoffEnv({ baseEnv });
    expect(absent).toEqual({
      PATH: "/usr/bin",
      GOODCLAW_UNRELATED: "preserved",
    });

    const fresh = buildPostCoreHandoffEnv({
      baseEnv,
      compatHostVersion: "2026.8.11",
      requestedChannel: "dev",
      sourceConfigPath: "/tmp/current-config.json",
    });
    expect(fresh).toMatchObject({
      GOODCLAW_COMPATIBILITY_HOST_VERSION: "2026.8.11",
      GOODCLAW_UPDATE_POST_CORE_REQUESTED_CHANNEL: "dev",
      GOODCLAW_UPDATE_POST_CORE_SOURCE_CONFIG_PATH: "/tmp/current-config.json",
      GOODCLAW_UNRELATED: "preserved",
    });
    expect(baseEnv).toMatchObject({
      GOODCLAW_COMPATIBILITY_HOST_VERSION: "stale-version",
      GOODCLAW_UPDATE_POST_CORE_REQUESTED_CHANNEL: "beta",
      GOODCLAW_UPDATE_POST_CORE_SOURCE_CONFIG_PATH: "/tmp/stale-config.json",
      GOODCLAW_UNRELATED: "preserved",
    });
  });

  it("clears mixed-case inherited values with Windows environment semantics", () => {
    const platformDescriptor = Object.getOwnPropertyDescriptor(process, "platform");
    Object.defineProperty(process, "platform", { value: "win32" });
    try {
      expect(
        buildPostCoreHandoffEnv({
          baseEnv: {
            GoodClaw_Compatibility_Host_Version: "stale-version",
            GoodClaw_Update_Post_Core_Requested_Channel: "beta",
            GoodClaw_Update_Post_Core_Source_Config_Path: "C:\\stale-config.json",
            GOODCLAW_UNRELATED: "preserved",
          },
        }),
      ).toEqual({ GOODCLAW_UNRELATED: "preserved" });
    } finally {
      Object.defineProperty(process, "platform", platformDescriptor!);
    }
  });
});
