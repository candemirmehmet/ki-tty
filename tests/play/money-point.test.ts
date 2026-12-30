import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import { fewestPieces, pieceKey, stacksOf, stacksTotal } from "../../src/play/kit/money-math.ts";
import type { MoneyPiece } from "../../src/play/kit/money-math.ts";
import { EMPTY_BOWLS, SMALL, bowlNumbers, bowlsFor, swapAll, swapOnce, tidyFranken } from "../../src/play/stories/money-point/counter.ts";
import type { Bowls } from "../../src/play/stories/money-point/counter.ts";
import {
  BASKET,
  CLAIM,
  EX1,
  FEWEST,
  FORMS,
  KASSE,
  PAIR,
  PAIRS,
  PAY,
  PIGGY,
  PLATES,
  PURSE,
  basketOptions,
  basketPrices,
  claimTrue,
  ex1Options,
  ex2Options,
  newRound,
  piggyAmount,
  piggyOptions,
  relang,
  tenOptions,
} from "../../src/play/stories/money-point/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const coins = (...keys: string[]) => Object.fromEntries(keys.map((k) => [k, keys.filter((x) => x === k).length]));
const sum = (list: readonly MoneyPiece[]) => list.reduce((s, p) => s + p.value, 0);

/** Every way (as sorted value lists) to take pieces from a purse so they add up to `amount`. */
function ways(purse: readonly { piece: MoneyPiece; n: number }[], amount: number): number[][] {
  const flat = purse.flatMap(({ piece, n }) => Array.from({ length: n }, () => piece.value));
  const found = new Set<string>();
  for (let mask = 1; mask < 1 << flat.length; mask++) {
    const pick = flat.filter((_, i) => mask & (1 << i));
    if (pick.reduce((a, b) => a + b, 0) === amount) found.add(JSON.stringify([...pick].sort((a, b) => b - a)));
  }
  return [...found].map((s) => JSON.parse(s) as number[]);
}

/** The places (0, 1, 2) the right answer took over `n` calls. */
function places(make: (rand: () => number) => number[], right: number, n = 12): Set<number> {
  const rand = mulberry32(7);
  const at = new Set<number>();
  for (let i = 0; i < n; i++) {
    const o = make(rand);
    expect(o).toContain(right);
    at.add([...o].sort((a, b) => a - b).indexOf(right));
  }
  return at;
}

describe("money-point counter: the swap", () => {
  it("ten Zehnräppler become one Franken", () => {
    expect(swapOnce({ franken: {}, rappen: { c10: 10 } }, "de")).toEqual({ franken: { c100: 1 }, rappen: {} });
  });
  it("130 Rappen: one Franken in, the rest back as the fewest coins", () => {
    expect(swapOnce({ franken: {}, rappen: coins("c50", "c50", "c20", "c10") }, "de")).toEqual({ franken: { c100: 1 }, rappen: { c20: 1, c10: 1 } });
  });
  it("110 Rappen with no exact 100 swaps too (teacher B01-M2)", () => {
    expect(swapOnce({ franken: {}, rappen: coins("c50", "c20", "c20", "c20") }, "de")).toEqual({ franken: { c100: 1 }, rappen: { c10: 1 } });
  });
  it("below 100 nothing swaps", () => {
    expect(swapOnce({ franken: { c200: 1 }, rappen: coins("c50", "c20", "c20") }, "de")).toBeNull();
  });
  it("Turkish 125 kuruş", () => {
    expect(swapOnce({ franken: {}, rappen: coins("c50", "c50", "c25") }, "tr")).toEqual({ franken: { c100: 1 }, rappen: { c25: 1 } });
  });
  it("705 Rappen: seven Franken and 5 Rappen, tidied to 5 and 2 Franken", () => {
    const all = swapAll({ franken: {}, rappen: { c50: 14, c5: 1 } }, "de");
    expect(stacksTotal(all.franken)).toBe(700);
    expect(all.rappen).toEqual({ c5: 1 });
    expect(tidyFranken(all, "de").franken).toEqual({ c500: 1, c200: 1 });
  });
});

