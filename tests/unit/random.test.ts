// Task 0004: the one deterministic random source (Mulberry32, seeded with a 32-bit integer).
import { describe, expect, it } from "vitest";
import { createRandom, PracticeError } from "../../src/practice/index.ts";

describe("createRandom", () => {
  it("pins the first ten outputs for seed 1", () => {
    // Computed with the published reference Mulberry32 (see src/practice/random.ts), times 2^32.
    const random = createRandom(1);
    const outputs = Array.from({ length: 10 }, () => random.nextUint32());
    expect(outputs).toEqual([
      2693262067, 11749833, 2265367787, 4213581821, 4159151403, 1207330352, 2632122864, 3095568220,
      1828783984, 4272732017,
    ]);
  });

  it("gives the same sequence for the same seed and a different one for another seed", () => {
    const first = createRandom(42);
    const second = createRandom(42);
    const other = createRandom(43);
    const a = Array.from({ length: 20 }, () => first.nextUint32());
    const b = Array.from({ length: 20 }, () => second.nextUint32());
    const c = Array.from({ length: 20 }, () => other.nextUint32());
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it("accepts every 32-bit seed from 0 to 2^32 - 1", () => {
    expect(() => createRandom(0).nextUint32()).not.toThrow();
    expect(() => createRandom(0xffffffff).nextUint32()).not.toThrow();
  });

  it.each([-1, 2 ** 32, 1.5, Number.NaN, Number.POSITIVE_INFINITY])("refuses the seed %s", (seed) => {
    expect(() => createRandom(seed)).toThrow(PracticeError);
  });

  it("int(min, max) stays in range and reaches every value", () => {
    const random = createRandom(7);
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const n = random.int(2, 12);
      expect(Number.isInteger(n)).toBe(true);
      expect(n).toBeGreaterThanOrEqual(2);
      expect(n).toBeLessThanOrEqual(12);
      seen.add(n);
    }
    expect([...seen].sort((x, y) => x - y)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it("int(n, n) is n, and int refuses a reversed or fractional range", () => {
    const random = createRandom(3);
    expect(random.int(5, 5)).toBe(5);
    expect(() => random.int(6, 5)).toThrow(PracticeError);
    expect(() => random.int(1.5, 5)).toThrow(PracticeError);
  });

  it("pick takes an element of the list and refuses an empty list", () => {
    const random = createRandom(9);
    const list = ["plus", "times", "minus"] as const;
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) seen.add(random.pick(list));
    expect([...seen].sort()).toEqual(["minus", "plus", "times"]);
    expect(() => random.pick([])).toThrow(PracticeError);
  });
});
