/**
 * Task verdict tool.
 *
 * never-gonna-give-you-up runs use this tool to record, exactly once per
 * attempt, whether the task is actually accomplished. A "not accomplished"
 * verdict is what turns a finished run into another attempt.
 */
import { isRecord } from "@goodclaw/normalization-core/record-coerce";
import { Type } from "typebox";
import { normalizeTaskVerdict, recordTaskVerdict } from "../never-give-up-contract.js";
import type { AnyAgentTool } from "./common.js";
import { textResult, ToolInputError } from "./common.js";
import { TASK_VERDICT_TOOL_NAME } from "./task-verdict-tool-name.js";

const TaskVerdictToolSchema = Type.Object(
  {
    accomplished: Type.Boolean(),
    reason: Type.String(),
  },
  { additionalProperties: false },
);

/** Creates the one-shot task verdict tool for a never-gonna-give-you-up attempt. */
export function createTaskVerdictTool(params: { runId: string }): AnyAgentTool {
  let recorded = false;
  return {
    label: "Task Verdict",
    name: TASK_VERDICT_TOOL_NAME,
    // The run contract instructs the model to call this before stopping; hiding
    // it behind tool search would break that contract.
    catalogMode: "direct-only",
    displaySummary: "Report whether the task is done.",
    description:
      "Report whether the task is actually accomplished before you stop. Set accomplished=false when work remains, with a concrete reason naming what is unfinished.",
    parameters: TaskVerdictToolSchema,
    execute: async (_toolCallId, args) => {
      if (!isRecord(args)) {
        throw new ToolInputError("Task verdict arguments required");
      }
      const verdict = normalizeTaskVerdict(args);
      if (!verdict) {
        throw new ToolInputError(
          "Invalid task verdict. Provide accomplished (boolean) and a non-empty reason.",
        );
      }
      if (recorded) {
        // One attempt produces one verdict; a repeat call could otherwise flip
        // an honest "not done" into "done" and end the run early.
        throw new ToolInputError(`${TASK_VERDICT_TOOL_NAME} already recorded for this attempt`);
      }
      recorded = true;
      recordTaskVerdict(params.runId, verdict);
      return textResult(JSON.stringify({ status: "recorded", ...verdict }, null, 2), {
        status: "recorded" as const,
        ...verdict,
      });
    },
  };
}
