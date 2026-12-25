// Pure parts of the machine story, loaded by the node tests: no React, no text.ts, type-only kit imports.
// The practice draws and their setups (moved here unchanged from practice.tsx), the options of the forward and
// backward rounds (main scene and practice), and which reaction line a wrong pick hears.
import { answerOptions } from "../../kit/practice.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";
import { SQUARE, apply, firstMiss, fitsAll, fitsRow, mal, malplus, minus, plus, sameRule, trayOrder } from "./rules.ts";
import type { Row, Rule } from "./rules.ts";

// Practice numbers. One key set for both bands (PracticeSpec needs it); a key a band does not use has one value.
// Normal: r picks plus n, mal 2, mal 3, mal 5 or minus; a picks Papa's first ball; x is the forward ball,
// y the backward one. Steep: r 0 the bakery (mal k plus b), r 1 three suspects on 2 | 4 (n picks the rule).
export type K = "r" | "n" | "a" | "k" | "b" | "x" | "y";
export const SPEC: PracticeSpec<K> = {
  normal: { r: [0, 4], n: [1, 9], a: [1, 10], k: [0, 0], b: [0, 0], x: [0, 10], y: [1, 10] },
  steep: { r: [0, 1], n: [0, 2], a: [1, 10], k: [2, 3], b: [1, 3], x: [3, 20], y: [1, 20] },
  where: (d, band) => {
    const s = setup(d, band);
    if (s.kind === "three") return d.x <= 10 && d.y >= 3 && d.y <= 10 && d.y !== d.x;
    if (s.kind === "bakery") return d.x >= 11 && d.y !== s.first.x && d.y !== d.x;
    const m = s.rule.kind === "minus" ? s.rule.n : 0;
    return d.x !== s.first.x && d.y !== s.first.x && d.y !== d.x && d.x >= m && d.y >= m && apply(s.rule, d.x) <= 50 && apply(s.rule, d.y) <= 50;
  },
};

export type Kind = "normal" | "bakery" | "three";

/** The forward and backward rounds: Papa's forward ball, the right backward ball and the number that came out. */
export interface Aim {
  readonly fx: number;
  readonly by: number;
  readonly t: number;
}

/** Everything a round needs, worked out once from the draw. */
export interface Setup extends Aim {
  readonly kind: Kind;
  readonly rule: Rule;
  /** The other card that fits Papa's row (normal band and bakery; none for minus and the three suspects). */
  readonly decoy: Rule | null;
  /** Papa's row. */
  readonly first: Row;
  /** Cards on offer (normal, bakery), or the three suspects on their slots. */
  readonly cards: readonly Rule[];
  readonly rack: readonly [from: number, to: number];
}

const FILL: readonly Rule[] = [...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(plus), ...[1, 2, 3, 4, 5].map(minus), mal(2), mal(3), mal(5)];
const THREE: readonly Rule[] = [plus(2), mal(2), SQUARE];

/**
 * Fillers for a tray: cards that miss Papa's row, picked from index `start` on. A minus card larger than the
 * rack's smallest ball is left out, so no column in the table ever shows a number below zero.
 */
export function fillers(pool: readonly Rule[], first: Row, taken: readonly Rule[], need: number, start: number, lowest: number): Rule[] {
  const free = pool.filter((r) => !fitsRow(r, first) && !taken.some((t) => sameRule(t, r)) && (r.kind !== "minus" || r.n <= lowest));
  return Array.from({ length: Math.min(need, free.length) }, (_, i) => free[(start + i) % free.length]);
}

const aimAt = (rule: Rule, x: number, y: number): Aim => ({ fx: x, by: y, t: apply(rule, y) });

