// Number words exist for 0 to 100 only (plan 0001 section 3.4); the reference tables cover exactly that.

export const MAX_WORD_NUMBER = 100;

export function isWordNumber(n: number): boolean {
  return Number.isInteger(n) && n >= 0 && n <= MAX_WORD_NUMBER;
}

export function requireWordNumber(n: number): void {
  if (!isWordNumber(n)) throw new RangeError(`number words cover whole numbers 0 to ${MAX_WORD_NUMBER}, not ${n}`);
}
