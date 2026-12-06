import type { UiTexts } from "./data/load.ts";
import { Line } from "./Line.tsx";

/** The draft badge, German and Turkish side by side, on every screen that shows unapproved text (ADR-0015). */
export function DraftBadge({ ui }: { ui: UiTexts }) {
  return (
    <p>
      <Line text={ui.text("draft", "de")} lang="de" />
      {" / "}
      <Line text={ui.text("draft", "tr")} lang="tr" />
    </p>
  );
}
