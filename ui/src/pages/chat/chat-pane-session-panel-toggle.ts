import {
  clearSessionPanelToggle,
  takeSessionPanelToggle,
  type SessionPanelToggleSlot,
} from "../../components/session-panel-toggle-buffer.ts";
import {
  terminalIntentQueue,
  terminalToggleIntent,
} from "../../components/terminal/terminal-pending-actions.ts";
import type { ChatPageHost } from "./chat-state-host.ts";
import { resolveChatAgentId } from "./chat-state-route.ts";
import { closeSlot, openSlot } from "./sidebar-layout.ts";

type PanelTagName = "goodclaw-browser-panel" | "goodclaw-desktop-panel" | "goodclaw-terminal-panel";

interface ActivePanelOwner {
  renderRoot: ParentNode;
  state: ChatPageHost;
  updateComplete: Promise<unknown>;
}

interface SessionPanelToggleControllerOptions {
  current: () => ActivePanelOwner | null;
  pending: Map<SessionPanelToggleSlot, Event>;
  requestUpdate: () => void;
}

/** Owns shell-to-pane panel intent handoff for the active chat presentation. */
export class ChatPaneSessionPanelToggleController {
  constructor(private readonly options: SessionPanelToggleControllerOptions) {}

  handle(slot: SessionPanelToggleSlot, tagName: PanelTagName, event: Event): boolean {
    const owner = this.options.current();
    if (!owner) {
      return false;
    }
    clearSessionPanelToggle(slot, event);
    const detail = event instanceof CustomEvent ? event.detail : null;
    if (detail?.open === false) {
      this.options.pending.delete(slot);
      owner.state.updateSidebarLayout(closeSlot(owner.state.sidebarLayout, slot));
      return true;
    }
    if (slot === "terminal") {
      const intent = terminalToggleIntent(event, resolveChatAgentId(owner.state));
      const embeddedTerminal = owner.renderRoot.querySelector("goodclaw-terminal-panel[embedded]");
      const terminalConstructor = customElements.get("goodclaw-terminal-panel");
      const embeddedTerminalMounted =
        embeddedTerminal !== null &&
        terminalConstructor !== undefined &&
        embeddedTerminal instanceof terminalConstructor;
      if (intent) {
        void terminalIntentQueue.queue(intent, {
          deferUntilHostChange: !embeddedTerminalMounted,
        });
      }
      owner.state.updateSidebarLayout(openSlot(owner.state.sidebarLayout, slot));
      return true;
    }
    this.options.pending.set(slot, event);
    owner.state.updateSidebarLayout(openSlot(owner.state.sidebarLayout, slot));
    void Promise.all([
      customElements.whenDefined("goodclaw-chat-sidebar-region"),
      customElements.whenDefined(tagName),
    ])
      .then(() => owner.updateComplete)
      .then(async () => {
        if (this.options.pending.get(slot) !== event) {
          return;
        }
        const region = owner.renderRoot.querySelector<
          HTMLElementTagNameMap["goodclaw-chat-sidebar-region"]
        >("goodclaw-chat-sidebar-region");
        await region?.updateComplete;
        region?.deliverPanelEvent(slot, event);
        this.options.pending.delete(slot);
        this.options.requestUpdate();
      });
    return true;
  }

  flush(): void {
    if (!this.options.current()) {
      return;
    }
    for (const [slot, tagName] of [
      ["terminal", "goodclaw-terminal-panel"],
      ["browser", "goodclaw-browser-panel"],
      ["desktop", "goodclaw-desktop-panel"],
    ] as const) {
      const event = takeSessionPanelToggle(slot);
      if (event) {
        this.handle(slot, tagName, event);
      }
    }
  }
}
