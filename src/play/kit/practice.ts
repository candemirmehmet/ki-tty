import { useRef, useState } from "react";
import { at } from "./at.ts";
import { KITTY_CLAIM_P, KITTY_RIGHT_P, MISS_HELP_AT } from "./tuning.ts";

export type Band = "normal" | "steep";
export type Ranges<K extends string> = Readonly<Record<K, readonly [min: number, max: number]>>;
export type Draw<K extends string> = Readonly<Record<K, number>>;

export interface PracticeSpec<K extends string> {
  readonly normal: Ranges<K>;
  /** Bigger numbers, only when she chooses "Steiler". */
  readonly steep: Ranges<K>;
  /** A rule every draw must keep, for example `(n) => n.a > n.b`. */
  readonly where?: (n: Draw<K>, band: Band) => boolean;
}

/** A whole number from min to max, both included. */
export function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** A new array in random order (Fisher-Yates). `rand` gives numbers in [0, 1); tests pass a seeded one. */
export function shuffle<T>(items: readonly T[], rand: () => number = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [at(a, j), at(a, i)];
  }
  return a;
}

/**
 * One order per mount: the first call draws a random order of the indices 0..n-1; later calls with the same
 * `n` return the same array, a different `n` draws anew. Behind `useMountOrder` (JudgeButtons,
 * SameOrDifferent, WhyChooser): it holds indices, not objects, so a re-render with new choice objects keeps it.
 */
export function mountOrder(rand: () => number = Math.random): (n: number) => readonly number[] {
  let held: readonly number[] | null = null;
  return (n) => {
    if (held === null || held.length !== n) held = shuffle(Array.from({ length: n }, (_, i) => i), rand);
    return held;
  };
}

interface AnswerOptionsOpts {
  /** How many options, the right answer included (default 3). Fewer only when the bounds hold no more. */
  readonly count?: 2 | 3 | 4;
  /** One key per question kind: under a key the answer's place never repeats three times or alternates past four. */
  readonly key?: string;
  /** The smallest option (default 0). Widens to hold the right answer. */
  readonly min?: number;
  /** The biggest option (default Number.MAX_SAFE_INTEGER). Widens to hold the right answer. */
  readonly max?: number;
  readonly rand?: () => number;
}

/** The last 4 places of the right answer per key, for the session. */
const slotRuns = new Map<string, number[]>();

/** The options with the right answer at index `slot`, or null when a side cannot fill within lo..hi. */
function fillSlot(right: number, usable: readonly number[], slot: number, count: number, lo: number, hi: number): number[] | null {
  const needBelow = slot;
  const needAbove = count - 1 - slot;
  const below = usable.filter((n) => n < right).slice(0, needBelow);
  const above = usable.filter((n) => n > right).slice(0, needAbove);
  const taken = new Set([right, ...below, ...above]);
  const walk = (side: number[], need: number, step: 1 | -1): boolean => {
    for (let n = right + step; side.length < need && n >= lo && n <= hi; n += step) {
      if (taken.has(n)) continue;
      // Fillers never make three in a row with the answer in the middle.
      if (n === right - 1 && taken.has(right + 1)) continue;
      if (n === right + 1 && taken.has(right - 1)) continue;
      side.push(n);
      taken.add(n);
    }
    return side.length === need;
  };
  if (!walk(below, needBelow, -1) || !walk(above, needAbove, 1)) return null;
  return [...below, right, ...above].sort((a, b) => a - b);
}

/** Not the place of the last two; not A after A, B, A, B. */
function slotAllowed(slot: number, h: readonly number[]): boolean {
  const n = h.length;
  if (n >= 2 && h[n - 1] === slot && h[n - 2] === slot) return false;
  if (n >= 4 && h[n - 4] === slot && h[n - 2] === slot && h[n - 3] === h[n - 1] && h[n - 1] !== slot) return false;
  return true;
}

/**
 * Options for a `NumberChoices` with a right answer, smallest first: her likely slips (`mistakes`, in the given
 * order) before any neighbour filler, and the answer's place drawn with `rand`. Under a `key` the place is never
 * the same three times running and never alternates past four.
 */
