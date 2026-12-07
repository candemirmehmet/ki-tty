// `swap-cards` (task 0028, D2 section 5): one card per calculation. The round button puts the two
// numbers in the other order and shows that order's result; the first order stays below it, so she
// can compare. The tile under it is her answer for the card. Before the check no card says whether
// its results are equal: comparing is her work.
//
// Controlled like every widget: a swap is a `{ swap: id }` widget action in the runner, so undo and
// a language switch keep it. The content gives each card as props.cards[<option id>]: left, right, sign.
import { motion } from "motion/react";
import type { KeyboardEvent } from "react";
import { fillPlaceholders } from "../../engine/line/index.ts";
import { FADE, useCalmMode } from "../calm.tsx";
import { HTML_LANG } from "../lang.ts";
import { Line } from "../Line.tsx";
import { SelectCards } from "./SelectCards.tsx";
import type { WidgetProps } from "./types.ts";

const MINUS = "−";
const SIGNS = { plus: "+", times: "×", minus: MINUS } as const;
type Sign = keyof typeof SIGNS;

interface Calc {
  readonly left: number;
  readonly right: number;
  readonly sign: Sign;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

function calcOf(cards: unknown, id: string): Calc | undefined {
  const card = isRecord(cards) && Object.hasOwn(cards, id) ? cards[id] : undefined;
  if (!isRecord(card)) return undefined;
  const { left, right, sign } = card;
  if (!Number.isSafeInteger(left) || !Number.isSafeInteger(right) || typeof sign !== "string" || !Object.hasOwn(SIGNS, sign)) return undefined;
  return { left: left as number, right: right as number, sign: sign as Sign };
}

const resultOf = (sign: Sign, first: number, second: number): number =>
  sign === "plus" ? first + second : sign === "times" ? first * second : first - second;

const shown = (n: number): string => (n < 0 ? `${MINUS}${-n}` : String(n));

const isSwapOf = (action: unknown, id: string): boolean => isRecord(action) && action.swap === id;

// D2: the numbers pass each other in 200 ms, no spring.
const SLIDE = { layout: { type: "tween", ease: "easeOut", duration: 0.2 } } as const;
/** The thermometer shows this many steps above and below zero. */
const SCALE = 12;

const INK = "#2B1D12";
const LOOK = `
.kt-swap { display: flex; gap: 12px; }
.kt-swap-card { flex: 1 1 0; min-width: 0; max-width: 240px; box-sizing: border-box; display: flex; flex-direction: column; gap: 6px; padding: 8px 10px; color: ${INK}; background: #FFFBF2; border: 3px solid ${INK}; border-radius: 18px; }
.kt-swap-now { display: flex; align-items: flex-end; justify-content: center; gap: 8px; }
.kt-swap-number { box-sizing: border-box; display: grid; place-items: center; width: 56px; height: 56px; font-size: 32px; font-weight: bold; background: #FFFFFF; border: 3px solid ${INK}; border-radius: 14px; }
.kt-swap-middle { display: flex; flex-direction: column; align-items: center; }
.kt-swap-sign { font-size: 24px; line-height: 24px; font-weight: bold; }
.kt-swap-button { box-sizing: border-box; display: grid; place-items: center; width: 56px; height: 56px; padding: 0; color: ${INK}; background: #FFD23F; border: 3px solid ${INK}; border-radius: 50%; }
.kt-swap-lines { position: relative; min-height: 48px; }
.kt-swap-result { margin: 0; font-size: 22px; line-height: 26px; font-weight: bold; text-align: center; }
.kt-swap-other { margin: 0; min-height: 22px; font-size: 17px; line-height: 22px; text-align: center; color: #6B5D50; }
.kt-swap-thermometer { position: absolute; top: 0; right: 0; }
.kt-swap-tick { box-sizing: border-box; display: flex; align-items: center; gap: 10px; width: 100%; min-height: 52px; padding: 4px 10px; font-size: 18px; text-align: start; color: ${INK}; background: #FFF8DD; border: 3px solid transparent; border-radius: 14px; }
.kt-swap-tick[aria-checked="true"] { background: #DFF7EA; border-color: #3CCF91; }
.kt-swap-box { flex: none; box-sizing: border-box; display: grid; place-items: center; width: 30px; height: 30px; background: #FFFFFF; border: 3px solid #8A7A52; border-radius: 8px; }
.kt-swap-tick[aria-checked="true"] .kt-swap-box { background: #3CCF91; border-color: #3CCF91; }
.kt-swap-button[aria-disabled="true"], .kt-swap-tick[aria-disabled="true"] { cursor: default; }
.kt-swap-button[aria-disabled="true"] { background: transparent; border-style: dashed; }
`;

export function SwapCards(props: WidgetProps) {
  const { options, selected, widgetActions, live, label, lang, ui, dispatch } = props;
  const { calm } = useCalmMode();
  const calcs = options.map((option) => calcOf(props.props?.cards, option.id));
  // A step whose cards the content did not describe still plays, as plain tiles.
  if (calcs.some((calc) => calc === undefined)) return <SelectCards {...props} />;

  // A held key repeats: one swap and one tick per press.
  const once = (event: KeyboardEvent) => {
    if (event.repeat) event.preventDefault();
  };

  return (
    <div role="group" aria-label={label} lang={HTML_LANG[lang]} className="kt-swap">
      <style href="ki-tty-swap" precedence="default">
        {LOOK}
      </style>
      {options.map((option, index) => {
        const calc = calcs[index]!;
        const glyph = SIGNS[calc.sign];
        const swapped = widgetActions.filter((action) => isSwapOf(action, option.id)).length % 2 === 1;
        const [first, second] = swapped ? [calc.right, calc.left] : [calc.left, calc.right];
        const result = resultOf(calc.sign, first, second);
        const on = selected.includes(option.id);
        // In calm mode a number is a new element in its place and fades in; otherwise the same two
        // elements change places and slide.
        const number = (value: number, operand: "left" | "right", place: "first" | "second") =>
          calm ? (
            <motion.span key={`${place}:${operand}`} className="kt-swap-number" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={FADE}>
              {value}
            </motion.span>
          ) : (
            <motion.span key={operand} className="kt-swap-number" layout="position" transition={SLIDE}>
              {value}
            </motion.span>
          );
        return (
          <div key={option.id} role="group" aria-label={option.text} className="kt-swap-card">
            <div className="kt-swap-now" data-part="now" data-motion={calm ? "fade" : "slide"}>
              {number(first, swapped ? "right" : "left", "first")}
              <span key="middle" className="kt-swap-middle">
                <span className="kt-swap-sign">{glyph}</span>
                <button
                  type="button"
                  className="kt-swap-button"
                  aria-label={ui.text("swap", lang)}
                  aria-disabled={live ? undefined : true}
                  onKeyDown={once}
                  onClick={() => {
                    if (live) dispatch({ type: "widget", action: { swap: option.id } });
                  }}
                >
                  <Arrows />
                </button>
              </span>
              {number(second, swapped ? "left" : "right", "second")}
            </div>
            <div className="kt-swap-lines">
              <p className="kt-swap-result" data-part="result">
                = {shown(result)}
              </p>
              <p className="kt-swap-other" data-part="other">
                {swapped && `${calc.left} ${glyph} ${calc.right} = ${shown(resultOf(calc.sign, calc.left, calc.right))}`}
              </p>
              {result < 0 && <Thermometer value={result} label={fillPlaceholders(ui.text("belowZero", lang), lang, { n: -result })} />}
            </div>
            <button
              type="button"
              role="checkbox"
              aria-checked={on}
              aria-disabled={live ? undefined : true}
              className="kt-swap-tick"
              onKeyDown={once}
              onClick={() => {
                if (live) dispatch({ type: on ? "deselect" : "select", id: option.id });
              }}
            >
              <span className="kt-swap-box" aria-hidden="true">
                {on && <Check />}
              </span>
              <Line text={ui.text("staysSame", lang)} lang={lang} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function Arrows() {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" focusable="false">
      <path d="M4 8 H19 M15 4 L19 8 L15 12 M20 16 H5 M9 12 L5 16 L9 20" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path d="M5 12.5 L10 17.5 L19 7" stroke="#FFFFFF" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A small thermometer with its level at `value`, below the zero line; `label` is its text alternative. */
function Thermometer({ value, label }: { value: number; label: string }) {
  const top = 4;
  const bottom = 36;
  const zero = (top + bottom) / 2;
  const level = zero - (Math.max(-SCALE, Math.min(SCALE, value)) / SCALE) * (zero - top);
  return (
    <svg role="img" aria-label={label} className="kt-swap-thermometer" viewBox="0 0 24 48" width="24" height="48">
      <rect x="8" y="2" width="8" height="38" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
      <rect x="10" y={level} width="4" height={bottom - level + 4} fill="#3A86FF" />
      <circle cx="12" cy="41" r="6" fill="#3A86FF" stroke={INK} strokeWidth="2" />
      <path d={`M3 ${zero} H21`} stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d={`M16 ${level} H21`} stroke="#3A86FF" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
