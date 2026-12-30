import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import { answerOptions } from "../../src/play/kit/practice.ts";
import { mulberry32 } from "./rng.ts";

describe("answerOptions", () => {
  const rand = mulberry32(3);
  it("holds the right answer, the count, distinct whole numbers within min and max", () => {
    for (let i = 0; i < 500; i++) {
      const right = 1 + Math.floor(rand() * 98);
      const count = at([2, 3, 4] as const, i % 3);
      const o = answerOptions(right, [right + 10, right - 10, right + 1], { count, min: 0, max: 99, rand });
      expect(o).toContain(right);
      expect(o).toHaveLength(count);
      expect(new Set(o).size).toBe(o.length);
      for (const n of o) expect(Number.isInteger(n) && n >= 0 && n <= 99).toBe(true);
      expect(o).toEqual([...o].sort((a, b) => a - b));
    }
  });
  it("uses the mistakes before any filler", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) {
      const o = answerOptions(40, [30, 50, 4], { count: 3, rand });
      expect([[40, 41, 50], [30, 40, 50], [4, 30, 40]].map(String)).toContain(String(o));
      seen.add(String(o));
    }
    expect(seen.size).toBe(3);
  });
  it("skips mistakes that equal the answer, repeat, fall outside the bounds or are not whole", () => {
    for (let i = 0; i < 100; i++) {
      const o = answerOptions(5, [5, 7, 7, -1, 2.5, 99], { count: 3, min: 0, max: 20, rand });
      expect(o).toContain(5);
      for (const bad of [-1, 2.5, 99]) expect(o).not.toContain(bad);
    }
  });
  it("fillers never put the answer in the middle of three in a row", () => {
    for (let i = 0; i < 500; i++) {
      const right = 1 + Math.floor(rand() * 97);
      const o = answerOptions(right, [], { count: i % 2 ? 3 : 4, min: 0, max: 99, rand });
      expect(o.includes(right - 1) && o.includes(right + 1)).toBe(false);
    }
  });
  it("gives fewer options when the bounds allow no more", () => {
    const o = answerOptions(1, [], { count: 3, min: 0, max: 2, rand });
    expect(o).toHaveLength(2);
    expect(o).toContain(1);
  });
  it("widens the bounds to hold the answer", () => {
    expect(answerOptions(12, [], { count: 3, min: 0, max: 10, rand })).toContain(12);
  });
  it("under one key: never three times in one place, no alternation past four, every place used", () => {
    for (const count of [2, 3, 4] as const) {
      const r = mulberry32(count);
      const s = Array.from({ length: 600 }, (_, i) => {
        const right = 20 + (i % 50);
        return answerOptions(right, [right + 10, right - 10], { count, key: `runs-${count}`, rand: r }).indexOf(right);
      });
      for (let i = 2; i < s.length; i++) expect(s[i] === s[i - 1] && s[i] === s[i - 2]).toBe(false);
      for (let i = 4; i < s.length; i++) {
        const alternating = s[i] === s[i - 2] && s[i - 2] === s[i - 4] && s[i - 1] === s[i - 3] && s[i] !== s[i - 1];
        expect(alternating).toBe(false);
      }
      expect(new Set(s).size).toBe(count);
    }
  });
});
