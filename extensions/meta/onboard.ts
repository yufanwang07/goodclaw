/**
 * Meta onboarding config helpers.
 */
import { readManifestProviderDefaultModelRef } from "goodclaw/plugin-sdk/provider-catalog-shared";
import { createModelCatalogPresetAppliers } from "goodclaw/plugin-sdk/provider-onboard";
import manifest from "./goodclaw.plugin.json" with { type: "json" };
import { buildMetaCatalogModels, META_BASE_URL } from "./models.js";

/** Default Meta model reference used after onboarding. */
export const META_DEFAULT_MODEL_REF = readManifestProviderDefaultModelRef(manifest, "meta")!;

/** Applies Meta provider/catalog config and default model aliases. */
export const { applyConfig: applyMetaConfig } = createModelCatalogPresetAppliers<[]>({
  primaryModelRef: META_DEFAULT_MODEL_REF,
  resolveParams: () => ({
    providerId: "meta",
    api: "openai-responses",
    baseUrl: META_BASE_URL,
    catalogModels: buildMetaCatalogModels(),
    aliases: [{ modelRef: META_DEFAULT_MODEL_REF, alias: "Muse Spark 1.1" }],
  }),
});
