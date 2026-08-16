// Launchd label tests keep lifecycle, handoff, update, and discovery resolution aligned.
import { describe, expect, it } from "vitest";
import { resolveLaunchAgentLabel } from "./launchd-label.js";

describe("resolveLaunchAgentLabel", () => {
  it("resolves default, profile, and explicit labels", () => {
    expect(resolveLaunchAgentLabel()).toBe("ai.goodclaw.gateway");
    expect(resolveLaunchAgentLabel({ GOODCLAW_PROFILE: "work" })).toBe("ai.goodclaw.work");
    expect(
      resolveLaunchAgentLabel({
        GOODCLAW_PROFILE: "work",
        GOODCLAW_LAUNCHD_LABEL: "com.example.gateway",
      }),
    ).toBe("com.example.gateway");
  });

  it("rejects labels that cannot be passed safely to launchd", () => {
    expect(() =>
      resolveLaunchAgentLabel({ GOODCLAW_LAUNCHD_LABEL: "ai.goodclaw.$(echo injected)" }),
    ).toThrow("Invalid launchd label");
  });
});
