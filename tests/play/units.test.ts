import { describe, expect, it } from "vitest";
import { drawAvoiding, pieceFromKey } from "../../src/play/kit/index.ts";
import type { Avoid, Band, Past } from "../../src/play/kit/practice.ts";
import { THING_IDS } from "../../src/play/kit/things.tsx";
import type { ThingId } from "../../src/play/kit/things.tsx";
import { unitAt, unitRank, unitsOf, usedIn } from "../../src/play/kit/units.ts";
import {
  ASK_CARDS,
  FIT_ITEMS,
  ITEM,
  ITEMS,
  KINDS,
  POOL,
  PRACTICE,
  amountIn,
  beetleOptions,
  claimUnit,
  claimedRank,
  ex1Order,
  ex3Options,
  kindOrder,
  makeRound,
  missOf,
  moneyKey,
  refCards,
  refsState,
  thingPic,
  unitOptions,
  unitSlips,
  valueAt,
  valueFactors,
  valueOrder,
} from "../../src/play/stories/units/draws.ts";
import type { PKey } from "../../src/play/stories/units/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const LANGS = ["de", "tr"] as const;

describe("units thing pool", () => {
  it("every thing has a picture: a kit thing or a money piece of each language", () => {
    for (const t of ITEMS) {
      if (typeof t.pic === "string") for (const lang of LANGS) expect(THING_IDS, `${t.id} ${lang}`).toContain(thingPic(lang, t.id) as ThingId);
      else for (const lang of LANGS) expect(pieceFromKey(moneyKey(lang, t.id) ?? ""), `${t.id} ${lang}`).not.toBeNull();
    }
  });

  it("each language shows a thing in one of its own units of the thing's band and kind, as a whole number", () => {
    for (const t of ITEMS)
      for (const lang of LANGS) {
        const a = amountIn(lang, t.id);
        expect(Number.isSafeInteger(a.n) && a.n > 0, `${t.id} ${lang}`).toBe(true);
        expect(usedIn(lang, a.rank), `${t.id} ${lang}`).toBe(true);
        expect(unitsOf(lang, t.band, t.kind), `${t.id} ${lang}`).toContain(a.rank);
      }
  });

  it("the Turkish normal band has no mm, mL, dl or t (D3); t only in steep", () => {
    const banned = ["mm", "ml", "dl", "t", "dm"].map((u) => unitRank(u as "mm"));
    for (const id of POOL.normal) expect(banned, id).not.toContain(amountIn("tr", id).rank);
    for (const t of ITEMS) if (t.amount.unit === "t") expect(t.band).toBe("steep");
  });

  it("a German-only unit stands as its partner in Turkish: 1 dm is 10 cm, 1 dl 100 mL; money is local", () => {
    expect(amountIn("tr", "hand")).toEqual({ n: 10, rank: unitRank("cm") });
    expect(amountIn("de", "glass")).toEqual({ n: 1, rank: unitRank("dl") });
    expect(amountIn("tr", "glass")).toEqual({ n: 100, rank: unitRank("ml") });
    expect(amountIn("de", "coinSmall")).toEqual({ n: 20, rank: unitRank("minor") });
    expect(amountIn("tr", "coinSmall")).toEqual({ n: 50, rank: unitRank("minor") });
  });

  it("the story's fixed things: six ask cards on three shelves, five labels, the reference cards per language", () => {
    expect(new Set(ASK_CARDS.map((c) => c.shelf)).size).toBe(3);
    expect(FIT_ITEMS.map((id) => ITEM[id].band)).toEqual(["normal", "normal", "normal", "normal", "normal"]);
    expect(refCards("de")).toEqual(["mm", "cm", "dm", "m", "km", "g", "kg", "l", "dl"]);
    expect(refCards("tr")).not.toContain("mm");
    expect(refCards("tr")).not.toContain("dl");
    expect(refCards("tr")).toContain("half");
  });

  it("the small glass is the one of liquids and the dl card: 1 dl, a çay bardağı in Turkish (D4)", () => {
    expect(thingPic("de", "glass")).toBe("glass");
    expect(thingPic("tr", "glass")).toBe("teaGlass");
    expect(thingPic("de", "coinSmall")).toBeNull();
  });

  it("the refs step follows the language shown; a switch keeps the cards she turned by id", () => {
    const de = refsState("de", ["dm", "dl", "cm"]);
    expect(de.cards).toEqual(refCards("de"));
    expect(de.turned).toBe(3);
    const tr = refsState("tr", ["dm", "dl", "cm"]);
    expect(tr.cards, "no deci card in Turkish (D3)").toEqual(refCards("tr"));
    expect(tr.turned, "only the Turkish cards count").toBe(1);
    expect(refsState("tr", refCards("tr")).done).toBe(true);
    expect(refsState("de", refCards("tr")).done, "a Turkish set is not the German one").toBe(false);
  });
});

