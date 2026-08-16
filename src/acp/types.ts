/** ACP protocol helpers and GoodClaw agent identity metadata. */
export { normalizeAcpProvenanceMode } from "@goodclaw/acp-core/types";
import { VERSION } from "../version.js";

/** ACP agent identity advertised during protocol initialization. */
export const ACP_AGENT_INFO = {
  name: "goodclaw-acp",
  title: "GoodClaw ACP Gateway",
  version: VERSION,
};
