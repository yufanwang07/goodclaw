import crypto from "node:crypto";
import { stableStringify } from "@goodclaw/normalization-core";
import { redactConfigObject } from "../../config/redact-snapshot.js";
import type { GoodClawConfig } from "../../config/types.goodclaw.js";

let configFingerprints = new WeakMap<GoodClawConfig, string>();

export function fingerprintSkillSnapshotConfig(config: GoodClawConfig): string {
  const cached = configFingerprints.get(config);
  if (cached) {
    return cached;
  }
  const fingerprint = crypto
    .createHash("sha256")
    .update(stableStringify(redactConfigObject(config)))
    .digest("hex");
  configFingerprints.set(config, fingerprint);
  return fingerprint;
}

export function resetSkillSnapshotConfigFingerprintCache(): void {
  configFingerprints = new WeakMap();
}
