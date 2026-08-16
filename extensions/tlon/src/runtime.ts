// Tlon plugin module implements runtime behavior.
import type { PluginRuntime } from "goodclaw/plugin-sdk/plugin-runtime";
import { createPluginRuntimeStore } from "goodclaw/plugin-sdk/runtime-store";

const { setRuntime: setTlonRuntime, getRuntime: getTlonRuntime } =
  createPluginRuntimeStore<PluginRuntime>({
    pluginId: "tlon",
    errorMessage: "Tlon runtime not initialized",
  });
export { getTlonRuntime, setTlonRuntime };
