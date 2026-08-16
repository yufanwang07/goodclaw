import { existsSync, realpathSync } from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { formatErrorMessage } from "../infra/errors.js";
import {
  clearNodeSqliteKyselyCacheForDatabase,
  executeSqliteQuerySync,
  getNodeSqliteKysely,
} from "../infra/kysely-sync.js";
import { openNodeSqliteDatabase, resolveImmutableSqliteFileUri } from "../infra/node-sqlite.js";
import { assertSqliteIntegrity } from "../infra/sqlite-integrity.js";
import {
  collectSqliteSchemaIssues,
  type SqliteSchemaIssue,
} from "../infra/sqlite-schema-contract.js";
import {
  describeRunningGoodClawBuild,
  readSqliteUserVersion,
} from "../infra/sqlite-user-version.js";
import { GOODCLAW_AGENT_SCHEMA_VERSION } from "./goodclaw-agent-db-contract.js";
import { assertGoodClawAgentDatabaseForMaintenance } from "./goodclaw-agent-db-maintenance.js";
import type { GoodClawSchemaVersions } from "./goodclaw-schema-versions.js";
import {
  GOODCLAW_DATABASE_SCHEMA_DOCS_URL,
  GOODCLAW_SQLITE_BUSY_TIMEOUT_MS,
  GOODCLAW_STATE_SCHEMA_VERSION,
} from "./goodclaw-state-db-contract.js";
import {
  assertGoodClawStateDatabaseOwner,
  assertGoodClawStateDatabaseForMaintenance,
} from "./goodclaw-state-db-maintenance.js";
import type { DB as GoodClawStateKyselyDatabase } from "./goodclaw-state-db.generated.js";
import { resolveGoodClawStateSqlitePath } from "./goodclaw-state-db.paths.js";
import {
  inspectGoodClawStateOwnershipFromDatabase,
  type GoodClawExternalStateOwnership,
} from "./goodclaw-state-ownership.js";
import {
  getGoodClawStateRuntimeSchema,
  isGoodClawStateFirstUseSchemaIssue,
  isGoodClawStateStartupRepairableSchemaIssue,
  GOODCLAW_STATE_MAINTENANCE_SCHEMA_COMPATIBILITY,
  STATE_PERSISTENT_SCHEMA_COMPATIBILITY,
} from "./goodclaw-state-schema-compatibility.js";
import { GOODCLAW_STATE_SCHEMA_SQL } from "./goodclaw-state-schema.js";

export { GOODCLAW_DATABASE_SCHEMA_DOCS_URL } from "./goodclaw-state-db.js";

export type IncompatibleGoodClawDatabase = {
  kind: "agent" | "state";
  path: string;
  agentId?: string;
  foundVersion: number;
  supportedVersion: number;
  writerAppVersion?: string;
};

export type IndeterminateGoodClawDatabase = {
  kind: "agent" | "state";
  path: string;
  reason: string;
};

export type GoodClawDatabaseSchemaPreflight = {
  incompatible: IncompatibleGoodClawDatabase[];
  indeterminate: IndeterminateGoodClawDatabase[];
};

type GoodClawStateSchemaPreflightResult = {
  databasePath: string;
  foundVersion: number | null;
  issues: SqliteSchemaIssue[];
  ownership: GoodClawExternalStateOwnership | null;
  reason?: string;
  requiresWrite: boolean;
  schema: "goodclaw.state-schema-preflight.v1";
  status: "exact" | "startup-repairable" | "migration-required" | "incompatible" | "indeterminate";
  targetVersion: number;
};

type AgentRegistryDatabase = Pick<GoodClawStateKyselyDatabase, "agent_databases">;

type GoodClawDatabaseSchemaPreflightOperation = "doctor" | "gateway-restart" | "gateway-startup";

function formatDoctorIncompatibleDatabase(database: IncompatibleGoodClawDatabase): string {
  const agent = database.agentId ? ` for agent ${database.agentId}` : "";
  const writer = database.writerAppVersion ? `; writer build ${database.writerAppVersion}` : "";
  return `${database.kind} database${agent} ${database.path} uses schema ${database.foundVersion}; this build supports ${database.supportedVersion}${writer}.`;
}

