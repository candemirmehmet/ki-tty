// Where a number sits on the hundred board, 10 by 10. Pure, so text.ts files and tests import it directly.

const SIDE = 10;

const lastOf = (start: 0 | 1) => start + SIDE * SIDE - 1;

function wholeIn(v: number, lo: number, hi: number, what: string): void {
  if (!Number.isInteger(v) || v < lo || v > hi) throw new RangeError(`hundred board: ${what} ${v} is outside ${lo} to ${hi}`);
}

/** Cell of a number: start 1 puts 1 top left and 100 bottom right; start 0 puts 0 top left and 99 bottom right. */
export function cellOf(n: number, start: 0 | 1 = 1): { readonly r: number; readonly c: number } {
  wholeIn(n, start, lastOf(start), "number");
  const i = n - start;
  return { r: Math.floor(i / SIDE), c: i % SIDE };
}

export function numberAt(r: number, c: number, start: 0 | 1 = 1): number {
  wholeIn(r, 0, SIDE - 1, "line");
  wholeIn(c, 0, SIDE - 1, "column");
  return r * SIDE + c + start;
}

/** k, 2k, 3k, ... up to max (default the board's last number). */
export function multiplesOf(k: number, max?: number, start: 0 | 1 = 1): readonly number[] {
  wholeIn(k, 1, lastOf(start), "step");
  const top = Math.min(max ?? lastOf(start), lastOf(start));
  const out: number[] = [];
  for (let n = k; n <= top; n += k) out.push(n);
  return out;
}

/** The numbers of a column, top to bottom. */
export function columnOf(c: number, start: 0 | 1 = 1): readonly number[] {
  return Array.from({ length: SIDE }, (_, r) => numberAt(r, c, start));
}

/** The numbers of a board line, left to right. */
export function lineOf(r: number, start: 0 | 1 = 1): readonly number[] {
  return Array.from({ length: SIDE }, (_, c) => numberAt(r, c, start));
}

/** Open up to and including the line that holds `last` (P01 "lines 1 to 4 open"): the open test for HundredBoard. */
export function openThroughLineOf(last: number, start: 0 | 1 = 1): (n: number) => boolean {
  const line = cellOf(last, start).r;
  return (n) => cellOf(n, start).r <= line;
}