describe("units options", () => {
  it("three unit options with the right one once; neighbours first, another kind where the kind is short", () => {
    const rand = mulberry32(5);
    let total = 0;
    let withNear = 0;
    for (const band of ["normal", "steep"] as const)
      for (const id of POOL[band])
        for (const lang of LANGS) {
          const right = amountIn(lang, id).rank;
          const o = unitOptions(lang, id, band, `t.${lang}`, rand);
          expect(o.length, `${id} ${lang}`).toBe(3);
          expect(o.filter((x) => x === right).length).toBe(1);
          for (const x of o) expect(unitSlips(lang, id, band).concat(right), `${id} ${lang}`).toContain(x);
          const same = unitsOf(lang, band, ITEM[id].kind);
          const near = same.filter((x) => Math.abs(same.indexOf(x) - same.indexOf(right)) === 1);
          // A neighbour unit is her real slip; the place rule may swap it for another kind, so count over the run.
          total += 1;
          if (o.some((x) => near.includes(x)) || near.length === 0) withNear += 1;
          if (same.length === 1) expect(o.filter((x) => unitAt(x).kind !== ITEM[id].kind).length).toBe(2);
        }
    expect(withNear / total).toBeGreaterThan(0.8);
  });

  it("the apple's slips: g and kg in its kind, then a length unit ('200 m')", () => {
    const s = unitSlips("de", "apple", "normal");
    expect(s[0]).toBe(unitRank("kg"));
    expect(unitAt(s[1] ?? 0).kind).toBe("length");
  });

  it("a wrong unit is too big, too small or another kind", () => {
    expect(missOf(unitRank("cm"), unitRank("m"))).toBe("tooBig");
    expect(missOf(unitRank("cm"), unitRank("mm"))).toBe("tooSmall");
    expect(missOf(unitRank("g"), unitRank("m"))).toBe("otherKind");
  });

  it("kind buttons hold the thing's kind once, three different kinds", () => {
    for (const id of POOL.normal)
      for (let j = 0; j < 4; j++) {
        const o = kindOrder(id, j);
        expect(new Set(o).size).toBe(3);
        expect(o.filter((x) => x === ITEM[id].kind).length).toBe(1);
        for (const x of o) expect(KINDS).toContain(x);
      }
  });

  it("value buttons: the right number with ten times, a tenth or a hundred times, the same order in both languages", () => {
    for (const id of POOL.steep) {
      const f = valueOrder(id, "v");
      expect(f.length).toBe(3);
      expect(f).toContain(1);
      for (const x of f) expect([1, ...valueFactors(id)]).toContain(x);
      for (const lang of LANGS) for (const x of f) expect(Number.isSafeInteger(valueAt(lang, id, x)), `${id} ${lang} ${x}`).toBe(true);
    }
    expect(valueAt("tr", "hand", 0.1)).toBe(1);
    expect(valueFactors("hand"), "1 dm has no tenth").toEqual([10, 100]);
  });

  it("the right answer's place is never the same three times running under one key (300 draws)", () => {
    const rand = mulberry32(11);
    const lists = [
      () => unitOptions("de", "pencil", "normal", "p.unit", rand).indexOf(unitRank("cm")),
      () => kindOrder("apple", 1, rand).indexOf("mass"),
      () => valueOrder("elephant", "p.value", rand).indexOf(1),
      () => ex1Order(rand).indexOf(200),
      () => beetleOptions(rand).indexOf(unitRank("cm")),
    ];
    for (const f of lists) {
      const slots = Array.from({ length: 300 }, f);
      expect(new Set(slots).size, "the place varies").toBeGreaterThan(1);
      expect(slots.filter((x) => x === slots[0]).length, "no place most of the time").toBeLessThan(250);
      for (let i = 2; i < slots.length; i++) expect(slots[i] === slots[i - 1] && slots[i] === slots[i - 2]).toBe(false);
    }
  });

  it("example 3 offers the two money units of the language", () => {
    for (const lang of LANGS) expect([...ex3Options(lang)].sort()).toEqual([unitRank("minor"), unitRank("major")].sort());
  });
});

