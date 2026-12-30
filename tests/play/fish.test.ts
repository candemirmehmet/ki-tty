import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import { PRACTICE, canEat, eat, needTotal, open, opening, over, plateTotal, split } from "../../src/play/stories/fish/draws.ts";
import type { Col, Part, Pv } from "../../src/play/stories/fish/draws.ts";
import { sample } from "./sample.ts";

/** Plays a steep round: opens when part a asks, else eats the first edible piece in `order`. */
function play(have: number, want: number, part: Part, order: readonly Col[]): Pv {
  let p = split(have, want, part);
  for (let move = 0, n = 0; move < 500; move++) {
    if (over(p, part)) return p;
    const c = opening(p, part);
    if (c) {
      p = open(p, c, n++);
      continue;
    }
    const col = order.find((x) => canEat(p, x, part));
    if (!col) throw new Error(`stuck at ${have} - ${want}, part ${part}`);
    p = eat(p, col, at(p[col], 0, "column top"), part);
  }
  throw new Error(`no end after 500 moves at ${have} - ${want}, part ${part}`);
}

const ORDERS: readonly (readonly Col[])[] = [
  ["h", "t", "o"],
  ["o", "t", "h"],
];
const need = (p: Pv) => [p.nh, p.nt, p.no];

describe("fish steep rounds", () => {
  it("14 - 123: every piece is eaten, 0 left, 109 missing, in any order", () => {
    for (const order of ORDERS) {
      const p = play(14, 123, "b", order);
      expect(plateTotal(p)).toBe(0);
      expect(needTotal(p)).toBe(109);
      expect(need(p)).toEqual([1, 0, 9]);
    }
  });

  it("19 - 105: 0 left, 86 missing", () => {
    for (const order of ORDERS) {
      const p = play(19, 105, "b", order);
      expect(plateTotal(p)).toBe(0);
      expect(needTotal(p)).toBe(86);
      expect(need(p)).toEqual([0, 8, 6]);
    }
  });

  it("part b never asks for an opening", () => {
    expect(opening(split(14, 123, "b"), "b")).toBeNull();
    const a = split(123, 14, "a");
    expect(opening({ ...a, o: [] }, "a")).toBe("t");
  });

  it("every steep draw: part a leaves have - want, part b empties the plate with have - want missing", () => {
    for (const { have, want } of sample(PRACTICE, "steep", 600)) {
      for (const order of ORDERS) {
        const a = play(have, want, "a", order);
        expect(needTotal(a)).toBe(0);
        expect(plateTotal(a)).toBe(have - want);
        const b = play(want, have, "b", order);
        expect(plateTotal(b)).toBe(0);
        expect(needTotal(b)).toBe(have - want);
      }
    }
  });
});

describe("fish practice draws", () => {
  it("normal: have and want from 2 to 9", () => {
    for (const { have, want } of sample(PRACTICE, "normal", 500)) {
      for (const n of [have, want]) {
        expect(n).toBeGreaterThanOrEqual(2);
        expect(n).toBeLessThanOrEqual(9);
      }
    }
  });

  it("steep: have 101 to 199, want 11 to 99, a bundle must be opened", () => {
    for (const { have, want } of sample(PRACTICE, "steep", 600)) {
      expect(have).toBeGreaterThanOrEqual(101);
      expect(have).toBeLessThanOrEqual(199);
      expect(want).toBeGreaterThanOrEqual(11);
      expect(want).toBeLessThanOrEqual(99);
      expect(have % 10).toBeLessThan(want % 10);
    }
  });
});
