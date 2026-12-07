import { useRef, useState } from "react";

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

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function same<K extends string>(a: Draw<K>, b: Draw<K>): boolean {
  return (Object.keys(a) as K[]).every((key) => a[key] === b[key]);
}

/** Random numbers from the ranges that keep `where` and differ from `previous`. Throws if none can. */
export function drawNumbers<K extends string>(ranges: Ranges<K>, where?: (n: Draw<K>) => boolean, previous?: Draw<K> | null): Draw<K> {
  const keys = Object.keys(ranges) as K[];
  for (let i = 0; i < 1000; i++) {
    const n = {} as Record<K, number>;
    for (const key of keys) n[key] = randInt(ranges[key][0], ranges[key][1]);
    if (where && !where(n)) continue;
    if (previous && same(n, previous)) continue;
    return n;
  }
  throw new Error("drawNumbers: no draw fits the ranges and the rule");
}

export interface Practice<K extends string> {
  /** Null until the first round. */
  readonly nums: Draw<K> | null;
  readonly band: Band;
  /** Goes up with every round: use it as the round component's key. Never show it. */
  readonly round: number;
  /** A new round in `band` (default: the current one), never the same numbers as the last. */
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
