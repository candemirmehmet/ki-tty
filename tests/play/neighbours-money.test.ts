import { describe, expect, it } from "vitest";
import { PIECES, pieceKey } from "../../src/play/kit/money-math.ts";
import { MONEY_MINUS, MONEY_PLUS, advance, borrowInfo, carryInfo, digits, drawMoney, makeSum, restreet, solve, startState, width } from "../../src/play/stories/neighbours/logic.ts";
import type { State, Sum } from "../../src/play/stories/neighbours/logic.ts";
import { FIXED, HOUSES, MONEY_PER_ROW, cardShown, fitsHouse, slipFor } from "../../src/play/stories/neighbours/money.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const hasZero = (n: number): boolean => digits(n).slice(0, width(n)).includes(0);

describe("X01 money street: draws", () => {
  it("MONEY_MINUS normal: Fr. 20.00 to 99.90, one or two exchanges, a result of at least Fr. 1.00", () => {
    const draws = sample(MONEY_MINUS, "normal", 500);
    for (const { a, b } of draws) {
      expect(a).toBeGreaterThanOrEqual(200);
      expect(a).toBeLessThanOrEqual(999);
      expect(b).toBeGreaterThanOrEqual(11);
      expect(b).toBeLessThanOrEqual(a - 10);
      expect(a - b).toBeGreaterThanOrEqual(10);
      const r = borrowInfo(a, b);
      expect(r.n).toBeGreaterThanOrEqual(1);
      expect(r.n).toBeLessThanOrEqual(2);
    }
    const across = draws.filter(({ a, b }) => borrowInfo(a, b).acrossZero).length;
    expect(across, "some pass an empty Franken house").toBeGreaterThan(0);
    expect(across, "some do not").toBeLessThan(draws.length);
  });

  it("drawMoney: about half the Geld minus normal rounds pass an empty Franken house", () => {
    const rand = mulberry32(14);
    let prev = null;
    let across = 0;
    for (let i = 0; i < 400; i++) {
      const n = drawMoney("−", "normal", prev, rand);
      expect(MONEY_MINUS.where?.(n, "normal")).toBe(true);
      if (borrowInfo(n.a, n.b).acrossZero) across++;
      prev = n;
    }
    expect(across).toBeGreaterThan(120);
    expect(across).toBeLessThan(280);
  });

  it("MONEY_MINUS steep: Fr. 100.00 to 999.90, across an empty house and at least two exchanges", () => {
    for (const { a, b } of sample(MONEY_MINUS, "steep", 500)) {
      expect(a).toBeGreaterThanOrEqual(1000);
      expect(a).toBeLessThanOrEqual(9999);
      expect(b).toBeGreaterThanOrEqual(100);
      expect(b).toBeLessThanOrEqual(a - 1);
      const r = borrowInfo(a, b);
      expect(r.acrossZero && r.n >= 2).toBe(true);
    }
  });

  it("MONEY_PLUS normal: three digits, one or two carries, at most Fr. 99.90", () => {
    for (const { a, b } of sample(MONEY_PLUS, "normal", 500)) {
      expect(a).toBeGreaterThanOrEqual(100);
      expect(a).toBeLessThanOrEqual(899);
      expect(b).toBeGreaterThanOrEqual(11);
      expect(b).toBeLessThanOrEqual(899);
      expect(a + b).toBeLessThanOrEqual(999);
      const c = carryInfo(a, b);
      expect(c.n).toBeGreaterThanOrEqual(1);
      expect(c.n).toBeLessThanOrEqual(2);
    }
  });

  it("MONEY_PLUS steep: at most Fr. 999.90, two or more carries with a chain or a zero", () => {
    for (const { a, b } of sample(MONEY_PLUS, "steep", 500)) {
      expect(a + b).toBeLessThanOrEqual(9999);
      const c = carryInfo(a, b);
      expect(c.n).toBeGreaterThanOrEqual(2);
      expect(c.chain || hasZero(a) || hasZero(b)).toBe(true);
    }
  });
});

