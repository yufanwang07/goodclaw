import { describe, expect, it } from "vitest";
import { consumeTaskVerdict, peekTaskVerdict } from "../never-give-up-contract.js";
import { ToolInputError } from "./common.js";
import { createTaskVerdictTool } from "./task-verdict-tool.js";

describe("createTaskVerdictTool", () => {
  it("stays model-visible instead of hiding behind tool search", () => {
    const tool = createTaskVerdictTool({ runId: "run-catalog" });
    expect(tool.name).toBe("task_verdict");
    expect(tool.catalogMode).toBe("direct-only");
  });

  it("records an unfinished verdict for the run", async () => {
    const tool = createTaskVerdictTool({ runId: "run-record" });
    const result = await tool.execute("call-1", {
      accomplished: false,
      reason: "migration only half applied",
    });
    expect(peekTaskVerdict("run-record")).toEqual({
      accomplished: false,
      reason: "migration only half applied",
    });
    expect(JSON.stringify(result)).toContain("recorded");
    consumeTaskVerdict("run-record");
  });

  it("rejects a second call so a repeat cannot flip an honest verdict", async () => {
    const tool = createTaskVerdictTool({ runId: "run-once" });
    await tool.execute("call-1", { accomplished: false, reason: "still working" });
    await expect(
      tool.execute("call-2", { accomplished: true, reason: "actually done" }),
    ).rejects.toBeInstanceOf(ToolInputError);
    expect(peekTaskVerdict("run-once")).toEqual({
      accomplished: false,
      reason: "still working",
    });
    consumeTaskVerdict("run-once");
  });

  it.each([
    ["non-record args", "not-an-object"],
    ["missing reason", { accomplished: false }],
    ["empty reason", { accomplished: false, reason: "   " }],
    ["non-boolean verdict", { accomplished: "no", reason: "x" }],
  ])("rejects %s without recording anything", async (_label, args) => {
    const tool = createTaskVerdictTool({ runId: "run-invalid" });
    await expect(tool.execute("call-1", args)).rejects.toBeInstanceOf(ToolInputError);
    expect(peekTaskVerdict("run-invalid")).toBeUndefined();
  });

  it("keeps verdicts separated per run", async () => {
    const first = createTaskVerdictTool({ runId: "run-x" });
    const second = createTaskVerdictTool({ runId: "run-y" });
    await first.execute("call-1", { accomplished: false, reason: "x pending" });
    await second.execute("call-1", { accomplished: true, reason: "y done" });
    expect(consumeTaskVerdict("run-x")?.accomplished).toBe(false);
    expect(consumeTaskVerdict("run-y")?.accomplished).toBe(true);
  });
});
