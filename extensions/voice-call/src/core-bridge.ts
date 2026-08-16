// Voice Call plugin module implements core bridge behavior.
import type { GoodClawConfig } from "goodclaw/plugin-sdk/config-contracts";
import type { GoodClawPluginApi } from "../api.js";

// Narrow core runtime/config contracts consumed by the voice-call plugin.

/** Core config subset read by voice-call helpers. */
export type CoreConfig = GoodClawConfig;

/** Agent runtime API subset exposed through the plugin SDK. */
export type CoreAgentDeps = GoodClawPluginApi["runtime"]["agent"];
