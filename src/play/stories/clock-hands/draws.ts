// The practice draws: which round comes, and the options of the read, turns and hours questions.
// A time is minutes on the 12 hour dial; a counts half hours from 12:00.
import { answerOptions } from "../../kit/practice.ts";
import type { Draw, PracticeSpec } from "../../kit/practice.ts";
import type { Lang } from "../../kit/types.ts";
import { hour12, isHalf, nextHour } from "./text.ts";

export type K = "mode" | "a" | "d";
/**
 * Modes: 0 set, 1 read (normal); 2 set across 12, 3 whole rounds, 4 read with the hands close (steep).
 * Normal set: start 1:00 to 10:00 on a full hour, 30 min to 3 h on, target 1:30 to 11:30, no passing 12.
 * Normal read: 1:00 to 10:30, without 5:30 and 6:30. Steep set: start 7:00 to 11:30, 2 h to 5 h on, across 12.
 * Steep rounds: from a full hour, 2 to 5 whole rounds. Steep read: 12:00, 1:00, 11:00, 5:30, 6:30.
 * Read modes leave d free: every d is one more accepted draw, which keeps read rounds at about two thirds of normal
 * and over a quarter of steep. Pinning d would stop repeats here but cut them to a quarter and a twentieth.
 */
export const SPEC: PracticeSpec<K> = {
  normal: { mode: [0, 1], a: [2, 21], d: [1, 6] },
  steep: { mode: [2, 4], a: [0, 23], d: [4, 10] },
  where: (n, band) =>
    band === "normal"
      ? n.mode === 0
        ? n.a % 2 === 0 && n.a + n.d <= 23
        : n.a !== 11 && n.a !== 13
      : n.mode === 2
        ? n.a >= 14 && n.a + n.d >= 24
        : n.mode === 3
          ? n.a % 2 === 0 && n.a >= 2 && n.a <= 20 && n.d % 2 === 0
          : [0, 2, 22, 11, 13].includes(n.a),
};

export const isRead = (mode: number): boolean => mode === 1 || mode === 4;

/**
 * A read round that would show the time of the round she just saw. With d free, drawNumbers counts it as a new
 * draw, so PracticeStep draws again before it paints.
 */
export function repeatsRead(prev: Draw<K> | null, cur: Draw<K>): boolean {
  return prev !== null && isRead(prev.mode) && isRead(cur.mode) && shownTime(prev.a) === shownTime(cur.a);
}

/** How often a read question offers the long-hand misread; else the neighbour hour stands in, so it cannot be learnt. */
export const LONG_MISREAD_P = 0.5;

const READ_MIN = 60;
const READ_MAX = 750;

/** A shown time: 12:00 and 12:30 stay high (720, 750) so the options sort in dial order. */
export function shownTime(a: number): number {
  return a === 0 ? 720 : a === 1 ? 750 : a * 30;
}
const full = (h: number): number => (h === 12 ? 720 : h * 60);

/**
 * Wrong times in order of preference: the long-hand misread (some of the time), the trap of her language, the
 * other half, then every other half-hour time nearest first, so answerOptions never fills with 1 minute neighbours.
 */
export function readMistakes(r: number, lang: Lang, rand: () => number = Math.random): number[] {
  const h = hour12(r);
  const prev = h === 1 ? 12 : h - 1;
  const next = nextHour(h);
  const half = isHalf(r);
  const long = half ? 360 : r === 720 ? 750 : 720;
  const keepLong = rand() < LONG_MISREAD_P;
  const first = keepLong ? long : half ? full(h) + 60 : full(next);
  const trap = lang === "de" ? full(prev) + 30 : full(next) + 30;
  const other = lang === "de" ? full(next) + 30 : full(prev) + 30;
  // The hour before comes last, so a full hour can also sit largest; its pick gets the reading help (exHelp).
  const pool = half ? [first, trap, other, full(h), full(next)] : [first, trap, other, full(h) + 30, full(prev)];
  const out: number[] = [];
  for (const x of pool) if (x !== r && x >= READ_MIN && x <= READ_MAX && !out.includes(x)) out.push(x);
  const rest: number[] = [];
  for (let x = READ_MIN; x <= READ_MAX; x += 30) if (x !== r && !out.includes(x) && (keepLong || x !== long)) rest.push(x);
  rest.sort((x, y) => Math.abs(x - r) - Math.abs(y - r) || x - y);
  return [...out, ...rest];
}

/**
 * Three times for a read round, the shown one among them. Counted in half hours: near 1:00 a side can run out of
 * times, and answerOptions would then fill it with a time 1 minute off (1:29 next to 1:30).
 */
export function readOptions(r: number, lang: Lang, rand?: () => number): number[] {
  const halves = readMistakes(r, lang, rand).map((x) => x / 30);
  return answerOptions(r / 30, halves, { count: 3, key: "clock-hands:read", min: READ_MIN / 30, max: READ_MAX / 30, rand }).map((x) => x * 30);
}

/**
 * Three round counts for a turns round. The hours stand between the two near counts: answerOptions takes the first
 * slip below and above, and "rounds - 1, rounds, rounds + 1" would give the middle answer away.
 */
export function turnsOptions(rounds: number, start: number, target: number): number[] {
  return answerOptions(rounds, [rounds - 1, hour12(target), hour12(start), rounds + 1], { count: 3, key: "clock-hands:turns", min: 1 });
}

/** The hours board: rounds from 5:00 to 8:00, and her likely slips (the end hour, the start hour, one off). */
export const HOURS_RIGHT = 3;
export const HOURS_MISTAKES: readonly number[] = [8, 5, 2, 4];
