import { resolveAgentModelPrimaryValue } from "goodclaw/plugin-sdk/provider-onboard";
import { describe, expect, it } from "vitest";
import manifest from "./goodclaw.plugin.json" with { type: "json" };
import { applyDeepSeekConfig } from "./onboard.js";

const DEEPSEEK_DEFAULT_MODEL_REF = `deepseek/${manifest.modelCatalog.providers.deepseek.defaultModel}`;

describe("DeepSeek onboarding", () => {
  it("applies the manifest catalog, default, and alias", () => {
    const config = applyDeepSeekConfig({});

    expect(config.models?.providers?.deepseek?.models.map((model) => model.id)).toEqual(
      manifest.modelCatalog.providers.deepseek.models.map((model) => model.id),
    );
    expect(resolveAgentModelPrimaryValue(config.agents?.defaults?.model)).toBe(
      DEEPSEEK_DEFAULT_MODEL_REF,
    );
    expect(DEEPSEEK_DEFAULT_MODEL_REF).toBe("deepseek/deepseek-v4-pro");
    expect(config.agents?.defaults?.models).toEqual({
      [DEEPSEEK_DEFAULT_MODEL_REF]: { alias: "DeepSeek" },
    });
  });
});
