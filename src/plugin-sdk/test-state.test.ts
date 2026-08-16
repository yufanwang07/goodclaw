import { describe, expect, it } from "vitest";
import {
  createGoodClawTestState as createGoodClawTestStateDirect,
  withGoodClawTestState as withGoodClawTestStateDirect,
} from "../test-utils/goodclaw-test-state.js";
import { createGoodClawTestState, withGoodClawTestState } from "./test-state.js";

describe("test-state SDK seam", () => {
  it("re-exports the canonical isolated state lifecycle", () => {
    expect(createGoodClawTestState).toBe(createGoodClawTestStateDirect);
    expect(withGoodClawTestState).toBe(withGoodClawTestStateDirect);
  });
});
