// Launchd current service tests cover resolving active macOS service labels.
import { describe, expect, it } from "vitest";
import { isCurrentProcessLaunchdServiceLabel } from "./launchd-current-service.js";

describe("isCurrentProcessLaunchdServiceLabel", () => {
  it("matches launchd-provided service labels", () => {
    expect(
      isCurrentProcessLaunchdServiceLabel("ai.goodclaw.gateway", {
        LAUNCH_JOB_LABEL: "ai.goodclaw.gateway",
      }),
    ).toBe(true);
  });

  it("falls back to GoodClaw service markers when XPC_SERVICE_NAME is inherited", () => {
    expect(
      isCurrentProcessLaunchdServiceLabel("ai.goodclaw.gateway", {
        XPC_SERVICE_NAME: "0",
        GOODCLAW_SERVICE_MARKER: "goodclaw",
        GOODCLAW_SERVICE_KIND: "gateway",
        GOODCLAW_LAUNCHD_LABEL: "ai.goodclaw.gateway",
      }),
    ).toBe(true);
  });

  it("preserves label-only fallback when launchd exposes no label variables", () => {
    expect(
      isCurrentProcessLaunchdServiceLabel("ai.goodclaw.gateway", {
        GOODCLAW_LAUNCHD_LABEL: "ai.goodclaw.gateway",
      }),
    ).toBe(true);
  });

  it("can require service markers for label-only fallback", () => {
    expect(
      isCurrentProcessLaunchdServiceLabel(
        "ai.goodclaw.gateway",
        {
          GOODCLAW_LAUNCHD_LABEL: "ai.goodclaw.gateway",
        },
        { allowConfiguredLabelFallback: false },
      ),
    ).toBe(false);
  });

  it("does not treat unrelated inherited launchd labels as current services", () => {
    expect(
      isCurrentProcessLaunchdServiceLabel("ai.goodclaw.gateway", {
        XPC_SERVICE_NAME: "0",
        GOODCLAW_LAUNCHD_LABEL: "ai.goodclaw.gateway",
      }),
    ).toBe(false);
  });
});
