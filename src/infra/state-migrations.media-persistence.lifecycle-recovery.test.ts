import { afterEach, describe, expect, it } from "vitest";
import { useAutoCleanupTempDirTracker } from "../../test/helpers/temp-dir.js";
import { GATEWAY_AGENT_MEDIA_MIGRATION_REQUIRED_REASON } from "../state/goodclaw-agent-db-migration-required.js";
import {
  closeGoodClawAgentDatabasesForTest,
  openGoodClawAgentDatabase,
} from "../state/goodclaw-agent-db.js";
import { closeGoodClawStateDatabaseForTest } from "../state/goodclaw-state-db.js";
import {
  completeGatewayBootLifecycle,
  inspectGatewayCrashLoopBreaker,
  recordGatewayBootStart,
} from "./gateway-boot-lifecycle.js";
import { requireNodeSqlite } from "./node-sqlite.js";
import { migrateLegacyMediaPersistence } from "./state-migrations.media-persistence.js";

const tempDirs = useAutoCleanupTempDirTracker(afterEach);

afterEach(() => {
  closeGoodClawAgentDatabasesForTest();
  closeGoodClawStateDatabaseForTest();
});

describe("media persistence gateway lifecycle recovery", () => {
  it("repairs repeated typed startup failures after a successful v14 migration", () => {
    const stateDir = tempDirs.make("media-persistence-startup-recovery-");
    const env = { GOODCLAW_STATE_DIR: stateDir };
    const databasePath = openGoodClawAgentDatabase({ agentId: "main", env }).path;
    closeGoodClawAgentDatabasesForTest();

    const { DatabaseSync } = requireNodeSqlite();
    const database = new DatabaseSync(databasePath);
    database.exec(`
      PRAGMA user_version = 14;
      UPDATE schema_meta SET schema_version = 14 WHERE meta_key = 'primary';
    `);
    database.close();

    const nowMs = 1_000_000;
    for (let index = 0; index < 3; index += 1) {
      const bootId = recordGatewayBootStart(env, nowMs + index);
      completeGatewayBootLifecycle(
        bootId,
        {
          outcome: "startup_failed",
          reason: `migration required ${index}`,
          startupReason: GATEWAY_AGENT_MEDIA_MIGRATION_REQUIRED_REASON,
        },
        env,
        nowMs + index + 1,
      );
    }
    expect(inspectGatewayCrashLoopBreaker(env, nowMs + 4).tripped).toBe(true);

    const result = migrateLegacyMediaPersistence({ env });

    expect(result.warnings).toEqual([]);
    expect(result.changes.join("\n")).toContain(
      "Repaired 3 gateway startup failure records after media migration.",
    );
    expect(inspectGatewayCrashLoopBreaker(env, nowMs + 5)).toMatchObject({
      tripped: false,
      uncleanBoots: 0,
    });
  });
});
