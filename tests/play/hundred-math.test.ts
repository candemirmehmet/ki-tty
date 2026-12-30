import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import { cellOf, columnOf, lineOf, multiplesOf, numberAt, openThroughLineOf } from "../../src/play/kit/hundred-math.ts";

describe("hundred board math", () => {
  it("cellOf and numberAt: 1 top left, 100 bottom right; with start 0, 0 to 99", () => {
    expect(cellOf(1)).toEqual({ r: 0, c: 0 });
    expect(cellOf(100)).toEqual({ r: 9, c: 9 });
    expect(cellOf(14)).toEqual({ r: 1, c: 3 });
    expect(cellOf(0, 0)).toEqual({ r: 0, c: 0 });
    expect(cellOf(99, 0)).toEqual({ r: 9, c: 9 });
    for (let n = 1; n <= 100; n++) {
      const { r, c } = cellOf(n);
      expect(numberAt(r, c)).toBe(n);
    }
    for (let n = 0; n <= 99; n++) {
      const { r, c } = cellOf(n, 0);
      expect(numberAt(r, c, 0)).toBe(n);
    }
  });

  it("the facts of P01: columns of the 2, 5 and 10 row, the slant of the 9 row, the 4 row inside the 2 row", () => {
    expect(multiplesOf(4)).toHaveLength(25);
    expect(columnOf(1)).toEqual([2, 12, 22, 32, 42, 52, 62, 72, 82, 92]);
    expect(new Set(multiplesOf(2))).toEqual(new Set([1, 3, 5, 7, 9].flatMap((c) => columnOf(c))));
    expect(new Set(multiplesOf(5))).toEqual(new Set([4, 9].flatMap((c) => columnOf(c))));
    expect(multiplesOf(10)).toEqual(columnOf(9));
    const nine = multiplesOf(9, 81).map((n) => cellOf(n));
    nine.slice(1).forEach((p, i) => expect(p).toEqual({ r: at(nine, i).r + 1, c: at(nine, i).c - 1 }));
    expect(cellOf(90)).toEqual({ r: 8, c: 9 });
    expect(multiplesOf(4).every((n) => n % 2 === 0)).toBe(true);
    expect(multiplesOf(4)).not.toContain(14);
    expect(cellOf(14)).toEqual({ r: cellOf(7).r + 1, c: cellOf(7).c - 3 });
    expect(cellOf(28).r).toBe(cellOf(21).r);
  });

  it("openThroughLineOf and lineOf", () => {
    expect(openThroughLineOf(36)(40)).toBe(true);
    expect(openThroughLineOf(36)(41)).toBe(false);
    expect(lineOf(1)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    expect(lineOf(0, 0)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(openThroughLineOf(9, 0)(9)).toBe(true);
    expect(openThroughLineOf(9, 0)(10)).toBe(false);
  });

  it("multiplesOf stops at the board's last number, or at max", () => {
    expect(multiplesOf(7).at(-1)).toBe(98);
    expect(multiplesOf(9, 45)).toEqual([9, 18, 27, 36, 45]);
    expect(multiplesOf(10, 99, 0).at(-1)).toBe(90);
  });

  it("numbers and cells off the board throw a RangeError", () => {
    expect(() => cellOf(0)).toThrow(RangeError);
    expect(() => cellOf(101)).toThrow(RangeError);
    expect(() => cellOf(100, 0)).toThrow(RangeError);
    expect(() => cellOf(1.5)).toThrow(RangeError);
    expect(() => numberAt(10, 0)).toThrow(RangeError);
    expect(() => columnOf(10)).toThrow(RangeError);
    expect(() => multiplesOf(0)).toThrow(RangeError);
  });
});
