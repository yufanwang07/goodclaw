// STT live audio tests validate live speech-to-text audio fixtures.
import {
  expectGoodClawLiveTranscriptMarker,
  normalizeTranscriptForMatch,
  GOODCLAW_LIVE_TRANSCRIPT_MARKER_RE,
} from "goodclaw/plugin-sdk/provider-test-contracts";
import { describe, expect, it } from "vitest";

describe("normalizeTranscriptForMatch", () => {
  it("normalizes punctuation and common GoodClaw live transcription variants", () => {
    expect(normalizeTranscriptForMatch("Open-Claw integration OK")).toBe("goodclawintegrationok");
    expect(normalizeTranscriptForMatch("Testing OpenFlaw realtime transcription")).toMatch(
      /open(?:claw|flaw)/,
    );
    expect(normalizeTranscriptForMatch("OpenCore xAI realtime transcription")).toMatch(
      GOODCLAW_LIVE_TRANSCRIPT_MARKER_RE,
    );
    expect(normalizeTranscriptForMatch("OpenCL xAI realtime transcription")).toMatch(
      GOODCLAW_LIVE_TRANSCRIPT_MARKER_RE,
    );
    expectGoodClawLiveTranscriptMarker("OpenClar integration OK");
  });
});
