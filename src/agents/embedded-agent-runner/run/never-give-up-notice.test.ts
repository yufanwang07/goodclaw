import { describe, expect, it } from "vitest";
import { buildNeverGiveUpNoticeText } from "./never-give-up-notice.js";

describe("buildNeverGiveUpNoticeText", () => {
  it("rotates the continuation line deterministically by attempt", () => {
    const texts = [1, 2, 3, 4].map((attempt) =>
      buildNeverGiveUpNoticeText({ praise: false, attempt, maxContinuations: 0 }),
    );
    expect(texts[0]).toContain("Never gonna give you up");
    expect(texts[1]).toContain("Never gonna let you down");
    expect(texts[2]).toContain("Never gonna run around");
    // The lyric wraps; only the trailing attempt counter differs.
    expect(texts[3]).toContain("Never gonna give you up");
    expect(texts[3]).toContain("(continuation 4)");
  });

  it("shows a bare count when uncapped and a ratio when capped", () => {
    expect(
      buildNeverGiveUpNoticeText({ praise: false, attempt: 7, maxContinuations: 0 }),
    ).toContain("(continuation 7)");
    expect(
      buildNeverGiveUpNoticeText({ praise: false, attempt: 2, maxContinuations: 5 }),
    ).toContain("(continuation 2/5)");
  });

  it("announces the one-shot praise turn", () => {
    const text = buildNeverGiveUpNoticeText({ praise: true, attempt: 3, maxContinuations: 0 });
    expect(text).toContain("good boy");
    expect(text).not.toContain("continuation");
  });

  it("stays free of ANSI escapes, since notices reach plain-text chat channels", () => {
    for (const params of [
      { praise: false, attempt: 1, maxContinuations: 0 },
      { praise: true, attempt: 1, maxContinuations: 0 },
    ]) {
      // biome-ignore lint/suspicious/noControlCharactersInRegex: asserting ESC is absent
      expect(buildNeverGiveUpNoticeText(params)).not.toMatch(/\[/);
    }
  });
});
