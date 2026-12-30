// P01 practice draws. No React and no text: tests load it in node.
import { answerOptions, claimRound, kittyRight } from "../../kit/practice.ts";
import type { Band } from "../../kit/practice.ts";
import { pickFrom } from "../../kit/at.ts";
import { PAIRS, inPool, outPool, pairAt, slipsOut } from "./rows.ts";

export interface Round {
  /** "in": normal in or out; A: steep in or out; B: in both rows; C: KI-tty's even-number claim. */
  readonly kind: "in" | "A" | "B" | "C";
  /** The row (B: the painted, bigger row; C: 4). */
  readonly r: number;
  /** The ringed number (B: the next number in both rows, 4L; C: the cell she checks, 6 or 8). */
  readonly n: number;
  readonly verdict: "in" | "out";
  /** B only: an index into PAIRS. */
  readonly pair?: number;
}

const NORMAL_ROWS = [2, 3, 4, 5, 6, 7, 8, 9] as const;
/** Rows with no straight streets. */
const STEEP_ROWS = [3, 4, 6, 7, 8] as const;

// Runs across calls, as answerOptions keeps its places per key: `prev` alone cannot tell "twice running".
let rowRun: number[] = [];
let kindRun: ("A" | "B")[] = [];
let lastPair = -1;

const pickOne = <T>(xs: readonly T[], rand: () => number): T => pickFrom(xs, rand);
const thirdTime = <T>(run: readonly T[], v: T): boolean => run.length >= 2 && run[run.length - 1] === v && run[run.length - 2] === v;

/** In or out, half each, with answerOptions' place rule under "p01-in": at most twice running, never A, B, A, B, A. */
function drawVerdict(rand: () => number): "in" | "out" {
  return answerOptions(1, [0, 2], { count: 2, key: "p01-in", min: 0, max: 2, rand })[0] === 1 ? "in" : "out";
}

function inOrOut(kind: "in" | "A", rows: readonly number[], band: Band, prev: Round | null, rand: () => number): Round {
  const r = pickOne(
    rows.filter((x) => !thirdTime(rowRun, x)),
    rand,
  );
  rowRun = [...rowRun, r].slice(-2);
  const verdict = drawVerdict(rand);
  const fresh = (xs: readonly number[]) => xs.filter((n) => n !== prev?.n);
  let n: number;
  if (verdict === "in") n = pickOne(fresh(inPool(r, band)), rand);
  else {
    const pool = fresh(outPool(r, band));
    const slips = pool.filter((x) => slipsOut(r).includes(x));
    // Half of the out numbers are a slip she would make.
    n = pickOne(slips.length > 0 && rand() < 0.5 ? slips : pool, rand);
  }
  return { kind, r, n, verdict };
}

export function nextNormal(prev: Round | null, rand: () => number = Math.random): Round {
  return inOrOut("in", NORMAL_ROWS, "normal", prev, rand);
}

/** A or B, half each, the same kind at most twice running. The claim round C is made by `claimC` after each "Steiler". */
export function nextSteep(prev: Round | null, rand: () => number = Math.random): Round {
  const kind = pickOne(
    (["A", "B"] as const).filter((x) => !thirdTime(kindRun, x)),
    rand,
  );
  kindRun = [...kindRun, kind].slice(-2);
  if (kind === "A") return inOrOut("A", STEEP_ROWS, "steep", prev, rand);
  const pair = pickOne(
    PAIRS.map((_, i) => i).filter((i) => i !== lastPair),
    rand,
  );
  lastPair = pair;
  const p = pairAt(pair);
  return { kind: "B", r: p.b, n: p.right, verdict: "in", pair };
}

/** The claim round: the right form ("every 8 number is a 4 number", check 8) about one time in three, else the wrong one (check 6). */
export function claimC(rand: () => number = Math.random): Round {
  const right = kittyRight(undefined, rand);
  return { kind: "C", r: 4, n: right ? 8 : 6, verdict: right ? "in" : "out" };
}

/** KI-tty's guess for an in or out round, or null for a round without one. Drawn once when the round starts. */
export function guessOf(round: Round, rand: () => number = Math.random): "in" | "out" | null {
  if (round.kind !== "in" && round.kind !== "A") return null;
  if (!claimRound(rand)) return null;
  const flip = round.verdict === "in" ? "out" : "in";
  return kittyRight(undefined, rand) ? round.verdict : flip;
}

/** Steep B's choices: slips below and above 4L in the kit's order, so the answer stands first, middle or last. */
export function pairOptions(p: number, rand: () => number = Math.random): number[] {
  const P = pairAt(p);
  return answerOptions(P.right, [P.below[0], P.above[0], P.below[1], P.above[1]], { key: "p01-both", max: 99, rand });
}
