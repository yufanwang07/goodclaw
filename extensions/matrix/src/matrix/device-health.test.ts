// Matrix tests cover device health plugin behavior.
import { describe, expect, it } from "vitest";
import { isGoodClawManagedMatrixDevice, summarizeMatrixDeviceHealth } from "./device-health.js";

describe("matrix device health", () => {
  it("detects GoodClaw-managed device names", () => {
    expect(isGoodClawManagedMatrixDevice("GoodClaw Gateway")).toBe(true);
    expect(isGoodClawManagedMatrixDevice("GoodClaw Debug")).toBe(true);
    expect(isGoodClawManagedMatrixDevice("Element iPhone")).toBe(false);
    expect(isGoodClawManagedMatrixDevice(null)).toBe(false);
  });

  it("summarizes stale GoodClaw-managed devices separately from the current device", () => {
    const summary = summarizeMatrixDeviceHealth([
      {
        deviceId: "du314Zpw3A",
        displayName: "GoodClaw Gateway",
        current: true,
      },
      {
        deviceId: "BritdXC6iL",
        displayName: "GoodClaw Gateway",
        current: false,
      },
      {
        deviceId: "G6NJU9cTgs",
        displayName: "GoodClaw Debug",
        current: false,
      },
      {
        deviceId: "phone123",
        displayName: "Element iPhone",
        current: false,
      },
    ]);

    expect(summary).toEqual({
      currentDeviceId: "du314Zpw3A",
      currentGoodClawDevices: [
        {
          deviceId: "du314Zpw3A",
          displayName: "GoodClaw Gateway",
          current: true,
        },
      ],
      staleGoodClawDevices: [
        {
          deviceId: "BritdXC6iL",
          displayName: "GoodClaw Gateway",
          current: false,
        },
        {
          deviceId: "G6NJU9cTgs",
          displayName: "GoodClaw Debug",
          current: false,
        },
      ],
    });
  });
});
