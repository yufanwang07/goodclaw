import { afterEach, describe, expect, it } from "vitest";
import { useAutoCleanupTempDirTracker } from "../../test/helpers/temp-dir.js";
import { upsertSessionEntryCore } from "../config/sessions/session-accessor.js";
import {
  closeGoodClawAgentDatabasesForTest,
  openGoodClawAgentDatabase,
} from "../state/goodclaw-agent-db.js";
import { withEnvAsync } from "../test-utils/env.js";
import { resolveWorkerPlacementSessionEvidence } from "./server-worker-placement-session-evidence.js";
import type { WorkerSessionPlacementRecord } from "./worker-environments/placement-record.js";

const tempDirs = useAutoCleanupTempDirTracker(afterEach);

afterEach(() => {
  closeGoodClawAgentDatabasesForTest();
});

function localPlacement(
  sessionId: string,
  sessionKey: string,
): Extract<WorkerSessionPlacementRecord, { state: "local" }> {
  return {
    sessionId,
    sessionKey,
    agentId: "main",
    state: "local",
    executionMode: "worker-turn",
    generation: 1,
    turnClaim: null,
    environmentId: null,
    activeOwnerEpoch: null,
    workspaceBaseManifestRef: null,
    remoteWorkspaceDir: null,
    workerBundleHash: null,
    lastTranscriptAckCursor: null,
    lastLiveEventAckCursor: null,
    recoveryError: null,
    terminalReason: null,
    terminalAtMs: null,
    createdAtMs: 1,
    updatedAtMs: 1,
    stateChangedAtMs: 1,
  };
}

describe("worker placement session evidence", () => {
  it("keeps a placement when its session database is migration-invalid", async () => {
    const stateDir = tempDirs.make("goodclaw-placement-session-evidence-");
    await withEnvAsync({ GOODCLAW_STATE_DIR: stateDir }, async () => {
      const sessionId = "session-1";
      const sessionKey = "agent:main:main";
      await upsertSessionEntryCore({ agentId: "main", sessionKey }, { sessionId, updatedAt: 1 });
      const database = openGoodClawAgentDatabase({ agentId: "main" });
      database.db.exec("PRAGMA user_version = 999;");
      closeGoodClawAgentDatabasesForTest();

      await expect(
        resolveWorkerPlacementSessionEvidence(localPlacement(sessionId, sessionKey)),
      ).resolves.toBe("unknown");
    });
  });
});
