// Lines that change while she plays, made recordable (one voice, never the device voice for them).
//
// - A number said alone (counting, a total) is a line of its own: NUMBERS holds every number a story
//   says, so the voice list records each one once (cue ids `num.n<number>`) and a count finds them.
// - `variants` records each value of a line with one small changing number: a table of fixed lines.
// - `joined` puts recorded pieces together, the number last in its plain form: "Das macht:" + 23.
import type { Bi } from "./types.ts";

function numberLines(): Record<string, Bi> {
  const all: Record<string, Bi> = {};
  const add = (n: number) => {
    all[`n${n}`] = { de: String(n), tr: String(n) };
  };
  for (let n = 0; n <= 1000; n++) add(n);
  // Leap years of the year story (2028 to 2064).
  for (let y = 2028; y <= 2064; y += 4) add(y);
  return all;
}

/** Every number a story may say on its own, as a line. The only export that is data in this file. */
export const NUMBERS: Readonly<Record<string, Bi>> = numberLines();

/** The line for the number n alone; one outside NUMBERS is built on the spot and read by the device voice. */
export function numberLine(n: number): Bi {
  return NUMBERS[`n${n}`] ?? { de: String(n), tr: String(n) };
}

/** A table of fixed lines, one per value, so each is recorded: `variants([8, 4, 2, 1], (k) => ...)`. */
export type Variants = Readonly<Record<string, Bi>> & { readonly make: (v: number) => Bi };

export function variants(values: readonly number[], make: (v: number) => Bi): Variants {
  const table: Record<string, Bi> = {};
  for (const v of values) table[`n${v}`] = make(v);
  // Hidden from the voice list (not enumerable): it only builds a value the table lacks.
  Object.defineProperty(table, "make", { value: make, enumerable: false });
  return table as Variants;
}

/** The line for `v`. A value the table lacks is built on the spot and read by the device voice. */
export function pick(table: Variants, v: number): Bi {
  const line = table[`n${v}`];
  if (line) return line;
  if (import.meta.env?.DEV) console.warn(`[voice] variants table has no entry for ${v}`);
  return table.make(v);
}

/**
 * One line from recorded pieces, said back to back: fixed lines and numbers (from NUMBERS). Put the
 * number last and plain: Turkish endings ("beşe") and German "ein/eine" cannot be pieces.
 */
export function joined(...pieces: readonly (Bi | number)[]): Bi {
  const de = pieces.map((p) => (typeof p === "number" ? String(p) : p.de));
  const tr = pieces.map((p) => (typeof p === "number" ? String(p) : p.tr));
  return { de: de.join(" "), tr: tr.join(" "), parts: { de, tr } };
}
