// Install download test utilities provide isolated state and workspace paths.
import {
  createGoodClawTestState,
  type GoodClawTestState,
} from "../../test-utils/goodclaw-test-state.js";

/** Creates isolated GoodClaw state for install download tests. */
export async function createInstallDownloadTestState(): Promise<GoodClawTestState> {
  return await createGoodClawTestState({
    layout: "state-only",
    prefix: "goodclaw-skills-install-",
  });
}