describe("money-point counter: a kept round laid again (bowlsFor, B2)", () => {
  it("3.50 Franken: the whole Franken left, the Rappen right", () => {
    const b = bowlsFor(350, "de");
    expect(stacksTotal(b.franken)).toBe(300);
    expect(stacksTotal(b.rappen)).toBe(50);
    expect(bowlNumbers(b)).toEqual({ major: 3, minor: 50 });
  });
  it("every amount lies as the seller would leave it after her laying: swapped and tidied", () => {
    for (const [lang, step, max] of [["de", 5, 995], ["tr", 25, 4975]] as const) {
      for (let a = step; a <= max; a += step) {
        const b = bowlsFor(a, lang);
        expect(stacksTotal(b.franken) + stacksTotal(b.rappen), `${lang} ${a}`).toBe(a);
        expect(stacksTotal(b.rappen), `${lang} ${a} Rappen under one Franken`).toBeLessThan(100);
        const seller = tidyFranken(swapAll({ franken: {}, rappen: stacksOf(fewestPieces(a, SMALL[lang])) }, lang), lang);
        expect(b, `${lang} ${a}`).toEqual(seller);
      }
    }
  });
  it("nothing lies for 0", () => {
    expect(bowlsFor(0, "de")).toEqual(EMPTY_BOWLS);
  });
});

describe("money-point scene money", () => {
  it("the purse lays the tag in more than one way", () => {
    const de = ways(PURSE.de, 150);
    expect(de).toContainEqual([100, 50]);
    expect(de).toContainEqual([100, 20, 20, 10]);
    expect(ways(PURSE.tr, 1750).length).toBeGreaterThan(0);
  });
  it("step 4 plates", () => {
    expect(PLATES.de.map((p) => sum(p.pieces))).toEqual([250, 205, 220]);
    expect(PLATES.tr.map((p) => sum(p.pieces))).toEqual([2250, 2205, 2225]);
  });
  it("example 1 plates add up with a carry", () => {
    expect(EX1.de.map((p) => sum(p.pieces))).toEqual([150, 80]);
    expect(EX1.tr.map((p) => sum(p.pieces))).toEqual([2750, 3275]);
  });
});

