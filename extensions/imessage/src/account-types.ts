// Imessage plugin module implements account types behavior.
import type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";

export type IMessageAccountConfig = Omit<
  NonNullable<NonNullable<GoodClawConfig["channels"]>["imessage"]>,
  "accounts" | "defaultAccount"
>;
