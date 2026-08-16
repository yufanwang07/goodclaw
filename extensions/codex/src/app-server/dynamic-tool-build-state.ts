type GoodClawCodingToolsFactory =
  (typeof import("goodclaw/plugin-sdk/agent-harness"))["createGoodClawCodingTools"];

/** Mutable dependency seam shared by dynamic-tool construction and its behavioral tests. */
export const dynamicToolBuildState: {
  goodClawCodingToolsFactory?: GoodClawCodingToolsFactory;
} = {};