describe("money-point practice draws", () => {
  it("pay DE: 110 to 990 in steps of 10, never whole Franken, payable from the Kasse", () => {
    for (const { amount } of sample(PAY.de, "normal", 500)) {
      expect(amount).toBeGreaterThanOrEqual(110);
      expect(amount).toBeLessThanOrEqual(990);
      expect(amount % 10).toBe(0);
      expect(amount % 100).not.toBe(0);
      expect(sum(fewestPieces(amount, KASSE.pay.de))).toBe(amount);
    }
  });
  it("pay TR: 1025 to 4975 in steps of 25, never whole lira, payable from the Kasse", () => {
    for (const { amount } of sample(PAY.tr, "normal", 500)) {
      expect(amount).toBeGreaterThanOrEqual(1025);
      expect(amount).toBeLessThanOrEqual(4975);
      expect(amount % 25).toBe(0);
      expect(amount % 100).not.toBe(0);
      expect(sum(fewestPieces(amount, KASSE.pay.tr))).toBe(amount);
    }
  });
  it("the claim truth table", () => {
    expect(claimTrue("a.5", 50)).toBe(true);
    expect(claimTrue("a.50", 50)).toBe(true);
    expect(claimTrue("a.05", 5)).toBe(true);
    expect(claimTrue("a.5", 5)).toBe(false);
    expect(claimTrue("a.50", 5)).toBe(false);
    expect(claimTrue("a.05", 50)).toBe(false);
  });
  it("claim draws: Franken 1 to 9, lira 10 to 30, every sign payable from the claim Kasse", () => {
    for (const lang of ["de", "tr"] as const) {
      const [lo, hi] = lang === "de" ? [1, 9] : [10, 30];
      for (const n of sample(CLAIM[lang], "normal", 300)) {
        expect(n.a).toBeGreaterThanOrEqual(lo);
        expect(n.a).toBeLessThanOrEqual(hi);
        const form = FORMS[n.f];
        const value = n.a * 100 + (form === "a.05" ? 5 : 50);
        expect(sum(fewestPieces(value, KASSE.claim[lang]))).toBe(value);
      }
    }
  });
  it("a claim round keeps the truth it drew", () => {
    for (let i = 0; i < 200; i++) {
      const truth = i % 2 === 0;
      const r = newRound("normal", "de", { claim: true, truth });
      if (r.draws.kind !== "claim") throw new Error("claim round expected");
      expect(claimTrue(r.draws.form, r.draws.card)).toBe(truth);
      expect(r.draws.a.de).toBeGreaterThanOrEqual(1);
      expect(r.draws.a.tr).toBeGreaterThanOrEqual(10);
    }
  });
  it("basket DE: 55 to 495 in steps of 5, a carry every round, at most 995", () => {
    for (const n of sample(BASKET.de, "steep", 500)) {
      const { x, y } = basketPrices(n, "de");
      for (const v of [x, y]) {
        expect(v).toBeGreaterThanOrEqual(55);
        expect(v).toBeLessThanOrEqual(495);
        expect(v % 5).toBe(0);
        expect(v % 100).not.toBe(0);
      }
      expect((x % 100) + (y % 100)).toBeGreaterThanOrEqual(100);
      expect(x + y).toBeLessThanOrEqual(995);
    }
  });
  it("basket TR: 525 to 2475 in steps of 25, a carry every round, at most 4975", () => {
    for (const n of sample(BASKET.tr, "steep", 500)) {
      const { x, y } = basketPrices(n, "tr");
      for (const v of [x, y]) {
        expect(v).toBeGreaterThanOrEqual(525);
        expect(v).toBeLessThanOrEqual(2475);
        expect(v % 25).toBe(0);
        expect(v % 100).not.toBe(0);
      }
      expect((x % 100) + (y % 100)).toBeGreaterThanOrEqual(100);
      expect(x + y).toBeLessThanOrEqual(4975);
    }
  });
  it("basket options hold the total and one Franken off", () => {
    const rand = mulberry32(3);
    for (let i = 0; i < 50; i++) {
      const o = basketOptions(280, 145, "de", rand);
      expect(o).toContain(425);
      expect(o.includes(325) || o.includes(525)).toBe(true);
    }
  });
  it("pair: three forms, only (a.5, a.50) is the same; DE 2 to 9, TR 5 to 40", () => {
    expect(PAIRS).toHaveLength(3);
    expect(PAIRS.filter((p) => p.same).map((p) => p.forms)).toEqual([["a.5", "a.50"]]);
    for (const n of sample(PAIR.de, "steep", 300)) {
      expect(n.a).toBeGreaterThanOrEqual(2);
      expect(n.a).toBeLessThanOrEqual(9);
    }
    for (const n of sample(PAIR.tr, "steep", 300)) {
      expect(n.a).toBeGreaterThanOrEqual(5);
      expect(n.a).toBeLessThanOrEqual(40);
    }
  });
  it("piggy options: two Franken, both Rappen forms, the right tag's place in that shape drawn evenly", () => {
    const rand = mulberry32(11);
    const franken = (v: number) => Math.floor(v / 100);
    const rappen = (v: number) => v % 100;
    for (const amount of [105, 150, 205, 250, 905, 950, 2305, 4050]) {
      // 0: shares Franken with one tag and Rappen with the other; 1: shares only Franken; 2: shares only Rappen.
      const placeCount = [0, 0, 0];
      for (let i = 0; i < 600; i++) {
        const o = piggyOptions(amount, rand);
        expect(o).toHaveLength(3);
        expect(o).toContain(amount);
        expect(new Set(o.map(franken)).size).toBe(2);
        expect(new Set(o.map(rappen))).toEqual(new Set([5, 50]));
        for (const v of o) {
          expect(Math.abs(franken(v) - franken(amount))).toBeLessThanOrEqual(1);
          expect(franken(v)).toBeGreaterThanOrEqual(1);
        }
        const rest = o.filter((v) => v !== amount);
        const f = rest.some((v) => franken(v) === franken(amount));
        const r = rest.some((v) => rappen(v) === rappen(amount));
        const place = f && r ? 0 : f ? 1 : 2;
        placeCount[place] = at(placeCount, place) + 1;
      }
      // No place in the shape gives the right tag away: each holds it about a third of the time.
      for (const n of placeCount) expect(n).toBeGreaterThan(150);
    }
  });
  it("piggy and fewest draws stay in range", () => {
    for (const n of sample(PIGGY.de, "steep", 200)) expect(piggyAmount(n) % 100 === 5 || piggyAmount(n) % 100 === 50).toBe(true);
    for (const { amount } of sample(FEWEST.de, "steep", 300)) {
      expect(amount % 5).toBe(0);
      expect(amount % 100).not.toBe(0);
      expect(sum(fewestPieces(amount, KASSE.fewest.de))).toBe(amount);
    }
    for (const { amount } of sample(FEWEST.tr, "steep", 300)) {
      expect(amount % 25).toBe(0);
      expect(amount % 100).not.toBe(0);
      expect(sum(fewestPieces(amount, KASSE.fewest.tr))).toBe(amount);
    }
  });
  it("pair signs are payable from the pair Kasse", () => {
    for (const lang of ["de", "tr"] as const) {
      for (const n of sample(PAIR[lang], "steep", 200)) {
        for (const f of at(PAIRS, n.p).forms) {
          const v = n.a * 100 + (f === "a.05" ? 5 : 50);
          expect(sum(fewestPieces(v, KASSE.pair[lang]))).toBe(v);
        }
      }
    }
  });
});