describe("X01 money street: KI-tty's cards", () => {
  it("the fixed rounds", () => {
    expect(FIXED.normal.a - FIXED.normal.b).toBe(127);
    expect(FIXED.normal.right).toBe(127);
    expect(FIXED.normal.card).toBe(227);
    expect(FIXED.steep.a - FIXED.steep.b).toBe(2);
    expect(FIXED.steep.right).toBe(2);
    expect(FIXED.steep.card).toBe(112);
    // The slips the fixed cards stand for.
    expect(slipFor(FIXED.normal.a, FIXED.normal.b, "-")).not.toBeNull();
    expect(slipFor(1001, 999, "-")).toBe(112);
    expect(slipFor(325, 178, "-")).toBe(247);
  });

  it("slipFor differs from the right result and is above zero, or is null", () => {
    const draws = [
      ...sample(MONEY_MINUS, "normal", 300).map((n) => ({ ...n, op: "-" as const })),
      ...sample(MONEY_MINUS, "steep", 300).map((n) => ({ ...n, op: "-" as const })),
      ...sample(MONEY_PLUS, "normal", 300).map((n) => ({ ...n, op: "+" as const })),
      ...sample(MONEY_PLUS, "steep", 300).map((n) => ({ ...n, op: "+" as const })),
    ];
    let slips = 0;
    for (const { a, b, op } of draws) {
      const right = op === "+" ? a + b : a - b;
      const s = slipFor(a, b, op);
      if (s === null) continue;
      slips++;
      expect(s).not.toBe(right);
      expect(s).toBeGreaterThan(0);
    }
    expect(slips).toBeGreaterThan(draws.length / 2);
    expect(slipFor(123, 456, "+"), "no carry, no slip").toBeNull();
    expect(slipFor(456, 123, "-"), "no exchange, no slip").toBeNull();
  });

  it("a card is shown only with as many digits as the right result, the fixed steep card excepted", () => {
    expect(cardShown(227, 127, false)).toBe(true);
    expect(cardShown(112, 2, false)).toBe(false);
    expect(cardShown(1127, 127, false)).toBe(false);
    expect(cardShown(112, 2, true)).toBe(true);
    for (const { a, b } of sample(MONEY_MINUS, "steep", 200)) {
      const s = slipFor(a, b, "-");
      if (s !== null && width(s) !== width(a - b)) expect(cardShown(s, a - b, false)).toBe(false);
    }
  });
});

describe("X01 money street: houses", () => {
  it("19 pieces fit every house", () => {
    for (const p of [0, 1, 2, 3] as const) expect(fitsHouse(p, 19), `place ${p}`).toBe(true);
    expect(MONEY_PER_ROW).toEqual([5, 5, 4, 4]);
  });

  it("each house holds one real piece, ten times its right neighbour; no 1000 TL", () => {
    for (const lang of ["de", "tr"] as const) {
      const h = HOUSES[lang];
      expect(h.map((p) => p.value)).toEqual([10, 100, 1000, 10000]);
      expect(h.map((p) => p.kind)).toEqual(["coin", "coin", "note", "note"]);
      const keys = PIECES[lang].map(pieceKey);
      for (const p of h) expect(keys).toContain(pieceKey(p));
    }
    expect(HOUSES.tr.some((p) => p.value === 100000)).toBe(false);
  });
});

describe("X01 money street: switching street keeps the sum", () => {
  const until = (sum: Sum, ok: (s: State) => boolean): State => {
    let s = startState(sum);
    for (let i = 0; i < 200 && !ok(s); i++) s = advance(sum, s);
    return s;
  };
  const money = makeSum(1001, 999, "−", 2);
  const blocks = makeSum(1001, 999, "−", 1);

  it("the Franken digit 0 waits in money; seen as blocks it is not written, back in money it is asked again", () => {
    const waiting = until(money, (s) => s.phase.k === "digit" && s.cur === 1);
    const asBlocks = restreet(blocks, waiting);
    expect(asBlocks.cur).toBeGreaterThan(1);
    expect(asBlocks.res[1]).toBeNull();
    const back = restreet(money, asBlocks);
    expect(back.cur).toBe(1);
    expect(back.phase.k).toBe("digit");
  });

  it("a one-digit block result seen as money gets its Franken digit 0, written: 0.20, never .20", () => {
    const done = solve(blocks);
    expect(done.res[1]).toBeNull();
    const seen = restreet(money, done);
    expect(seen.phase.k).toBe("done");
    expect(seen.res.slice(0, 2)).toEqual([2, 0]);
  });

  it("seen as blocks, a waiting Franken digit 0 can be the end of the sum", () => {
    const waiting = until(makeSum(105, 99, "−", 2), (s) => s.phase.k === "digit" && s.cur === 1);
    expect(restreet(makeSum(105, 99, "−", 1), waiting).phase.k).toBe("done");
  });

  it("a waiting digit stays where it is when nothing was passed", () => {
    const sum = makeSum(305, 178, "−", 2);
    const waiting = until(sum, (s) => s.phase.k === "digit");
    expect(restreet(makeSum(305, 178, "−", 1), waiting)).toEqual(waiting);
  });
});
