import type { GoodClawConfig } from "../config/types.goodclaw.js";
import { mergeProcessEnv } from "./process-env.js";
import type { UpdateChannel } from "./update-channels.js";

export const POST_CORE_UPDATE_ENV = "GOODCLAW_UPDATE_POST_CORE";
export const POST_CORE_UPDATE_REQUESTED_CHANNEL_ENV = "GOODCLAW_UPDATE_POST_CORE_REQUESTED_CHANNEL";
export const POST_CORE_UPDATE_SOURCE_CONFIG_PATH_ENV =
  "GOODCLAW_UPDATE_POST_CORE_SOURCE_CONFIG_PATH";

export function buildPostCoreHandoffEnv(params: {
  baseEnv: NodeJS.ProcessEnv;
  compatHostVersion?: string | null;
  requestedChannel?: UpdateChannel | null;
  sourceConfigPath?: string;
}): NodeJS.ProcessEnv {
  return mergeProcessEnv([
    params.baseEnv,
    {
      GOODCLAW_COMPATIBILITY_HOST_VERSION: params.compatHostVersion || undefined,
      [POST_CORE_UPDATE_REQUESTED_CHANNEL_ENV]: params.requestedChannel || undefined,
      [POST_CORE_UPDATE_SOURCE_CONFIG_PATH_ENV]: params.sourceConfigPath || undefined,
    },
  ]);
}

export type PreUpdateConfigRestoreInput = {
  sourceConfig: GoodClawConfig;
  authoredConfig: GoodClawConfig;
};
