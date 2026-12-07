import type { UiTexts } from "./data/load.ts";
import { Line } from "./Line.tsx";

/**
 * The draft badge, German and Turkish side by side, on every screen that shows unapproved text
 * (ADR-0015); a pill in the top bar (D1 pick A).
 */
export function DraftBadge({ ui }: { ui: UiTexts }) {
  return (
    <p className="draft-pill" data-look="pill">
      <Line text={ui.text("draft", "de")} lang="de" />
      {" / "}
      <Line text={ui.text("draft", "tr")} lang="tr" />
    </p>
  );
}
