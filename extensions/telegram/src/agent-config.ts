// Telegram helper module supports agent config behavior.
import type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
import { normalizeAgentId } from "goodclaw/plugin-sdk/routing";

type ReasoningDefault = "on" | "stream" | "off";

export function resolveTelegramConfigReasoningDefault(
  cfg: GoodClawConfig,
  agentId: string,
): ReasoningDefault {
  const id = normalizeAgentId(agentId);
  const agentDefault = cfg.agents?.list?.find(
    (entry) => normalizeAgentId(entry?.id) === id,
  )?.reasoningDefault;
  return agentDefault ?? cfg.agents?.defaults?.reasoningDefault ?? "off";
}
