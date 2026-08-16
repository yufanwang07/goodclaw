// State database path helpers resolve shared GoodClaw state DB paths.
import os from "node:os";
import path from "node:path";
import { isMainThread, threadId } from "node:worker_threads";
import { parseStrictNonNegativeInteger } from "@goodclaw/normalization-core/number-coercion";
import { resolveStateDir } from "../config/paths.js";

/**
 * Path helpers for the shared GoodClaw SQLite state database.
 *
 * Tests get worker-scoped temp state roots unless they explicitly provide
 * `GOODCLAW_STATE_DIR`, which prevents parallel Vitest workers from sharing WAL files.
 */
function resolveGoodClawStateRootDir(env: NodeJS.ProcessEnv): string {
  if (env.GOODCLAW_STATE_DIR?.trim()) {
    return resolveStateDir(env);
  }
  if (env.VITEST || env.NODE_ENV === "test") {
    const workerId = parseStrictNonNegativeInteger(
      env.VITEST_WORKER_ID ?? env.VITEST_POOL_ID ?? "",
    );
    const shardSuffix =
      workerId !== undefined
        ? `${process.pid}-${workerId}`
        : isMainThread
          ? String(process.pid)
          : `${process.pid}-${threadId}`;
    return path.join(os.tmpdir(), "goodclaw-test-state", shardSuffix);
  }
  return resolveStateDir(env);
}

/** Resolve the directory that contains the shared state SQLite file. */
export function resolveGoodClawStateSqliteDir(env: NodeJS.ProcessEnv = process.env): string {
  return path.join(resolveGoodClawStateRootDir(env), "state");
}

/** Resolve the shared state SQLite file path. */
export function resolveGoodClawStateSqlitePath(env: NodeJS.ProcessEnv = process.env): string {
  return path.join(resolveGoodClawStateSqliteDir(env), "goodclaw.sqlite");
}

/** Resolve the state owner directory for a canonical or explicit shared database path. */
export function resolveGoodClawStateDirForDatabasePath(databasePath: string): string {
  const databaseDir = path.dirname(path.resolve(databasePath));
  return path.basename(databaseDir) === "state" ? path.dirname(databaseDir) : databaseDir;
}
