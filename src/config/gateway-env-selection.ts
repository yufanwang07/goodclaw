import { collectConfigRuntimeEnvVars } from "./env-vars.js";
import type { GoodClawConfig } from "./types.js";

export const GATEWAY_CONFIG_SELECTION_ENV_KEYS: ReadonlySet<string> = new Set([
  "ANDROID_DATA",
  "HOME",
  "HOMEDRIVE",
  "HOMEPATH",
  "GOODCLAW_AGENT_DIR",
  "GOODCLAW_CONFIG_PATH",
  "GOODCLAW_HOME",
  "GOODCLAW_INCLUDE_ROOTS",
  "GOODCLAW_NIX_MODE",
  "GOODCLAW_OAUTH_DIR",
  "GOODCLAW_PACKAGE_DIR",
  "GOODCLAW_PROFILE",
  "GOODCLAW_STATE_DIR",
  "GOODCLAW_WORKSPACE_DIR",
  "PI_CODING_AGENT_DIR",
  "PREFIX",
  "USERPROFILE",
]);

/** Rejects config.env changes that would retarget a running Gateway process. */
export function assertGatewayConfigEnvSelectionUnchanged(
  previousConfig: GoodClawConfig,
  nextConfig: GoodClawConfig,
): void {
  const normalize = (config: GoodClawConfig) =>
    new Map(
      Object.entries(collectConfigRuntimeEnvVars(config)).map(([key, value]) => [
        key.toUpperCase(),
        value,
      ]),
    );
  const previous = normalize(previousConfig);
  const next = normalize(nextConfig);
  for (const key of GATEWAY_CONFIG_SELECTION_ENV_KEYS) {
    if (previous.get(key) !== next.get(key)) {
      throw new Error(
        `Config env cannot change process-stable Gateway selector ${key} during reload. Restart with the target environment instead.`,
      );
    }
  }
}
