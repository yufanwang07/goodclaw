import { readManifestProviderDefaultModelRef } from "goodclaw/plugin-sdk/provider-catalog-shared";
import {
  applyAgentDefaultModelPrimary,
  createModelCatalogPresetAppliers,
  type GoodClawConfig,
} from "goodclaw/plugin-sdk/provider-onboard";
import manifest from "./goodclaw.plugin.json" with { type: "json" };
import { CHUTES_BASE_URL, CHUTES_MODEL_CATALOG } from "./models.js";

export const CHUTES_DEFAULT_MODEL_ID = manifest.modelCatalog.providers.chutes.defaultModel;
export const CHUTES_DEFAULT_MODEL_REF = readManifestProviderDefaultModelRef(manifest, "chutes")!;

const chutesPresetAppliers = createModelCatalogPresetAppliers({
  primaryModelRef: CHUTES_DEFAULT_MODEL_REF,
  resolveParams: (_cfg: GoodClawConfig) => ({
    providerId: "chutes",
    api: "openai-completions",
    baseUrl: CHUTES_BASE_URL,
    catalogModels: structuredClone(CHUTES_MODEL_CATALOG),
    aliases: [
      ...CHUTES_MODEL_CATALOG.map((model) => `chutes/${model.id}`),
      {
        modelRef: "chutes-vision",
        alias: "chutes/moonshotai/Kimi-K2.6-TEE",
      },
      { modelRef: "chutes-pro", alias: "chutes/deepseek-ai/DeepSeek-V3.2-TEE" },
    ],
  }),
});

export function applyChutesProviderConfig(cfg: GoodClawConfig): GoodClawConfig {
  return chutesPresetAppliers.applyProviderConfig(cfg);
}

export function applyChutesConfig(cfg: GoodClawConfig): GoodClawConfig {
  const next = applyChutesProviderConfig(cfg);
  return {
    ...next,
    agents: {
      ...next.agents,
      defaults: {
        ...next.agents?.defaults,
        model: {
          primary: CHUTES_DEFAULT_MODEL_REF,
          fallbacks: ["chutes/deepseek-ai/DeepSeek-V3.2-TEE", "chutes/moonshotai/Kimi-K2.6-TEE"],
        },
        imageModel: {
          primary: "chutes/moonshotai/Kimi-K2.6-TEE",
          fallbacks: ["chutes/Qwen/Qwen3.6-27B-TEE"],
        },
      },
    },
  };
}

export function applyChutesApiKeyConfig(cfg: GoodClawConfig): GoodClawConfig {
  return applyAgentDefaultModelPrimary(applyChutesProviderConfig(cfg), CHUTES_DEFAULT_MODEL_REF);
}
