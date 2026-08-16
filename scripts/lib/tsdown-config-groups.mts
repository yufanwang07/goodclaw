// Shared config names let the build wrapper isolate the large unified DTS graph.
export const TSDOWN_PACKAGE_CONFIG_GROUP = "goodclaw-packages";
export const TSDOWN_UNIFIED_CONFIG_GROUP = "goodclaw-unified";
export const TSDOWN_UNIFIED_DTS_CONFIG_GROUPS = [
  "goodclaw-dts-base",
  "goodclaw-dts-plugin-sdk-1",
  "goodclaw-dts-plugin-sdk-2",
  "goodclaw-dts-extensions-1",
  "goodclaw-dts-extensions-2",
  "goodclaw-dts-extensions-3",
  "goodclaw-dts-extensions-4",
  "goodclaw-dts-extensions-5",
] as const;
