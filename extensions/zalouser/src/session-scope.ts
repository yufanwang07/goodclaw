import type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";

export function resolveZalouserDmSessionScope(config: GoodClawConfig) {
  const configured = config.session?.dmScope;
  return configured === "main" || !configured ? "per-channel-peer" : configured;
}