/** Fatal refusal when persisted schemas were written by a newer build. */
export class GoodClawDatabaseSchemaPreflightError extends Error {
  constructor(
    readonly incompatibleDatabases: readonly IncompatibleGoodClawDatabase[],
    options: { operation?: GoodClawDatabaseSchemaPreflightOperation } = {},
  ) {
    const operation = options.operation ?? "gateway-startup";
    const prefix =
      operation === "doctor"
        ? "Doctor refused to continue"
        : operation === "gateway-restart"
          ? "Gateway refused restart"
          : "Gateway refused startup";
    const doctorGuidance =
      operation === "doctor"
        ? ` ${incompatibleDatabases.map(formatDoctorIncompatibleDatabase).join(" ")} Run Doctor with the GoodClaw install that wrote this state (typically the active Gateway install), or another build that supports these schemas.`
        : "";
    super(
      `${prefix} because ${incompatibleDatabases.length} GoodClaw database schema(s) are newer than this build. ` +
        `Refused by ${describeRunningGoodClawBuild()}.${doctorGuidance} See ${GOODCLAW_DATABASE_SCHEMA_DOCS_URL}.`,
    );
    this.name = "GoodClawDatabaseSchemaPreflightError";
  }
}

/** Refuse a restart that would reopen the current persisted databases unsuccessfully. */
export function assertGoodClawDatabasesReadyForRestart(options: { env: NodeJS.ProcessEnv }): void {
  const schemas = preflightGoodClawDatabaseSchemas({
    env: options.env,
    supportedVersions: {
      state: GOODCLAW_STATE_SCHEMA_VERSION,
      agent: GOODCLAW_AGENT_SCHEMA_VERSION,
    },
    verifyCurrentSchemaShape: true,
  });
  if (schemas.incompatible.length > 0) {
    throw new GoodClawDatabaseSchemaPreflightError(schemas.incompatible, {
      operation: "gateway-restart",
    });
  }
  if (schemas.indeterminate.length === 0) {
    return;
  }
  const shown = schemas.indeterminate
    .slice(0, 3)
    .map((database) => `${database.kind} ${database.path}: ${database.reason}`);
  const omitted = schemas.indeterminate.length - shown.length;
  throw new Error(
    `Gateway refused restart because persisted database readiness could not be verified: ${shown.join("; ")}${omitted > 0 ? `; +${omitted} more` : ""}. Run goodclaw doctor --fix, then retry the restart.`,
  );
}

function readWriterAppVersion(database: DatabaseSync): string | undefined {
  try {
    const row = database
      .prepare("SELECT app_version FROM schema_meta WHERE meta_key = 'primary' LIMIT 1")
      .get() as { app_version?: unknown } | undefined;
    return typeof row?.app_version === "string" && row.app_version.length > 0
      ? row.app_version
      : undefined;
  } catch {
    return undefined;
  }
}

function readRegisteredAgentDatabases(database: DatabaseSync): Array<{
  agentId: string;
  path: string;
}> {
  const table = database
    .prepare("SELECT 1 AS ok FROM sqlite_master WHERE type = 'table' AND name = 'agent_databases'")
    .get();
  if (!table) {
    return [];
  }
  const db = getNodeSqliteKysely<AgentRegistryDatabase>(database);
  return executeSqliteQuerySync(
    database,
    db.selectFrom("agent_databases").select(["agent_id", "path"]),
  ).rows.flatMap((row) =>
    typeof row.agent_id === "string" && typeof row.path === "string"
      ? [{ agentId: row.agent_id, path: row.path }]
      : [],
  );
}

function deduplicateSchemaIssues(issues: readonly SqliteSchemaIssue[]): SqliteSchemaIssue[] {
  return [
    ...new Map(
      issues.map((issue) => [`${issue.code}\0${issue.objectName}`, issue] as const),
    ).values(),
  ];
}

