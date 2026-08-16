import type { DatabaseSync } from "node:sqlite";
import { clearNodeSqliteKyselyCacheForDatabase } from "../infra/kysely-sync.js";
import { openNodeSqliteDatabase } from "../infra/node-sqlite.js";
import {
  createNewerSqliteSchemaVersionError,
  readSqliteUserVersion,
} from "../infra/sqlite-user-version.js";
import { normalizeAgentId } from "../routing/session-key.js";
import { GOODCLAW_AGENT_SCHEMA_VERSION } from "./goodclaw-agent-db-contract.js";
import {
  assertExistingAgentSchemaOwner,
  assertGoodClawAgentSchemaContains,
  assertSupportedAgentSchemaVersion,
  readExistingAgentSchemaMeta,
} from "./goodclaw-agent-db-schema-helpers.js";
import { ensureGoodClawAgentDatabaseSchema } from "./goodclaw-agent-db-schema.js";
import { GOODCLAW_AGENT_SCHEMA_SQL } from "./goodclaw-agent-schema.js";
import { GOODCLAW_SQLITE_BUSY_TIMEOUT_MS } from "./goodclaw-state-db.js";

/** Require exact agent ownership without requiring the latest schema. */
export function assertGoodClawAgentDatabaseOwner(
  database: DatabaseSync,
  options: { agentId: string; pathname: string },
): NonNullable<ReturnType<typeof readExistingAgentSchemaMeta>> {
  const agentId = normalizeAgentId(options.agentId);
  const metadata = readExistingAgentSchemaMeta(database);
  if (!metadata) {
    throw new Error(
      `GoodClaw agent database ${options.pathname} has no schema ownership metadata.`,
    );
  }
  assertExistingAgentSchemaOwner(metadata, agentId, options.pathname);
  if (metadata.agentId !== agentId) {
    throw new Error(
      `GoodClaw agent database ${options.pathname} belongs to agent ${metadata.agentId}; requested agent ${agentId}.`,
    );
  }
  return metadata;
}

/** Require the exact agent owner and schema before offline file maintenance. */
export function assertGoodClawAgentDatabaseForMaintenance(
  database: DatabaseSync,
  options: { agentId: string; pathname: string },
): void {
  const metadata = assertGoodClawAgentDatabaseOwner(database, options);

  const userVersion = readSqliteUserVersion(database);
  if (userVersion > GOODCLAW_AGENT_SCHEMA_VERSION) {
    throw createNewerSqliteSchemaVersionError(
      "GoodClaw agent database",
      options.pathname,
      userVersion,
      GOODCLAW_AGENT_SCHEMA_VERSION,
    );
  }
  if (userVersion !== GOODCLAW_AGENT_SCHEMA_VERSION) {
    throw new Error(
      `GoodClaw agent database ${options.pathname} uses schema version ${userVersion}; run goodclaw doctor --fix before compacting it.`,
    );
  }
  if (metadata.schemaVersion !== GOODCLAW_AGENT_SCHEMA_VERSION) {
    throw new Error(
      `GoodClaw agent database ${options.pathname} metadata schema version ${metadata.schemaVersion ?? "invalid"} does not match ${GOODCLAW_AGENT_SCHEMA_VERSION}; run goodclaw doctor --fix before compacting it.`,
    );
  }
  assertGoodClawAgentSchemaContains(database, options.pathname, GOODCLAW_AGENT_SCHEMA_SQL);
}

/** Upgrade or repair a supported owned schema before strict offline maintenance. */
export function migrateGoodClawAgentDatabaseForMaintenance(options: {
  agentId: string;
  pathname: string;
}): void {
  const agentId = normalizeAgentId(options.agentId);
  const database = openNodeSqliteDatabase(options.pathname);
  try {
    database.exec(`PRAGMA busy_timeout = ${GOODCLAW_SQLITE_BUSY_TIMEOUT_MS};`);
    const metadata = readExistingAgentSchemaMeta(database);
    if (!metadata) {
      return;
    }
    assertExistingAgentSchemaOwner(metadata, agentId, options.pathname);
    assertSupportedAgentSchemaVersion(database, options.pathname);
    const userVersion = readSqliteUserVersion(database);
    const metadataVersion = metadata.schemaVersion;
    const hasCurrentVersion =
      userVersion === GOODCLAW_AGENT_SCHEMA_VERSION &&
      metadataVersion === GOODCLAW_AGENT_SCHEMA_VERSION;
    const hasSupportedOlderVersion =
      userVersion >= 1 &&
      userVersion < GOODCLAW_AGENT_SCHEMA_VERSION &&
      metadataVersion !== null &&
      metadataVersion === userVersion &&
      metadataVersion >= 1 &&
      metadataVersion < GOODCLAW_AGENT_SCHEMA_VERSION;
    if (!hasCurrentVersion && !hasSupportedOlderVersion) {
      return;
    }
    ensureGoodClawAgentDatabaseSchema(database, {
      agentId,
      path: options.pathname,
    });
    assertGoodClawAgentDatabaseForMaintenance(database, {
      agentId,
      pathname: options.pathname,
    });
  } finally {
    clearNodeSqliteKyselyCacheForDatabase(database);
    database.close();
  }
}
