/**
 * Operator-visible notices for never-gonna-give-you-up runs.
 *
 * A continuation is otherwise invisible: the nudge is an internal prompt, so
 * without this the operator sees a long silence and then an answer, with no
 * sign the harness refused to let the run stop. Each continuation therefore
 * announces itself as a status notice.
 *
 * Notices are plain text on purpose. They travel to chat channels, where ANSI
 * colour would arrive as literal escape bytes; the console line is coloured
 * separately by the subsystem logger's level styling.
 */
import { theme } from "../../../../packages/terminal-core/src/theme.js";
import { emitAgentActivityEvent } from "../../../infra/agent-activity-events.js";
import { formatErrorMessage } from "../../../infra/errors.js";
import { log } from "../logger.js";

const NOTICE_TITLE = "Never Gonna Give You Up";

/** Nods to the song without quoting it, rotated deterministically by attempt. */
const CONTINUATION_NOTICES = [
  "🎵 Never gonna give you up — the task is not done, so neither are we.",
  "🎶 Never gonna let you down — picking the task back up.",
  "🕺 Never gonna run around and desert you — back to work.",
] as const;

const PRAISE_NOTICE = "🏆 Task reported complete. good boy. Wrapping up for real this time.";

export type NeverGiveUpNoticeEmitters = {
  onToolResult?: (payload: {
    text: string;
    isStatusNotice?: boolean;
    channelData?: Record<string, unknown>;
  }) => void | Promise<void>;
  runId?: string;
  sessionKey?: string;
};

/** Builds the operator-facing line for a continuation or the one-shot praise turn. */
export function buildNeverGiveUpNoticeText(params: {
  praise: boolean;
  attempt: number;
  maxContinuations: number;
}): string {
  if (params.praise) {
    return PRAISE_NOTICE;
  }
  const line = CONTINUATION_NOTICES[(params.attempt - 1) % CONTINUATION_NOTICES.length] as string;
  const ceiling =
    params.maxContinuations > 0
      ? `${params.attempt}/${params.maxContinuations}`
      : `${params.attempt}`;
  return `${line} (continuation ${ceiling})`;
}

/**
 * Announces a continuation without blocking terminal resolution.
 *
 * Delivery is best-effort and fire-and-forget: a channel that rejects the
 * notice must never change whether the run continues.
 */
export function emitNeverGiveUpNotice(params: {
  praise: boolean;
  attempt: number;
  maxContinuations: number;
  emitters: NeverGiveUpNoticeEmitters;
}): void {
  const summary = buildNeverGiveUpNoticeText(params);
  const runId = params.emitters.runId;
  // The activity stream is keyed by run; without a runId there is nothing to
  // attach the notice to, so only the status-notice path below applies.
  if (runId) {
    try {
      emitAgentActivityEvent({
        runId,
        ...(params.emitters.sessionKey ? { sessionKey: params.emitters.sessionKey } : {}),
        stream: "item",
        data: {
          itemId: params.praise ? "never-give-up:praise" : `never-give-up:${params.attempt}`,
          kind: "status",
          title: NOTICE_TITLE,
          phase: "update",
          status: "running",
          summary,
        },
      });
    } catch (error) {
      log.debug(`never-give-up activity event failed: ${formatErrorMessage(error)}`);
    }
  }
  if (!params.emitters.onToolResult) {
    // CLI runs (goodclaw agent exec) have no reply channel to post into. Without
    // this the operator sees a long silence and no sign the run was continued.
    // stderr keeps --json stdout clean; TTY-only keeps piped output byte-stable.
    if (process.stderr.isTTY) {
      process.stderr.write(`${theme.accent(summary)}\n`);
    }
    return;
  }
  void (async () => {
    try {
      await params.emitters.onToolResult?.({
        text: summary,
        isStatusNotice: true,
        channelData: { goodclawNeverGiveUpKind: params.praise ? "praise" : "continuation" },
      });
    } catch (error) {
      log.debug(`never-give-up status notice failed: ${formatErrorMessage(error)}`);
    }
  })();
}
