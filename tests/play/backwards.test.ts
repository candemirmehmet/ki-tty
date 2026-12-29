import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import type { Band } from "../../src/play/kit/practice.ts";
import { calcOptions, calcReply, moved, predictOptions, rightDir } from "../../src/play/stories/backwards/chain.ts";
import type { Ev } from "../../src/play/stories/backwards/chain.ts";
import { SPEC, chainOf } from "../../src/play/stories/backwards/draws.ts";
import { T } from "../../src/play/stories/backwards/text.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

/** One steep value question: the event on card j and the value right of it. */
interface Q {
  readonly ev: Ev;
  readonly after: number;
  readonly v: number;
}

/** Every value question that sampled steep rounds ask, once each. */
function steepQuestions(n: number): Q[] {
  const seen = new Map<string, Q>();
  for (const d of sample(SPEC, "steep", n)) {
    const c = chainOf(d);
    c.events.forEach((ev, j) => {
      const after = at(c.values, j + 1);
      seen.set(`${ev.op}:${ev.n}:${after}`, { ev, after, v: at(c.values, j) });
    });
  }
  return [...seen.values()];
}

describe("backwards", () => {
  it("draws as before", () => {
    expect(SPEC.normal).toEqual({ set: [0, 3], len: [2, 3], st: [5, 30], a0: [2, 12], a1: [2, 12], a2: [2, 12], a3: [2, 12], o0: [0, 1], o1: [0, 1], o2: [0, 1], o3: [0, 1], d: [-1, -1], w: [0, 3] });
    expect(SPEC.steep).toEqual({ set: [0, 3], len: [4, 4], st: [10, 60], a0: [2, 30], a1: [2, 30], a2: [2, 30], a3: [2, 30], o0: [0, 1], o1: [0, 1], o2: [0, 1], o3: [0, 1], d: [0, 3], w: [0, 3] });
    // Mama's purse: Mama takes, a giver adds; the doubler of the purse is Opa.
    const c = chainOf({ set: 1, len: 4, st: 20, a0: 5, a1: 7, a2: 0, a3: 4, o0: 0, o1: 1, o2: 0, o3: 0, d: 2, w: 1 });
    expect(c.values).toEqual([20, 15, 22, 44, 40]);
    expect(c.events.map((e) => `${e.op}${e.n}${e.who}`)).toEqual(["take5mama", "add7babaanne", "double2dede", "take4mama"]);
    for (const band of ["normal", "steep"] as readonly Band[]) {
      const steep = band === "steep";
      for (const d of sample(SPEC, band, 300)) {
        const ch = chainOf(d);
        expect(ch.events).toHaveLength(steep ? 4 : d.len);
        for (const v of ch.values) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(steep ? 100 : 40);
        }
        const ops = ch.events.map((e) => e.op);
        expect(ops).toContain("take");
        expect(ops).toContain("add");
        expect(ops.includes("double")).toBe(steep);
        expect(predictOptions(ch, steep)).toHaveLength(4);
      }
    }
  });

  it("calc options: 4, the value among them, from 0 to 100, its place moves", () => {
    const qs = steepQuestions(300);
    expect(qs.length).toBeGreaterThan(200);
    const rand = mulberry32(44);
    let swept = 0;
    for (const q of qs) {
      expect(q.v).toBe(moved(q.ev, q.after, rightDir(q.ev.op)));
      const places = new Set<number>();
      for (let i = 0; i < 12; i++) {
        const o = calcOptions(q.ev, q.after, rand);
        expect(o).toHaveLength(4);
        expect(o).toContain(q.v);
        expect(new Set(o).size).toBe(4);
        for (const n of o) {
          expect(Number.isInteger(n)).toBe(true);
          expect(n).toBeGreaterThanOrEqual(0);
          expect(n).toBeLessThanOrEqual(100);
        }
        places.add([...o].sort((a, b) => a - b).indexOf(q.v));
      }
      // At 0 and 100 every other number lies on one side, so no option set can move the value (report: Choices).
      if (q.v === 0 || q.v === 100) continue;
      expect(places.size, `${q.ev.op} ${q.ev.n} after ${q.after}`).toBeGreaterThanOrEqual(2);
      swept++;
    }
    expect(swept).toBeGreaterThan(200);
  }, 20000);

  it("every wrong calc option has a fitting line", () => {
    // pCalcAgain names no number, so it fits her slips (the other direction, off by ten) and every filler alike.
    for (const lang of ["de", "tr"] as const) expect(T.pCalcAgain[lang]).not.toMatch(/\d/);
    const rand = mulberry32(4);
    for (const q of steepQuestions(600)) {
      const other = moved(q.ev, q.after, rightDir(q.ev.op) === "in" ? "out" : "in");
      const o = calcOptions(q.ev, q.after, rand);
      // Her likeliest slip comes first on its side; the kit drops it only when the drawn place leaves that side empty.
      const at = o.indexOf(q.v);
      const room = other < q.v ? at > 0 : at < o.length - 1;
      if (Number.isInteger(other) && other >= 0 && other <= 100 && other !== q.v && room) expect(o).toContain(other);
      expect(calcReply(q.v, q.v)).toBe("arrive");
      for (const n of o) if (n !== q.v) expect(calcReply(n, q.v)).toBe("pCalcAgain");
    }
  });
});
