import { describe, expect, it } from "vitest";
import { mixedText, unitText } from "../../src/play/kit/units.ts";
import {
  BOTTLE,
  CUPS,
  JUG,
  PAIRS,
  PRACTICE,
  answerOf,
  cupVolume,
  inMl,
  levelOf,
  makeRound,
  moreOf,
  optionsOf,
  pairFor,
  pour,
  sameTurn,
  slipsOf,
  takeBack,
} from "../../src/play/stories/liquids/draws.ts";
import type { CupId, LqRound, PairId, Pours } from "../../src/play/stories/liquids/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const rounds = (band: "normal" | "steep", lang: "de" | "tr", n = 400): LqRound[] =>
  sample(PRACTICE, band, n).map((d, i) => makeRound(d, band, lang, { right: i % 3 === 0, same: i % 7 === 0 }));

describe("liquids practice draws", () => {
  it("normal never draws 5 (one bottle would be a label read); steep never a round ten and never a = b", () => {
    const normal = sample(PRACTICE, "normal", 600);
    expect(normal.length).toBe(600);
    for (const d of normal) expect(d.n).not.toBe(5);
    for (const d of sample(PRACTICE, "steep", 600)) {
      expect(d.n % 10).not.toBe(0);
      expect(d.a).not.toBe(d.b);
    }
  });

  it("each band has its three kinds", () => {
    expect([...new Set(rounds("normal", "de").map((r) => r.kind))].sort()).toEqual(["fill", "read", "tall"]);
    expect([...new Set(rounds("steep", "de").map((r) => r.kind))].sort()).toEqual(["ml", "more", "two"]);
  });

  it("options hold the right answer and her slips first; the read slip is one line short", () => {
    const rand = mulberry32(7);
    let hits = 0;
    let total = 0;
    for (const r of [...rounds("normal", "de"), ...rounds("steep", "de")]) {
      if (r.kind === "fill" || r.kind === "tall" || r.kind === "more") continue;
      const o = optionsOf(r, rand);
      expect(o).toContain(answerOf(r));
      expect(o.length).toBe(3);
      expect(Math.min(...o)).toBeGreaterThanOrEqual(1);
      // The answer's place rule may push a slip out (the answer first leaves no room below), so count over the run.
      if (slipsOf(r).some((s) => o.includes(s))) hits += 1;
      total += 1;
      if (r.kind === "read") expect(slipsOf(r)).toEqual([r.n - 1]);
    }
    expect(hits / total).toBeGreaterThan(0.6);
  });

  it("the read options never show both neighbours of the answer (production rand)", () => {
    for (const r of rounds("normal", "de").filter((x) => x.kind === "read")) {
      const o = optionsOf(r);
      expect(o.includes(r.n - 1) && o.includes(r.n + 1)).toBe(false);
    }
  });

  it("the right answer's place is never the same three times running under one key", () => {
    const r = rounds("steep", "de").find((x) => x.kind === "ml");
    expect(r).toBeDefined();
    if (!r) return;
    const slots = Array.from({ length: 300 }, () => optionsOf(r).indexOf(answerOf(r)));
    for (let i = 2; i < slots.length; i++) expect(slots[i] === slots[i - 1] && slots[i] === slots[i - 2]).toBe(false);
  });

  it("two units: 1 l 3 dl is 13 dl in German and 1300 mL in Turkish", () => {
    expect(mixedText("de", 13, "l", "dl")).toBe("1 l 3 dl");
    expect(mixedText("tr", 13, "l", "dl")).toBe("1 L 300 mL");
    expect(unitText("tr", 13, "dl")).toBe("1300 mL");
    expect(unitText("de", 5, "dl")).toBe("5 dl");
  });

  it("which is more: Turkish compares 1 L with mL only; same only in 1 l against 10 dl", () => {
    for (const r of rounds("steep", "tr").filter((x) => x.kind === "more")) {
      const units = [r.left.unit, r.right.unit].sort();
      expect(units).toEqual(["dl", "l"]);
    }
    for (const r of rounds("steep", "de").filter((x) => x.kind === "more")) {
      if (moreOf(r) === "same") expect(inMl(r.left)).toBe(1000);
    }
  });

  it("which is more: the unit never gives the answer; the litre side wins and loses, left and right", () => {
    for (const lang of ["de", "tr"] as const) {
      const more = rounds("steep", lang, 600).filter((x) => x.kind === "more" && moreOf(x) !== "same");
      const withL = more.filter((x) => x.left.unit === "l" || x.right.unit === "l");
      const lWins = withL.filter((x) => (moreOf(x) === "left" ? x.left : x.right).unit === "l").length;
      expect(lWins / withL.length, lang).toBeGreaterThan(0.3);
      expect(lWins / withL.length, lang).toBeLessThan(0.7);
      for (const side of ["left", "right"] as const) {
        for (const wins of [true, false]) {
          expect(withL.some((x) => x[side].unit === "l" && (moreOf(x) === side) === wins), `${lang} ${side} ${wins}`).toBe(true);
        }
      }
    }
  });

  it("sameTurn never comes twice running", () => {
    const rand = mulberry32(3);
    let last = false;
    const s = Array.from({ length: 400 }, () => (last = sameTurn(last, 0.6, rand)));
    expect(s.some(Boolean)).toBe(true);
    for (let i = 1; i < s.length; i++) expect(s[i] && s[i - 1]).toBe(false);
  });
});

describe("liquids containers", () => {
  it("every picture holds the volume the story says (within 2 %)", () => {
    for (const id of Object.keys(CUPS) as CupId[]) expect(Math.abs(cupVolume(id) - CUPS[id].dl) / CUPS[id].dl, id).toBeLessThan(0.02);
  });

  it("every pair keeps its truth: the tall picture is taller, and its volume is more, less or the same", () => {
    for (const id of Object.keys(PAIRS) as PairId[]) {
      const p = PAIRS[id];
      expect(CUPS[p.tall].h, id).toBeGreaterThan(CUPS[p.low].h);
      const d = CUPS[p.tall].dl - CUPS[p.low].dl;
      expect(d > 0 ? "more" : d < 0 ? "less" : "same", id).toBe(p.truth);
      expect(CUPS[p.tall].dl).toBeLessThanOrEqual(JUG.to);
    }
  });

  it("a claim pair fits KI-tty's truth and avoids the last pair when another fits", () => {
    const rand = mulberry32(11);
    let last: PairId | null = null;
    for (let i = 0; i < 200; i++) {
      const right = i % 3 === 0;
      const p = pairFor(right, last, rand);
      expect(PAIRS[p].truth === "more").toBe(right);
      expect(p).not.toBe(last);
      last = p;
    }
  });
});

describe("liquids pours", () => {
  it("ten small glasses fill the jug exactly; an eleventh runs over and is refused", () => {
    let p: Pours = [];
    for (let i = 0; i < 10; i++) {
      const next = pour(p, 1);
      expect(next).not.toBeNull();
      p = next ?? p;
    }
    expect(levelOf(p)).toBe(JUG.to);
    expect(pour(p, 1)).toBeNull();
  });

  it("over the arrow is kept, and a tap takes the last pour back", () => {
    const p = pour(pour([], 1) ?? [], BOTTLE) ?? [];
    expect(levelOf(p)).toBe(6);
    const t = takeBack(p);
    expect(t.back).toBe(BOTTLE);
    expect(levelOf(t.pours)).toBe(1);
    expect(takeBack([]).back).toBeNull();
  });
});
