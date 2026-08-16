// Public custom-element entrypoint for the Control UI chat pane.
import { ChatPane } from "./chat-pane-render.ts";

if (!customElements.get("goodclaw-chat-pane")) {
  customElements.define("goodclaw-chat-pane", ChatPane);
}

declare global {
  interface HTMLElementTagNameMap {
    "goodclaw-chat-pane": ChatPane;
  }
}
