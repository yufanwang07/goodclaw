// Windows database path tests exercise canonical state lifecycles beyond MAX_PATH.
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { useAutoCleanupTempDirTracker } from "../../test/helpers/temp-dir.js";
import { compactDoctorSessionSqliteTarget } from "../commands/doctor-session-sqlite-compact.js";
import { runDoctorStateSqliteCompact } from "../commands/doctor-state-sqlite-compact.js";
import { withGoodClawAgentDatabaseReadOnly } from "./goodclaw-agent-db-readonly.js";
import {
  closeGoodClawAgentDatabasesForTest,
  GOODCLAW_AGENT_SCHEMA_VERSION,
  openGoodClawAgentDatabase,
} from "./goodclaw-agent-db.js";
import { resolveGoodClawAgentSqlitePath } from "./goodclaw-agent-db.paths.js";
import { preflightGoodClawDatabaseSchemas } from "./goodclaw-database-preflight.js";
import { withGoodClawStateDatabaseReadOnly } from "./goodclaw-state-db-readonly.js";
import {
  closeGoodClawStateDatabaseForTest,
  openExistingGoodClawStateDatabaseReadOnly,
  GOODCLAW_STATE_SCHEMA_VERSION,
  openGoodClawStateDatabase,
} from "./goodclaw-state-db.js";
import { resolveGoodClawStateSqlitePath } from "./goodclaw-state-db.paths.js";

const MAX_PATH = 260;
const AGENT_ID = "windows-long-path";
const tempDirs = useAutoCleanupTempDirTracker((cleanup) => {
  afterEach(() => {
    closeGoodClawAgentDatabasesForTest();
    closeGoodClawStateDatabaseForTest();
    cleanup();
  });
});

function createDeepStateEnv(): NodeJS.ProcessEnv {
  const env = {
    ...process.env,
    GOODCLAW_STATE_DIR: tempDirs.make("goodclaw-database-paths-windows-"),
  };
  while (
    resolveGoodClawStateSqlitePath(env).length <= MAX_PATH ||
    resolveGoodClawAgentSqlitePath({ agentId: AGENT_ID, env }).length <= MAX_PATH
  ) {
    env.GOODCLAW_STATE_DIR = path.join(env.GOODCLAW_STATE_DIR, `segment-${"x".repeat(24)}`);
  }
  fs.mkdirSync(env.GOODCLAW_STATE_DIR, { recursive: true });
  return env;
}

describe("GoodClaw database paths on Windows", () => {
  it.runIf(process.platform === "win32")(
    "opens, preflights, compacts, and reopens canonical databases beyond MAX_PATH",
    async () => {
      const env = createDeepStateEnv();
      const statePath = resolveGoodClawStateSqlitePath(env);
      const agentPath = resolveGoodClawAgentSqlitePath({ agentId: AGENT_ID, env });
      expect(statePath.startsWith("\\\\?\\")).toBe(false);
      expect(agentPath.startsWith("\\\\?\\")).toBe(false);
      expect(statePath.length).toBeGreaterThan(MAX_PATH);
      expect(agentPath.length).toBeGreaterThan(MAX_PATH);

      const state = openGoodClawStateDatabase({ env });
      const agent = openGoodClawAgentDatabase({ agentId: AGENT_ID, env });
      expect(state.path).toBe(statePath);
      expect(agent.path).toBe(agentPath);
      expect(
        state.db
          .prepare("SELECT role, schema_version FROM schema_meta WHERE meta_key = 'primary'")
          .get(),
      ).toEqual({ role: "global", schema_version: GOODCLAW_STATE_SCHEMA_VERSION });
      expect(
        agent.db
          .prepare(
            "SELECT role, schema_version, agent_id FROM schema_meta WHERE meta_key = 'primary'",
          )
          .get(),
      ).toEqual({
        role: "agent",
        schema_version: GOODCLAW_AGENT_SCHEMA_VERSION,
        agent_id: AGENT_ID,
      });
      closeGoodClawAgentDatabasesForTest();
      closeGoodClawStateDatabaseForTest();

      expect(
        withGoodClawStateDatabaseReadOnly(
          ({ db, path: pathname }) => ({
            pathname,
            version: db.prepare("PRAGMA user_version;").get(),
          }),
          { env },
        ),
      ).toEqual({
        pathname: statePath,
        version: { user_version: GOODCLAW_STATE_SCHEMA_VERSION },
      });
      expect(
        withGoodClawAgentDatabaseReadOnly(
          ({ db, path: pathname }) => ({
            pathname,
            version: db.prepare("PRAGMA user_version;").get(),
          }),
          { agentId: AGENT_ID, env },
        ),
      ).toEqual({
        found: true,
        value: {
          pathname: agentPath,
          version: { user_version: GOODCLAW_AGENT_SCHEMA_VERSION },
        },
      });
      expect(
        preflightGoodClawDatabaseSchemas({
          env,
          supportedVersions: {
            state: GOODCLAW_STATE_SCHEMA_VERSION,
            agent: GOODCLAW_AGENT_SCHEMA_VERSION,
          },
        }),
      ).toEqual({ incompatible: [], indeterminate: [] });
      fs.rmSync(`${statePath}-wal`, { force: true });
      fs.rmSync(`${statePath}-shm`, { force: true });
      const stateBytesBeforeReadOnly = fs.readFileSync(statePath);
      const stateEntriesBeforeReadOnly = fs
        .readdirSync(path.dirname(statePath), { withFileTypes: true })
        .map((entry) => entry.name)
        .toSorted();
      const readOnlyState = await openExistingGoodClawStateDatabaseReadOnly({ env });
      expect(readOnlyState?.path).toBe(statePath);
      expect(
        readOnlyState?.db
          .prepare("SELECT role, schema_version FROM schema_meta WHERE meta_key = 'primary'")
          .get(),
      ).toEqual({ role: "global", schema_version: GOODCLAW_STATE_SCHEMA_VERSION });
      const openedStatePath = readOnlyState?.db.prepare("PRAGMA database_list").get() as
        | { file?: unknown }
        | undefined;
      expect(path.resolve(String(openedStatePath?.file))).not.toBe(path.resolve(statePath));
      const privateDirectory = path.dirname(String(openedStatePath?.file));
      expect(readOnlyState?.walMaintenance.close()).toBe(true);
      expect(fs.existsSync(privateDirectory)).toBe(false);
      expect(fs.readFileSync(statePath)).toEqual(stateBytesBeforeReadOnly);
      expect(
        fs
          .readdirSync(path.dirname(statePath), { withFileTypes: true })
          .map((entry) => entry.name)
          .toSorted(),
      ).toEqual(stateEntriesBeforeReadOnly);

      await expect(runDoctorStateSqliteCompact({ env })).resolves.toMatchObject({
        integrityCheck: "ok",
        path: statePath,
        skipped: false,
      });
      expect(
        compactDoctorSessionSqliteTarget(
          {
            agentId: AGENT_ID,
            storePath: path.join(
              env.GOODCLAW_STATE_DIR ?? "",
              "agents",
              AGENT_ID,
              "sessions",
              "sessions.json",
            ),
          },
          { env },
        ),
      ).toMatchObject({
        freelistAfterPages: 0,
        skipped: false,
        walSizeAfterBytes: 0,
      });

      expect(openGoodClawStateDatabase({ env }).path).toBe(statePath);
      expect(openGoodClawAgentDatabase({ agentId: AGENT_ID, env }).path).toBe(agentPath);
    },
  );
});
