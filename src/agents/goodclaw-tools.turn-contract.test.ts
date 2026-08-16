import { describe, expect, it } from "vitest";
import { createTurnContractTools } from "./goodclaw-tools.turn-contract.js";

function names(tools: ReturnType<typeof createTurnContractTools>) {
  return tools.map((tool) => tool.name);
}

describe("createTurnContractTools", () => {
  it("adds nothing by default", () => {
    expect(names(createTurnContractTools())).toEqual([]);
    expect(names(createTurnContractTools({}))).toEqual([]);
  });

  it("includes the heartbeat tool only when enabled", () => {
    expect(names(createTurnContractTools({ enableHeartbeatTool: true }))).toEqual([
      "heartbeat_respond",
    ]);
  });

  it("includes the verdict tool only when the mode is on", () => {
    expect(names(createTurnContractTools({ neverGiveUpMode: "on", runId: "run-1" }))).toEqual([
      "task_verdict",
    ]);
    expect(names(createTurnContractTools({ neverGiveUpMode: "off", runId: "run-1" }))).toEqual([]);
  });

  it("omits the verdict tool without a runId, since the runner could never read it back", () => {
    expect(names(createTurnContractTools({ neverGiveUpMode: "on" }))).toEqual([]);
  });

  it("assembles both when both are active", () => {
    expect(
      names(
        createTurnContractTools({
          enableHeartbeatTool: true,
          neverGiveUpMode: "on",
          runId: "run-2",
        }),
      ),
    ).toEqual(["heartbeat_respond", "task_verdict"]);
  });
});
