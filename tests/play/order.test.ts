import { describe, expect, it } from "vitest";
import { mountOrder } from "../../src/play/kit/practice.ts";
import { mulberry32 } from "./rng.ts";

describe("mountOrder (behind JudgeButtons, SameOrDifferent, WhyChooser)", () => {
  const rand = mulberry32(1);
  it("is a permutation of 0..n-1", () => {
    expect([...mountOrder(rand)(3)].sort()).toEqual([0, 1, 2]);
  });
  it("draws both orders of two over many mounts", () => {
    const seen = new Set(Array.from({ length: 200 }, () => mountOrder(rand)(2).join()));
    expect(seen).toEqual(new Set(["0,1", "1,0"]));
  });
  it("puts each of three first over many mounts", () => {
    const firsts = new Set(Array.from({ length: 300 }, () => mountOrder(rand)(3)[0]));
    expect(firsts).toEqual(new Set([0, 1, 2]));
  });
  it("keeps its order within one mount", () => {
    const order = mountOrder(rand);
    const first = order(3);
    for (let i = 0; i < 50; i++) expect(order(3)).toBe(first);
  });
  it("draws anew when the count changes", () => {
    const order = mountOrder(rand);
    order(2);
    expect(order(3)).toHaveLength(3);
  });
});
