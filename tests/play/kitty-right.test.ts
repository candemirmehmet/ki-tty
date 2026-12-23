import { expect, it } from "vitest";
import { KITTY_RIGHT_P, kittyRight } from "../../src/play/kit/practice.ts";
import { mulberry32 } from "./rng.ts";

// A local fixture, not the live constant: the playtest may change KITTY_RIGHT_P without a test edit (R-A2).
const P = 1 / 3;

it("is right about p of the time", () => {
  const rand = mulberry32(7);
  const n = Array.from({ length: 3000 }, () => kittyRight(P, rand)).filter(Boolean).length;
  expect(n / 3000).toBeGreaterThan(0.3);
  expect(n / 3000).toBeLessThan(0.37);
});
it("uses KITTY_RIGHT_P when p is left out", () => {
  const byDefault = mulberry32(7);
  const byConstant = mulberry32(7);
  for (let i = 0; i < 500; i++) expect(kittyRight(undefined, byDefault)).toBe(kittyRight(KITTY_RIGHT_P, byConstant));
});
it("follows p at the edges", () => {
  expect(kittyRight(0, () => 0)).toBe(false);
  expect(kittyRight(1, () => 0.999)).toBe(true);
});
