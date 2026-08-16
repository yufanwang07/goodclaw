// Discord type declarations define plugin contracts.
import type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
import type { CommandArgValues } from "goodclaw/plugin-sdk/native-command-registry";

export type DiscordConfig = NonNullable<GoodClawConfig["channels"]>["discord"];

export type DiscordCommandArgs = {
  raw?: string;
  values?: CommandArgValues;
};
