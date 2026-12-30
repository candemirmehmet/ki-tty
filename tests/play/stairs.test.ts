import { describe, expect, it } from "vitest";
import { SPEC, missKind, normalOptions, opaOptions, sumOptions } from "../../src/play/stories/stairs/draws.ts";
import { FIB, OPA, fib } from "../../src/play/stories/stairs/routes.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

/** Every "a + b" the story asks: the five step, normal practice, the row round (cards 7 to 12), the examples. */
const ASKED: readonly { a: number; b: number; key: string }[] = [
  { a: 3, b: 5, key: "stairs:five" },
  ...[3, 4, 5, 6].map((n) => ({ a: fib(n - 2), b: fib(n - 1), key: "stairs:row" })),
  ...[7, 8, 9, 10, 11, 12].map((n) => ({ a: fib(n - 2), b: fib(n - 1), key: "stairs:row" })),
  ...[
    [5, 8],
    [8, 13],
    [13, 21],
  ].map(([a = 0, b = 0]) => ({ a, b, key: "stairs:ex" })),
];

describe("stairs: draws and number options", () => {
  it("draws as before", () => {
    expect(SPEC.normal).toEqual({ n: [3, 6], opa: [0, 0] });
    expect(SPEC.steep).toEqual({ n: [4, 12], opa: [0, 1] });
    const normal = new Set<number>();
    for (const d of sample(SPEC, "normal", 300)) {
      expect(d.opa).toBe(0);
      normal.add(d.n);
    }
    expect([...normal].sort((p, q) => p - q)).toEqual([3, 4, 5, 6]);
    const opa = new Set<number>();
    const row = new Set<number>();
    for (const d of sample(SPEC, "steep", 600)) (d.opa === 1 ? opa : row).add(d.n);
    expect([...opa].sort((p, q) => p - q)).toEqual([4, 5, 6]);
    expect([...row].sort((p, q) => p - q)).toEqual([7, 8, 9, 10, 11, 12]);
  });

  it("sum options: 3, the sum among them, b + 1 and 2b offered, its place moves", () => {
    const rand = mulberry32(50);
    for (const { a, b, key } of ASKED) {
      const right = a + b;
      const places = new Set<number>();
      const seen = new Set<number>();
      for (let i = 0; i < 24; i++) {
        const o = sumOptions(a, b, key, rand);
        expect(o).toHaveLength(3);
        expect(new Set(o).size).toBe(3);
        expect(o).toEqual([...o].sort((p, q) => p - q));
        expect(o).toContain(right);
        expect(Math.min(...o)).toBeGreaterThanOrEqual(1);
        places.add(o.indexOf(right));
        o.forEach((x) => seen.add(x));
      }
      expect(places.size, `${a} + ${b}`).toBeGreaterThanOrEqual(2);
      for (const slip of [b + 1, 2 * b].filter((x) => x !== right)) expect(seen, `${a} + ${b}: ${slip}`).toContain(slip);
    }
    for (let n = 3; n <= 6; n++) {
      const o = normalOptions(n, rand);
      expect(o).toContain(FIB[n]);
      expect(o).toHaveLength(3);
    }
  });

  it("every wrong sum option has a line", () => {
    const rand = mulberry32(7);
    for (const { a, b, key } of ASKED) {
      for (let i = 0; i < 24; i++) {
        for (const x of sumOptions(a, b, key, rand).filter((y) => y !== a + b)) {
          const kind = missKind(x, b);
          expect(["plusOne", "double", "addTwo"]).toContain(kind);
          if (x === b + 1) expect(kind).toBe("plusOne");
          else if (x === 2 * b) expect(kind).toBe("double");
          else expect(kind).toBe("addTwo");
        }
      }
    }
    // 1 + 2: the slip b + 1 is the sum itself, so neighbours fill and each gets "add the last two".
    expect(missKind(2, 2)).toBe("addTwo");
    expect(missKind(5, 2)).toBe("addTwo");
  });

  it("Opa's options hold OPA[n]", () => {
    const rand = mulberry32(3);
    for (let n = 4; n <= 6; n++) {
      for (let i = 0; i < 20; i++) {
        const o = opaOptions(n, rand);
        expect(o).toContain(OPA[n]);
        expect(o).toContain(FIB[n]);
        expect(o).toHaveLength(3);
        expect(new Set(o).size).toBe(3);
        expect(o).toEqual([...o].sort((p, q) => p - q));
        expect(Math.min(...o)).toBeGreaterThan(0);
      }
    }
  });
});
