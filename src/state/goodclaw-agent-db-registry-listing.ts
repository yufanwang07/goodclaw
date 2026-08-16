import { existsSync, lstatSync, statSync } from "node:fs";
import path from "node:path";
import { executeSqliteQuerySync, getNodeSqliteKysely } from "../infra/kysely-sync.js";
import { resolveSqliteDatabaseFilePaths } from "../infra/sqlite-files.js";
import { normalizeAgentId } from "../routing/session-key.js";
import {
  GOODCLAW_AGENT_SCHEMA_VERSION,
  type GoodClawRegisteredAgentDatabase,
} from "./goodclaw-agent-db-contract.js";
import { withGoodClawStateDatabaseReadOnly } from "./goodclaw-state-db-readonly.js";
import { detectGoodClawStateDatabaseSchemaMigrationsFromDatabase } from "./goodclaw-state-db-schema-repair.js";
import type { DB as GoodClawStateKyselyDatabase } from "./goodclaw-state-db.generated.js";
import type { GoodClawStateDatabaseOptions } from "./goodclaw-state-db.js";
import { resolveGoodClawStateSqlitePath } from "./goodclaw-state-db.paths.js";

type GoodClawAgentRegistryDatabase = Pick<GoodClawStateKyselyDatabase, "agent_databases">;

// Registry metadata is process-stable: registry writes invalidate after each commit;
// other-process changes take effect on restart. Polling here puts schema probes back on hot reads.
let registeredAgentDatabasesMemo:
  | {
      pathname: string;
      entries: readonly GoodClawRegisteredAgentDatabase[];
    }
  | undefined;

function resolveAgentDatabaseRegistryPath(options: GoodClawStateDatabaseOptions): string {
  return path.resolve(options.path ?? resolveGoodClawStateSqlitePath(options.env ?? process.env));
}

export function invalidateRegisteredAgentDatabasesMemo(
  options: GoodClawStateDatabaseOptions,
): void {
  const pathname = resolveAgentDatabaseRegistryPath(options);
  if (registeredAgentDatabasesMemo?.pathname === pathname) {
    registeredAgentDatabasesMemo = undefined;
  }
}

function cloneRegisteredAgentDatabases(
  entries: readonly GoodClawRegisteredAgentDatabase[],
): GoodClawRegisteredAgentDatabase[] {
  return entries.map((entry) => ({ ...entry }));
}

function hasUnavailableMissingSqlitePath(pathname: string): boolean {
  for (const candidate of resolveSqliteDatabaseFilePaths(pathname)) {
    try {
      lstatSync(candidate);
      return true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        return true;
      }
    }
  }

  let ancestor = path.dirname(pathname);
  while (true) {
    try {
      const stat = lstatSync(ancestor);
      if (!stat.isSymbolicLink()) {
        return !stat.isDirectory();
      }
      try {
        return !statSync(ancestor).isDirectory();
      } catch {
        return true;
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        return true;
      }
    }
    const parent = path.dirname(ancestor);
    if (parent === ancestor) {
      return false;
    }
    ancestor = parent;
  }
}

/** List agent databases recorded in the shared GoodClaw state registry. */
export function listGoodClawRegisteredAgentDatabases(
  options: GoodClawStateDatabaseOptions & {
    includeIncompatibleSchemaVersions?: boolean;
  } = {},
): GoodClawRegisteredAgentDatabase[] {
  const pathname = resolveAgentDatabaseRegistryPath(options);
  if (registeredAgentDatabasesMemo?.pathname === pathname) {
    const entries = cloneRegisteredAgentDatabases(registeredAgentDatabasesMemo.entries);
    return options.includeIncompatibleSchemaVersions
      ? entries
      : entries.filter((entry) => entry.schemaVersion === GOODCLAW_AGENT_SCHEMA_VERSION);
  }
  if (!existsSync(pathname)) {
    if (hasUnavailableMissingSqlitePath(pathname)) {
      throw new Error(`GoodClaw state database ${pathname} is unavailable.`);
    }
    registeredAgentDatabasesMemo = { pathname, entries: [] };
    return [];
  }
  // Discovery runs per row in list hot paths, so the legacy-schema gate and the
  // query share one process-held state handle instead of opening two
  // connections per call.
  const entries = withGoodClawStateDatabaseReadOnly(({ db: database }) => {
    if (detectGoodClawStateDatabaseSchemaMigrationsFromDatabase(database, pathname).length > 0) {
      throw new Error(
        `GoodClaw state database ${pathname} has a legacy agent database registry schema; run goodclaw doctor --fix to migrate it.`,
      );
    }
    const registryTable = database
      .prepare("SELECT type FROM sqlite_master WHERE name = 'agent_databases'")
      .get() as { type?: unknown } | undefined;
    if (!registryTable) {
      return [];
    }
    if (registryTable.type !== "table") {
      throw new Error(`GoodClaw state database ${pathname} has an invalid agent registry.`);
    }
    const db = getNodeSqliteKysely<GoodClawAgentRegistryDatabase>(database);
    const rows = executeSqliteQuerySync(
      database,
      db
        .selectFrom("agent_databases")
        .selectAll()
        .orderBy("agent_id", "asc")
        .orderBy("path", "asc"),
    ).rows;
    return rows.map((row) => ({
      agentId: normalizeAgentId(row.agent_id),
      path: row.path,
      schemaVersion: row.schema_version,
      lastSeenAt: row.last_seen_at,
      sizeBytes: row.size_bytes,
    }));
  }, options);
  registeredAgentDatabasesMemo = { pathname, entries };
  const cloned = cloneRegisteredAgentDatabases(entries);
  return options.includeIncompatibleSchemaVersions
    ? cloned
    : cloned.filter((entry) => entry.schemaVersion === GOODCLAW_AGENT_SCHEMA_VERSION);
}
