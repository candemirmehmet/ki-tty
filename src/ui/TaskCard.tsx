// The quiet task card (SPEC section 5 rule 2, section 7): the full problem, read in her own time. It is
// a separate element from KI-tty's bubble, and showing it never plays it: replay happens only when she
// asks, through the replay slot (ui line hearAgain, task 0018). D1 pick A, "Comic and paper": cream paper with a
// teal band and a soft shadow. The card's name comes from the ui module, its text from the task.
import { isValidElement } from "react";
import type { ReactElement } from "react";
import type { Lang } from "../schemas/story.ts";
import type { UiTexts } from "./data/load.ts";
import { HTML_LANG } from "./lang.ts";
import { Line } from "./Line.tsx";

const LOOK = `
.kt-card { position: relative; box-sizing: border-box; width: 100%; max-width: 660px; padding: 26px 30px; font-size: 21px; line-height: 1.45; color: #2B1D12; background: #FFFBF2; border-radius: 24px; border-top: 12px solid #2EC4B6; box-shadow: 0 8px 0 #0000000f, 0 2px 10px #0000000a; }
.kt-card-text { margin: 0; overflow-wrap: anywhere; }
.kt-card-slot { display: flex; justify-content: flex-end; margin-top: 18px; }
`;

/**
 * The task card with `text` in `lang`; `replay` goes in the slot after the text (the hearAgain button).
 * The slot exists only for an element: false, null, "" or 0 from "cond && <Button/>" leave no empty slot.
 */
export function TaskCard({ text, lang, ui, replay }: { text: string; lang: Lang; ui: UiTexts; replay?: ReactElement | false | null }) {
  return (
    <section aria-label={ui.text("taskCard", lang)} lang={HTML_LANG[lang]} className="kt-card">
      <style href="ki-tty-card" precedence="default">
        {LOOK}
      </style>
      <p className="kt-card-text">
        <Line text={text} lang={lang} />
      </p>
      {isValidElement(replay) && <div className="kt-card-slot">{replay}</div>}
    </section>
  );
}
