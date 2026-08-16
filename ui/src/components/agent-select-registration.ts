import { AgentSelect } from "./agent-select.ts";

if (!customElements.get("goodclaw-agent-select")) {
  customElements.define("goodclaw-agent-select", AgentSelect);
}
