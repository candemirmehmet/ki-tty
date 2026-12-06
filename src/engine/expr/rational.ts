// Exact fractions, so 1 / 3 * 3 is exactly 1 and whole(a / b) never suffers from rounding.
// Numerator and denominator are bigints in lowest terms, the denominator always positive. Callers
// keep both within the safe integer range (see evaluate.ts), so converting back is exact.

export interface Rational {
  readonly n: bigint;
  readonly d: bigint;
}

export const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) [x, y] = [y, x % y];
  return x;
}

/** `d` must not be zero. */
export function rational(n: bigint, d: bigint = 1n): Rational {
  const sign = d < 0n ? -1n : 1n;
  const g = gcd(n, d) || 1n;
  return { n: (sign * n) / g, d: (sign * d) / g };
}

export const add = (a: Rational, b: Rational): Rational => rational(a.n * b.d + b.n * a.d, a.d * b.d);
export const subtract = (a: Rational, b: Rational): Rational => rational(a.n * b.d - b.n * a.d, a.d * b.d);
export const multiply = (a: Rational, b: Rational): Rational => rational(a.n * b.n, a.d * b.d);
/** `b` must not be zero. */
export const divide = (a: Rational, b: Rational): Rational => rational(a.n * b.d, a.d * b.n);

export const isWhole = (a: Rational): boolean => a.d === 1n;
export const compare = (a: Rational, b: Rational): number => {
  const left = a.n * b.d;
  const right = b.n * a.d;
  return left < right ? -1 : left > right ? 1 : 0;
};

export const fitsSafely = (a: Rational): boolean => (a.n < 0n ? -a.n : a.n) <= MAX_SAFE && a.d <= MAX_SAFE;
export const toNumber = (a: Rational): number => (a.d === 1n ? Number(a.n) : Number(a.n) / Number(a.d));
