// Dreams tab host. Agent selection is owned by the parent Memory page.
import { html, nothing } from "lit";
import { property } from "lit/decorators.js";
import { GoodClawLightDomElement } from "../../lit/goodclaw-element.ts";
import "../agents/memory/memory-panel.ts";

class MemoryDreamingSettings extends GoodClawLightDomElement {
  @property() agentId: string | null = null;

  override render() {
    return html`
      ${this.agentId
        ? html`<goodclaw-agent-memory-panel .agentId=${this.agentId}></goodclaw-agent-memory-panel>`
        : nothing}
    `;
  }
}

if (!customElements.get("goodclaw-memory-dreaming")) {
  customElements.define("goodclaw-memory-dreaming", MemoryDreamingSettings);
}
