// Trains and practice rounds of "number-train", pure: no React and no text.ts, so the unit test loads it in Node.
import { at, pickFrom } from "../../kit/at.ts";
import { answerOptions, claimRound, kittyRight } from "../../kit/practice.ts";
import type { Band } from "../../kit/practice.ts";
import { ruleAt } from "../../kit/pattern-rule.ts";

/** Wagon k (from 1) of a train that starts at `a` and jumps `d`. */
export const wagonAt = (a: number, d: number, k: number): number => ruleAt({ kind: "add", start: a, jump: d }, k);

/** The main train of steps 1, 2 and 4 to 7. */
export const MAIN = { a: 2, d: 5 } as const;

/** Steep `check`: wagons 1 and 2 show 2 and 5 in both forms; wagon 6 is under snow. */
export const CHECK_TRAINS = { right: [2, 5, 8, 11, 14, 17], wrong: [2, 5, 11, 23, 47, 95] } as const;

const pickOne = <T,>(xs: readonly T[], rand: () => number): T => pickFrom(xs, rand);
const range = (lo: number, hi: number): number[] => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

export interface Far {
  readonly a: number;
  readonly d: number;
  readonly f: number;
}

/** Every (a, f) for one jump d: normal a 1 to 20, f 10 to 20, wagon f at most 100; far2 f 20 to 50, at most 500. */
export function farPool(d: number, band: "normal" | "far2"): readonly { a: number; f: number }[] {
  const [fLo, fHi, top] = band === "normal" ? [10, 20, 100] : [20, 50, 500];
  const out: { a: number; f: number }[] = [];
  for (const a of range(1, 20)) for (const f of range(fLo, fHi)) if (wagonAt(a, d, f) <= top) out.push({ a, f });
  return out;
}

/**
 * A far-wagon train: the jump first (uniform 2 to 9, so small jumps do not dominate), then start and far wagon.
 * `holds`: a = d, so KI-tty's "wagon number times jump" is right; `fails`: a differs from d. Never the last (a, d),
 * never the last f.
 */
export function drawFar(last: Far | undefined, band: "normal" | "far2", rule: "none" | "holds" | "fails", rand: () => number = Math.random): Far {
  const ok = (d: number) =>
    farPool(d, band).filter(({ a, f }) => (rule === "holds" ? a === d : rule === "fails" ? a !== d : true) && !(last && ((a === last.a && d === last.d) || f === last.f)));
  const ds = range(2, 9).filter((d) => ok(d).length > 0);
  const d = pickOne(ds, rand);
  const { a, f } = pickOne(ok(d), rand);
  return { a, d, f };
}

/**
 * Options for wagon f: slips forgot the start (f d, left out when a = d), one jump too many, the start left out, one jump short.
 * `keep`: a number that must be among the options (in claim rounds KI-tty's f x d, so she finds KI-tty's number). When the
 * draw left it out, it takes the place of a wrong face: a filler before a slip, the biggest first, and never so that the
 * answer sits between its two neighbours.
 */
export function farOptions(a: number, d: number, f: number, count: 3 | 4, rand: () => number = Math.random, keep?: number): number[] {
  const right = wagonAt(a, d, f);
  const slips = [...(a === d ? [] : [f * d]), a + f * d, (f - 1) * d, a + (f - 2) * d];
  const options = answerOptions(right, slips, { count, key: "p03-far", min: 1, rand });
  if (keep === undefined || keep === right || keep < 1 || options.includes(keep) || options.length < 2) return options;
  const wrong = options.filter((n) => n !== right).reverse();
  const order = [...wrong.filter((n) => !slips.includes(n)), ...wrong.filter((n) => slips.includes(n))];
  const swap = (out: number) => [...options.filter((n) => n !== out), keep].sort((x, y) => x - y);
  const threeInRow = (o: readonly number[]) => o.includes(right - 1) && o.includes(right + 1);
  const ok = order.map(swap).find((o) => !threeInRow(o));
  return ok ?? swap(at(order, 0, "far options"));
}

export interface Snow {
  readonly a: number;
  readonly d: number;
  /** Hidden wagons, one run in order. */
  readonly hidden: readonly number[];
}

/** Six wagons, one or two in a row under snow among 2 to 5; a 1 to 30, d 2 to 9, a + 5d at most 100. */
export function drawSnow(last: Snow | undefined, rand: () => number = Math.random): Snow {
  const pairs: [number, number][] = [];
  for (const d of range(2, 9)) for (const a of range(1, 30)) if (a + 5 * d <= 100 && !(last && last.a === a && last.d === d)) pairs.push([a, d]);
  const [a, d] = pickOne(pairs, rand);
  const two = rand() < 0.5;
  const s = pickOne(two ? range(2, 4) : range(2, 5), rand);
  return { a, d, hidden: two ? [s, s + 1] : [s] };
}

/** Options for a hidden wagon v after `prev`: a jump one too big, the next wagon's number (only when it is hidden too), one too small. */
export function snowOptions(v: number, prev: number, d: number, nextHidden: boolean, rand: () => number = Math.random): number[] {
  const slips = [prev + d + 1, ...(nextHidden ? [v + d] : []), v - 1];
  return answerOptions(v, slips, { count: 3, key: "p03-snow", min: 0, rand });
}

/** Steep big: seven wagons, jump 11 to 25, start 1 to 50, all at most 200; one run of 2 or 3 hidden among 2 to 6. */
export function drawBig(last: Snow | undefined, rand: () => number = Math.random): Snow {
  const pairs: [number, number][] = [];
  for (const d of range(11, 25)) for (const a of range(1, 50)) if (wagonAt(a, d, 7) <= 200 && !(last && last.a === a && last.d === d)) pairs.push([a, d]);
  const [a, d] = pickOne(pairs, rand);
  const len = rand() < 0.5 ? 2 : 3;
  const s = pickOne(range(2, 7 - len), rand);
  return { a, d, hidden: range(s, s + len - 1) };
}

