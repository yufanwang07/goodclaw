// Whatsapp plugin module implements group gating behavior.
export {
  implicitMentionKindWhen,
  resolveInboundMentionDecision,
} from "goodclaw/plugin-sdk/channel-mention-gating";
export { hasControlCommand } from "goodclaw/plugin-sdk/command-detection";
export { createChannelHistoryWindow } from "goodclaw/plugin-sdk/reply-history";
export { parseActivationCommand } from "goodclaw/plugin-sdk/group-activation";
export { normalizeE164 } from "../../text-runtime.js";
