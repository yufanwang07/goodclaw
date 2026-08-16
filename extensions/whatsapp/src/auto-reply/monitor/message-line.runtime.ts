// Whatsapp plugin module implements message line behavior.
import type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
import { normalizeAgentId } from "goodclaw/plugin-sdk/routing";

export {
  formatInboundEnvelope,
  type EnvelopeFormatOptions,
} from "goodclaw/plugin-sdk/channel-inbound";

type WhatsAppMessagePrefixConfig = GoodClawConfig;

function resolveIdentityNamePrefix(
  cfg: WhatsAppMessagePrefixConfig,
  agentId: string,
): string | undefined {
  const normalizedAgentId = normalizeAgentId(agentId);
  const identityName = cfg.agents?.list
    ?.find((agent) => normalizeAgentId(agent.id ?? "") === normalizedAgentId)
    ?.identity?.name?.trim();
  return identityName ? `[${identityName}]` : undefined;
}

export function resolveMessagePrefix(
  cfg: WhatsAppMessagePrefixConfig,
  agentId: string,
  opts?: { configured?: string; hasAllowFrom?: boolean; fallback?: string },
): string {
  const configured = opts?.configured;
  if (configured !== undefined) {
    return configured;
  }
  if (opts?.hasAllowFrom === true) {
    return "";
  }
  return resolveIdentityNamePrefix(cfg, agentId) ?? opts?.fallback ?? "[goodclaw]";
}
