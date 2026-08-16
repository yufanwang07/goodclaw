import fs from "node:fs";
import type { DatabaseSync } from "node:sqlite";
import { clearNodeSqliteKyselyCacheForDatabase } from "../infra/kysely-sync.js";
import { openNodeSqliteDatabase } from "../infra/node-sqlite.js";
import { normalizeAgentId } from "../routing/session-key.js";
import type {
  GoodClawAgentDatabase,
  GoodClawAgentDatabaseOptions,
} from "./goodclaw-agent-db-contract.js";
import {
  assertCanonicalAgentMediaPersistenceVersion,
  assertExistingAgentSchemaOwner,
  assertSupportedAgentSchemaVersion,
  readExistingAgentSchemaMeta,
} from "./goodclaw-agent-db-schema-helpers.js";
import { getGoodClawAgentDatabaseIfOpen } from "./goodclaw-agent-db.js";
import {
  isIncognitoGoodClawAgentSqlitePath,
  resolveGoodClawAgentSqlitePath,
} from "./goodclaw-agent-db.paths.js";
import { GOODCLAW_SQLITE_BUSY_TIMEOUT_MS } from "./goodclaw-state-db.js";

type GoodClawAgentReadOnlyDatabase = {
  agentId: string;
  db: DatabaseSync;
  path: string;
};

type GoodClawAgentDatabaseReadOnlyResult<T> =
  | { found: true; value: T }
  | { found: false; reason: "database-missing" | "schema-missing" | "table-missing" };

function isMissingTableError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error as NodeJS.ErrnoException).code === "ERR_SQLITE_ERROR" &&
    /\bno such table:/iu.test(error.message)
  );
}

/**
 * Look up a process-held handle without adopting writer-side failures.
 *
 * Read-only reads are meant to survive a latched open failure or an ownership
 * mismatch that only the writable lifecycle cares about; those callers fall
 * back to a fresh connection, which reports the precise reason.
 */
function findOpenAgentDatabase(
  options: GoodClawAgentDatabaseOptions,
): GoodClawAgentDatabase | undefined {
  try {
    return getGoodClawAgentDatabaseIfOpen(options);
  } catch {
    return undefined;
  }
}

/** Read agent state without creating, registering, migrating, or joining its writable lifecycle. */
export function withGoodClawAgentDatabaseReadOnly<T>(
  operation: (database: GoodClawAgentReadOnlyDatabase) => T,
  options: GoodClawAgentDatabaseOptions,
): GoodClawAgentDatabaseReadOnlyResult<T> {
  const agentId = normalizeAgentId(options.agentId);
  const pathname = resolveGoodClawAgentSqlitePath({ ...options, agentId });
  if (isIncognitoGoodClawAgentSqlitePath(pathname, { agentId, env: options.env })) {
    // Read-only misses must not create process-lifetime handles; only creation and
    // write paths may materialize the process-held incognito database.
    const database = getGoodClawAgentDatabaseIfOpen({ ...options, agentId });
    return database
      ? { found: true, value: operation(database) }
      : { found: false, reason: "database-missing" };
  }
  // Reusing a handle this process already holds is what keeps row loops cheap:
  // opening and closing a connection per call made reads scale with row count.
  // An in-flight transaction is skipped so callers never observe uncommitted
  // rows that a fresh read-only connection could not have seen.
  const opened = findOpenAgentDatabase({ ...options, agentId });
  if (opened && !opened.db.isTransaction) {
    // A newer build can migrate this file while the handle stays open, so the
    // forward-compatibility gate still runs before any reused read.
    assertSupportedAgentSchemaVersion(opened.db, pathname);
    try {
      return { found: true, value: operation(opened) };
    } catch (error) {
      if (isMissingTableError(error)) {
        return { found: false, reason: "table-missing" };
      }
      throw error;
    }
  }
  if (!fs.existsSync(pathname)) {
    return { found: false, reason: "database-missing" };
  }
  const db = openNodeSqliteDatabase(pathname, { readOnly: true });
  try {
    db.exec(`PRAGMA busy_timeout = ${GOODCLAW_SQLITE_BUSY_TIMEOUT_MS};`);
    assertSupportedAgentSchemaVersion(db, pathname);
    assertCanonicalAgentMediaPersistenceVersion(db, pathname);
    const schemaMeta = readExistingAgentSchemaMeta(db);
    if (!schemaMeta) {
      return { found: false, reason: "schema-missing" };
    }
    assertExistingAgentSchemaOwner(schemaMeta, agentId, pathname);
    try {
      return { found: true, value: operation({ agentId, db, path: pathname }) };
    } catch (error) {
      if (isMissingTableError(error)) {
        return { found: false, reason: "table-missing" };
      }
      throw error;
    }
  } finally {
    clearNodeSqliteKyselyCacheForDatabase(db);
    db.close();
  }
}