export function answerOptions(right: number, mistakes: readonly number[], o: AnswerOptionsOpts = {}): number[] {
  const rand = o.rand ?? Math.random;
  const lo = Math.min(o.min ?? 0, right);
  const hi = Math.max(o.max ?? Number.MAX_SAFE_INTEGER, right);
  const usable: number[] = [];
  for (const m of mistakes) {
    if (Number.isInteger(m) && m >= lo && m <= hi && m !== right && !usable.includes(m)) usable.push(m);
  }
  for (let count = o.count ?? 3; count >= 2; count--) {
    const feasible: { slot: number; options: number[] }[] = [];
    for (let slot = 0; slot < count; slot++) {
      const options = fillSlot(right, usable, slot, count, lo, hi);
      if (options) feasible.push({ slot, options });
    }
    if (feasible.length === 0) continue;
    const history = o.key === undefined ? [] : (slotRuns.get(o.key) ?? []);
    const allowed = feasible.filter((f) => slotAllowed(f.slot, history));
    const from = allowed.length > 0 ? allowed : feasible;
    const pick = at(from, Math.floor(rand() * from.length), "answer options");
    if (o.key !== undefined) slotRuns.set(o.key, [...history, pick.slot].slice(-4));
    return pick.options;
  }
  if (import.meta.env?.DEV) console.warn(`[answerOptions] the bounds ${lo}..${hi} hold no second option for ${right}`);
  return [right];
}

/**
 * Options whose fillers all come from `pool` (her likely slips for this question), smallest first (D5). `answerOptions`
 * runs over the ranks of `right` and the pool, so the place rule under `key` holds even when the values are far apart
 * (minutes, money). `count` defaults to 3; with a pool too small it gives fewer, down to 2.
 */
export function poolOptions(
  right: number,
  pool: readonly number[],
  o: { readonly count?: 2 | 3 | 4; readonly key: string; readonly rand?: () => number },
): number[] {
  const ranked = [...new Set([right, ...pool])].sort((a, b) => a - b);
  const at = answerOptions(
    ranked.indexOf(right),
    pool.map((v) => ranked.indexOf(v)),
    { count: o.count ?? 3, key: o.key, min: 0, max: ranked.length - 1, rand: o.rand },
  );
  return at.map((i) => ranked[i] as number);
}

/** The stronger help once she missed `MISS_HELP_AT` times in one question, else the normal one (B12). Only with lines the story already has. */
export function afterMisses<T>(misses: number, normal: T, stronger: T): T {
  return misses >= MISS_HELP_AT ? stronger : normal;
}

/**
 * Her misses in the current question: `miss()` counts one and returns the new count; a new `question` (the round,
 * the step) starts again at 0. Pair it with `afterMisses` for the help line and any extra show.
 */
export function useMisses(question: unknown): { readonly count: number; miss(): number } {
  const [st, setSt] = useState({ question, count: 0 });
  const current = st.question === question ? st.count : 0;
  const ref = useRef({ question, count: current });
  ref.current = { question, count: current };
  return {
    count: current,
    miss() {
      const next = ref.current.count + 1;
      ref.current = { question, count: next };
      setSt({ question, count: next });
      return next;
    },
  };
}

export { KITTY_CLAIM_P, KITTY_RIGHT_P } from "./tuning.ts";

/**
 * Whether KI-tty's claim is right this time: true with chance `p` (default `KITTY_RIGHT_P`). Use it only where
 * the story's existing lines already hold a right claim and KI-tty's reaction to it (K1; D14 postponed).
 */
export function kittyRight(p: number = KITTY_RIGHT_P, rand: () => number = Math.random): boolean {
  return rand() < p;
}

/**
 * Whether this practice round carries KI-tty's claim for her to judge: true with chance `KITTY_CLAIM_P` (O-A4).
 * Draw it once per round, when the round starts, and keep it in the round's state.
 */
