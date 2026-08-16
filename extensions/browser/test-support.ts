/**
 * Browser test-support re-exports from shared plugin-sdk test fixtures.
 */
import fs from "node:fs";
import path from "node:path";
import { resolvePreferredGoodClawTmpDir } from "goodclaw/plugin-sdk/temp-path";

export {
  createCliRuntimeCapture,
  expectGeneratedTokenPersistedToGatewayAuth,
  type CliRuntimeCapture,
} from "goodclaw/plugin-sdk/test-fixtures";
export { createTempHomeEnv } from "goodclaw/plugin-sdk/test-env";
export type { TempHomeEnv } from "goodclaw/plugin-sdk/test-env";
export { isLiveTestEnabled } from "goodclaw/plugin-sdk/test-live";
export type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";

export function useAutoCleanupTempDirTracker(registerCleanup: (cleanup: () => void) => unknown) {
  const dirs = new Set<string>();
  registerCleanup(() => {
    for (const dir of dirs) {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 20 });
    }
    dirs.clear();
  });
  return {
    make(prefix: string): string {
      const dir = fs.mkdtempSync(path.join(resolvePreferredGoodClawTmpDir(), prefix));
      dirs.add(dir);
      return dir;
    },
  };
}