/** Steep fall: start 100 to 200, jump minus 2 to minus 9 (d is negative), far wagon 10 to 20, every number at least 0. */
function fallPool(): Far[] {
  const out: Far[] = [];
  for (const d of range(2, 9)) for (const a of range(100, 200)) for (const f of range(10, 20)) if (wagonAt(a, -d, f) >= 0) out.push({ a, d: -d, f });
  return out;
}
const FALL = fallPool();
export const fallPoolSize = (): number => FALL.length;

export function drawFall(last: Far | undefined, rand: () => number = Math.random): Far {
  const d = -pickOne(range(2, 9), rand);
  const pool = FALL.filter((x) => x.d === d && !(last && ((x.a === last.a && x.d === last.d) || x.f === last.f)));
  return pickOne(pool.length > 0 ? pool : FALL.filter((x) => x.d === d), rand);
}

/** Falling options (d negative): one jump too many, one jump short, went up in place of down; none below 0. */
export function fallOptions(a: number, d: number, f: number, rand: () => number = Math.random): number[] {
  return answerOptions(wagonAt(a, d, f), [a + f * d, a + (f - 2) * d, a - (f - 1) * d], { count: 3, key: "p03-far", min: 0, rand });
}

interface Streak {
  readonly streak?: { readonly key: string; readonly n: number };
}
export type FarRound = Streak & Far & { readonly kind: "far" | "far2"; readonly band: Band; readonly options: readonly number[]; readonly claim: { readonly right: boolean } | null };
export type FallRound = Streak & Far & { readonly kind: "fall"; readonly band: Band; readonly options: readonly number[] };
export type SnowRound = Streak & Snow & { readonly kind: "snow" | "big"; readonly band: Band; readonly cols: 6 | 7; readonly options: readonly (readonly number[])[] };
export type CheckRound = Streak & { readonly kind: "check"; readonly band: Band; readonly right: boolean };
export type Round = FarRound | FallRound | SnowRound | CheckRound;

const streakOf = (prev: Round | null, key: string) => ({ key, n: prev?.streak?.key === key ? prev.streak.n + 1 : 1 });
const tooLong = (prev: Round | null, key: string) => prev?.streak?.key === key && prev.streak.n >= 2;
const lastFar = (prev: Round | null): Far | undefined => (prev && "f" in prev ? { a: prev.a, d: prev.d, f: prev.f } : undefined);
const lastSnow = (prev: Round | null): Snow | undefined => (prev && "hidden" in prev ? prev : undefined);

function farRound(kind: "far" | "far2", prev: Round | null, claim: boolean, rand: () => number): FarRound {
  const right = claim ? kittyRight(undefined, rand) : false;
  const t = drawFar(lastFar(prev), kind === "far" ? "normal" : "far2", claim ? (right ? "holds" : "fails") : "none", rand);
  return { kind, band: kind === "far" ? "normal" : "steep", ...t, options: farOptions(t.a, t.d, t.f, kind === "far" ? 3 : 4, rand, claim ? t.f * t.d : undefined), claim: claim ? { right } : null, streak: streakOf(prev, kind) };
}

function snowRound(kind: "snow" | "big", prev: Round | null, rand: () => number): SnowRound {
  const s = kind === "snow" ? drawSnow(lastSnow(prev), rand) : drawBig(lastSnow(prev), rand);
  const options = s.hidden.map((h, i) => snowOptions(wagonAt(s.a, s.d, h), wagonAt(s.a, s.d, h - 1), s.d, i + 1 < s.hidden.length, rand));
  return { kind, band: kind === "snow" ? "normal" : "steep", ...s, cols: kind === "snow" ? 6 : 7, options, streak: streakOf(prev, kind) };
}

function fallRound(prev: Round | null, rand: () => number): FallRound {
  const t = drawFall(lastFar(prev), rand);
  return { kind: "fall", band: "steep", ...t, options: fallOptions(t.a, t.d, t.f, rand), streak: streakOf(prev, "fall") };
}

/** The first round after "Jetzt üben": far or snow, no claim. */
export function firstRound(rand: () => number = Math.random): Round {
  return rand() < 0.5 ? farRound("far", null, false, rand) : snowRound("snow", null, rand);
}

/** The next round in `band`. `switched`: "Steiler" was just pressed, so a steep round is the check claim. */
export function nextRound(prev: Round | null, band: Band, switched: boolean, rand: () => number = Math.random): Round {
  if (band === "normal") {
    const p = prev?.band === "normal" ? prev : null;
    const kind = pickOne((["far", "snow"] as const).filter((x) => !tooLong(p, x)), rand);
    return kind === "far" ? farRound("far", p, claimRound(rand), rand) : snowRound("snow", p, rand);
  }
  if (switched || prev === null || prev.band !== "steep") return { kind: "check", band: "steep", right: kittyRight(undefined, rand), streak: streakOf(null, "check") };
  const kind = pickOne((["big", "fall", "far2"] as const).filter((x) => !tooLong(prev, x)), rand);
  if (kind === "big") return snowRound("big", prev, rand);
  if (kind === "fall") return fallRound(prev, rand);
  return farRound("far2", prev, claimRound(rand), rand);
}

/** The same round in the other language: same kind and numbers. Progress lives in the round's view, which remounts. */
export function relang<R extends Round>(round: R): R {
  return { ...round };
}
