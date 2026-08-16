// Text format tests cover command-facing shortening helpers.
import { describe, expect, it } from "vitest";
import { shortenText } from "./text-format.js";

describe("shortenText", () => {
  it("returns original text when it fits", () => {
    expect(shortenText("goodclaw", 16)).toBe("goodclaw");
  });

  it("truncates and appends ellipsis when over limit", () => {
    expect(shortenText("goodclaw-status-output", 10)).toBe("goodclaw-…");
  });

  it("returns an empty string for non-positive limits", () => {
    expect(shortenText("goodclaw", 0)).toBe("");
    expect(shortenText("goodclaw", -1)).toBe("");
  });

  it("counts multi-byte characters correctly", () => {
    expect(shortenText("hello🙂world", 7)).toBe("hello🙂…");
  });
});
