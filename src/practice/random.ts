// The one deterministic random source of KI-tty's practice draws (schema.md section 4, "Seeded").
//
// Algorithm: Mulberry32 by Tommy Ettinger (public domain), a 32-bit generator with a single 32-bit
// state that steps by the Weyl constant 0x6D2B79F5 and mixes it with multiply-xorshift rounds.
// Reference implementation: https://gist.github.com/tommyettinger/46a874533244883189143505d203312c
// tests/unit/random.test.ts pins its first ten outputs for seed 1 against that reference.
//
// Only 32-bit integer operations (Math.imul, shifts, xor), so every JavaScript engine gives the
// same numbers. Not for cryptography.

import { PracticeError } from "./error.ts";

export interface RandomSource {
  /** The next raw output, a whole number from 0 to 2^32 - 1. */
  nextUint32(): number;
  /** A whole number from min to max, both included, every value equally likely. */
  int(min: number, max: number): number;
  /** One element of a non-empty list, every element equally likely. */
  pick<T>(list: readonly T[]): T;
}

const TWO_POW_32 = 2 ** 32;

/** A seed is a 32-bit whole number: 0 to 2^32 - 1. */
export function isSeed(seed: number): boolean {
  return Number.isInteger(seed) && seed >= 0 && seed < TWO_POW_32;
}

export function createRandom(seed: number): RandomSource {
  if (!isSeed(seed)) {
    throw new PracticeError("seed", `A seed is a whole number from 0 to ${TWO_POW_32 - 1}, not ${seed}`);
  }
  let state = seed | 0;

  const nextUint32 = (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };

  const int = (min: number, max: number): number => {
    if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max || max - min + 1 > TWO_POW_32) {
      throw new PracticeError("range", `No whole number to draw from ${min} to ${max}`);
    }
    const span = max - min + 1;
    // Rejection instead of a plain modulo, so no value is more likely than another.
    const limit = TWO_POW_32 - (TWO_POW_32 % span);
    let value = nextUint32();
    while (value >= limit) value = nextUint32();
    return min + (value % span);
  };

  const pick = <T>(list: readonly T[]): T => {
    if (list.length === 0) throw new PracticeError("range", "Cannot pick from an empty list");
    return list[int(0, list.length - 1)] as T;
  };

  return { nextUint32, int, pick };
}

// Mixed into the seed for the card order, so it does not repeat the first numbers drawn.
const CARD_ORDER_MIX = 0x632be5ab;

/** The seeded order (Fisher-Yates) in which an item shows its `count` cards, as card indices. */
export function cardOrder(count: number, seed: number): number[] {
  const random = createRandom((seed ^ CARD_ORDER_MIX) >>> 0);
  const out = Array.from({ length: count }, (_, i) => i);
  for (let i = out.length - 1; i > 0; i--) {
    const j = random.int(0, i);
    [out[i], out[j]] = [out[j] as number, out[i] as number];
  }
  return out;
}
