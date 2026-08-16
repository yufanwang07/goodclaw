import { GOODCLAW_PROVIDER_INDEX } from "./goodclaw-provider-index.js";
// Provider-index loader normalizes bundled installable-provider metadata and falls back to an empty index.
import { normalizeGoodClawProviderIndex } from "./normalize.js";
import type { GoodClawProviderIndex } from "./types.js";

// Load the bundled provider index through the normalizer. Invalid generated or
// caller-supplied data falls back to an empty v1 index instead of leaking shape.
export function loadGoodClawProviderIndex(
  source: unknown = GOODCLAW_PROVIDER_INDEX,
): GoodClawProviderIndex {
  return normalizeGoodClawProviderIndex(source) ?? { version: 1, providers: {} };
}