export function setup(d: Draw<K>, band: Band): Setup {
  if (band === "steep" && d.r === 1) {
    const rule = THREE[d.n];
    return { kind: "three", rule, decoy: null, first: { x: 2, y: 4 }, cards: THREE, rack: [0, 10], ...aimAt(rule, d.x, d.y) };
  }
  if (band === "steep") {
    const rule = malplus(d.k, d.b);
    const a0 = d.a;
    const first = { x: a0, y: apply(rule, a0) };
    const decoy = plus((d.k - 1) * a0 + d.b);
    const pool = [2, 3].flatMap((k) => [1, 2, 3].map((b) => malplus(k, b)));
    const cards = [rule, decoy, ...fillers(pool, first, [rule], 2, d.x + d.y, 1)].sort(trayOrder);
    return { kind: "bakery", rule, decoy, first, cards, rack: [1, 20], ...aimAt(rule, d.x, d.y) };
  }
  // Normal band: the rule, Papa's first ball a0 and the one other card that fits his row (none for minus).
  let rule: Rule;
  let a0: number;
  let decoy: Rule | null;
  if (d.r === 0) {
    const n = d.n;
    const c = [n, ...(n % 2 === 0 ? [n / 2] : []), ...(n % 4 === 0 ? [n / 4] : [])];
    a0 = c[d.a % c.length];
    rule = plus(n);
    decoy = a0 === n ? mal(2) : 2 * a0 === n ? mal(3) : mal(5);
  } else if (d.r === 1) {
    rule = mal(2);
    a0 = 1 + ((d.a - 1) % 9);
    decoy = plus(a0);
  } else if (d.r === 2) {
    rule = mal(3);
    a0 = 1 + ((d.a - 1) % 4);
    decoy = plus(2 * a0);
  } else if (d.r === 3) {
    rule = mal(5);
    a0 = 1 + ((d.a - 1) % 2);
    decoy = plus(4 * a0);
  } else {
    const m = 1 + ((d.n - 1) % 5);
    rule = minus(m);
    a0 = Math.max(d.a, m);
    decoy = null;
  }
  // A minus machine's rack starts at its minus amount: every ball gives 0 or more.
  const m = rule.kind === "minus" ? rule.n : 0;
  const first = { x: a0, y: apply(rule, a0) };
  const taken = decoy ? [rule, decoy] : [rule];
  const cards = [...taken, ...fillers(FILL, first, taken, 4 - taken.length, d.x + d.y, m)].sort(trayOrder);
  return { kind: "normal", rule, decoy, first, cards, rack: [m, 10], ...aimAt(rule, d.x, d.y) };
}

/**
 * The forward and backward balls once the rule is found: a ball she already tested would put the answer in
 * the table, so it moves to the next free ball of its range.
 */
export function retarget(s: Setup, rows: readonly Row[]): Aim {
  const used = (n: number) => rows.some((r) => r.x === n);
  if (!used(s.fx) && !used(s.by)) return { fx: s.fx, by: s.by, t: s.t };
  const m = s.rule.kind === "minus" ? s.rule.n : 0;
  const [xLo, xHi, yLo, yHi] = s.kind === "three" ? [3, 10, 3, 10] : s.kind === "bakery" ? [11, 20, 1, 20] : [m, 10, Math.max(1, m), 10];
  const next = (from: number, lo: number, hi: number, skip: number) => {
    for (let i = 0; i <= hi - lo; i++) {
      const n = lo + ((from - lo + i) % (hi - lo + 1));
      if (!used(n) && n !== skip) return n;
    }
    return from;
  };
  const x = used(s.fx) ? next(s.fx, xLo, xHi, s.by) : s.fx;
  const y = used(s.by) ? next(s.by, yLo, yHi, x) : s.by;
  return aimAt(s.rule, x, y);
}

export type Verdict = { kind: "miss"; row: Row } | { kind: "three" } | { kind: "also"; other: Rule } | { kind: "found" };

/** What the plate says about `card` with these rows, next to the other cards on the board. */
export function judge(card: Rule, rows: readonly Row[], cards: readonly Rule[], three: boolean): Verdict {
  const miss = firstMiss(card, rows);
  if (miss) return { kind: "miss", row: miss };
  const others = cards.filter((c) => !sameRule(c, card) && fitsAll(c, rows));
  if (three && others.length >= 2) return { kind: "three" };
  if (others.length > 0) return { kind: "also", other: others[0] };
  return { kind: "found" };
}

/** Options in pool rank space (B8 rule `poolOptions`): every filler is a pool member, and the place rule under `key` holds. */
export function poolOptions(right: number, pool: readonly number[], key: string, rand?: () => number): number[] {
  const ranked = [...new Set([right, ...pool])].sort((x, y) => x - y);
  const idx = answerOptions(
    ranked.indexOf(right),
    pool.map((v) => ranked.indexOf(v)),
    { count: 4, key, min: 0, max: ranked.length - 1, rand },
  );
  return idx.map((i) => ranked[i]);
}

export const PRACTICE_FORWARD_KEY = "machine-forward";
export const PRACTICE_BACKWARD_KEY = "machine-backward";

