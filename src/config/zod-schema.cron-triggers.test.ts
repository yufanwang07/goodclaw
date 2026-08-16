import { describe, expect, it } from "vitest";
import { GoodClawSchema } from "./zod-schema.js";

describe("GoodClawSchema cron triggers", () => {
  it("accepts the strict trigger gate", () => {
    expect(GoodClawSchema.parse({ cron: { triggers: { enabled: true } } }).cron?.triggers).toEqual({
      enabled: true,
    });
  });

  it("rejects invalid and unknown trigger settings", () => {
    expect(
      GoodClawSchema.safeParse({ cron: { triggers: { enabled: true, extra: true } } }).success,
    ).toBe(false);
  });
});
