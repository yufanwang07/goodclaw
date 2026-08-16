// Error output tests cover program-level error display and exit messaging.
import { describe, expect, it } from "vitest";
import { formatCliParseErrorOutput } from "./error-output.js";

describe("formatCliParseErrorOutput", () => {
  it("explains unknown commands with root help and plugin hints", () => {
    const output = formatCliParseErrorOutput("error: unknown command 'wat'\n", {
      argv: ["node", "goodclaw", "wat"],
    });

    expect(output).toBe(
      'GoodClaw does not know the command "wat".\nTry: goodclaw --help\nPlugin command? goodclaw plugins list\nDocs: https://docs.openclaw.ai/cli\n',
    );
  });

  it("suggests close known commands for unknown commands", () => {
    const output = formatCliParseErrorOutput("error: unknown command 'upate'\n", {
      argv: ["node", "goodclaw", "upate"],
    });

    expect(output).toBe(
      'GoodClaw does not know the command "upate".\nDid you mean this?\n  goodclaw update\nTry: goodclaw --help\nPlugin command? goodclaw plugins list\nDocs: https://docs.openclaw.ai/cli\n',
    );
  });

  it("suggests explicit aliases for common adjacent terminology", () => {
    const output = formatCliParseErrorOutput("error: unknown command 'upgrade'\n", {
      argv: ["node", "goodclaw", "upgrade"],
    });

    expect(output).toContain("Did you mean this?\n  goodclaw update\n");
  });

  it("preserves active profile context in command suggestions", () => {
    const originalProfile = process.env.GOODCLAW_PROFILE;
    process.env.GOODCLAW_PROFILE = "work";
    try {
      const output = formatCliParseErrorOutput("error: unknown command 'doctr'\n", {
        argv: ["node", "goodclaw", "doctr"],
      });

      expect(output).toContain("Did you mean this?\n  goodclaw --profile work doctor\n");
    } finally {
      if (originalProfile === undefined) {
        delete process.env.GOODCLAW_PROFILE;
      } else {
        process.env.GOODCLAW_PROFILE = originalProfile;
      }
    }
  });

  it("points unknown options at the active command help", () => {
    const output = formatCliParseErrorOutput("error: unknown option '--wat'\n", {
      argv: ["node", "goodclaw", "channels", "status", "--wat"],
    });

    expect(output).toBe(
      'GoodClaw does not recognize option "--wat".\nTry: goodclaw channels status --help\n',
    );
  });

  it("points missing required arguments at command help", () => {
    const output = formatCliParseErrorOutput("error: missing required argument 'name'\n", {
      argv: ["node", "goodclaw", "plugins", "install"],
    });

    expect(output).toBe(
      'Missing required argument "name".\nTry: goodclaw plugins install --help\n',
    );
  });

  it("prefers the parsed Commander path over option-like argv values", () => {
    const output = formatCliParseErrorOutput("error: unknown option '--wat'\n", {
      argv: ["node", "goodclaw", "plugins", "--source", "install", "list", "--wat"],
      commandPath: ["plugins", "list"],
    });

    expect(output).toBe(
      'GoodClaw does not recognize option "--wat".\nTry: goodclaw plugins list --help\n',
    );
  });
});
