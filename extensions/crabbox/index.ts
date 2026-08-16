import { definePluginEntry } from "goodclaw/plugin-sdk/plugin-entry";
import { createCrabboxWorkerProvider, resolveGoodClawRoot } from "./src/crabbox-worker-provider.js";

export default definePluginEntry({
  id: "crabbox",
  name: "Crabbox Worker Provider",
  description: "Cloud worker provider backed by the Crabbox CLI",
  register(api) {
    api.registerWorkerProvider(
      createCrabboxWorkerProvider({ goodclawRoot: resolveGoodClawRoot(api.rootDir) }),
    );
  },
});
