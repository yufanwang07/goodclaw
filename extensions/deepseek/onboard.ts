import { readManifestProviderDefaultModelRef } from "goodclaw/plugin-sdk/provider-catalog-shared";
import { createModelCatalogPresetAppliers } from "goodclaw/plugin-sdk/provider-onboard";
import manifest from "./goodclaw.plugin.json" with { type: "json" };
import { DEEPSEEK_BASE_URL, DEEPSEEK_MODEL_CATALOG } from "./models.js";

const DEEPSEEK_DEFAULT_MODEL_REF = readManifestProviderDefaultModelRef(manifest, "deepseek")!;

export const { applyConfig: applyDeepSeekConfig } = createModelCatalogPresetAppliers<[]>({
  primaryModelRef: DEEPSEEK_DEFAULT_MODEL_REF,
  resolveParams: () => ({
    providerId: "deepseek",
    api: "openai-completions",
    baseUrl: DEEPSEEK_BASE_URL,
    catalogModels: structuredClone(DEEPSEEK_MODEL_CATALOG),
    aliases: [{ modelRef: DEEPSEEK_DEFAULT_MODEL_REF, alias: "DeepSeek" }],
  }),
});
