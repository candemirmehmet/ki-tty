// Checked reads for `noUncheckedIndexedAccess` (tsconfig.base.json). Use them where the code's own logic keeps
// the read in range: a loop bound, a modulo, a fixed table read with an index that the table was built for, a
// draw from a list that is never empty. A miss there is a bug, so it throws a RangeError that names the read
// instead of passing `undefined` on into a picture or a line. When a miss is a normal case (a key she may not
// have, a list that can be empty), handle it in place instead: `?? fallback`, an early return, a guard.

/** `xs[i]`, checked: throws when `i` is not a whole number in 0..length-1. `what` names the read in the error. */
export function at<T>(xs: readonly T[], i: number, what = "list"): T {
  if (!Number.isInteger(i) || i < 0 || i >= xs.length) throw new RangeError(`${what}: index ${i} outside 0..${xs.length - 1}`);
  // In range (checked above), so the element exists; T itself may include undefined.
  return xs[i] as T;
}

/** The last element, checked: throws on an empty list. */
export function last<T>(xs: readonly T[], what = "list"): T {
  return at(xs, xs.length - 1, what);
}

/** `v` when it is there: throws a RangeError naming `what` when it is undefined or null. */
export function must<T>(v: T | undefined | null, what: string): T {
  if (v === undefined || v === null) throw new RangeError(`${what}: missing`);
  return v;
}

/** A random element of a list that is never empty (`rand` in [0, 1); tests pass a seeded one). */
export function pickFrom<T>(xs: readonly T[], rand: () => number = Math.random, what = "pickFrom"): T {
  return at(xs, Math.floor(rand() * xs.length), what);
}
