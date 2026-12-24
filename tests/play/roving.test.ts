import { describe, expect, it } from "vitest";
import { rovingNext } from "../../src/play/kit/roving.ts";

describe("rovingNext", () => {
  it("line: steps, clamps, Home and End, Up and Down do nothing", () => {
    const o = { count: 21 };
    expect(rovingNext(5, "ArrowRight", o)).toBe(6);
    expect(rovingNext(0, "ArrowLeft", o)).toBe(0);
    expect(rovingNext(20, "ArrowRight", o)).toBe(20);
    expect(rovingNext(7, "Home", o)).toBe(0);
    expect(rovingNext(7, "End", o)).toBe(20);
    expect(rovingNext(7, "ArrowUp", o)).toBeNull();
    expect(rovingNext(7, "a", o)).toBeNull();
  });
  it("board: reading order across a line end, lines by cols, Home and End per line", () => {
    const o = { count: 100, cols: 10 };
    expect(rovingNext(9, "ArrowRight", o)).toBe(10);
    expect(rovingNext(10, "ArrowLeft", o)).toBe(9);
    expect(rovingNext(13, "ArrowDown", o)).toBe(23);
    expect(rovingNext(93, "ArrowDown", o)).toBe(93);
    expect(rovingNext(3, "ArrowUp", o)).toBe(3);
    expect(rovingNext(13, "Home", o)).toBe(10);
    expect(rovingNext(13, "End", o)).toBe(19);
    expect(rovingNext(99, "ArrowRight", o)).toBe(99);
  });
  it("board with a short last line: Down stays, End stops at the last one", () => {
    const o = { count: 25, cols: 10 };
    expect(rovingNext(17, "ArrowDown", o)).toBe(17);
    expect(rovingNext(14, "ArrowDown", o)).toBe(24);
    expect(rovingNext(21, "End", o)).toBe(24);
    expect(rovingNext(21, "Home", o)).toBe(20);
  });
  it("nothing to move over: null", () => {
    expect(rovingNext(0, "ArrowRight", { count: 0 })).toBeNull();
  });
});
