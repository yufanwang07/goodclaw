type FallbackSkipCacheState = {
  buckets: Map<string, Map<string, unknown>>;
  lastGlobalPruneAtMs: number;
};

function getFallbackSkipCacheGlobals() {
  return globalThis as typeof globalThis & {
    goodclawFallbackSkipCache?: Map<string, Map<string, unknown>>;
    goodclawFallbackSkipCacheState?: FallbackSkipCacheState;
  };
}

export function resetFallbackSkipCacheForTest(): void {
  const globals = getFallbackSkipCacheGlobals();
  globals.goodclawFallbackSkipCache?.clear();
  globals.goodclawFallbackSkipCacheState?.buckets.clear();
  if (globals.goodclawFallbackSkipCacheState) {
    globals.goodclawFallbackSkipCacheState.lastGlobalPruneAtMs = 0;
  }
}

export function listFallbackSkipCacheSessionIdsForTest(): string[] {
  const globals = getFallbackSkipCacheGlobals();
  return [...(globals.goodclawFallbackSkipCacheState?.buckets.keys() ?? [])];
}
