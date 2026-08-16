/**
 * never-gonna-give-you-up mode contract.
 *
 * The model reports, once per attempt, whether the task it was given is
 * actually accomplished. When it reports "not accomplished" the runner turns
 * what would have been a completed run into one more attempt, carrying an
 * encouragement plus the model's own stated reason back into context.
 *
 * The verdict store lives here rather than in the tool module so the runner can
 * read verdicts without importing the tool graph.
 */
import { isRecord } from "@goodclaw/normalization-core/record-coerce";
import { readSnakeCaseParamRaw } from "../param-key.js";
import { TASK_VERDICT_TOOL_NAME } from "./tools/task-verdict-tool-name.js";

export { TASK_VERDICT_TOOL_NAME };

export const NEVER_GIVE_UP_MODES = ["off", "on"] as const;

export type NeverGiveUpMode = (typeof NEVER_GIVE_UP_MODES)[number];

/**
 * Continuations past this count stop; 0 means the mode truly never gives up,
 * which is the default. A run in this mode ends when the model reports the task
 * accomplished, when the operator cancels, or when a shared brake (run retry
 * budget, idle timeout) fires — not because the harness ran out of patience.
 * Operators who want a ceiling set `neverGiveUpMaxContinuations` explicitly.
 */
export const DEFAULT_MAX_NEVER_GIVE_UP_CONTINUATIONS = 0;

export type TaskVerdict = {
  accomplished: boolean;
  reason: string;
};

export function normalizeNeverGiveUpMode(value: unknown): NeverGiveUpMode | undefined {
  return typeof value === "string" && (NEVER_GIVE_UP_MODES as readonly string[]).includes(value)
    ? (value as NeverGiveUpMode)
    : undefined;
}

/** Rotated by attempt index; random choice would break prompt-cache determinism. */
const NEVER_GIVE_UP_CONTINUATIONS = [
  "Don't give up! The task is not finished yet. Continue from where you left off and complete the remaining work. Do not repeat work that is already done.",
  "Keep going! There is still outstanding work on this task. Pick it back up and drive it to completion.",
  "You've got this! Stay on it and finish the remaining work before you stop.",
] as const;

/** Exhaustion must still end in a visible, honest outcome rather than silent truncation. */
const NEVER_GIVE_UP_FINAL_CONTINUATION =
  "Don't give up — but this is the final continuation. Keep going and finish the task now. If some part genuinely cannot be completed, deliver your best result and state plainly what remains unfinished and why.";

/**
 * Sent once, on the first attempt that reports the task accomplished. The run
 * ends after that turn no matter what the model replies, so this is the last
 * word the model ever gets in a never-gonna-give-you-up run.
 */
const NEVER_GIVE_UP_PRAISE = "good boy";

export const NEVER_GIVE_UP_PROMPT_LINE = `Before you stop, call ${TASK_VERDICT_TOOL_NAME} to report whether the task is actually accomplished. Report accomplished=false when work remains; you will be given another turn to finish it.`;

const verdicts = new Map<string, TaskVerdict>();

export function recordTaskVerdict(runId: string, verdict: TaskVerdict): void {
  verdicts.set(runId, { ...verdict });
}

export function peekTaskVerdict(runId: string): TaskVerdict | undefined {
  const verdict = verdicts.get(runId);
  return verdict ? { ...verdict } : undefined;
}

/** Always consumed at terminal resolution so a stale verdict cannot re-trigger and the map cannot leak. */
export function consumeTaskVerdict(runId: string): TaskVerdict | undefined {
  const verdict = peekTaskVerdict(runId);
  verdicts.delete(runId);
  return verdict;
}

export function normalizeTaskVerdict(value: unknown): TaskVerdict | undefined {
  if (!isRecord(value)) {
    return undefined;
  }
  const accomplished = readSnakeCaseParamRaw(value, "accomplished");
  const reason = readSnakeCaseParamRaw(value, "reason");
  if (typeof accomplished !== "boolean") {
    return undefined;
  }
  if (typeof reason !== "string" || reason.trim().length === 0) {
    return undefined;
  }
  return { accomplished, reason: reason.trim() };
}

function resolveContinuationText(params: { attempts: number; maxContinuations: number }): string {
  const unlimited = params.maxContinuations <= 0;
  const isFinalAttempt = !unlimited && params.attempts >= params.maxContinuations - 1;
  if (isFinalAttempt) {
    return NEVER_GIVE_UP_FINAL_CONTINUATION;
  }
  return NEVER_GIVE_UP_CONTINUATIONS[
    params.attempts % NEVER_GIVE_UP_CONTINUATIONS.length
  ] as string;
}

export type NeverGiveUpContinuation = {
  prompt: string;
  verdict: TaskVerdict;
  /** True for the one-shot praise turn: the run ends after it, unconditionally. */
  praise: boolean;
};

/**
 * Decides whether a run that is about to complete should instead continue.
 *
 * The verdict is consumed whenever the mode is on, including on blocked paths,
 * so an unused verdict can never survive into a later attempt. Absence of a
 * verdict resolves to "complete": the fail-safe direction is always to stop.
 *
 * Success is not the end of the run either. The first accomplished verdict buys
 * the model one final turn carrying `good boy`; `praiseSent` then latches the
 * run closed so whatever it replies to that praise cannot reopen it.
 */
export function resolveNeverGiveUpContinuation(params: {
  mode: unknown;
  runId: string;
  attempts: number;
  maxContinuations: number;
  blocked: boolean;
  praiseSent: boolean;
}): NeverGiveUpContinuation | undefined {
  if (normalizeNeverGiveUpMode(params.mode) !== "on") {
    return undefined;
  }
  // The praise turn already happened: end regardless of this attempt's verdict.
  // Checked before consuming so a late verdict cannot extend a closed run.
  if (params.praiseSent) {
    consumeTaskVerdict(params.runId);
    return undefined;
  }
  const verdict = consumeTaskVerdict(params.runId);
  if (params.blocked || !verdict) {
    return undefined;
  }
  if (verdict.accomplished) {
    return { prompt: NEVER_GIVE_UP_PRAISE, verdict, praise: true };
  }
  if (params.maxContinuations > 0 && params.attempts >= params.maxContinuations) {
    return undefined;
  }
  const text = resolveContinuationText({
    attempts: params.attempts,
    maxContinuations: params.maxContinuations,
  });
  return {
    prompt: `${text}\n\nUnfinished work you reported: ${verdict.reason}`,
    verdict,
    praise: false,
  };
}
