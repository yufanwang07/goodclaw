import { html } from "lit";
import { t } from "../i18n/index.ts";
import "./goodclaw-mascot.ts";

export function renderLoadingState() {
  return html`
    <section
      class="lazy-view-state lazy-view-state--loading"
      role="status"
      aria-live="polite"
      aria-label=${t("common.loading")}
    >
      <goodclaw-mascot mood="thinking" .size=${120}></goodclaw-mascot>
    </section>
  `;
}
