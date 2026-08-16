// Discord API module exposes the plugin public contract.
import type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
import { inspectDiscordAccount } from "./src/account-inspect.js";

export function inspectDiscordReadOnlyAccount(cfg: GoodClawConfig, accountId?: string | null) {
  return inspectDiscordAccount({ cfg, accountId });
}
