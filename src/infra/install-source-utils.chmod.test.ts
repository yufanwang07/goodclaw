import fs from "node:fs/promises";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useAutoCleanupTempDirTracker } from "../../test/helpers/temp-dir.js";

const resolvePreferredGoodClawTmpDirMock = vi.hoisted(() => vi.fn());

vi.mock("./tmp-goodclaw-dir.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./tmp-goodclaw-dir.js")>();
  return {
    ...actual,
    resolvePreferredGoodClawTmpDir: resolvePreferredGoodClawTmpDirMock,
  };
});

import { withInstallWorkspace } from "./install-source-utils.js";

describe("withInstallWorkspace private root", () => {
  const tempDirs = useAutoCleanupTempDirTracker(afterEach);

  it.runIf(process.platform !== "win32")(
    "preserves parent temp root permissions when using private GoodClaw temp root",
    async () => {
      const mockParentRoot = tempDirs.make("goodclaw-chmod-test-");
      const mockGoodClawDir = path.join(mockParentRoot, "goodclaw");

      await fs.mkdir(mockGoodClawDir, { recursive: true });
      await fs.chmod(mockParentRoot, 0o1777);
      const canonicalGoodClawDir = await fs.realpath(mockGoodClawDir);

      resolvePreferredGoodClawTmpDirMock.mockReturnValue(mockGoodClawDir);

      let observedDir = "";
      const value = await withInstallWorkspace("goodclaw-test-", async (tmpDir) => {
        observedDir = tmpDir;
        expect(path.dirname(tmpDir)).toBe(canonicalGoodClawDir);
        await fs.writeFile(path.join(tmpDir, "marker.txt"), "ok");
        return "done";
      });

      expect(value).toBe("done");

      await expect(
        fs.stat(observedDir).then(
          () => true,
          () => false,
        ),
      ).resolves.toBe(false);

      const privateRootStat = await fs.stat(mockGoodClawDir);
      expect(privateRootStat.mode & 0o7777).toBe(0o700);

      const parentStat = await fs.stat(mockParentRoot);
      expect(parentStat.mode & 0o7777).toBe(0o1777);
    },
  );
});
