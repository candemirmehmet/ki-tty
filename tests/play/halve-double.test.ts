import { describe, expect, it } from "vitest";
import {
  SPEC,
  lenShown,
  missKind,
  newSlotCycle,
  productOptions,
  roundOf,
  rowsShown,
  slotFor,
} from "../../src/play/stories/halve-double/draws.ts";
import type { HdRound } from "../../src/play/stories/halve-double/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const all = (band: "normal" | "steep"): HdRound[] => {
  const out: HdRound[] = [];
  for (let i = SPEC[band].i[0]; i <= SPEC[band].i[1]; i++) out.push(roundOf(i, band));
  return out;
};

describe("halve-double", () => {
  it("every normal round halves: rows even and at least 4", () => {
    for (const t of all("normal")) {
      expect(t.r % 2).toBe(0);
      expect(t.r).toBeGreaterThanOrEqual(4);
      expect(rowsShown(t)).toBe(true);
    }
  });

  it("normal holds 4 x 35, 4 x 45 and 6 x 35 instead of the 2-row breads", () => {
    const n = all("normal");
    expect(n).toHaveLength(14);
    for (const [r, L] of [[4, 35], [4, 45], [6, 35]]) expect(n.some((t) => t.kind === "bread" && t.r === r && t.L === L)).toBe(true);
    expect(n.some((t) => t.r === 2)).toBe(false);
    // The new trays offer the odd length handle beside the even row handle: a real choice of handle.
    for (const t of n.filter((x) => x.L === 35 || x.L === 45)) expect(lenShown(t)).toBe(true);
  });

  it("draws stay in the lists, both bands", () => {
    for (const band of ["normal", "steep"] as const) {
      for (const d of sample(SPEC, band, 500)) expect(() => roundOf(d.i, band)).not.toThrow();
      expect(() => roundOf(SPEC[band].i[1] + 1, band)).toThrow();
      // Every practice round starts with a handle, so pSceneNoHandle and the numbers-at-once board never come up.
      for (const t of all(band)) expect(rowsShown(t)).toBe(true);
    }
  });

  it("product options: 3 distinct positive, the product among them, at most 1000", () => {
    const rand = mulberry32(35);
    for (const band of ["normal", "steep"] as const)
      for (const t of all(band))
        for (const slot of [0, 1, 2] as const)
          for (let k = 0; k < 12; k++) {
            const ab = t.r * t.L;
            const o = productOptions(ab, slot, rand);
            expect(o).toHaveLength(3);
            expect(new Set(o).size).toBe(3);
            expect(o).toContain(ab);
            expect(Math.min(...o)).toBeGreaterThan(0);
            expect(Math.max(...o)).toBeLessThanOrEqual(1000);
            expect(o.indexOf(ab)).toBe(slot);
          }
  });

  it("every wrong product option has a line", () => {
    const rand = mulberry32(36);
    for (const band of ["normal", "steep"] as const)
      for (const t of all(band))
        for (const slot of [0, 1, 2] as const)
          for (let k = 0; k < 12; k++) {
            const ab = t.r * t.L;
            for (const x of productOptions(ab, slot, rand).filter((v) => v !== ab)) {
              const m = missKind(x, ab);
              const named = { quarter: ab / 4, half: ab / 2, double: 2 * ab } as const;
              if (m === "near") expect([ab - 10, ab + 10, ab + 100]).toContain(x);
              else expect(x).toBe(named[m]);
            }
          }
  });

  it("the slot cycle: each place once in three rounds, never twice in a row, kept per round", () => {
    const rand = mulberry32(37);
    const cycle = newSlotCycle();
    const slots = Array.from({ length: 30 }, (_, i) => slotFor(cycle, i + 1, rand));
    for (let i = 0; i < 30; i += 3) expect([...slots.slice(i, i + 3)].sort()).toEqual([0, 1, 2]);
    for (let i = 1; i < 30; i++) expect(slots[i]).not.toBe(slots[i - 1]);
    expect(slotFor(cycle, 5, rand)).toBe(slots[4]);
  });
});
