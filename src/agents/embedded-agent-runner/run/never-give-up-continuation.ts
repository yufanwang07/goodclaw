/**
 * never-gonna-give-you-up terminal continuation.
 *
 * Turns a run that is about to complete into one more attempt when the model's
 * own task verdict says the work is unfinished. Lives beside the terminal
 * resolver rather than inside it so the decision, the cap, and the logging stay
 * testable without driving the full attempt runner.
 */
import {
  DEFAULT_MAX_NEVER_GIVE_UP_CONTINUATIONS,
  resolveNeverGiveUpContinuation,
} from "../../never-give-up-contract.js";
import { log } from "../logger.js";
import { emitNeverGiveUpNotice, type NeverGiveUpNoticeEmitters } from "./never-give-up-notice.js";
import type { EmbeddedRunTerminalRetryState } from "./terminal-retry-state.js";

type NeverGiveUpRunParams = {
  runId: string;
  sessionId?: string;
  neverGiveUpMode?: string;
  neverGiveUpMaxContinuations?: number;
};

/**
 * Returns a retry resolution when the run should continue, otherwise undefined.
 *
 * Mutates the run-scoped attempt counter and activates the continuation prompt
 * as an internal turn, so the nudge reaches the model without ever appearing in
 * the operator transcript as a user message.
 */
export function applyNeverGiveUpContinuation(params: {
  runParams: NeverGiveUpRunParams;
  retryState: EmbeddedRunTerminalRetryState;
  activateInternalPrompt: (prompt: string) => void;
  blocked: boolean;
  emitters: NeverGiveUpNoticeEmitters;
}): { action: "retry" } | undefined {
  const maxContinuations =
    params.runParams.neverGiveUpMaxContinuations ?? DEFAULT_MAX_NEVER_GIVE_UP_CONTINUATIONS;
  const continuation = resolveNeverGiveUpContinuation({
    mode: params.runParams.neverGiveUpMode,
    runId: params.runParams.runId,
    attempts: params.retryState.neverGiveUpAttempts,
    maxContinuations,
    blocked: params.blocked,
    praiseSent: params.retryState.neverGiveUpPraiseSent,
  });
  if (!continuation) {
    return undefined;
  }
  if (continuation.praise) {
    // Latch before the turn runs. The praise turn still reaches the model, but
    // the next terminal resolution ends the run whatever it answers.
    params.retryState.neverGiveUpPraiseSent = true;
  } else {
    params.retryState.neverGiveUpAttempts += 1;
  }
  params.activateInternalPrompt(continuation.prompt);
  // A pending compaction instruction would otherwise replace the nudge as the
  // next internal prompt and the continuation would silently do nothing.
  params.retryState.compactionContinuationInstruction = null;
  emitNeverGiveUpNotice({
    praise: continuation.praise,
    attempt: params.retryState.neverGiveUpAttempts,
    maxContinuations,
    emitters: params.emitters,
  });
  log.warn(
    `never-gonna-give-you-up ${continuation.praise ? "praise" : "continuation"}: ` +
      `runId=${params.runParams.runId} ` +
      `sessionId=${params.runParams.sessionId ?? "unknown"} ` +
      `attempt=${params.retryState.neverGiveUpAttempts}/${maxContinuations === 0 ? "unlimited" : maxContinuations} ` +
      `reason=${continuation.verdict.reason}`,
  );
  return { action: "retry" };
}
