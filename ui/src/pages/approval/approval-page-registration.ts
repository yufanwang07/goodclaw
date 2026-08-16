import { ApprovalPage } from "./approval-page.ts";

if (!customElements.get("goodclaw-approval-page")) {
  customElements.define("goodclaw-approval-page", ApprovalPage);
}
