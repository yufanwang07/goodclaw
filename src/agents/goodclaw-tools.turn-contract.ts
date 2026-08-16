import { collectPresentGoodClawTools } from "./goodclaw-tools.registration.js";
/**
 * Turn-contract tools.
 *
 * One-shot tools the model must call to report how a turn ended: the heartbeat
 * outcome for auto-reply beats, and the task verdict for
 * never-gonna-give-you-up runs. Both are constructed here so the assembled tool
 * list in `goodclaw-tools.ts` stays a single spread.
 */
import { normalizeNeverGiveUpMode } from "./never-give-up-contract.js";
import type { AnyAgentTool } from "./tools/common.js";
import { createHeartbeatResponseTool } from "./tools/heartbeat-response-tool.js";
import { createTaskVerdictTool } from "./tools/task-verdict-tool.js";

/** Builds the one-shot turn-reporting tools enabled for this run. */
export function createTurnContractTools(options?: {
  enableHeartbeatTool?: boolean;
  neverGiveUpMode?: string;
  runId?: string;
}): AnyAgentTool[] {
  const heartbeatTool = options?.enableHeartbeatTool ? createHeartbeatResponseTool() : null;
  // The verdict tool is runId-keyed; without a runId the runner has no way to
  // read the verdict back, so the mode stays off rather than silently no-op.
  const neverGiveUpActive =
    normalizeNeverGiveUpMode(options?.neverGiveUpMode) === "on" && Boolean(options?.runId);
  const taskVerdictTool = neverGiveUpActive
    ? createTaskVerdictTool({ runId: options?.runId as string })
    : null;
  return collectPresentGoodClawTools([heartbeatTool, taskVerdictTool]);
}
