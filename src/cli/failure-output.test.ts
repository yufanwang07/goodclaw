// Failure output tests cover CLI error formatting and failure summaries.
import { describe, expect, it } from "vitest";
import { formatCliFailureLines } from "./failure-output.js";

describe("formatCliFailureLines", () => {
  it("shows a concise reason and recovery commands by default", () => {
    const lines = formatCliFailureLines({
      title: "Could not start the CLI.",
      error: new Error("config file is invalid"),
      argv: ["node", "goodclaw", "status"],
      env: {},
    });

    expect(lines).toEqual([
      "[goodclaw] Could not start the CLI.",
      "[goodclaw] Reason: config file is invalid",
      "[goodclaw] Debug: set GOODCLAW_DEBUG=1 to include the stack trace.",
      "[goodclaw] Try: goodclaw doctor",
      "[goodclaw] Help: goodclaw --help",
    ]);
  });

  it("prints stack details when debug output is requested", () => {
    const lines = formatCliFailureLines({
      title: "The CLI command failed.",
      error: new Error("boom"),
      env: { GOODCLAW_DEBUG: "1" },
    });

    expect(lines.slice(0, 4)).toEqual([
      "[goodclaw] The CLI command failed.",
      "[goodclaw] Reason: boom",
      "[goodclaw] Stack:",
      "[goodclaw] Error: boom",
    ]);
    expect(lines.join("\n")).toContain("Error: boom");
  });

  it.each(["--debug", "--verbose"])("prints stack details for the root %s option", (debugFlag) => {
    const lines = formatCliFailureLines({
      title: "The CLI command failed.",
      error: new Error("boom"),
      argv: ["node", "goodclaw", "proxy", "run", debugFlag],
      env: {},
    });

    expect(lines).toContain("[goodclaw] Stack:");
    expect(lines).toContain("[goodclaw] Error: boom");
  });

  it.each(["--debug", "--verbose"])(
    "does not enable root stack traces for a child %s option",
    (debugFlag) => {
      const lines = formatCliFailureLines({
        title: "The CLI command failed.",
        error: new Error("boom"),
        argv: ["node", "goodclaw", "proxy", "run", "--", "child", debugFlag],
        env: {},
      });

      expect(lines).not.toContain("[goodclaw] Stack:");
      expect(lines).toContain("[goodclaw] Debug: set GOODCLAW_DEBUG=1 to include the stack trace.");
    },
  );
});
