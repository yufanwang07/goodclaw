// Together setup module handles plugin onboarding behavior.
import { readManifestProviderDefaultModelRef } from "goodclaw/plugin-sdk/provider-catalog-shared";
import { createModelCatalogPresetAppliers } from "goodclaw/plugin-sdk/provider-onboard";
import manifest from "./goodclaw.plugin.json" with { type: "json" };
import { TOGETHER_BASE_URL, TOGETHER_MODEL_CATALOG } from "./models.js";

export const TOGETHER_DEFAULT_MODEL_REF = readManifestProviderDefaultModelRef(
  manifest,
  "together",
)!;

export const { applyConfig: applyTogetherConfig } = createModelCatalogPresetAppliers<[]>({
  primaryModelRef: TOGETHER_DEFAULT_MODEL_REF,
  resolveParams: () => ({
    providerId: "together",
    api: "openai-completions",
    baseUrl: TOGETHER_BASE_URL,
    catalogModels: structuredClone(TOGETHER_MODEL_CATALOG),
    aliases: [{ modelRef: TOGETHER_DEFAULT_MODEL_REF, alias: "Together AI" }],
  }),
});