/** Compare one explicit SQLite file with this release's canonical shared-state schema. */
export async function preflightGoodClawStateDatabasePath(
  databasePath: string,
): Promise<GoodClawStateSchemaPreflightResult> {
  const resolvedPath = path.resolve(databasePath);
  const base = {
    schema: "goodclaw.state-schema-preflight.v1",
    databasePath: resolvedPath,
    targetVersion: GOODCLAW_STATE_SCHEMA_VERSION,
  } as const;
  let database: DatabaseSync | undefined;
  let foundVersion: number | null = null;
  let ownership: GoodClawExternalStateOwnership | null = null;
  const result = (
    status: GoodClawStateSchemaPreflightResult["status"],
    details: { issues?: SqliteSchemaIssue[]; reason?: string; requiresWrite?: boolean } = {},
  ): GoodClawStateSchemaPreflightResult => ({
    ...base,
    foundVersion,
    ownership,
    issues: details.issues ?? [],
    status,
    requiresWrite: details.requiresWrite ?? false,
    ...(details.reason ? { reason: details.reason } : {}),
  });
  try {
    const inspectionPath = realpathSync.native(resolvedPath);
    const sidecars = ["-wal", "-shm", "-journal"].filter((suffix) =>
      existsSync(`${inspectionPath}${suffix}`),
    );
    if (sidecars.length > 0) {
      throw new Error(
        `SQLite preflight requires a consolidated snapshot with no sidecars; found ${sidecars.join(", ")}. Create a WAL-aware online backup and preflight the resulting standalone file.`,
      );
    }
    database = openNodeSqliteDatabase(resolveImmutableSqliteFileUri(inspectionPath), {
      readOnly: true,
    });
    database.exec(
      `PRAGMA busy_timeout = ${GOODCLAW_SQLITE_BUSY_TIMEOUT_MS}; PRAGMA query_only = ON; PRAGMA trusted_schema = OFF;`,
    );
    assertSqliteIntegrity(database, resolvedPath);
    foundVersion = readSqliteUserVersion(database);
    if (!Number.isSafeInteger(foundVersion) || foundVersion < 0) {
      throw new Error(
        `GoodClaw state database ${resolvedPath} has invalid schema version metadata.`,
      );
    }
    if (foundVersion > GOODCLAW_STATE_SCHEMA_VERSION) {
      try {
        ownership = inspectGoodClawStateOwnershipFromDatabase(database, resolvedPath);
      } catch {
        // A newer release can own a newer metadata contract; the numeric refusal remains decisive.
      }
      return result("incompatible");
    }
    ownership = inspectGoodClawStateOwnershipFromDatabase(database, resolvedPath);
    if (foundVersion < GOODCLAW_STATE_SCHEMA_VERSION) {
      return result("migration-required", { requiresWrite: true });
    }
    assertGoodClawStateDatabaseOwner(database, { pathname: resolvedPath });
    const metadata = database
      .prepare("SELECT schema_version FROM schema_meta WHERE meta_key = 'primary' LIMIT 1")
      .get() as { schema_version?: unknown } | undefined;
    if (metadata?.schema_version !== foundVersion) {
      throw new Error(
        `GoodClaw state database ${resolvedPath} metadata schema version ${typeof metadata?.schema_version === "number" ? metadata.schema_version : "invalid"} does not match ${foundVersion}.`,
      );
    }
    const maintenanceIssues = collectSqliteSchemaIssues(
      database,
      GOODCLAW_STATE_SCHEMA_SQL,
      GOODCLAW_STATE_MAINTENANCE_SCHEMA_COMPATIBILITY,
    );
    const blockingIssues = maintenanceIssues.filter(
      (issue) =>
        !isGoodClawStateStartupRepairableSchemaIssue(issue) &&
        !isGoodClawStateFirstUseSchemaIssue(issue),
    );
    if (blockingIssues.length > 0) {
      return result("incompatible", { issues: deduplicateSchemaIssues(blockingIssues) });
    }
    const projectedRuntimeIssues = collectSqliteSchemaIssues(
      database,
      getGoodClawStateRuntimeSchema({ includeVersionLazyAdditiveTables: false }),
      STATE_PERSISTENT_SCHEMA_COMPATIBILITY,
    );
    const projectedRuntimeBlockingIssues = projectedRuntimeIssues.filter(
      (issue) =>
        !isGoodClawStateStartupRepairableSchemaIssue(issue) &&
        !isGoodClawStateFirstUseSchemaIssue(issue),
    );
    if (projectedRuntimeBlockingIssues.length > 0) {
      return result("incompatible", {
        issues: deduplicateSchemaIssues(projectedRuntimeBlockingIssues),
      });
    }
    const startupRepairableIssues = deduplicateSchemaIssues([
      ...maintenanceIssues.filter(isGoodClawStateStartupRepairableSchemaIssue),
      ...projectedRuntimeIssues.filter(isGoodClawStateStartupRepairableSchemaIssue),
    ]);
    return result(startupRepairableIssues.length > 0 ? "startup-repairable" : "exact", {
      issues: startupRepairableIssues,
      requiresWrite: startupRepairableIssues.length > 0,
    });
  } catch (error) {
    return result("indeterminate", { reason: formatErrorMessage(error) });
  } finally {
    database?.close();
  }
}

