// Open Prose plugin entrypoint registers its GoodClaw integration.
import { definePluginEntry, type GoodClawPluginApi } from "./runtime-api.js";

export default definePluginEntry({
  id: "open-prose",
  name: "OpenProse",
  description: "Plugin-shipped prose skills bundle",
  register(_api: GoodClawPluginApi) {
    // OpenProse is delivered via plugin-shipped skills.
  },
});
