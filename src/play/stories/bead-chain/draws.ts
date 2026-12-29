// Beads, cores and practice rounds of "bead-chain", pure: no React and no text.ts, so the unit test loads it in Node.
import { at, pickFrom } from "../../kit/at.ts";
import { answerOptions, claimRound, kittyRight, shuffle } from "../../kit/practice.ts";
import type { Band } from "../../kit/practice.ts";
import { ruleAt } from "../../kit/pattern-rule.ts";

export type Bead = "blau" | "gelb" | "rot" | "gruen" | "lila";
export const PALETTE: readonly Bead[] = ["blau", "gelb", "rot", "gruen", "lila"];

/** Oma's bracelet (steps thread, core, claim, why, idea) and KI-tty's own (step kitty). */
export const MAIN: readonly Bead[] = ["blau", "gelb", "rot"];
export const KITTY: readonly Bead[] = ["gelb", "blau"];

/** Bead n (from 1) of a thread that repeats `core`. */
export const beadAt = (core: readonly Bead[], n: number): Bead => ruleAt({ kind: "repeat", core }, n);

const pickOne = <T,>(xs: readonly T[], rand: () => number): T => pickFrom(xs, rand);

const periodic = (core: readonly Bead[]): boolean => {
  for (let p = 1; p < core.length; p++) if (core.length % p === 0 && core.every((b, i) => b === core[i % p])) return true;
  return false;
};

/** A core of `len` beads: 2 different; 3 different or two colours (A A B, A B B); 4 and 5 with at least three colours. Never periodic. */
export function drawCore(len: 2 | 3 | 4 | 5, rand: () => number = Math.random): Bead[] {
  // PALETTE has at least 5 colours, so p[0] to p[4] exist.
  const p = shuffle(PALETTE, rand);
  const p0 = at(p, 0);
  const p1 = at(p, 1);
  if (len === 2) return [p0, p1];
  if (len === 3) {
    if (rand() < 0.5) return [p0, p1, at(p, 2)];
    return rand() < 0.5 ? [p0, p0, p1] : [p0, p1, p1];
  }
  for (;;) {
    const c = Array.from({ length: len }, () => pickOne(PALETTE, rand));
    if (new Set(c).size >= 3 && !periodic(c)) return c;
  }
}

export interface FarLast {
  readonly q?: number;
  /** How many rounds running ended with remainder q. */
  readonly qRun?: number;
  readonly f?: number;
}

/** The far place: the remainder first (the same at most twice running), then a place with it; never the last place. */
export function drawFar(len: number, last: FarLast, band: "normal" | "steep", rand: () => number = Math.random): number {
  const [lo, hi] = band === "normal" ? [10, 20] : [25, 60];
  const qs = Array.from({ length: len }, (_, i) => i).filter((q) => !(q === last.q && (last.qRun ?? 0) >= 2));
  const q = pickOne(qs, rand);
  const places: number[] = [];
  for (let f = lo; f <= hi; f++) if (f % len === q && f !== last.f) places.push(f);
  return pickOne(places, rand);
}

const unique = (xs: readonly Bead[]): Bead[] => [...new Set(xs)];

/** The bead choices of a far place, at most 3: the right one, the off-by-one and end-digit beads, other core colours; place under key `p02-pick`. */
export function pickOptions(core: readonly Bead[], far: number, rand: () => number = Math.random): Bead[] {
  const right = beadAt(core, far);
  const pool = shuffle(unique(core), rand);
  const slips = unique([beadAt(core, far - 1), beadAt(core, far + 1), beadAt(core, far % 10 || 10), ...pool]).filter((b) => b !== right);
  const rank = (b: Bead) => pool.indexOf(b);
  const count = Math.min(3, pool.length) as 2 | 3;
  return answerOptions(rank(right), slips.map(rank), { count, key: "p02-pick", min: 0, max: pool.length - 1, rand }).map((i) => at(pool, i, "bead pool"));
}

/** KI-tty's guess: the truth when it is right, else the bead one place further, or the other colour where that is the truth. */
export function kittyGuess(core: readonly Bead[], far: number, right: boolean): Bead {
  const truth = beadAt(core, far);
  if (right) return truth;
  const next = beadAt(core, far + 1);
  return next !== truth ? next : (unique(core).find((b) => b !== truth) ?? truth);
}

export const BOTH_PAIRS: readonly (readonly [number, number])[] = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 6]];
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** The first place after 1 where both cores start again: lcm + 1. */
export const bothRight = (l1: number, l2: number): number => (l1 * l2) / gcd(l1, l2) + 1;

/** Two cores that start with blue and hold blue only there, so lcm + 1 is the first common blue after place 1. */
export function drawBothCores(l1: number, l2: number, rand: () => number = Math.random): [Bead[], Bead[]] {
  const rest = PALETTE.filter((b) => b !== "blau");
  const one = (len: number): Bead[] => {
    const p = shuffle(rest, rand);
    return ["blau", ...Array.from({ length: len - 1 }, (_, i) => at(p, i % p.length))];
  };
  return [one(l1), one(l2)];
}

/** Both-bracelet options: the right place and the slips l2 + 1 and lcm; key `p02-both`. The top bound right + 1 leaves
 *  no room for a slip-free row above the answer, so every row holds a slip and the answer still moves. */
export function bothOptions(l1: number, l2: number, rand: () => number = Math.random): number[] {
  const right = bothRight(l1, l2);
  return answerOptions(right, [l2 + 1, right - 1], { key: "p02-both", min: 2, max: right + 1, rand });
}