/** Read schema headers and optionally verify current schema shape without repairing it. */
export function preflightGoodClawDatabaseSchemas(options: {
  env: NodeJS.ProcessEnv;
  supportedVersions: GoodClawSchemaVersions;
  verifyCurrentSchemaShape?: boolean;
}): GoodClawDatabaseSchemaPreflight {
  const result: GoodClawDatabaseSchemaPreflight = { incompatible: [], indeterminate: [] };
  const statePath = path.resolve(resolveGoodClawStateSqlitePath(options.env));
  if (!existsSync(statePath)) {
    return result;
  }

  let stateDatabase: DatabaseSync | undefined;
  try {
    stateDatabase = openNodeSqliteDatabase(statePath, {
      readOnly: true,
    });
    stateDatabase.exec(`PRAGMA busy_timeout = ${GOODCLAW_SQLITE_BUSY_TIMEOUT_MS};`);
    const stateVersion = readSqliteUserVersion(stateDatabase);
    if (stateVersion > options.supportedVersions.state) {
      const writerAppVersion = readWriterAppVersion(stateDatabase);
      result.incompatible.push({
        kind: "state",
        path: statePath,
        foundVersion: stateVersion,
        supportedVersion: options.supportedVersions.state,
        ...(writerAppVersion ? { writerAppVersion } : {}),
      });
    }
    if (
      options.verifyCurrentSchemaShape === true &&
      stateVersion === GOODCLAW_STATE_SCHEMA_VERSION
    ) {
      try {
        assertGoodClawStateDatabaseForMaintenance(stateDatabase, { pathname: statePath });
      } catch (error) {
        result.indeterminate.push({
          kind: "state",
          path: statePath,
          reason: formatErrorMessage(error),
        });
      }
    }

    let registeredDatabases: ReturnType<typeof readRegisteredAgentDatabases>;
    try {
      registeredDatabases = readRegisteredAgentDatabases(stateDatabase);
    } catch (error) {
      result.indeterminate.push({
        kind: "state",
        path: statePath,
        reason: `agent database registry query failed: ${formatErrorMessage(error)}`,
      });
      return result;
    }

    for (const row of registeredDatabases) {
      const agentPath = path.resolve(row.path);
      if (!existsSync(agentPath)) {
        continue;
      }
      let agentDatabase: DatabaseSync | undefined;
      try {
        agentDatabase = openNodeSqliteDatabase(agentPath, {
          readOnly: true,
        });
        agentDatabase.exec(`PRAGMA busy_timeout = ${GOODCLAW_SQLITE_BUSY_TIMEOUT_MS};`);
        const agentVersion = readSqliteUserVersion(agentDatabase);
        if (agentVersion <= options.supportedVersions.agent) {
          if (options.verifyCurrentSchemaShape === true) {
            // Existing agent databases require Doctor-owned migration before
            // startup; a successor cannot safely repair them after close.
            assertGoodClawAgentDatabaseForMaintenance(agentDatabase, {
              agentId: row.agentId,
              pathname: agentPath,
            });
          }
          continue;
        }
        const writerAppVersion = readWriterAppVersion(agentDatabase);
        result.incompatible.push({
          kind: "agent",
          path: agentPath,
          agentId: row.agentId,
          foundVersion: agentVersion,
          supportedVersion: options.supportedVersions.agent,
          ...(writerAppVersion ? { writerAppVersion } : {}),
        });
      } catch (error) {
        result.indeterminate.push({
          kind: "agent",
          path: agentPath,
          reason: formatErrorMessage(error),
        });
      } finally {
        agentDatabase?.close();
      }
    }
    return result;
  } catch (error) {
    result.indeterminate.push({
      kind: "state",
      path: statePath,
      reason: formatErrorMessage(error),
    });
    return result;
  } finally {
    if (stateDatabase) {
      clearNodeSqliteKyselyCacheForDatabase(stateDatabase);
      stateDatabase.close();
    }
  }
}
