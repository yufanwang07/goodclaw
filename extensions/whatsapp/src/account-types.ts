// Whatsapp plugin module implements account types behavior.
import type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";

export type WhatsAppAccountConfig = NonNullable<
  NonNullable<NonNullable<GoodClawConfig["channels"]>["whatsapp"]>["accounts"]
>[string];
