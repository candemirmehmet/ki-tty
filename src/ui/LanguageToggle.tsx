import { LayoutGroup, motion } from "motion/react";
import { useId } from "react";
import type { Lang } from "../schemas/story.ts";
import { FADE, useCalmMode } from "./calm.tsx";
import type { UiTexts } from "./data/load.ts";
import { useLanguage } from "./language.tsx";
import { Line } from "./Line.tsx";
import { TARGET } from "./target.ts";

const LANGS: readonly Lang[] = ["de", "tr"];
const OTHER: Readonly<Record<Lang, Lang>> = { de: "tr", tr: "de" };
const SLIDE = { type: "spring", stiffness: 420, damping: 30 } as const;

/** Each half of the pill: the D1 width, and never under 48 by 48 px (ADR-0010). */
const HALF = { ...TARGET, minWidth: 64 } as const;

interface Fade {
  readonly initial: false;
  readonly animate: { readonly opacity: 0 | 1 };
  readonly transition: typeof FADE;
}
interface Slide {
  readonly layoutId: string;
  readonly transition: typeof SLIDE;
}

/**
 * Motion props of the highlight behind the chosen language. Outside calm mode one highlight slides
 * to the chosen half (a shared layout id); in calm mode each half holds one, and only its opacity
 * changes, so nothing moves (ADR-0018).
 */
export function languageHighlight(calm: true, chosen: boolean): Fade;
export function languageHighlight(calm: false, chosen: boolean): Slide;
export function languageHighlight(calm: boolean, chosen: boolean): Fade | Slide;
export function languageHighlight(calm: boolean, chosen: boolean): Fade | Slide {
  return calm ? { initial: false, animate: { opacity: chosen ? 1 : 0 }, transition: FADE } : { layoutId: "language-highlight", transition: SLIDE };
}

/**
 * The DE|TR pill (D1 pick A): one button per language, the chosen one pressed. The codes are what
 * she sees; a screen reader reads each language's name in that language, from the ui module's
 * toggle line, which in one language names the other one.
 */
export function LanguageToggle({ ui }: { ui: UiTexts }) {
  const { lang, setLang } = useLanguage();
  const { calm } = useCalmMode();
  const group = useId();
  return (
    <LayoutGroup id={group}>
      <div className="lang-pill">
        {LANGS.map((code) => {
          const chosen = code === lang;
          return (
            <button key={code} type="button" style={HALF} aria-pressed={chosen} onClick={() => chosen || setLang(code)}>
              {/* A new highlight when the mode changes: kept, the one mounted unchosen in calm mode would
                  fall back to its mount opacity of 0 once calm mode goes off. */}
              {(calm || chosen) && (
                <motion.span key={calm ? "fade" : "slide"} data-highlight="" className="lang-pill-highlight" {...languageHighlight(calm, chosen)} />
              )}
              <span className="lang-pill-code" aria-hidden="true">
                {code.toUpperCase()}
              </span>
              <span className="visually-hidden">
                <Line text={ui.text("languageToggle", OTHER[code])} lang={OTHER[code]} />
              </span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
