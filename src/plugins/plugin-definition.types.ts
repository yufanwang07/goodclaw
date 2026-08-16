import type { GoodClawPluginApi } from "./plugin-api.types.js";
import type { GoodClawPluginConfigSchema } from "./plugin-config-schema.types.js";
import type { PluginKind } from "./plugin-kind.types.js";
import type {
  GoodClawPluginReloadRegistration,
  GoodClawPluginSecurityAuditCollector,
} from "./plugin-registration.types.js";
import type { GoodClawPluginNodeHostCommand } from "./types.node-host.js";

/** Module-level plugin definition loaded from a native plugin entry file. */
export type GoodClawPluginDefinition = {
  id?: string;
  name?: string;
  description?: string;
  version?: string;
  /**
   * @deprecated Declare exclusive plugin kind in `goodclaw.plugin.json` via
   * manifest `kind`. Runtime-exported `kind` is kept as a compatibility
   * fallback for older plugins and may require loading plugin runtime on
   * metadata-only command paths.
   */
  kind?: PluginKind | PluginKind[];
  configSchema?: GoodClawPluginConfigSchema;
  reload?: GoodClawPluginReloadRegistration;
  nodeHostCommands?: GoodClawPluginNodeHostCommand[];
  securityAuditCollectors?: GoodClawPluginSecurityAuditCollector[];
  register?: (api: GoodClawPluginApi) => void;
};

export type GoodClawPluginModule = GoodClawPluginDefinition | ((api: GoodClawPluginApi) => void);
