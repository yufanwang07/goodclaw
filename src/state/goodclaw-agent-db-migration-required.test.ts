import { describe, expect, it } from "vitest";
import {
  findGoodClawAgentDatabaseMediaMigrationRequiredError,
  GoodClawAgentDatabaseMediaMigrationRequiredError,
} from "./goodclaw-agent-db-migration-required.js";

describe("agent database media migration error classification", () => {
  it("recognizes a rehydrated exact migration error through its cause chain", () => {
    const original = new GoodClawAgentDatabaseMediaMigrationRequiredError(
      "/tmp/goodclaw-agent.sqlite",
      14,
    );
    const rehydrated = new Error("startup failed", {
      cause: new Error(original.message),
    });

    expect(findGoodClawAgentDatabaseMediaMigrationRequiredError(rehydrated)).toMatchObject({
      pathname: "/tmp/goodclaw-agent.sqlite",
      schemaVersion: 14,
    });
  });

  it("does not classify similar operator guidance as the migration error", () => {
    expect(
      findGoodClawAgentDatabaseMediaMigrationRequiredError(
        new Error("GoodClaw agent database is outdated; run goodclaw doctor --fix to migrate it."),
      ),
    ).toBeUndefined();
  });
});
