import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import {
  ASK_PIECES,
  NORMAL_PAIRS,
  STEEP_PAIRS,
  SPEC,
  claimOptions,
  copyOptions,
  pieceOptions,
  threeOptions,
} from "../../src/play/stories/twice-as-big/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

/** The right one's place as she sees it: NumberChoices shows the options smallest first. */
const placeOf = (opts: readonly number[], right: number): number => [...opts].sort((x, y) => x - y).indexOf(right);

/** Calls `make` 12 times with one seeded source; each list holds `right` once among 3 positive numbers, in 2 places or more. */
function sweep(make: (rand: () => number) => number[], right: number): void {
  const rand = mulberry32(17);
  const places = new Set<number>();
  for (let i = 0; i < 12; i++) {
    const opts = make(rand);
    expect(opts).toHaveLength(3);
    expect(new Set(opts).size).toBe(3);
    expect(opts.filter((x) => x === right)).toHaveLength(1);
    expect(opts.every((x) => x > 0)).toBe(true);
    places.add(placeOf(opts, right));
  }
  expect(places.size).toBeGreaterThanOrEqual(2);
}

describe("twice-as-big", () => {
  it("the claim holds 4 and its place moves", () => sweep(claimOptions, 4));
  it("three times holds 9 and its place moves", () => sweep(threeOptions, 9));

  it("copies: every pair of both bands holds along x down and its place moves", () => {
    for (const [a, d] of [...NORMAL_PAIRS, ...STEEP_PAIRS]) sweep((rand) => copyOptions(a, d, rand), a * d);
  });

  it("pieces: every asked round of both bands holds the total and its place moves", () => {
    for (const band of ["normal", "steep"] as const) {
      for (const n of sample(SPEC, band, 300)) {
        const [a, d] = band === "steep" ? at(STEEP_PAIRS, n.pair) : at(NORMAL_PAIRS, n.pair);
        const rc = n.r * n.c;
        const total = rc * a * d;
        if (total > ASK_PIECES) continue;
        sweep((rand) => pieceOptions(rc, a, d, rand), total);
      }
    }
  });
});
