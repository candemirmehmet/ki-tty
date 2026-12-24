// Pure draws for the fractions practice: the task lists, the next task, and where the stop lines go.
// No React and no text here, so the test loads in node.
import type { Band } from "../../kit/practice.ts";

export type Task =
  | { readonly kind: "compare"; readonly a: number; readonly b: number; readonly c: number; readonly d: number }
  | { readonly kind: "equal"; readonly a: number; readonly b: number; readonly d: number };

const fractions = (dens: readonly number[]): [number, number][] => dens.flatMap((d) => Array.from({ length: d - 1 }, (_, i): [number, number] => [i + 1, d]));
const pairs = (fs: [number, number][], keep: (p: [number, number], q: [number, number]) => boolean): Task[] =>
  fs.flatMap((p) => fs.filter((q) => q !== p && keep(p, q)).map((q): Task => ({ kind: "compare", a: p[0], b: p[1], c: q[0], d: q[1] })));

/** Normal: two different fractions of halves, thirds or quarters. */
export const COMPARE_N: readonly Task[] = pairs(fractions([2, 3, 4]), () => true);
/** Steep compare rounds: at least one of the two is a sixth or an eighth. */
export const COMPARE_S: readonly Task[] = pairs(fractions([2, 3, 4, 6, 8]), (p, q) => p[1] >= 6 || q[1] >= 6);
/** Steep equal-partner rounds: a / b coloured on top, the same amount in sixths or eighths below. */
export const EQUAL_S: readonly Task[] = (
  [[1, 2, 6], [1, 2, 8], [1, 3, 6], [2, 3, 6], [1, 4, 8], [2, 4, 8], [3, 4, 8]] as const
).map(([a, b, d]) => ({ kind: "equal", a, b, d }));

export const keyOf = (t: Task): string => (t.kind === "compare" ? `${t.a}/${t.b}-${t.c}/${t.d}` : `e${t.a}/${t.b}-${t.d}`);

/** The next round: normal from COMPARE_N; steep half equal-partner rounds, half compare rounds; never `last` again. */
export function nextTask(band: Band, last: Task | null, rand: () => number = Math.random): Task {
  const pool = band === "normal" ? COMPARE_N : rand() < 0.5 ? EQUAL_S : COMPARE_S;
  const lastKey = last ? keyOf(last) : "";
  const draw = (): Task => pool[Math.floor(rand() * pool.length)] ?? pool[0]!;
  let task = draw();
  for (let i = 0; i < 50 && keyOf(task) === lastKey; i++) task = draw();
  if (keyOf(task) === lastKey) task = pool.find((t) => keyOf(t) !== lastKey) ?? task;
  return task;
}

/**
 * The dashed stop lines over one strip (row 0 on top, row 1 below), as parts of the strip's length.
 * Equal rounds: over the top strip always (every equal line names it); over the bottom strip only once she
 * coloured past it (`past`), so the goal segment is not marked before she tries. Compare rounds: none until a
 * wrong verdict (`missed`, pGentle "Ich zeichne eine Linie"), then both ends on both strips.
 */
export function stopLines(t: Task, row: 0 | 1, o: { readonly past: boolean; readonly missed: boolean }): number[] {
  if (t.kind === "equal") return row === 0 || o.past ? [t.a / t.b] : [];
  return o.missed ? [t.a / t.b, t.c / t.d] : [];
}
