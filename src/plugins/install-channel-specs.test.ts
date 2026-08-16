import { describe, expect, it } from "vitest";
import {
  resolveClawHubInstallSpecsForUpdateChannel,
  resolveNpmInstallSpecsForUpdateChannel,
} from "./install-channel-specs.js";

describe("resolveNpmInstallSpecsForUpdateChannel", () => {
  it.each(["@goodclaw/discord", "@goodclaw/discord@latest"])(
    "targets the exact core version for official extended-stable intent %s",
    (spec) => {
      expect(
        resolveNpmInstallSpecsForUpdateChannel({
          spec,
          updateChannel: "extended-stable",
          officialPackageName: "@goodclaw/discord",
          coreVersion: "2026.7.33",
        }),
      ).toEqual({
        installSpec: "@goodclaw/discord@2026.7.33",
        recordSpec: spec,
      });
    },
  );

  it.each([
    "@goodclaw/discord@2026.6.33",
    "@goodclaw/discord@next",
    "@goodclaw/discord@beta",
    "@goodclaw/discord@^2026.6.0",
    "https://registry.example.test/discord.tgz",
  ])("preserves explicit extended-stable intent %s", (spec) => {
    expect(
      resolveNpmInstallSpecsForUpdateChannel({
        spec,
        updateChannel: "extended-stable",
        officialPackageName: "@goodclaw/discord",
        coreVersion: "2026.7.33",
      }),
    ).toEqual({ installSpec: spec, recordSpec: spec });
  });

  it("does not rewrite a third-party package", () => {
    expect(
      resolveNpmInstallSpecsForUpdateChannel({
        spec: "@acme/discord",
        updateChannel: "extended-stable",
        officialPackageName: "@goodclaw/discord",
        coreVersion: "2026.7.33",
      }),
    ).toEqual({ installSpec: "@acme/discord", recordSpec: "@acme/discord" });
  });

  it("fails closed without an authoritative extended-stable core version", () => {
    expect(() =>
      resolveNpmInstallSpecsForUpdateChannel({
        spec: "@goodclaw/discord",
        updateChannel: "extended-stable",
        officialPackageName: "@goodclaw/discord",
      }),
    ).toThrow("requires an exact core version");
  });

  it("targets the exact core version for a stable version-bound plugin", () => {
    expect(
      resolveNpmInstallSpecsForUpdateChannel({
        spec: "@goodclaw/codex",
        updateChannel: "stable",
        officialPackageName: "@goodclaw/codex",
        coreVersion: "2026.8.1",
        versionBoundToCore: true,
      }),
    ).toEqual({
      installSpec: "@goodclaw/codex@2026.8.1",
      recordSpec: "@goodclaw/codex",
    });
  });

  it("preserves beta behavior", () => {
    expect(
      resolveNpmInstallSpecsForUpdateChannel({
        spec: "@goodclaw/discord@latest",
        updateChannel: "beta",
        officialPackageName: "@goodclaw/discord",
        coreVersion: "2026.7.33",
      }),
    ).toEqual({
      installSpec: "@goodclaw/discord@beta",
      recordSpec: "@goodclaw/discord@latest",
      fallbackSpec: "@goodclaw/discord@latest",
      fallbackLabel: "@goodclaw/discord@beta",
    });
  });
});

describe("resolveClawHubInstallSpecsForUpdateChannel", () => {
  it("does not rewrite ClawHub on extended-stable", () => {
    expect(
      resolveClawHubInstallSpecsForUpdateChannel({
        spec: "clawhub:@goodclaw/discord",
        updateChannel: "extended-stable",
      }),
    ).toEqual({
      installSpec: "clawhub:@goodclaw/discord",
      recordSpec: "clawhub:@goodclaw/discord",
    });
  });
});
