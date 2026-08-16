import path from "node:path";
import {
  clearNodeSqliteKyselyCacheForDatabase,
  registerNodeSqliteKyselyQueryErrorHandler,
} from "../infra/kysely-sync.js";
import type { SqliteFileGeneration } from "../infra/sqlite-file-generation.js";
import { createSqliteTerminalOpenLatch } from "../infra/sqlite-terminal-open-latch.js";
import { isSqliteCorruptionError } from "../infra/sqlite-transaction.js";
import { readGoodClawDatabaseQuarantine } from "./goodclaw-quarantine-store.js";
import type { GoodClawStateDatabase } from "./goodclaw-state-db-contract.js";
import { createGoodClawDatabaseVerificationError } from "./goodclaw-state-db-maintenance.js";

const cachedDatabases = new Map<string, GoodClawStateDatabase>();
type GoodClawStateDatabaseLifecycleEvent =
  | { kind: "opened"; database: GoodClawStateDatabase }
  | { kind: "closed"; path: string }
  | { kind: "open-error"; path: string; error: unknown };
const databaseLifecycleListeners = new Set<(event: GoodClawStateDatabaseLifecycleEvent) => void>();

function notifyGoodClawStateDatabaseLifecycle(event: GoodClawStateDatabaseLifecycleEvent): void {
  for (const listener of databaseLifecycleListeners) {
    listener(event);
  }
}

export function registerGoodClawStateDatabaseLifecycleListener(
  listener: (event: GoodClawStateDatabaseLifecycleEvent) => void,
): () => void {
  databaseLifecycleListeners.add(listener);
  for (const database of cachedDatabases.values()) {
    if (database.db.isOpen) {
      listener({ kind: "opened", database });
    }
  }
  return () => databaseLifecycleListeners.delete(listener);
}

type GoodClawStateDatabaseCloseResult = {
  caught: boolean;
  errors: unknown[];
};

/** Close both physical-handle owners while retaining every cleanup failure. */
function closeGoodClawStateDatabaseHandle(
  database: GoodClawStateDatabase,
  options?: Parameters<GoodClawStateDatabase["walMaintenance"]["close"]>[0],
): GoodClawStateDatabaseCloseResult {
  let caught = false;
  const errors: unknown[] = [];
  try {
    database.walMaintenance.close(options);
  } catch (error) {
    caught = true;
    errors.push(error);
  }
  clearNodeSqliteKyselyCacheForDatabase(database.db);
  try {
    if (database.db.isOpen) {
      database.db.close();
    }
  } catch (error) {
    caught = true;
    errors.push(error);
  }
  return { caught, errors };
}

function evictCachedGoodClawStateDatabase(database: GoodClawStateDatabase): boolean {
  if (cachedDatabases.get(database.path) !== database) {
    return false;
  }
  // Remove ownership before cleanup. A poisoned native handle can reject close,
  // but it must never remain discoverable as the process-wide shared handle.
  cachedDatabases.delete(database.path);
  notifyGoodClawStateDatabaseLifecycle({ kind: "closed", path: database.path });
  // A poisoned cache owner is not the database lifecycle owner. PASSIVE avoids
  // waiting on readers or resetting recovery frames another connection needs.
  closeGoodClawStateDatabaseHandle(database, { checkpointMode: "PASSIVE" });
  return true;
}

/** Evict an exact cached shared-state owner after a proven corruption read. */
function evictGoodClawStateDatabaseAfterCorruption(
  database: GoodClawStateDatabase,
  error: unknown,
): boolean {
  return isSqliteCorruptionError(error) && evictCachedGoodClawStateDatabase(database);
}

const terminalOpenLatch = createSqliteTerminalOpenLatch({
  closeByPath: (pathname) => {
    const cached = cachedDatabases.get(pathname);
    if (cached) {
      evictCachedGoodClawStateDatabase(cached);
    }
  },
});

/** Publish a fully opened handle and bind query corruption to its exact cache owner. */
function publishGoodClawStateDatabase(database: GoodClawStateDatabase): GoodClawStateDatabase {
  const { db, path: pathname } = database;
  cachedDatabases.set(pathname, database);
  notifyGoodClawStateDatabaseLifecycle({ kind: "opened", database });
  registerNodeSqliteKyselyQueryErrorHandler(db, (error) => {
    // Write transactions own rollback and evict at their outer boundary.
    if (!db.isTransaction && isSqliteCorruptionError(error)) {
      evictCachedGoodClawStateDatabase(database);
    }
  });
  terminalOpenLatch.clear(pathname);
  return database;
}

function getCachedGoodClawStateDatabase(pathname: string): GoodClawStateDatabase | undefined {
  return cachedDatabases.get(path.resolve(pathname));
}

