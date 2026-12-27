import { describe, expect, it } from "vitest";
import { countBlockFit, countUnitFit, patternFit, ruleAt } from "../../src/play/kit/pattern-board.tsx";

describe("ruleAt", () => {
  it("repeat: place 20 of blau, gelb, rot is gelb", () => {
    expect(ruleAt({ kind: "repeat", core: ["blau", "gelb", "rot"] }, 20)).toBe("gelb");
  });

  it("add: start 2, jump 5, wagon 20 is 97", () => {
    expect(ruleAt({ kind: "add", start: 2, jump: 5 }, 20)).toBe(97);
  });

  it("add: start 150, jump minus 7, wagon 3 is 136", () => {
    expect(ruleAt({ kind: "add", start: 150, jump: -7 }, 3)).toBe(136);
  });

  it("repeat: place 1 is the first of the core, a place below 1 wraps backwards", () => {
    const rule = { kind: "repeat", core: ["a", "b", "c", "d"] } as const;
    expect(ruleAt(rule, 1)).toBe("a");
    expect(ruleAt(rule, 4)).toBe("d");
    expect(ruleAt(rule, 5)).toBe("a");
    expect(ruleAt(rule, 0)).toBe("d");
  });
});

describe("patternFit", () => {
  it("12 places with the basket: 64 at 1024 x 768 (660 px), basket 64 below 800 px, 80 above", () => {
    const cover = (w: number) => (w < 800 ? 64 : 80);
    expect(patternFit(660, 12, { max: 64, min: 12, cover })).toEqual({ pitch: 48, leadW: 0, coverW: 64 });
    expect(patternFit(900, 12, { max: 64, min: 12, cover }).coverW).toBe(80);
  });

  it("6 wagons, engine 64 and tunnel 96: the same pitch as width minus slack, engine and tunnel over 6", () => {
    const f = patternFit(644, 6, { max: 104, min: 48, lead: 64, cover: (w) => (w < 800 ? 96 : 120) });
    expect(f.pitch).toBe(Math.floor((644 - 16 - 64 - 96) / 6));
    expect(f.leadW).toBe(64);
  });

  it("never below min", () => {
    expect(patternFit(100, 12, { max: 64, min: 12 }).pitch).toBe(12);
  });
});

describe("count strip fits", () => {
  it("blocks: a block holds the core at up to 30 px a bead, and the beads at most 18 px", () => {
    expect(countBlockFit(644, 3, 4)).toEqual({ block: 90, unit: 18 });
    const many = countBlockFit(644, 3, 40);
    expect(many.block).toBe(Math.max(16, Math.floor(628 / 40) - 2));
    expect(many.unit).toBeGreaterThanOrEqual(5);
  });

  it("units: 20 small wagons are 30 px at 1024 x 768 and 39 px at 1280 x 800", () => {
    expect(countUnitFit(644, 20)).toBe(30);
    expect(countUnitFit(900, 20)).toBe(39);
  });
});
