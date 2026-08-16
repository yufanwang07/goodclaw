// Packed Plugin Sdk Type Smoke script supports GoodClaw repository automation.
type PublicPluginSdkModules = [
  typeof import("goodclaw/plugin-sdk/core"),
  typeof import("goodclaw/plugin-sdk/channel-entry-contract"),
  typeof import("goodclaw/plugin-sdk/config-contracts"),
  typeof import("goodclaw/plugin-sdk/plugin-entry"),
  typeof import("goodclaw/plugin-sdk/runtime-env"),
];

const resolvedModules = null as unknown as PublicPluginSdkModules;

void resolvedModules;