describe("units practice rounds", () => {
  it("each band has its kinds; a claim round needs a wrong unit in both languages", () => {
    const kinds = (band: Band) => new Set(sample(PRACTICE, band, 300).map((d, i) => makeRound(d, band, { claim: i % 3 === 0, truth: false, big: i % 2 === 0 }).kind));
    expect([...kinds("normal")].sort()).toEqual(["claim", "kind", "unit"]);
    expect([...kinds("steep")].sort()).toEqual(["claim", "unit", "value"]);
    for (const d of sample(PRACTICE, "steep", 500)) {
      const r = makeRound(d, "steep");
      if (r.kind === "value") expect(ITEM[r.item].kind, "no value round on a coin: its number is on it").not.toBe("money");
    }
    const bath = makeRound({ kind: 1, i: POOL.normal.indexOf("bathtub"), j: 0 }, "normal", { claim: true, truth: false });
    expect(bath.kind, "Turkish has L alone in normal").toBe("unit");
  });

  it("KI-tty's wrong unit is a neighbour of the same kind in both languages, the right one when she is right", () => {
    for (const band of ["normal", "steep"] as const)
      for (const [i, id] of POOL[band].entries())
        for (const big of [true, false]) {
          const r = makeRound({ kind: 1, i, j: 0 }, band, { claim: true, truth: false, big });
          if (r.kind !== "claim") continue;
          for (const lang of LANGS) {
            const w = claimedRank(lang, r);
            expect(w, `${id} ${lang}`).not.toBe(amountIn(lang, id).rank);
            expect(unitAt(w).kind).toBe(ITEM[id].kind);
            expect(unitsOf(lang, band, ITEM[id].kind)).toContain(w);
          }
          expect(claimedRank("de", { ...r, truth: true })).toBe(amountIn("de", id).rank);
        }
    expect(claimUnit("de", "bathtub", "normal", true)).toBeNull();
  });

  it("no thing within three rounds and no quantity three rounds running (500 rounds per band)", () => {
    const avoid = PRACTICE.avoid as readonly Avoid<PKey>[];
    for (const band of ["normal", "steep"] as const) {
      let past: Past<PKey>[] = [];
      const items: string[] = [];
      for (let n = 0; n < 500; n++) {
        const d = drawAvoiding(PRACTICE[band], undefined, past, avoid, band);
        past = [...past, { nums: d, band }].slice(-3);
        items.push(makeRound(d, band).item);
      }
      for (let i = 1; i < items.length; i++) expect(items.slice(Math.max(0, i - 3), i), `${band} round ${i}`).not.toContain(items[i]);
      const kind = items.map((id) => ITEM[id as keyof typeof ITEM].kind);
      for (let i = 2; i < kind.length; i++) expect(kind[i] === kind[i - 1] && kind[i] === kind[i - 2], `${band} ${i}`).toBe(false);
    }
  });
});
