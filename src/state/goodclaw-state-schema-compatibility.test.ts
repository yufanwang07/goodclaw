import { describe, expect, it } from "vitest";
import { getGoodClawStateRuntimeSchema } from "./goodclaw-state-schema-compatibility.js";

describe("GoodClaw state runtime schema projection", () => {
  it("omits lazy additive tables and their unique indexes before first use", () => {
    const schema = getGoodClawStateRuntimeSchema({ includeVersionLazyAdditiveTables: false });

    expect(schema).not.toContain("CREATE TABLE IF NOT EXISTS cron_run_receipts");
    expect(schema).not.toContain("idx_cron_run_receipts_active_job");
    expect(schema).not.toContain("idx_cron_run_receipts_job_history");
  });
});
