// Identifies GoodClaw-authored assistant rows that are transcript bookkeeping,
// not provider model output. Some history surfaces keep gateway-injected rows
// visible, so use the narrower delivery-mirror predicate when visibility matters.
export const GOODCLAW_TRANSCRIPT_ARTIFACT_API = "goodclaw-transcript" as const;
export const GOODCLAW_TRANSCRIPT_ARTIFACT_PROVIDER = "goodclaw" as const;
export const GOODCLAW_DELIVERY_MIRROR_MODEL = "delivery-mirror" as const;
const GOODCLAW_GATEWAY_INJECTED_MODEL = "gateway-injected" as const;

const TRANSCRIPT_ONLY_GOODCLAW_ASSISTANT_MODELS = new Set<string>([
  GOODCLAW_DELIVERY_MIRROR_MODEL,
  GOODCLAW_GATEWAY_INJECTED_MODEL,
]);
const GOODCLAW_DELIVERY_MIRROR_KINDS = new Set([
  "channel-final",
  "channel-final-suppressed",
  "message-tool-source-reply",
]);

function isGoodClawDeliveryMirrorMarker(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const kind = (value as { kind?: unknown }).kind;
  return typeof kind === "string" && GOODCLAW_DELIVERY_MIRROR_KINDS.has(kind);
}

export function isTranscriptOnlyGoodClawAssistantModel(provider: unknown, model: unknown): boolean {
  return (
    provider === GOODCLAW_TRANSCRIPT_ARTIFACT_PROVIDER &&
    typeof model === "string" &&
    TRANSCRIPT_ONLY_GOODCLAW_ASSISTANT_MODELS.has(model)
  );
}

/**
 * Returns true when the message is a GoodClaw-authored transcript artifact
 * that must not be replayed to providers.
 *
 * Primary check: provider="goodclaw" + model in known transcript-only set.
 * Fallback: a valid goodclawDeliveryMirror marker catches observed historical
 * rows whose provider/model provenance was stripped (#99470).
 */
export function isTranscriptOnlyGoodClawAssistantMessage(message: unknown): boolean {
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return false;
  }
  const entry = message as {
    role?: unknown;
    provider?: unknown;
    model?: unknown;
    goodclawDeliveryMirror?: unknown;
  };
  if (entry.role !== "assistant") {
    return false;
  }
  if (isTranscriptOnlyGoodClawAssistantModel(entry.provider, entry.model)) {
    return true;
  }
  return isGoodClawDeliveryMirrorMarker(entry.goodclawDeliveryMirror);
}

export function isGoodClawMessageToolMirrorAssistantMessage(message: unknown): boolean {
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return false;
  }
  const entry = message as { role?: unknown; goodclawMessageToolMirror?: unknown };
  return entry.role === "assistant" && entry.goodclawMessageToolMirror !== undefined;
}

export function isGoodClawInternalSourceReplyMirrorAssistantMessage(message: unknown): boolean {
  if (!isGoodClawMessageToolMirrorAssistantMessage(message)) {
    return false;
  }
  const marker = (message as { goodclawMessageToolMirror?: unknown }).goodclawMessageToolMirror;
  return (
    Boolean(marker) &&
    typeof marker === "object" &&
    !Array.isArray(marker) &&
    (marker as { sourceReplySink?: unknown }).sourceReplySink === "internal-ui"
  );
}

export function isGoodClawDeliveryMirrorAssistantMessage(message: unknown): boolean {
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return false;
  }
  const entry = message as { role?: unknown; provider?: unknown; model?: unknown };
  return (
    entry.role === "assistant" &&
    entry.provider === GOODCLAW_TRANSCRIPT_ARTIFACT_PROVIDER &&
    entry.model === GOODCLAW_DELIVERY_MIRROR_MODEL
  );
}