describe("money-point options", () => {
  it("example options hold her likely slip", () => {
    const rand = mulberry32(5);
    for (let i = 0; i < 20; i++) {
      const de = ex1Options("de", rand);
      expect(de).toContain(230);
      expect(de).toContain(130);
      const tr = ex1Options("tr", rand);
      expect(tr).toContain(6025);
      expect(tr).toContain(5925);
      const two = ex2Options(rand);
      expect(two).toContain(705);
      expect(two).toContain(750);
      const ten = tenOptions(rand);
      expect(ten).toContain(100);
      for (const v of ten) expect([10, 50, 100, 500, 1000]).toContain(v);
    }
  });
  it("place sweep: the right option takes at least 2 places", () => {
    expect(places((r) => tenOptions(r), 100).size).toBeGreaterThanOrEqual(2);
    expect(places((r) => ex1Options("de", r), 230).size).toBeGreaterThanOrEqual(2);
    expect(places((r) => ex1Options("tr", r), 6025).size).toBeGreaterThanOrEqual(2);
    expect(places((r) => ex2Options(r), 705).size).toBeGreaterThanOrEqual(2);
  });
  it("place sweep over every basket total the band can draw", () => {
    // basketOptions depends only on x + y and the language: one call set per reachable total covers the band.
    for (const lang of ["de", "tr"] as const) {
      const spec = BASKET[lang];
      const totals = new Map<number, { x: number; y: number }>();
      for (let x = spec.steep.x[0]; x <= spec.steep.x[1]; x++) {
        for (let y = spec.steep.y[0]; y <= spec.steep.y[1]; y++) {
          if (!spec.where!({ x, y }, "steep")) continue;
          const p = basketPrices({ x, y }, lang);
          totals.set(p.x + p.y, p);
        }
      }
      expect(totals.size).toBeGreaterThan(20);
      for (const [total, { x, y }] of totals) expect(places((r) => basketOptions(x, y, lang, r), total).size).toBeGreaterThanOrEqual(2);
    }
  });
  it("place sweep over every piggy draw", () => {
    for (const lang of ["de", "tr"] as const) {
      const [lo, hi] = PIGGY[lang].steep.a;
      for (let a = lo; a <= hi; a++) {
        for (const e of [0, 1]) {
          const amount = piggyAmount({ a, e });
          expect(places((r) => piggyOptions(amount, r), amount).size).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });
});

describe("money-point language switch (Review Focus 1)", () => {
  it("relang keeps the kind and the draws and empties the bowls", () => {
    const r = newRound("normal", "de", { claim: false });
    const full: Bowls = { franken: { c100: 2 }, rappen: { c20: 1, c10: 1 } };
    const mid = { ...r, bowls: full, part: "lay" as const };
    const tr = relang(mid, "tr");
    expect(tr.draws).toBe(r.draws);
    expect(tr.draws.kind).toBe("pay");
    expect(tr.bowls).toEqual(EMPTY_BOWLS);
    expect(tr.lang).toBe("tr");
    expect(tr.part).toBe(r.part);
  });
  it("relang of a steep round keeps its kind", () => {
    for (let i = 0; i < 40; i++) {
      const r = newRound("steep", "de", { claim: false });
      const back = relang(relang(r, "tr"), "de");
      expect(back.draws).toBe(r.draws);
      expect(back.slips).toEqual([]);
    }
  });
  it("piece keys stay real money", () => {
    for (const lang of ["de", "tr"] as const) for (const p of KASSE.pay[lang]) expect(pieceKey(p)).toMatch(/^[cn]\d+$/);
  });
});
