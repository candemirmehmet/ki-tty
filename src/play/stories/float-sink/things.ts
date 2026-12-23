// The things of the float-sink story and the practice generator, kept free of React so tests can load them.
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";
import type { ThingId } from "./art.tsx";

export type Level = 0 | 1 | 2; // floats high, floats deep, sinks

export interface Thing {
  readonly id: ThingId;
  readonly level: Level;
  readonly big: boolean;
  /** Heavy to lift in the hand, whatever its size. */
  readonly heavy: boolean;
}

const th = (id: ThingId, level: Level, big = false, heavy = false): Thing => ({ id, level, big, heavy });

export const THINGS: Readonly<Record<ThingId, Thing>> = {
  cork: th("cork", 0),
  coin: th("coin", 2),
  apple: th("apple", 1),
  log: th("log", 1, true, true),
  stone: th("stone", 2),
  clay: th("clay", 2),
  boat: th("boat", 0),
  boatFull: th("boatFull", 2),
  leaf: th("leaf", 0),
  duck: th("duck", 0),
  sponge: th("sponge", 0),
  ice: th("ice", 1),
  key: th("key", 2),
  spoon: th("spoon", 2),
  marble: th("marble", 2),
  // Wood floats deep like the log: the steep band judges her order, so the same stuff gets one level.
  pencil: th("pencil", 1),
  ball: th("ball", 0, true),
  melon: th("melon", 1, true, true),
  brick: th("brick", 2, true, true),
  orange: th("orange", 0),
  orangePeeled: th("orangePeeled", 2),
  bottleEmpty: th("bottleEmpty", 0),
  bottleFull: th("bottleFull", 2),
};

/** Everything made of wood: all of it must share one level. */
export const WOOD: readonly ThingId[] = ["log", "pencil"];

export const MAIN: readonly Thing[] = (["cork", "coin", "apple", "log", "stone", "clay"] as const).map((id) => THINGS[id]);
export const POOL: readonly Thing[] = (
  ["cork", "coin", "apple", "log", "stone", "leaf", "duck", "sponge", "ice", "key", "spoon", "marble", "pencil", "ball", "melon", "brick"] as const
).map((id) => THINGS[id]);

export const floats = (t: Thing): boolean => t.level < 2;

export type K = "a" | "b" | "c" | "d";
const LAST = POOL.length - 1;
const at = (i: number): Thing => POOL[i] ?? POOL[0]!;
/** The thing breaks "big things sink": big and floats, or small and sinks. */
export const bigFail = (t: Thing): boolean => t.big === floats(t);
export const heavyFail = (t: Thing): boolean => t.heavy === floats(t);

export function setOf(n: Draw<K>, band: Band): Thing[] {
  return (band === "steep" ? [n.a, n.b, n.c] : [n.a, n.b, n.c, n.d]).map(at);
}

// Indices kept in increasing order, so a new round is always a new set of things.
export const PRACTICE: PracticeSpec<K> = {
  normal: { a: [0, LAST], b: [0, LAST], c: [0, LAST], d: [0, LAST] },
  steep: { a: [0, LAST], b: [0, LAST], c: [0, LAST], d: [0, 0] },
  where: (n, band) => {
    const ids = band === "steep" ? [n.a, n.b, n.c] : [n.a, n.b, n.c, n.d];
    if (!ids.every((x, i) => i === 0 || x > (ids[i - 1] ?? -1))) return false;
    const set = setOf(n, band);
    if (band === "normal") return set.some(floats) && set.some((t) => !floats(t));
    return new Set(set.map((t) => t.level)).size === 3 && (set.some(bigFail) || set.some(heavyFail));
  },
};
