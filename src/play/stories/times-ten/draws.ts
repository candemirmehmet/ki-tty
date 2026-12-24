// Practice draws, the round plan and the first-step options, pure so they can be checked in Node: no React, no text.
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";
import { answerOptions } from "../../kit/practice.ts";

export type K = "op" | "n" | "m";

/**
 * op 0: n × 10, 1: n × 100, 2: n0 : 10 (normal); steep op 2: n0 : 10 with a four-digit start, 3: n × 20, 4: n × m0.
 * `n` is a raw index 0..999 that `roundOf` scales into the op's own range, so each op is drawn about a third of the
 * time whatever the size of its range (with n drawn directly, `where` would weight op 2 by its 899 values).
 */
const RAW_MAX = 999;
export const PRACTICE: PracticeSpec<K> = {
  normal: { op: [0, 2], n: [0, RAW_MAX], m: [1, 1] },
  steep: { op: [2, 4], n: [0, RAW_MAX], m: [2, 9] },
};

/** The n range of each op per band. Normal × 100 stays 2 to 9 (teacher round 1 M1: four digits are steep only). */
const N_RANGE: Readonly<Record<Band, Readonly<Record<number, readonly [number, number]>>>> = {
  normal: { 0: [2, 99], 1: [2, 9], 2: [2, 99] },
  steep: { 2: [101, 999], 3: [3, 49], 4: [3, 9] },
};

export interface TtRound {
  readonly op: 0 | 1 | 2 | 3 | 4;
  readonly n: number;
  /** The tens factor: m0 for op 4, 2 for op 3 (× 20), 1 otherwise. */
  readonly m: number;
}

const OPS = [0, 1, 2, 3, 4] as const;

export function roundOf(d: Draw<K>, band: Band): TtRound {
  const op = OPS[d.op] ?? 0;
  const [lo, hi] = N_RANGE[band][op] ?? [2, 99];
  const n = lo + Math.floor((d.n * (hi - lo + 1)) / (RAW_MAX + 1));
  return { op, n, m: op === 4 ? d.m : op === 3 ? 2 : 1 };
}

/** Which line opens the round; Round.tsx turns it into the line (`s30` with m). */
export type IntroKey = "pTimes10" | "pTimes100" | "pDiv" | "s20" | "s30";

export interface Plan {
  readonly expr: string;
  readonly from: number;
  readonly shift: 1 | 2 | -1;
  readonly result: number;
  readonly intro: IntroKey;
  /** Steep only: the first small multiplication's answer. Its options come from `firstOptions`. */
  readonly first?: { readonly answer: number };
}

export function planFor(op: number, n: number, m: number): Plan {
  if (op === 1) return { expr: `${n} × 100`, from: n, shift: 2, result: n * 100, intro: "pTimes100" };
  if (op === 2) return { expr: `${n * 10} : 10`, from: n * 10, shift: -1, result: n, intro: "pDiv" };
  if (op === 3) {
    const x = 2 * n;
    return { expr: `${n} × 20`, from: x, shift: 1, result: x * 10, intro: "s20", first: { answer: x } };
  }
  if (op === 4) {
    const x = n * m;
    return { expr: `${n} × ${m}0`, from: x, shift: 1, result: x * 10, intro: "s30", first: { answer: x } };
  }
  return { expr: `${n} × 10`, from: n, shift: 1, result: n * 10, intro: "pTimes10" };
}

export const startOf = (r: TtRound): number => planFor(r.op, r.n, r.m).from;
export const resultOf = (r: TtRound): number => planFor(r.op, r.n, r.m).result;

/** A wrong first-step number and the line she hears for it (Review Focus 5). */
export interface FirstSlip {
  readonly value: number;
  readonly slip: string;
  readonly line: "sGentle2" | "sGentle3";
}

/**
 * Today's two slips first (one below, one above), then one more on each side so the answer's place can move.
 * op 3 hears sGentle2 ("die Zahl zweimal": names no number of its own); op 4 hears sGentle3 and KI-tty counts
 * n groups in m-steps, which meets a sum or a count one or two m-steps short or over.
 */
export function firstSlips(r: TtRound): readonly FirstSlip[] {
  const { n, m } = r;
  if (r.op === 3) {
    const x = 2 * n;
    const s = (value: number, slip: string): FirstSlip => ({ value, slip, line: "sGentle2" });
    return [s(n + 2, "plus 2"), s(x + 10, "an extra ten"), s(n, "the number once"), s(3 * n, "three times")];
  }
  if (r.op === 4) {
    const x = n * m;
    const s = (value: number, slip: string): FirstSlip => ({ value, slip, line: "sGentle3" });
    return [
      s(n + m, "n plus m"),
      s(x + n, "one n too many"),
      s(x - m, "one m-step short"),
      s(x + m, "one m-step over"),
      s(x - 2 * m, "two m-steps short"),
      s(x + 2 * m, "two m-steps over"),
    ];
  }
  return [];
}

/** Task 8 pool rank space: fillers are pool members only, and the place rule holds under the key. */
function poolOptions(right: number, pool: readonly number[], o: { count: 2 | 3 | 4; key: string; rand?: () => number }): number[] {
  const ranked = [...new Set([right, ...pool])].sort((x, y) => x - y);
  const idx = answerOptions(
    ranked.indexOf(right),
    pool.map((v) => ranked.indexOf(v)),
    { count: o.count, key: o.key, min: 0, max: ranked.length - 1, rand: o.rand },
  );
  return idx.map((i) => ranked[i]);
}

/** The three numbers of the steep first step (ops 3 and 4); empty for a round without one. */
export function firstOptions(r: TtRound, rand?: () => number): number[] {
  const first = planFor(r.op, r.n, r.m).first;
  if (!first) return [];
  return poolOptions(
    first.answer,
    firstSlips(r).map((s) => s.value),
    { count: 3, key: "times-ten:first", rand },
  );
}
