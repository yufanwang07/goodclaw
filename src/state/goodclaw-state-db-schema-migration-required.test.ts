import { describe, expect, it } from "vitest";
import {
  findGoodClawStateDatabaseSchemaMigrationRequiredError,
  GoodClawStateDatabaseSchemaMigrationRequiredError,
} from "./goodclaw-state-db-schema-migration-required.js";

describe("state database schema migration error classification", () => {
  it("recognizes a rehydrated exact migration error through its cause chain", () => {
    const original = new GoodClawStateDatabaseSchemaMigrationRequiredError(
      "agent-databases-composite-primary-key",
      "/tmp/goodclaw.sqlite",
    );
    const rehydrated = new Error("startup failed", {
      cause: new Error(original.message),
    });

    expect(findGoodClawStateDatabaseSchemaMigrationRequiredError(rehydrated)).toMatchObject({
      kind: "agent-databases-composite-primary-key",
      pathname: "/tmp/goodclaw.sqlite",
    });
  });

  it("recognizes an exact instance of the typed error", () => {
    const original = new GoodClawStateDatabaseSchemaMigrationRequiredError(
      "audit-events-v2",
      "/tmp/goodclaw.sqlite",
    );

    expect(findGoodClawStateDatabaseSchemaMigrationRequiredError(original)).toBe(original);
  });

  it("does not classify similar operator guidance as the migration error", () => {
    expect(
      findGoodClawStateDatabaseSchemaMigrationRequiredError(
        new Error(
          "GoodClaw state database /tmp/goodclaw.sqlite is stale; run goodclaw doctor --fix.",
        ),
      ),
    ).toBeUndefined();
  });

  it("does not classify the agent DB media migration error", () => {
    // Ensure the state-DB classifier does not accidentally match agent-DB messages.
    expect(
      findGoodClawStateDatabaseSchemaMigrationRequiredError(
        new Error(
          "GoodClaw agent database /tmp/goodclaw-agent.sqlite uses schema version 5; run goodclaw doctor --fix to migrate persisted media before using it.",
        ),
      ),
    ).toBeUndefined();
  });
});
