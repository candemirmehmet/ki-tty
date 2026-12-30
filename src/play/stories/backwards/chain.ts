// A day as a chain of events: a start value, then each event takes, adds or doubles. Pure, no React.
import { at, last } from "../../kit/at.ts";
import { answerOptions } from "../../kit/practice.ts";
import type { Who } from "../../kit/index.ts";

/** 0 Omas Guetzlidose, 1 Mamas Geldbeutel, 2 Opas Murmelsäckli, 3 Papas Apfelkorb. */
export type SetId = 0 | 1 | 2 | 3;
export type Op = "take" | "add" | "double";
/** Which bundle she moves on a flipped card: into the container, or out of it. */
export type Dir = "in" | "out";

export interface Ev {
  readonly op: Op;
  /** The amount; 2 for a doubling event (unused). */
  readonly n: number;
  readonly who: Who;
}

export interface Chain {
  readonly set: SetId;
  readonly events: readonly Ev[];
  /** values[0] is the morning, values[i + 1] the value after event i, the last one the evening. */
  readonly values: readonly number[];
}

/** One event played forward. */
export function forward(ev: Ev, v: number): number {
  return ev.op === "double" ? v * 2 : ev.op === "add" ? v + ev.n : v - ev.n;
}

export function makeChain(set: SetId, start: number, events: readonly Ev[]): Chain {
  const values = [start];
  let v = start;
  for (const ev of events) values.push((v = forward(ev, v)));
  return { set, events, values };
}

/** The bundle that undoes the event: what was taken comes back in, what was added or doubled goes out. */
export const rightDir = (op: Op): Dir => (op === "take" ? "in" : "out");

/** The value in the container after moving `dir` on this card, from `after` (the value right of the card). */
export function moved(ev: Ev, after: number, dir: Dir): number {
  if (ev.op === "double") return dir === "in" ? after * 2 : after / 2;
  return dir === "in" ? after + ev.n : after - ev.n;
}

/**
 * The wrong direction checked forward: a TRY record "v → fwd"; `small`, the undo itself takes more than
 * `after` holds; or `few`, the undo gives `v`, and played forward the event takes more than `v`.
 */
export type Wrong =
  | { readonly kind: "try"; readonly v: number; readonly fwd: number }
  | { readonly kind: "small"; readonly after: number; readonly n: number }
  | { readonly kind: "few"; readonly v: number; readonly n: number };

export function wrongOf(ev: Ev, after: number): Wrong {
  const dir: Dir = rightDir(ev.op) === "in" ? "out" : "in";
  const v = moved(ev, after, dir);
  if (v < 0) return { kind: "small", after, n: ev.n };
  const fwd = forward(ev, v);
  if (fwd < 0) return { kind: "few", v, n: ev.n };
  return { kind: "try", v, fwd };
}

const NEAR = [10, 5, 15, 20] as const;

/**
 * The prediction row: the morning value and three others, taken first from KI-tty's mistake (every event
 * applied as written, from the end) and from undoing only the last step, then from the morning ± 10, 5, 15, 20.
 * All stay within the band's values (40, steep 100). How many lie below the morning comes from the chain's
 * values, so a fixed example always shows the same row, and over many rounds the morning is the smallest,
 * a middle or the largest option alike.
 */
export function predictOptions(chain: Chain, steep: boolean): number[] {
  const { events, values } = chain;
  const st = at(values, 0, "chain morning");
  const end = last(values, "chain evening");
  let x = end;
  let ok = true;
  for (const ev of [...events].reverse()) {
    x = forward(ev, x);
    if (x < 0) ok = false;
  }
  const lastEv = last(events, "chain events");
  const lastOnly = moved(lastEv, end, rightDir(lastEv.op));
  const max = steep ? 100 : 40;
  const pool = [...(ok ? [x] : []), lastOnly, ...NEAR.flatMap((d) => [st - d, st + d])].filter(
    (c, i, all) => Number.isInteger(c) && c >= 0 && c <= max && c !== st && all.indexOf(c) === i,
  );
  const below = pool.filter((c) => c < st);
  const above = pool.filter((c) => c > st);
  const want = values.reduce((h, v) => (h * 31 + v) % 9973, 7) % 4;
  let nb = Math.min(want, below.length);
  const na = Math.min(3 - nb, above.length);
  nb = Math.min(3 - na, below.length);
  return [st, ...below.slice(0, nb), ...above.slice(0, na)];
}

/**
 * Steep: after the right bundle she works out the new value herself. Four numbers from 0 to 100: the right
 * value, her slips first (the other direction, off by ten), then the kit's neighbours; the right one's place
 * moves under one key.
 */
export function calcOptions(ev: Ev, after: number, rand?: () => number): number[] {
  const dir = rightDir(ev.op);
  const v = moved(ev, after, dir);
  const other = moved(ev, after, dir === "in" ? "out" : "in");
  return answerOptions(v, [other, v + 10, v - 10], { count: 4, key: "backwards-calc", min: 0, max: 100, rand });
}

/** The reply to a value she picks: the right one moves the token on, every other one hears `pCalcAgain`, which names no number. */
export const calcReply = (picked: number, right: number): "arrive" | "pCalcAgain" => (picked === right ? "arrive" : "pCalcAgain");

/** The main story: Papa takes 5 for work, Oma bakes 10, Mama takes 3 for tea. 12, 7, 17, 14. */
export const MAIN: Chain = makeChain(0, 12, [
  { op: "take", n: 5, who: "papa" },
  { op: "add", n: 10, who: "babaanne" },
  { op: "take", n: 3, who: "mama" },
]);
