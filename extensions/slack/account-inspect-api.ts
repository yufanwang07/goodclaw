// Slack API module exposes the plugin public contract.
import type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
import { inspectSlackAccount } from "./src/account-inspect.js";

export function inspectSlackReadOnlyAccount(cfg: GoodClawConfig, accountId?: string | null) {
  return inspectSlackAccount({ cfg, accountId });
}