/**
 * Her slips first, then the numbers two to four away on both sides. The next one down joins only when nothing
 * else lies below the answer (a small answer), so its place can still move; the next one up never joins.
 */
function pool(right: number, slips: readonly number[], ok: (n: number) => boolean): number[] {
  const out: number[] = [];
  const add = (n: number) => {
    if (Number.isInteger(n) && n >= 0 && n !== right && ok(n) && !out.includes(n)) out.push(n);
  };
  for (const n of [...slips, right + 2, right - 2, right + 3, right - 3, right + 4, right - 4]) add(n);
  if (!out.some((n) => n < right)) add(right - 1);
  return out;
}

/** The named slips of the forward round: the decoy card's number, the rule used wrongly, the other suspects. */
export function forwardSlips(s: Setup, a: Aim): number[] {
  const x = a.fx;
  const rx = apply(s.rule, x);
  if (s.kind === "three") return s.cards.filter((c) => !sameRule(c, s.rule)).map((c) => apply(c, x));
  if (s.kind === "bakery") {
    const k = s.rule.kind === "malplus" ? s.rule.k : 1;
    // mal k without the plus, then the plus card that also fits Papa's row.
    return [k * x, ...(s.decoy ? [apply(s.decoy, x)] : [])];
  }
  const m = s.rule.kind === "minus" ? s.rule.n : 0;
  // The decoy card's number; a minus machine has none, so plus in place of minus.
  return [s.decoy && apply(s.decoy, x) !== rx ? apply(s.decoy, x) : x + m];
}

/** The named slips of the backward round: another suspect's ball, the rule used forwards, the plus taken away only. */
export function backwardSlips(s: Setup, a: Aim): number[] {
  const y = a.by;
  const t = a.t;
  const r = (z: number) => apply(s.rule, z);
  if (s.kind === "three") {
    // A ball another suspect would turn into t, tried as mal 2, plus 2, mal sich selbst.
    const tries: [Rule, number][] = [
      [mal(2), t / 2],
      [plus(2), t - 2],
      [SQUARE, Math.sqrt(t)],
    ];
    const w = tries.find(([o, z]) => !sameRule(o, s.rule) && Number.isInteger(z) && z >= 0 && z !== y && z <= 20)?.[1];
    return w === undefined ? [] : [w];
  }
  if (s.kind === "bakery") return [t - (s.rule.kind === "malplus" ? s.rule.b : 0)];
  // The "rule used forwards" decoy only while its row stays small (outputs up to 50).
  const back = r(t);
  return back >= 0 && back !== y && r(back) <= 50 ? [back] : [];
}

/**
 * The practice options, worked out once when the rule is found: four numbers each, from 0, the right one's
 * place drawn under its key. Backward: from 1 in the bakery, and on a minus machine only balls that give 0 or more.
 */
export function optionsFor(s: Setup, a: Aim, rand?: () => number): { forward: number[]; backward: number[] } {
  const rx = apply(s.rule, a.fx);
  const ball = (z: number) => (s.kind === "bakery" ? z >= 1 : apply(s.rule, z) >= 0);
  return {
    forward: poolOptions(rx, pool(rx, forwardSlips(s, a), () => true), PRACTICE_FORWARD_KEY, rand),
    backward: poolOptions(a.by, pool(a.by, backwardSlips(s, a), ball), PRACTICE_BACKWARD_KEY, rand),
  };
}

/** Main scene, forward: Papa's ball b; mal 2 gives 2b. The slips: plus 2 (b + 2) and the two near misses. */
export function mainForward(ball: number, rand?: () => number): number[] {
  return answerOptions(2 * ball, [ball + 2, 2 * ball - 2, 2 * ball + 2], { count: 4, key: "machine-main-forward", min: 0, rand });
}

/** Main scene, backward: 2b came out; the ball is b. The slips: the rule used forwards (4b) and two near misses. */
export function mainBack(ball: number, rand?: () => number): number[] {
  return answerOptions(ball, [4 * ball, 2 * ball - 2, 2 * ball + 2], { count: 4, key: "machine-main-back", min: 1, rand });
}

/** The line a forward pick in the main scene hears after the crank (text.ts keys). */
export function forwardLine(ball: number, pick: number): "forwardRight" | "forwardPlus2" | "forwardMiss" {
  if (pick === 2 * ball) return "forwardRight";
  return pick === ball + 2 ? "forwardPlus2" : "forwardMiss";
}
