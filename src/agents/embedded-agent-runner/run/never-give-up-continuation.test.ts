import { describe, expect, it, vi } from "vitest";
import { peekTaskVerdict, recordTaskVerdict } from "../../never-give-up-contract.js";
import { applyNeverGiveUpContinuation } from "./never-give-up-continuation.js";
import { createEmbeddedRunTerminalRetryState } from "./terminal-retry-state.js";

function run(overrides: {
  runId: string;
  mode?: string;
  max?: number;
  blocked?: boolean;
  attempts?: number;
  praiseSent?: boolean;
}) {
  const retryState = createEmbeddedRunTerminalRetryState();
  retryState.neverGiveUpAttempts = overrides.attempts ?? 0;
  retryState.neverGiveUpPraiseSent = overrides.praiseSent ?? false;
  retryState.compactionContinuationInstruction = "stale compaction instruction";
  const activateInternalPrompt = vi.fn();
  const onToolResult = vi.fn();
  const result = applyNeverGiveUpContinuation({
    runParams: {
      runId: overrides.runId,
      sessionId: "session-1",
      neverGiveUpMode: overrides.mode ?? "on",
      ...(overrides.max === undefined ? {} : { neverGiveUpMaxContinuations: overrides.max }),
    },
    retryState,
    activateInternalPrompt,
    blocked: overrides.blocked ?? false,
    emitters: { onToolResult, runId: overrides.runId },
  });
  return { result, retryState, activateInternalPrompt, onToolResult };
}

describe("applyNeverGiveUpContinuation", () => {
  it("retries the run and feeds the nudge in as an internal prompt", () => {
    recordTaskVerdict("ngu-retry", { accomplished: false, reason: "docs not updated" });
    const { result, retryState, activateInternalPrompt } = run({ runId: "ngu-retry" });
    expect(result).toEqual({ action: "retry" });
    expect(retryState.neverGiveUpAttempts).toBe(1);
    expect(activateInternalPrompt).toHaveBeenCalledTimes(1);
    expect(activateInternalPrompt.mock.calls[0]?.[0]).toContain("docs not updated");
    // A pending compaction instruction would otherwise replace the nudge.
    expect(retryState.compactionContinuationInstruction).toBeNull();
  });

  it("spends one praise turn when the model reports the task accomplished", () => {
    recordTaskVerdict("ngu-done", { accomplished: true, reason: "shipped" });
    const { result, retryState, activateInternalPrompt } = run({ runId: "ngu-done" });
    expect(result).toEqual({ action: "retry" });
    expect(activateInternalPrompt).toHaveBeenCalledWith("good boy");
    expect(retryState.neverGiveUpPraiseSent).toBe(true);
    // Praise is not a continuation; it must not consume continuation budget.
    expect(retryState.neverGiveUpAttempts).toBe(0);
  });

  it("ends the run after praise no matter what the model replies", () => {
    recordTaskVerdict("ngu-post-praise", { accomplished: false, reason: "one more thing" });
    const { result, activateInternalPrompt } = run({ runId: "ngu-post-praise", praiseSent: true });
    expect(result).toBeUndefined();
    expect(activateInternalPrompt).not.toHaveBeenCalled();
  });

  it("announces each continuation to the operator as a status notice", () => {
    recordTaskVerdict("ngu-notice", { accomplished: false, reason: "not yet" });
    const { onToolResult } = run({ runId: "ngu-notice" });
    expect(onToolResult).toHaveBeenCalledTimes(1);
    const payload = onToolResult.mock.calls[0]?.[0] as { text: string; isStatusNotice?: boolean };
    expect(payload.isStatusNotice).toBe(true);
    expect(payload.text).toContain("Never gonna give you up");
    // Chat channels render plain text; ANSI would arrive as literal bytes.
    expect(payload.text).not.toContain("[");
  });

  it("completes the run when the mode is off", () => {
    recordTaskVerdict("ngu-off", { accomplished: false, reason: "unfinished" });
    expect(run({ runId: "ngu-off", mode: "off" }).result).toBeUndefined();
  });

  it("completes the run when the verdict tool was never called", () => {
    expect(run({ runId: "ngu-silent" }).result).toBeUndefined();
  });

  it("stops once an explicitly configured cap is reached", () => {
    recordTaskVerdict("ngu-cap", { accomplished: false, reason: "still unfinished" });
    const { result, retryState } = run({ runId: "ngu-cap", max: 2, attempts: 2 });
    expect(result).toBeUndefined();
    expect(retryState.neverGiveUpAttempts).toBe(2);
  });

  it("never stops by default, because the default cap is unlimited", () => {
    recordTaskVerdict("ngu-default", { accomplished: false, reason: "forever" });
    expect(run({ runId: "ngu-default", attempts: 10_000 }).result).toEqual({ action: "retry" });
  });

  it("never stops when the cap is 0", () => {
    recordTaskVerdict("ngu-unlimited", { accomplished: false, reason: "endless" });
    expect(run({ runId: "ngu-unlimited", max: 0, attempts: 500 }).result).toEqual({
      action: "retry",
    });
  });

  it("lets cancellation and other blocked paths win over persistence", () => {
    recordTaskVerdict("ngu-blocked", { accomplished: false, reason: "unfinished" });
    const { result, activateInternalPrompt } = run({ runId: "ngu-blocked", blocked: true });
    expect(result).toBeUndefined();
    expect(activateInternalPrompt).not.toHaveBeenCalled();
    // The verdict must not survive to hijack a later attempt.
    expect(peekTaskVerdict("ngu-blocked")).toBeUndefined();
  });
});
