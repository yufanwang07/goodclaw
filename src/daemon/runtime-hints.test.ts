// Daemon runtime hint tests cover platform-specific daemon guidance.
import { describe, expect, it } from "vitest";
import { buildPlatformRuntimeLogHints, buildPlatformServiceStartHints } from "./runtime-hints.js";

describe("buildPlatformRuntimeLogHints", () => {
  it("renders launchd log hints on darwin", () => {
    expect(
      buildPlatformRuntimeLogHints({
        platform: "darwin",
        env: {
          HOME: "/Users/test",
          GOODCLAW_STATE_DIR: "/tmp/goodclaw-state",
          GOODCLAW_LOG_PREFIX: "gateway",
        },
        systemdServiceName: "goodclaw-gateway",
        windowsTaskName: "GoodClaw Gateway",
      }),
    ).toEqual([
      "Launchd stdout (if installed): /Users/test/Library/Logs/goodclaw/gateway.log",
      "Launchd stderr (if installed): suppressed",
      "Restart attempts: /tmp/goodclaw-state/logs/gateway-restart.log",
    ]);
  });

  it("renders systemd and windows hints by platform", () => {
    expect(
      buildPlatformRuntimeLogHints({
        platform: "linux",
        env: {
          GOODCLAW_STATE_DIR: "/tmp/goodclaw-state",
        },
        systemdServiceName: "goodclaw-gateway",
        windowsTaskName: "GoodClaw Gateway",
      }),
    ).toEqual([
      "Logs: journalctl --user -u goodclaw-gateway.service -n 200 --no-pager",
      "Restart attempts: /tmp/goodclaw-state/logs/gateway-restart.log",
    ]);
    expect(
      buildPlatformRuntimeLogHints({
        platform: "win32",
        env: {
          GOODCLAW_STATE_DIR: "/tmp/goodclaw-state",
        },
        systemdServiceName: "goodclaw-gateway",
        windowsTaskName: "GoodClaw Gateway",
      }),
    ).toEqual([
      'Logs: schtasks /Query /TN "GoodClaw Gateway" /V /FO LIST',
      "Restart attempts: /tmp/goodclaw-state/logs/gateway-restart.log",
    ]);
  });
});

describe("buildPlatformServiceStartHints", () => {
  it("builds platform-specific service start hints", () => {
    expect(
      buildPlatformServiceStartHints({
        platform: "darwin",
        installCommand: "goodclaw gateway install",
        startCommand: "goodclaw gateway",
        launchAgentPlistPath: "~/Library/LaunchAgents/com.goodclaw.gateway.plist",
        systemdServiceName: "goodclaw-gateway",
        windowsTaskName: "GoodClaw Gateway",
      }),
    ).toEqual([
      "goodclaw gateway install",
      "goodclaw gateway",
      "launchctl bootstrap gui/$UID ~/Library/LaunchAgents/com.goodclaw.gateway.plist",
    ]);
    expect(
      buildPlatformServiceStartHints({
        platform: "linux",
        installCommand: "goodclaw gateway install",
        startCommand: "goodclaw gateway",
        launchAgentPlistPath: "~/Library/LaunchAgents/com.goodclaw.gateway.plist",
        systemdServiceName: "goodclaw-gateway",
        windowsTaskName: "GoodClaw Gateway",
      }),
    ).toEqual([
      "goodclaw gateway install",
      "goodclaw gateway",
      "systemctl --user start goodclaw-gateway.service",
    ]);
  });
});
