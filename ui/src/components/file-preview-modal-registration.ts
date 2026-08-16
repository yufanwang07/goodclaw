import { GoodClawFilePreviewModal } from "./file-preview-modal.ts";

if (!customElements.get("goodclaw-file-preview-modal")) {
  customElements.define("goodclaw-file-preview-modal", GoodClawFilePreviewModal);
}
