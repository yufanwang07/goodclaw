import { describe, expect, it } from "vitest";
import type { BundledPluginSource } from "./bundled-sources.js";
import { isGoodClawTrustedPluginInstallSpec } from "./install-provenance.js";

const bundledSources = new Map<string, BundledPluginSource>([
  [
    "discord",
    {
      pluginId: "discord",
      localPath: "/opt/goodclaw/extensions/discord",
      npmSpec: "@goodclaw/discord",
    },
  ],
]);

describe("plugin install provenance", () => {
  it.each([
    "discord",
    "@goodclaw/discord",
    "npm:@goodclaw/discord",
    "/opt/goodclaw/extensions/discord",
    "brave",
    "npm:@goodclaw/brave-plugin",
    "clawhub:goodclaw-demo",
  ])("trusts GoodClaw-owned install source %s", (spec) => {
    expect(isGoodClawTrustedPluginInstallSpec(spec, bundledSources)).toBe(true);
  });

  it.each(["npm:discord", "npm:@example/plugin", "/tmp/example-plugin"])(
    "keeps arbitrary install source %s untrusted",
    (spec) => {
      expect(isGoodClawTrustedPluginInstallSpec(spec, bundledSources)).toBe(false);
    },
  );
});
