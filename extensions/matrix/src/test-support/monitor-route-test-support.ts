// Matrix plugin module implements monitor route test support behavior.
export {
  registerSessionBindingAdapter,
  testing,
} from "goodclaw/plugin-sdk/session-binding-runtime";
export { resolveAgentRoute } from "goodclaw/plugin-sdk/routing";
export {
  createTestRegistry,
  setActivePluginRegistry,
} from "goodclaw/plugin-sdk/plugin-test-runtime";
export type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
