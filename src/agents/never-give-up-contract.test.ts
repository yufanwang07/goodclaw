import { describe, expect, it } from "vitest";
import {
  consumeTaskVerdict,
  DEFAULT_MAX_NEVER_GIVE_UP_CONTINUATIONS,
  normalizeNeverGiveUpMode,
  normalizeTaskVerdict,
  peekTaskVerdict,
  recordTaskVerdict,
  resolveNeverGiveUpContinuation,
} from "./never-give-up-contract.js";

function resolve(overrides: {
  runId: string;
  mode?: unknown;
  attempts?: number;
  maxContinuations?: number;
  blocked?: boolean;
  praiseSent?: boolean;
}) {
  return resolveNeverGiveUpContinuation({
    mode: overrides.mode ?? "on",
    runId: overrides.runId,
    attempts: overrides.attempts ?? 0,
    maxContinuations: overrides.maxContinuations ?? DEFAULT_MAX_NEVER_GIVE_UP_CONTINUATIONS,
    blocked: overrides.blocked ?? false,
    praiseSent: overrides.praiseSent ?? false,
  });
}

describe("normalizeNeverGiveUpMode", () => {
  it("accepts known modes and rejects everything else", () => {
    expect(normalizeNeverGiveUpMode("on")).toBe("on");
    expect(normalizeNeverGiveUpMode("off")).toBe("off");
    expect(normalizeNeverGiveUpMode("ON")).toBeUndefined();
    expect(normalizeNeverGiveUpMode(undefined)).toBeUndefined();
    expect(normalizeNeverGiveUpMode(true)).toBeUndefined();
  });
});

describe("normalizeTaskVerdict", () => {
  it("requires a boolean verdict and a non-empty reason", () => {
    expect(normalizeTaskVerdict({ accomplished: true, reason: "done" })).toEqual({
      accomplished: true,
      reason: "done",
    });
    expect(normalizeTaskVerdict({ accomplished: false, reason: "  tests fail  " })).toEqual({
      accomplished: false,
      reason: "tests fail",
    });
    expect(normalizeTaskVerdict({ accomplished: "false", reason: "x" })).toBeUndefined();
    expect(normalizeTaskVerdict({ accomplished: false, reason: "   " })).toBeUndefined();
    expect(normalizeTaskVerdict({ accomplished: false })).toBeUndefined();
    expect(normalizeTaskVerdict("nope")).toBeUndefined();
  });
});

describe("task verdict store", () => {
  it("consume returns the verdict once and then clears it", () => {
    recordTaskVerdict("run-store", { accomplished: false, reason: "more work" });
    expect(peekTaskVerdict("run-store")).toEqual({ accomplished: false, reason: "more work" });
    expect(consumeTaskVerdict("run-store")).toEqual({ accomplished: false, reason: "more work" });
    expect(peekTaskVerdict("run-store")).toBeUndefined();
    expect(consumeTaskVerdict("run-store")).toBeUndefined();
  });
});

describe("resolveNeverGiveUpContinuation", () => {
  it("continues when the model reports unfinished work", () => {
    recordTaskVerdict("run-a", { accomplished: false, reason: "step 3 pending" });
    const result = resolve({ runId: "run-a" });
    expect(result?.prompt).toContain("Don't give up!");
    expect(result?.prompt).toContain("step 3 pending");
  });

  it("stops when the mode is off, and leaves no verdict behind", () => {
    recordTaskVerdict("run-b", { accomplished: false, reason: "unfinished" });
    expect(resolve({ runId: "run-b", mode: "off" })).toBeUndefined();
  });

  it("praises once when the task is finally accomplished", () => {
    recordTaskVerdict("run-c", { accomplished: true, reason: "all done" });
    const result = resolve({ runId: "run-c" });
    expect(result?.praise).toBe(true);
    expect(result?.prompt).toBe("good boy");
  });

  it("ends unconditionally after praise, whatever the model then reports", () => {
    // The model answers the praise by claiming more work remains. Too late.
    recordTaskVerdict("run-after-praise", { accomplished: false, reason: "actually wait" });
    expect(resolve({ runId: "run-after-praise", praiseSent: true })).toBeUndefined();
    // And the late verdict is consumed, not left to hijack anything later.
    expect(peekTaskVerdict("run-after-praise")).toBeUndefined();
  });

  it("never praises twice", () => {
    recordTaskVerdict("run-twice", { accomplished: true, reason: "done again" });
    expect(resolve({ runId: "run-twice", praiseSent: true })).toBeUndefined();
  });

  it("defaults to unlimited continuations", () => {
    expect(DEFAULT_MAX_NEVER_GIVE_UP_CONTINUATIONS).toBe(0);
    recordTaskVerdict("run-default", { accomplished: false, reason: "still going" });
    expect(resolve({ runId: "run-default", attempts: 10_000 })).toBeDefined();
  });

  it("stops when no verdict was recorded", () => {
    expect(resolve({ runId: "run-missing" })).toBeUndefined();
  });

  it("stops at the continuation cap", () => {
    recordTaskVerdict("run-cap", { accomplished: false, reason: "still going" });
    expect(resolve({ runId: "run-cap", attempts: 3, maxContinuations: 3 })).toBeUndefined();
  });

  it("keeps going forever when the cap is 0", () => {
    recordTaskVerdict("run-forever", { accomplished: false, reason: "endless" });
    const result = resolve({ runId: "run-forever", attempts: 999, maxContinuations: 0 });
    expect(result).toBeDefined();
    expect(result?.prompt).not.toContain("final continuation");
  });

  it.each([
    ["blocked path", { blocked: true }],
    ["cap of one already used", { attempts: 1, maxContinuations: 1 }],
  ])("stops on %s", (_label, overrides) => {
    recordTaskVerdict("run-blocked", { accomplished: false, reason: "unfinished" });
    expect(resolve({ runId: "run-blocked", ...overrides })).toBeUndefined();
  });

  it("consumes the verdict even on a blocked path so it cannot leak into a later attempt", () => {
    recordTaskVerdict("run-leak", { accomplished: false, reason: "unfinished" });
    expect(resolve({ runId: "run-leak", blocked: true })).toBeUndefined();
    expect(peekTaskVerdict("run-leak")).toBeUndefined();
  });

  it("rotates encouragements deterministically by attempt index", () => {
    const prompts = [0, 1, 2, 3].map((attempts) => {
      recordTaskVerdict("run-rotate", { accomplished: false, reason: "r" });
      return resolve({ runId: "run-rotate", attempts, maxContinuations: 0 })?.prompt ?? "";
    });
    expect(prompts[0]).toContain("Don't give up!");
    expect(prompts[1]).toContain("Keep going!");
    expect(prompts[2]).toContain("You've got this!");
    // Index 3 wraps back to the start; the rotation must stay a pure function of
    // the attempt index so prompt-cache keys remain stable across runs.
    expect(prompts[3]).toBe(prompts[0]);
  });

  it("escalates to a final-attempt message on the last allowed continuation", () => {
    recordTaskVerdict("run-final", { accomplished: false, reason: "one thing left" });
    const result = resolve({ runId: "run-final", attempts: 2, maxContinuations: 3 });
    expect(result?.prompt).toContain("final continuation");
    expect(result?.prompt).toContain("state plainly what remains unfinished");
  });
});
