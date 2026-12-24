// Small shared parts: digit boxes, KI-tty's sign and card, the Weiter button, a line said once on mount.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BigButton, KIT, Txt, money } from "../../kit/index.ts";
import type { Bi, Lang } from "../../kit/index.ts";
import { formValue, signAmount, signDecimals } from "./draws.ts";
import type { Form } from "./draws.ts";
import { T, cardWords } from "./text.ts";

/** Runs once per mount; React's development double effect runs it once too (the ref survives it). */
export function useOnce(fn: () => void): void {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    fn();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Focuses the first `selector` in the story (the part that held focus may just have left the screen). */
export function focusStory(selector: string): void {
  document.querySelector(".pl-story")?.querySelector<HTMLElement>(selector)?.focus();
}

/** When `on` turns true, focus goes to the first `selector` in the story, before the browser paints (never the page). */
export function useFocusWhen(on: boolean, selector: string): void {
  const was = useRef(on);
  useLayoutEffect(() => {
    if (on && !was.current) focusStory(selector);
    was.current = on;
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** `focusTo(selector)` moves focus to the first `selector` in the story once the change asked for with it is on screen. */
export function useFocusTo(): (selector: string) => void {
  const [ask, setAsk] = useState<{ readonly n: number; readonly sel: string } | null>(null);
  useLayoutEffect(() => {
    if (ask) focusStory(ask.sel);
  }, [ask?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  return (sel) => setAsk((a) => ({ n: (a?.n ?? 0) + 1, sel }));
}

/** The first answer button of a NumberChoices row, the Weiter or Jetzt üben button, the round's Nochmal. */
export const FOCUS = {
  choice: ".pl-choices button",
  big: ".pl-actions .pl-big",
  again: ".pl-practice .pl-big",
  plate: ".mp-plate-piece",
  bowl: (i: 0 | 1) => `.mp-bowl:nth-child(${i + 1}) .pl-spot`,
} as const;

export function NextButton({ onClick }: { onClick: () => void }) {
  return (
    <BigButton tone="go" quiet guide onClick={onClick}>
      <Txt line={KIT.next} /> ▶
    </BigButton>
  );
}

/** An amount in equal digit boxes: the Franken in one box, the separator, then two boxes (the second empty for "3.5"),
 *  so the 5 of KI-tty's sign stands in the column of the 5 in 3.50 (script step 5). */
export function DigitRow({ lang, minor, decimals = 2, label, mark }: { lang: Lang; minor: number; decimals?: 1 | 2; label: Bi; mark?: boolean }) {
  const shown = money(lang, minor, { unit: false, decimals });
  const sep = lang === "de" ? "." : ",";
  const [major, tail = ""] = shown.split(sep);
  return (
    <span className="mp-digits" data-mark={mark || undefined} role="img" aria-label={label[lang]}>
      <span className="mp-box mp-box-major">{major}</span>
      <span className="mp-box-sep">{sep}</span>
      <span className="mp-box">{tail[0] ?? ""}</span>
      <span className="mp-box">{tail[1] ?? ""}</span>
    </span>
  );
}

/** KI-tty's hand-written sign ("3.5", no unit) and, beside it, her card on two lines at text size (UX B01-6). */
export function SignAndCard({ lang, a, form, card, fixed = false, noSign = false }: { lang: Lang; a: number; form: Form; card?: 5 | 50; fixed?: boolean; noSign?: boolean }) {
  const shown = money(lang, signAmount(a, form), { unit: false, decimals: fixed ? 2 : signDecimals(form) });
  const sign = { de: shown, tr: shown };
  const cardMinor = card === undefined ? null : a * 100 + card;
  return (
    <div className="mp-signcard">
      {!noSign && (
        <span className="mp-sign" role="img" aria-label={T.label.sign(sign)[lang]}>
          {shown}
        </span>
      )}
      {cardMinor !== null && (
        <span className="mp-card" role="img" aria-label={T.label.card(cardMinor, cardMinor)[lang]}>
          <span className="mp-card-top">{shown}</span>
          <span>{cardWords(cardMinor, cardMinor)[lang]}</span>
        </span>
      )}
    </div>
  );
}

/** The other reading of a sign: 5 Rappen for a sign that means 50, and back (the slip she may lay). */
export const otherReading = (a: number, form: Form): number => a * 100 + (formValue(form) === 50 ? 5 : 50);
