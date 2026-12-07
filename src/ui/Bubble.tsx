// KI-tty's spoken bubble (SPEC section 5 rule 2): a short line, with KI-tty below it in the line's mood
// from data. D1 pick A, "Comic and paper": white, a dark outline, a tail pointing down to her. A new
// line pops in outside calm mode and fades in calm mode (ADR-0018). The bubble's name comes from the
// ui module; its text is the line, never written here.
import { AnimatePresence, motion } from "motion/react";
import type { Lang, Mood } from "../schemas/story.ts";
import { useCalmMode } from "./calm.tsx";
import type { UiTexts } from "./data/load.ts";
import { KiTty } from "./KiTty.tsx";
import type { CatId } from "./KiTty.tsx";
import { HTML_LANG } from "./lang.ts";
import { Line } from "./Line.tsx";

/** A line KI-tty says: its text in the shown language, and her mood while she says it. */
export interface SpokenLine {
  readonly text: string;
  readonly mood?: Mood;
}

const INK = "#2B1D12";
const LOOK = `
.kt-speaks { display: flex; flex-direction: column; align-items: center; }
.kt-bubble-slot { display: grid; justify-items: center; align-items: end; width: 100%; min-height: 120px; }
.kt-bubble { grid-area: 1 / 1; position: relative; box-sizing: border-box; max-width: 420px; margin: 0 0 26px; padding: 18px 24px; font-size: 24px; line-height: 1.3; color: ${INK}; background: #FFFFFF; border: 3px solid ${INK}; border-radius: 26px; box-shadow: none; }
.kt-bubble-tail { position: absolute; top: 100%; left: 44%; width: 0; height: 0; border-left: 14px solid transparent; border-right: 14px solid transparent; border-top: 20px solid ${INK}; }
.kt-bubble-tail::after { content: ""; position: absolute; left: -10px; top: -21px; border-left: 10px solid transparent; border-right: 10px solid transparent; border-top: 15px solid #FFFFFF; }
.kt-speaks > .kt-kitty { width: min(240px, 60%); }
`;

const FADE = { type: "tween", ease: "easeOut", duration: 0.3 } as const;
const POP = { type: "spring", stiffness: 380, damping: 20 } as const;

/** KI-tty with her spoken bubble above her. She is curious when the line names no mood. */
export function KittySpeaks({ cat, line, lang, ui }: { cat: CatId; line: SpokenLine; lang: Lang; ui: UiTexts }) {
  const { calm } = useCalmMode();
  return (
    <div className="kt-speaks">
      <style href="ki-tty-bubble" precedence="default">
        {LOOK}
      </style>
      <div role="status" aria-label={ui.text("bubble", lang)} lang={HTML_LANG[lang]} className="kt-bubble-slot">
        <AnimatePresence initial={false}>
          <motion.div
            key={`${lang}:${line.text}`}
            className="kt-bubble"
            data-bubble-line=""
            initial={calm ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.9 }}
            animate={calm ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={calm ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={calm ? FADE : POP}
          >
            <Line text={line.text} lang={lang} />
            <span className="kt-bubble-tail" data-part="tail" data-points="down" aria-hidden="true" />
          </motion.div>
        </AnimatePresence>
      </div>
      <KiTty cat={cat} mood={line.mood ?? "curious"} />
    </div>
  );
}