export function claimRound(rand: () => number = Math.random): boolean {
  return rand() < KITTY_CLAIM_P;
}

function same<K extends string>(a: Draw<K>, b: Draw<K>): boolean {
  return (Object.keys(a) as K[]).every((key) => a[key] === b[key]);
}

/** How many draws the ranges hold; past this, `drawNumbers` gives up instead of searching every draw. */
const SEARCH_ALL_UP_TO = 100_000;

function randomDraw<K extends string>(ranges: Ranges<K>, keys: readonly K[]): Draw<K> {
  const n = {} as Record<K, number>;
  for (const key of keys) n[key] = randInt(ranges[key][0], ranges[key][1]);
  return n;
}

/** Every draw that keeps `where`, or null when the ranges hold more than SEARCH_ALL_UP_TO draws. */
function everyDraw<K extends string>(ranges: Ranges<K>, keys: readonly K[], where?: (n: Draw<K>) => boolean): Draw<K>[] | null {
  let space = 1;
  for (const key of keys) space *= Math.max(0, ranges[key][1] - ranges[key][0] + 1);
  if (space > SEARCH_ALL_UP_TO) return null;
  const found: Draw<K>[] = [];
  if (space === 0) return found;
  const n = {} as Record<K, number>;
  for (const key of keys) n[key] = ranges[key][0];
  for (;;) {
    const draw: Draw<K> = { ...n };
    if (!where || where(draw)) found.push(draw);
    // Count up like an odometer: the last key turns fastest.
    let i = keys.length - 1;
    for (let key = keys[i]; key !== undefined && n[key] === ranges[key][1]; key = keys[--i]) n[key] = ranges[key][0];
    const turn = keys[i];
    if (turn === undefined) return found;
    n[turn] += 1;
  }
}

/**
 * Random numbers from the ranges that keep `where` and differ from `previous`.
 * Drops `previous` before it gives up; throws only when `where` itself has no draw. When chance finds none,
 * it searches every draw (ranges of at most SEARCH_ALL_UP_TO draws), so a rare rule still gets one.
 */
export function drawNumbers<K extends string>(ranges: Ranges<K>, where?: (n: Draw<K>) => boolean, previous?: Draw<K> | null): Draw<K> {
  const keys = Object.keys(ranges) as K[];
  for (let i = 0; i < 1000; i++) {
    const n = randomDraw(ranges, keys);
    if (where && !where(n)) continue;
    if (previous && same(n, previous)) continue;
    return n;
  }
  for (let i = 0; i < 1000; i++) {
    const n = randomDraw(ranges, keys);
    if (where && !where(n)) continue;
    return n;
  }
  const all = everyDraw(ranges, keys, where);
  if (all && all.length > 0) {
    const fresh = previous ? all.filter((n) => !same(n, previous)) : all;
    const from = fresh.length > 0 ? fresh : all;
    return at(from, Math.floor(Math.random() * from.length), "drawNumbers");
  }
  throw new Error("drawNumbers: no draw fits the ranges and the rule");
}

export interface Practice<K extends string> {
  /** Null until the first round. */
  readonly nums: Draw<K> | null;
  readonly band: Band;
  /** Goes up with every round: use it as the round component's key. Never show it. */
  readonly round: number;
  /** A new round in `band` (default: the current one); the same numbers as the last only when no other draw fits. */
  next(band?: Band): void;
}

/** Keep `spec` outside the component (a module constant). */
export function usePractice<K extends string>(spec: PracticeSpec<K>): Practice<K> {
  const [state, setState] = useState<{ nums: Draw<K> | null; band: Band; round: number }>({ nums: null, band: "normal", round: 0 });
  const ref = useRef(state);
  ref.current = state;
  return {
    ...state,
    next(band) {
      const b = band ?? ref.current.band;
      const where = spec.where;
      const nums = drawNumbers(spec[b], where ? (n) => where(n, b) : undefined, ref.current.nums);
      const next = { nums, band: b, round: ref.current.round + 1 };
      ref.current = next;
      setState(next);
    },
  };
}
