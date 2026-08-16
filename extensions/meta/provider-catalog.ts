/**
 * Meta model provider builder.
 */
import { buildManifestModelProviderConfig } from "goodclaw/plugin-sdk/provider-catalog-shared";
import type { ModelProviderConfig } from "goodclaw/plugin-sdk/provider-model-shared";
import manifest from "./goodclaw.plugin.json" with { type: "json" };

/** Builds the Meta OpenAI-compatible model provider config. */
export function buildMetaProvider(): ModelProviderConfig {
  return buildManifestModelProviderConfig({
    providerId: "meta",
    catalog: manifest.modelCatalog.providers.meta,
  });
}