function getGoodClawStateDatabaseIfOpenAtPath(pathname: string): GoodClawStateDatabase | undefined {
  const cached = getCachedGoodClawStateDatabase(pathname);
  return cached?.db.isOpen ? cached : undefined;
}

/** Remove a closed cached owner while fresh-open access is held. */
function closeStaleCachedGoodClawStateDatabase(database: GoodClawStateDatabase): void {
  if (cachedDatabases.get(database.path) !== database) {
    return;
  }
  database.walMaintenance.close();
  clearNodeSqliteKyselyCacheForDatabase(database.db);
  cachedDatabases.delete(database.path);
  notifyGoodClawStateDatabaseLifecycle({ kind: "closed", path: database.path });
}

/** Latch background verification damage so later opens fail without rescanning. */
function recordGoodClawStateDatabaseOpenFailure(
  pathname: string,
  error: Error,
  generation?: SqliteFileGeneration,
): boolean {
  return terminalOpenLatch.record(pathname, error, generation);
}

/** Clear a terminal open failure after doctor rewrites the database file. */
function clearGoodClawStateDatabaseOpenFailure(pathname: string): void {
  terminalOpenLatch.clear(pathname);
}

/** Reject shared-state access after a process-local terminal failure. */
function assertGoodClawStateDatabaseOpenAllowed(pathname: string): void {
  const terminalFailure = terminalOpenLatch.get(pathname);
  if (terminalFailure) {
    throw terminalFailure;
  }
}

function recordGoodClawStateDatabaseLifecycleOpenError(pathname: string, error: unknown): void {
  notifyGoodClawStateDatabaseLifecycle({ kind: "open-error", path: path.resolve(pathname), error });
}

/** Reject a fresh shared-state open after known corruption until repair clears it. */
function assertGoodClawStateDatabaseFreshOpenAllowedAtPath(
  pathname: string,
  env: NodeJS.ProcessEnv,
): void {
  assertGoodClawStateDatabaseOpenAllowed(pathname);
  let quarantineFailure: Error | undefined;
  try {
    const quarantine = readGoodClawDatabaseQuarantine(pathname, { env });
    if (quarantine) {
      quarantineFailure = createGoodClawDatabaseVerificationError(
        "state",
        pathname,
        quarantine.reason,
      );
    }
  } catch {
    // A broken quarantine store must not brick every state read.
    // The process latch and daily verifier still cover known damage.
  }
  if (quarantineFailure) {
    throw quarantineFailure;
  }
}

/** Close one cached shared state database handle by exact pathname. */
function closeGoodClawStateDatabaseByPath(pathname: string): boolean {
  const resolvedPath = path.resolve(pathname);
  const database = cachedDatabases.get(resolvedPath);
  if (!database) {
    return false;
  }
  database.walMaintenance.close();
  if (database.db.isOpen) {
    database.db.close();
  }
  cachedDatabases.delete(resolvedPath);
  notifyGoodClawStateDatabaseLifecycle({ kind: "closed", path: resolvedPath });
  return true;
}

/** Close all cached shared state database handles. */
function closeGoodClawStateDatabase(
  options?: Parameters<GoodClawStateDatabase["walMaintenance"]["close"]>[0],
): void {
  for (const database of cachedDatabases.values()) {
    database.walMaintenance.close(options);
    if (database.db.isOpen) {
      database.db.close();
    }
    notifyGoodClawStateDatabaseLifecycle({ kind: "closed", path: database.path });
  }
  cachedDatabases.clear();
}

/** Test whether any cached shared state database handle is still open. */
function isGoodClawStateDatabaseOpen(): boolean {
  return Array.from(cachedDatabases.values()).some((database) => database.db.isOpen);
}

/** Close shared state handles and clear terminal failure latches for test isolation. */
function closeGoodClawStateDatabaseForTest(): void {
  closeGoodClawStateDatabase();
  terminalOpenLatch.clearAll();
}

/** Process-wide owner for cached shared-state handles and terminal open failures. */
export const goodClawStateDatabaseCache = {
  assertGoodClawStateDatabaseFreshOpenAllowedAtPath,
  assertGoodClawStateDatabaseOpenAllowed,
  clearGoodClawStateDatabaseOpenFailure,
  closeGoodClawStateDatabase,
  closeGoodClawStateDatabaseByPath,
  closeGoodClawStateDatabaseForTest,
  closeGoodClawStateDatabaseHandle,
  closeStaleCachedGoodClawStateDatabase,
  evictCachedGoodClawStateDatabase,
  evictGoodClawStateDatabaseAfterCorruption,
  getCachedGoodClawStateDatabase,
  getGoodClawStateDatabaseIfOpenAtPath,
  isGoodClawStateDatabaseOpen,
  publishGoodClawStateDatabase,
  recordGoodClawStateDatabaseOpenFailure,
  recordGoodClawStateDatabaseLifecycleOpenError,
};
