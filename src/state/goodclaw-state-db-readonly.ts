import { statSync } from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { clearNodeSqliteKyselyCacheForDatabase } from "../infra/kysely-sync.js";
import { openNodeSqliteDatabase } from "../infra/node-sqlite.js";
import {
  createNewerSqliteSchemaVersionError,
  readSqliteUserVersion,
} from "../infra/sqlite-user-version.js";
import {
  assertGoodClawStateDatabaseFreshOpenAllowed,
  evictGoodClawStateDatabaseAfterCorruption,
  getGoodClawStateDatabaseIfOpen,
  GOODCLAW_SQLITE_BUSY_TIMEOUT_MS,
  GOODCLAW_STATE_SCHEMA_VERSION,
  type GoodClawStateDatabaseOptions,
} from "./goodclaw-state-db.js";
import { resolveGoodClawStateSqlitePath } from "./goodclaw-state-db.paths.js";

type GoodClawStateReadOnlyDatabase = {
  db: DatabaseSync;
  path: string;
};

type ReusedGoodClawStateReadOnlyDatabase<T> = { reused: false } | { reused: true; value: T };

function resolveReadOnlyPath(options: GoodClawStateDatabaseOptions): string {
  return path.resolve(options.path ?? resolveGoodClawStateSqlitePath(options.env ?? process.env));
}

function existingPathOrUndefined(pathname: string): string | undefined {
  try {
    statSync(pathname);
    return pathname;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
}

function assertSupportedSchemaVersion(db: DatabaseSync, pathname: string): void {
  const userVersion = readSqliteUserVersion(db);
  if (userVersion > GOODCLAW_STATE_SCHEMA_VERSION) {
    throw createNewerSqliteSchemaVersionError(
      "GoodClaw state database",
      pathname,
      userVersion,
      GOODCLAW_STATE_SCHEMA_VERSION,
    );
  }
}

function withGoodClawStateDatabaseReadOnlyIfOpen<T>(
  operation: (database: GoodClawStateReadOnlyDatabase) => T,
  options: GoodClawStateDatabaseOptions,
  pathname: string,
): ReusedGoodClawStateReadOnlyDatabase<T> {
  const opened = getGoodClawStateDatabaseIfOpen(options);
  if (!opened || opened.db.isTransaction) {
    return { reused: false };
  }
  try {
    // Process-local terminal failures evict this handle. Persisted quarantine
    // is checked on the next physical open so hot reads do not poll metadata.
    // A newer build can migrate this file while the handle stays open, so the
    // forward-compatibility gate still runs before any reused read.
    assertSupportedSchemaVersion(opened.db, pathname);
    return { reused: true, value: operation(opened) };
  } catch (error) {
    evictGoodClawStateDatabaseAfterCorruption(opened, error);
    throw error;
  }
}

function withFreshGoodClawStateDatabaseReadOnly<T>(
  operation: (database: GoodClawStateReadOnlyDatabase) => T,
  options: GoodClawStateDatabaseOptions,
  pathname: string,
): T {
  assertGoodClawStateDatabaseFreshOpenAllowed(options);
  const db = openNodeSqliteDatabase(pathname, { readOnly: true });
  try {
    db.exec(`PRAGMA busy_timeout = ${GOODCLAW_SQLITE_BUSY_TIMEOUT_MS};`);
    assertSupportedSchemaVersion(db, pathname);
    return operation({ db, path: pathname });
  } finally {
    clearNodeSqliteKyselyCacheForDatabase(db);
    db.close();
  }
}

/**
 * Read shared state without joining the writable lifecycle.
 *
 * CLI metadata reads can overlap a live Gateway. Keep them off schema repair,
 * journal-mode setup, checkpoints, and permission mutation owned by writers.
 */
export function withGoodClawStateDatabaseReadOnly<T>(
  operation: (database: GoodClawStateReadOnlyDatabase) => T,
  options: GoodClawStateDatabaseOptions = {},
): T {
  const pathname = resolveReadOnlyPath(options);
  // Reusing a handle this process already holds keeps row loops cheap: opening
  // and closing a connection per call made shared-state reads scale with row
  // count. An in-flight transaction is skipped so callers never observe
  // uncommitted rows a fresh read-only connection could not have seen.
  const reused = withGoodClawStateDatabaseReadOnlyIfOpen(operation, options, pathname);
  if (reused.reused) {
    return reused.value;
  }
  return withFreshGoodClawStateDatabaseReadOnly(operation, options, pathname);
}

/** Read existing shared state while preserving non-missing filesystem failures. */
export function withExistingGoodClawStateDatabaseReadOnly<T>(
  operation: (database: GoodClawStateReadOnlyDatabase) => T,
  options: GoodClawStateDatabaseOptions = {},
): T | undefined {
  const pathname = resolveReadOnlyPath(options);
  const reused = withGoodClawStateDatabaseReadOnlyIfOpen(operation, options, pathname);
  if (reused.reused) {
    return reused.value;
  }
  const existingPath = existingPathOrUndefined(pathname);
  return existingPath === undefined
    ? undefined
    : withFreshGoodClawStateDatabaseReadOnly(
        operation,
        { ...options, path: existingPath },
        existingPath,
      );
}
