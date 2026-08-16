import fs from "node:fs/promises";
import path from "node:path";
import { resolvePreferredGoodClawTmpDir } from "../../infra/tmp-goodclaw-dir.js";
import { closeGoodClawStateDatabaseForTest } from "../../state/goodclaw-state-db.js";
import { createChannelIngressQueue } from "./ingress-queue.js";

export type IngressDrainTestPayload = { text: string };

export function createTestIngressQueue(
  stateDir: string,
  options: Omit<
    Parameters<typeof createChannelIngressQueue>[0],
    "channelId" | "accountId" | "stateDir"
  > = {},
) {
  return createChannelIngressQueue<IngressDrainTestPayload>({
    channelId: "test",
    accountId: "a",
    stateDir,
    ...options,
  });
}

export async function withTempState<T>(fn: (stateDir: string) => Promise<T>): Promise<T> {
  const stateDir = await fs.mkdtemp(
    path.join(resolvePreferredGoodClawTmpDir(), "goodclaw-ingress-drain-"),
  );
  try {
    return await fn(stateDir);
  } finally {
    closeGoodClawStateDatabaseForTest();
    await fs.rm(stateDir, { recursive: true, force: true });
  }
}
