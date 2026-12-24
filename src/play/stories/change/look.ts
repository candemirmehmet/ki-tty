// Number-line helpers shared by the steps and practice: tick names with their state, tick text, the marks in a view.
import { money } from "../../kit/money-math.ts";
import type { NlView } from "../../kit/number-line-math.ts";
import type { Bi, Lang } from "../../kit/types.ts";
import { T } from "./text.ts";

/** A tick's accessible name: the price and the note say what they are, a landing says it was reached. */
export const tickName =
  (price: number, note: number) =>
  (v: number, state: "plain" | "landed"): Bi =>
    T.label.tick(v, state === "landed" ? "landed" : v === price ? "price" : v === note ? "note" : "plain");

/** Tick text: "37" on a whole-Franken or lira line, "13.60" in a Rappen view, "136" in Turkish. */
export const tickText =
  (lang: Lang, view: NlView) =>
  (v: number): string =>
    view.step >= 100 && v % 100 === 0 ? String(v / 100) : money(lang, v, { unit: false, trWhole: true });

/** Only marks inside the view: a pin or flag outside it would push the line past its box. */
export const inView = <M extends { readonly at: number }>(view: NlView, marks: readonly M[]): M[] => marks.filter((m) => m.at >= view.from && m.at <= view.to);
