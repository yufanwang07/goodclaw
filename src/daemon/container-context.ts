/** Detects whether a daemon was launched by GoodClaw's container-aware service wrapper. */
import { normalizeOptionalString } from "@goodclaw/normalization-core/string-coerce";

/** Resolves the daemon container hint exposed by managed service environments. */
export function resolveDaemonContainerContext(
  env: Record<string, string | undefined> = process.env,
): string | null {
  return (
    normalizeOptionalString(env.GOODCLAW_CONTAINER_HINT) ||
    normalizeOptionalString(env.GOODCLAW_CONTAINER) ||
    null
  );
}
