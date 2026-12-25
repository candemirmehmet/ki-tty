import { describe, expect, it } from "vitest";
import { keyOf, nextTask, stopLines } from "../../src/play/stories/fractions/draws.ts";
import type { Task } from "../../src/play/stories/fractions/draws.ts";
import { mulberry32 } from "./rng.ts";

const run = (band: "normal" | "steep", n: number, seed = 7): Task[] => {
  const rand = mulberry32(seed);
  const out: Task[] = [];
  for (let i = 0; i < n; i++) out.push(nextTask(band, out[i - 1] ?? null, rand));
  return out;
};

describe("fractions practice", () => {
  it("normal: two different fractions of halves, thirds or quarters", () => {
    for (const t of run("normal", 600)) {
      expect(t.kind).toBe("compare");
      if (t.kind !== "compare") continue;
      expect([2, 3, 4]).toContain(t.b);
      expect([2, 3, 4]).toContain(t.d);
      expect(t.a).toBeLessThan(t.b);
      expect(t.c).toBeLessThan(t.d);
      expect(`${t.a}/${t.b}`).not.toBe(`${t.c}/${t.d}`);
    }
  });

  it("steep: equal partners in sixths or eighths and compare rounds with a sixth or eighth, each at least 200 of 600", () => {
    const ts = run("steep", 600);
    const eq = ts.filter((t) => t.kind === "equal");
    expect(eq.length).toBeGreaterThanOrEqual(200);
    expect(ts.length - eq.length).toBeGreaterThanOrEqual(200);
    for (const t of ts) {
      if (t.kind === "equal") {
        expect([6, 8]).toContain(t.d);
        expect((t.a * t.d) % t.b).toBe(0);
      } else expect(t.b >= 6 || t.d >= 6).toBe(true);
    }
  });

  it("never the same task twice in a row", () => {
    for (const band of ["normal", "steep"] as const) {
      for (const seed of [1, 2, 3]) {
        const ts = run(band, 600, seed);
        for (let i = 1; i < ts.length; i++) expect(keyOf(ts[i]!)).not.toBe(keyOf(ts[i - 1]!));
      }
    }
  });

  it("equal rounds: the stop line is over the top strip, over the bottom strip only once she coloured past it", () => {
    const t: Task = { kind: "equal", a: 1, b: 2, d: 6 };
    expect(stopLines(t, 0, { past: false, missed: false })).toEqual([0.5]);
    expect(stopLines(t, 1, { past: false, missed: false })).toEqual([]);
    expect(stopLines(t, 1, { past: true, missed: false })).toEqual([0.5]);
  });

  it("compare rounds: no line until a wrong verdict, then both ends on both strips", () => {
    const t: Task = { kind: "compare", a: 2, b: 3, c: 3, d: 4 };
    expect(stopLines(t, 0, { past: false, missed: false })).toEqual([]);
    expect(stopLines(t, 1, { past: false, missed: false })).toEqual([]);
    expect(stopLines(t, 0, { past: false, missed: true })).toEqual([2 / 3, 3 / 4]);
    expect(stopLines(t, 1, { past: false, missed: true })).toEqual([2 / 3, 3 / 4]);
  });
});
