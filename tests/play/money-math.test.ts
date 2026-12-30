import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import {
  PIECES,
  addPiece,
  fewestPieces,
  money,
  moneyWords,
  pieceCaption,
  pieceFromKey,
  pieceKey,
  pieceName,
  price,
  splitAmount,
  splitPieceId,
  stackName,
  stackOrder,
  stacksTotal,
  leavingStacks,
  takePiece,
  type MoneyPiece,
} from "../../src/play/kit/money-math.ts";

/** The true fewest count by a coin-change table, as `stories/coins/money.ts` `fewest`, in steps of 5. */
function fewestDp(max: number, from: readonly MoneyPiece[]): number[] {
  const step = 5;
  const vals = from.map((p) => p.value / step);
  const best: number[] = [0];
  for (let a = 1; a <= max / step; a++) {
    let b = Infinity;
    for (const v of vals) if (v <= a && at(best, a - v) + 1 < b) b = at(best, a - v) + 1;
    best.push(b);
  }
  return best;
}

describe("money", () => {
  it("one amount on screen: point in German, comma in Turkish, no thousands separator", () => {
    expect(money("de", 350)).toBe("Fr. 3.50");
    expect(money("tr", 350)).toBe("3,50 TL");
    expect(money("tr", 13600, { trWhole: true })).toBe("136 TL");
    expect(money("tr", 13650, { trWhole: true })).toBe("136,50 TL");
    expect(money("de", 3700)).toBe("Fr. 37.00");
    expect(money("de", 80)).toBe("Fr. 0.80");
    expect(money("de", 10010)).toBe("Fr. 100.10");
    expect(money("tr", 99990)).toBe("999,90 TL");
    expect(money("de", 99990)).toBe("Fr. 999.90");
    expect(money("de", 350, { decimals: 1, unit: false })).toBe("3.5");
    expect(money("tr", 1350, { decimals: 1, unit: false })).toBe("13,5");
    expect(() => money("de", 305, { decimals: 1 })).toThrow(RangeError);
  });
  it("price gives both languages", () => {
    expect(price(350)).toEqual({ de: "Fr. 3.50", tr: "3,50 TL" });
    expect(price({ de: 1360, tr: 13600 }, { trWhole: true })).toEqual({ de: "Fr. 13.60", tr: "136 TL" });
  });
  it("words and parts", () => {
    expect(moneyWords("de", 1360)).toBe("13 Franken 60");
    expect(moneyWords("de", 40)).toBe("40 Rappen");
    expect(moneyWords("de", 1400)).toBe("14 Franken");
    expect(moneyWords("tr", 1360)).toBe("13 lira 60 kuruş");
    expect(moneyWords("tr", 40)).toBe("40 kuruş");
    expect(moneyWords("tr", 13600)).toBe("136 lira");
    expect(splitAmount(360)).toEqual({ major: 3, minor: 60 });
  });
});

describe("pieces", () => {
  it("the sets, captions and names", () => {
    expect(PIECES.de.map(pieceKey)).toEqual(["c5", "c10", "c20", "c50", "c100", "c200", "c500", "n1000", "n2000", "n5000", "n10000", "n20000", "n100000"]);
    expect(PIECES.tr.map(pieceKey)).toEqual(["c5", "c10", "c25", "c50", "c100", "c500", "n500", "n1000", "n2000", "n5000", "n10000", "n20000"]);
    expect(pieceCaption("de", { kind: "coin", value: 10 })).toBe("10 Rp.");
    expect(pieceCaption("de", { kind: "coin", value: 100 })).toBe("1 Fr.");
    expect(pieceCaption("tr", { kind: "coin", value: 10 })).toBe("10 kuruş");
    expect(pieceCaption("tr", { kind: "coin", value: 100 })).toBe("1 TL");
    expect(pieceName("de", { kind: "coin", value: 50 })).toBe("Münze, 50 Rappen");
    expect(pieceName("tr", { kind: "note", value: 1000 })).toBe("Kâğıt para, 10 lira");
    expect(stackName("de", { kind: "coin", value: 20 }, 3)).toBe("3 Münzen, 20 Rappen");
    expect(stackName("tr", { kind: "coin", value: 25 }, 3)).toBe("3 madeni para, 25 kuruş");
    expect(fewestPieces(500, PIECES.tr).map(pieceKey)).toEqual(["c500"]); // coin before note at 5 TL
  });
  it("keys round-trip", () => {
    for (const lang of ["de", "tr"] as const) for (const p of PIECES[lang]) expect(pieceFromKey(pieceKey(p))).toEqual(p);
    expect(pieceFromKey("x9")).toBeNull();
  });
  it("biggest first is the fewest pieces for both sets (canonical), 0 to 100000 in steps of 5", () => {
    for (const lang of ["de", "tr"] as const) {
      const set = PIECES[lang];
      const best = fewestDp(100000, set);
      for (let a = 0; a <= 100000; a += 5) {
        const got = fewestPieces(a, set);
        const sum = got.reduce((s, p) => s + p.value, 0);
        if (sum !== a || got.length !== best[a / 5]) expect({ lang, a, sum, n: got.length }).toEqual({ lang, a, sum: a, n: best[a / 5] });
      }
    }
  });
});

describe("stacks", () => {
  it("take, add, total and order", () => {
    expect(takePiece({}, "c10")).toEqual({});
    expect(stacksTotal(addPiece(addPiece({}, "c50"), "c20", 2))).toBe(90);
    expect(stackOrder({ c10: 1, c100: 2, c50: 1 })).toEqual(["c100", "c50", "c10"]);
  });
  it("leaving stacks: the kinds that went, with their counts", () => {
    // The swap: 50 + 50 + 20 + 10 Rappen become 20 + 10, the two 50s leave.
    expect(leavingStacks({ c50: 2, c20: 1, c10: 1 }, { c20: 1, c10: 1 })).toEqual({ c50: 2 });
    expect(leavingStacks({ c50: 2 }, { c50: 0 })).toEqual({ c50: 2 });
    expect(leavingStacks({ c50: 2 }, { c50: 1 })).toEqual({});
    expect(leavingStacks({ c50: 0 }, {})).toEqual({});
  });
});

describe("piece ids", () => {
  it("split a source or tray piece id into its owner and piece key", () => {
    expect(splitPieceId("purse:c10")).toEqual({ owner: "purse", key: "c10" });
    expect(splitPieceId("tray:n1000")).toEqual({ owner: "tray", key: "n1000" });
    expect(splitPieceId("c10")).toBeNull();
  });
});
