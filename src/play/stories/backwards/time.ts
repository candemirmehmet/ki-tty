// Clock times for the get-up plan, in minutes after midnight. Pure, so text.ts can use it in Node.
// A text helper like text.ts, so it imports numbers.ts directly: the kit index pulls in React and SVG.
// Lift-ready for later clock stories: no picture, no React.
import { trCase } from "../../kit/numbers.ts";
import type { TrCase } from "../../kit/numbers.ts";

const parts = (min: number): [h: number, m: number] => [Math.floor(min / 60), min % 60];

/** What a card shows: 440 gives "7:20", 480 gives "8:00" (the same in both languages). */
export function disp(min: number): string {
  const [h, m] = parts(min);
  return `${h}:${String(m).padStart(2, "0")}`;
}

/** Spoken German: "7 Uhr 20", "8 Uhr". */
export function timeDe(min: number): string {
  const [h, m] = parts(min);
  return m === 0 ? `${h} Uhr` : `${h} Uhr ${m}`;
}

/** Spoken Turkish: "7.20", "8"; with a case the ending follows the last spoken number: "7.20'de", "7.40'ta", "8'de". */
export function timeTr(min: number, c?: TrCase): string {
  const [h, m] = parts(min);
  if (m === 0) return c ? trCase(h, c) : String(h);
  const mm = String(m).padStart(2, "0");
  return c ? `${h}.${m < 10 ? `0${trCase(m, c)}` : trCase(m, c)}` : `${h}.${mm}`;
}
