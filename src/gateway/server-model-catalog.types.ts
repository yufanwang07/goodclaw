import type { ModelCatalogSnapshot } from "../agents/model-catalog.types.js";
import type { GoodClawConfig } from "../config/types.goodclaw.js";

export type GatewayModelCatalogSnapshot = ModelCatalogSnapshot & {
  agentId: string;
  agentDir: string;
  catalogComplete: boolean;
  workspaceDir: string;
  config: GoodClawConfig;
};
