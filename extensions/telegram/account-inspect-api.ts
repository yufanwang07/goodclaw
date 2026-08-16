// Telegram API module exposes the plugin public contract.
import type { GoodClawConfig } from "./runtime-api.js";
import { inspectTelegramAccount } from "./src/account-inspect.js";

export function inspectTelegramReadOnlyAccount(cfg: GoodClawConfig, accountId?: string | null) {
  return inspectTelegramAccount({ cfg, accountId });
}
