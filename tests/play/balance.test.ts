import { describe, expect, it } from "vitest";
import type { Band, Draw } from "../../src/play/kit/practice.ts";
import { MAIN, PRACTICE, askLine, boxMistakes, boxOptions, cfgOf, mainOptions, mainWrongLine } from "../../src/play/stories/balance/draws.ts";
import type { Cfg, PKey } from "../../src/play/stories/balance/draws.ts";
import { T } from "../../src/play/stories/balance/text.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const BANDS: readonly Band[] = ["normal", "steep"];
const digit = /\d/;

/** Every draw the band can make (the ranges are small). */
function every(band: Band): Draw<PKey>[] {
  const s = PRACTICE[band];
  const out: Draw<PKey>[] = [];
  for (let h = s.h[0]; h <= s.h[1]; h++)
    for (let a = s.a[0]; a <= s.a[1]; a++)
      for (let k = s.k[0]; k <= s.k[1]; k++)
        for (let f = s.f[0]; f <= s.f[1]; f++) if (PRACTICE.where?.({ h, a, k, f }, band) ?? true) out.push({ h, a, k, f });
  return out;
}

/** The three worked examples (Run.tsx EXAMPLES), which ask the same question. */
const EXAMPLE_CFGS: readonly Cfg[] = [
  { lb: 2, li: 0, rb: 0, ri: 10, h: 5, fruit: "apple" },
  { lb: 1, li: 5, rb: 0, ri: 12, h: 7, fruit: "pear" },
  { lb: 2, li: 1, rb: 1, ri: 6, h: 5, fruit: "apple" },
];
const allCfgs = (): Cfg[] => [...EXAMPLE_CFGS, ...BANDS.flatMap((b) => every(b).map(cfgOf))];

/** A scale that balances with h in every box. */
const balances = (c: Cfg): boolean => c.lb * c.h + c.li === c.rb * c.h + c.ri;

describe("balance", () => {
  it("practice draws as before", () => {
    expect(PRACTICE.normal).toEqual({ h: [1, 12], a: [1, 9], k: [0, 0], f: [0, 1] });
    expect(PRACTICE.steep).toEqual({ h: [2, 8], a: [1, 7], k: [1, 2], f: [0, 1] });
    expect(MAIN).toEqual({ lb: 1, li: 3, rb: 0, ri: 7, h: 4, fruit: "apple" });
    expect(cfgOf({ h: 4, a: 3, k: 0, f: 0 })).toEqual({ lb: 1, li: 3, rb: 0, ri: 7, h: 4, fruit: "apple" });
    expect(cfgOf({ h: 5, a: 2, k: 1, f: 1 })).toEqual({ lb: 2, li: 2, rb: 0, ri: 12, h: 5, fruit: "pear" });
    expect(cfgOf({ h: 3, a: 4, k: 2, f: 0 })).toEqual({ lb: 2, li: 4, rb: 1, ri: 7, h: 3, fruit: "apple" });
    for (const band of BANDS) {
      for (const d of sample(PRACTICE, band, 400)) {
        const c = cfgOf(d);
        expect(balances(c)).toBe(true);
        expect(c.ri).toBeLessThanOrEqual(20);
      }
    }
    // The steep band reaches 20 fruit in the right pan (the fit walk seeks it).
    expect(every("steep").some((d) => cfgOf(d).ri === 20)).toBe(true);
  });

  it("box options: 3 distinct, from 1, the hidden number among them, the others her slips or neighbours of h", () => {
    const rand = mulberry32(43);
    for (const c of allCfgs()) {
      const slips = boxMistakes(c);
      for (let i = 0; i < 12; i++) {
        const o = boxOptions(c, rand);
        expect(o).toHaveLength(3);
        expect(new Set(o).size).toBe(3);
        expect(o).toEqual([...o].sort((x, y) => x - y));
        expect(Math.min(...o)).toBeGreaterThanOrEqual(1);
        expect(o).toContain(c.h);
        for (const n of o) if (n !== c.h && !slips.includes(n)) expect(Math.abs(n - c.h), `${JSON.stringify(c)} ${o}`).toBeLessThanOrEqual(3);
      }
    }
  });

  it("box options: the hidden number's place moves, or every other option is a slip she has a line for", () => {
    const rand = mulberry32(7);
    const fixed: string[] = [];
    for (const c of allCfgs()) {
      const places = new Set<number>();
      const seen = new Set<number>();
      for (let i = 0; i < 12; i++) {
        const o = boxOptions(c, rand);
        places.add(o.indexOf(c.h));
        o.forEach((n) => seen.add(n));
      }
      if (places.size >= 2) continue;
      // A draw that cannot move (h = 1, or h = 2 beside 1 fruit): slips only, never a filler.
      for (const n of seen) if (n !== c.h) expect(boxMistakes(c), JSON.stringify(c)).toContain(n);
      fixed.push(`${c.h}+${c.li}`);
    }
    expect(fixed.every((f) => f.startsWith("1+") || f === "2+1")).toBe(true);
  });

  it("main options: 4, the 4 among them, 7 always there, every place of 4 except the last occurs", () => {
    const rand = mulberry32(4);
    const places = new Set<number>();
    for (let i = 0; i < 60; i++) {
      const o = mainOptions(rand);
      expect(o).toHaveLength(4);
      expect(new Set(o).size).toBe(4);
      expect(o).toEqual([...o].sort((x, y) => x - y));
      expect(Math.min(...o)).toBeGreaterThanOrEqual(2);
      expect(o).toContain(MAIN.h);
      expect(o).toContain(MAIN.ri);
      places.add(o.indexOf(MAIN.h));
    }
    expect([...places].sort()).toEqual([0, 1, 2]);
  });

  it("every wrong option has a fitting line", () => {
    // Main scene: 7 and 10 hear their named slip, every other wrong number a line that names no number.
    expect(mainWrongLine(7)).toBe("gentle7");
    expect(mainWrongLine(10)).toBe("gentle10");
    const rand = mulberry32(11);
    for (let i = 0; i < 40; i++) {
      for (const n of mainOptions(rand)) {
        if (n === MAIN.h) continue;
        const key = mainWrongLine(n);
        if (n !== 7 && n !== 10) {
          expect(key).toBe("helpDecide");
          expect(digit.test(T.helpDecide.de) || digit.test(T.helpDecide.tr)).toBe(false);
        }
      }
    }
    // A box slip or filler: the box line again (it names no number), then the count to h on the board.
    for (const shared of [false, true]) {
      const line = T[askLine(shared)];
      expect(digit.test(line.de) || digit.test(line.tr)).toBe(false);
    }
    expect(askLine(true)).toBe("shared");
    expect(askLine(false)).toBe("alone");
  });
});