export type ClaimId = "w12" | "w13" | "w14" | "r12" | "r23";
export interface ClaimVariant {
  readonly core: readonly Bead[];
  readonly far: number;
  /** KI-tty says bead `far` is like bead `said`, the far place's end digit. */
  readonly said: number;
  /** The place in the first core that bead `far` is like. */
  readonly truth: number;
  readonly right: boolean;
}
export const CLAIM_VARIANTS: Readonly<Record<ClaimId, ClaimVariant>> = {
  w12: { core: ["gruen", "lila", "rot"], far: 12, said: 2, truth: 3, right: false },
  w13: { core: ["gelb", "rot", "gruen", "lila"], far: 13, said: 3, truth: 1, right: false },
  w14: { core: ["lila", "gelb", "gruen"], far: 14, said: 4, truth: 2, right: false },
  r12: { core: ["rot", "gruen", "blau", "lila", "gelb"], far: 12, said: 2, truth: 2, right: true },
  r23: { core: ["gelb", "lila", "rot", "blau", "gruen"], far: 23, said: 3, truth: 3, right: true },
};

interface Streak {
  /** The core length (normal) or the kind (steep) of the rounds running, and how many. */
  readonly streak?: { readonly key: string; readonly n: number };
}
export type PickRound = Streak & {
  readonly kind: "pick" | "long";
  readonly band: Band;
  readonly core: readonly Bead[];
  readonly far: number;
  /** Beads on the thread before the far place is found. */
  readonly shown: number;
  readonly options: readonly Bead[];
  readonly claim: { readonly guess: Bead; readonly right: boolean } | null;
  readonly frames: number;
  readonly q: number;
  readonly qRun: number;
};
export type BothRound = Streak & {
  readonly kind: "both";
  readonly band: Band;
  readonly l1: number;
  readonly l2: number;
  readonly cores: readonly [readonly Bead[], readonly Bead[]];
  readonly options: readonly number[];
  readonly frames: number;
};
export type EndRound = Streak & { readonly kind: "end"; readonly band: Band; readonly variant: ClaimId; readonly frames: number };
export type Round = PickRound | BothRound | EndRound;

const streakOf = (prev: Round | null, key: string) => ({ key, n: prev?.streak?.key === key ? prev.streak.n + 1 : 1 });
const tooLong = (prev: Round | null, key: string) => prev?.streak?.key === key && prev.streak.n >= 2;

function pickRound(kind: "pick" | "long", prev: Round | null, claim: boolean, rand: () => number): PickRound {
  const lens = kind === "pick" ? [2, 3] : [4, 5];
  const len = pickOne(lens.filter((l) => !tooLong(prev, `${kind}${l}`)), rand) as 2 | 3 | 4 | 5;
  const last: FarLast = prev && prev.kind === kind && prev.core.length === len ? { q: prev.q, qRun: prev.qRun, f: prev.far } : prev && "far" in prev ? { f: prev.far } : {};
  const far = drawFar(len, last, kind === "pick" ? "normal" : "steep", rand);
  const core = drawCore(len, rand);
  const q = far % len;
  const right = kittyRight(undefined, rand);
  return {
    kind,
    band: kind === "pick" ? "normal" : "steep",
    core,
    far,
    shown: kind === "pick" ? 6 : 2 * len,
    options: pickOptions(core, far, rand),
    claim: claim ? { guess: kittyGuess(core, far, right), right } : null,
    frames: 0,
    q,
    qRun: last.q === q ? (last.qRun ?? 0) + 1 : 1,
    streak: streakOf(prev, `${kind}${len}`),
  };
}

function bothRound(prev: Round | null, rand: () => number): BothRound {
  const last = prev?.kind === "both" ? `${prev.l1},${prev.l2}` : "";
  const [l1, l2] = pickOne(BOTH_PAIRS.filter(([a, b]) => `${a},${b}` !== last), rand);
  return { kind: "both", band: "steep", l1, l2, cores: drawBothCores(l1, l2, rand), options: bothOptions(l1, l2, rand), frames: 0, streak: streakOf(prev, "both") };
}

/** The first round after "Jetzt üben": a normal round she does alone. */
export const firstRound = (rand: () => number = Math.random): Round => pickRound("pick", null, false, rand);

/** The next round in `band`. `switched`: "Steiler" was just pressed, so a steep round is the end-digit claim. */
export function nextRound(prev: Round | null, band: Band, switched: boolean, rand: () => number = Math.random): Round {
  if (band === "normal") return pickRound("pick", prev?.band === "normal" ? prev : null, claimRound(rand), rand);
  if (switched || prev === null || prev.band !== "steep") {
    const variant: ClaimId = kittyRight(undefined, rand) ? pickOne(["r12", "r23"] as const, rand) : pickOne(["w12", "w13", "w14"] as const, rand);
    return { kind: "end", band: "steep", variant, frames: 0 };
  }
  const kinds = (["long", "both"] as const).filter((k) => !tooLong(prev, k));
  const kind = pickOne(kinds, rand);
  if (kind === "both") return bothRound(prev, rand);
  const r = pickRound("long", prev, claimRound(rand), rand);
  return { ...r, streak: streakOf(prev, "long") };
}

/** The same round in the other language: same kind and numbers, the frames cleared. */
export function relang<R extends Round>(round: R): R {
  return { ...round, frames: 0 };
}

/** Beads of a far place inside its core: the place's index in the core, 1-based. */
export const placeInCore = (len: number, n: number): number => ((n - 1) % len) + 1;
