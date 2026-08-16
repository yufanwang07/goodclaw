// Memory Core plugin module implements public artifacts behavior.
import {
  listMemoryHostPublicArtifacts,
  type MemoryPluginPublicArtifact,
} from "goodclaw/plugin-sdk/memory-host-core";
import type { GoodClawConfig } from "../api.js";

export async function listMemoryCorePublicArtifacts(params: {
  cfg: GoodClawConfig;
}): Promise<MemoryPluginPublicArtifact[]> {
  return await listMemoryHostPublicArtifacts(params);
}
