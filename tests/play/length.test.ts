import { describe, expect, it } from "vitest";
import { nlLayoutLoose } from "../../src/play/kit/index.ts";
import { mcm, unitRank, unitsOf } from "../../src/play/kit/units.ts";
import {
  FIT_UNIT,
  MEASURE_OBJS,
  PRACTICE,
  RULER,
  SHORT_RULER,
  answerOf,
  bedOptions,
  ex2Options,
  ex3Options,
  ex3UnitOptions,
  COUNT_FROM,
  COUNT_LEN,
  countOptions,
  fitOptions,
  fitPool,
  fitsCards,
  makeRound,
  optionsOf,
  slideVerdict,
  slipsOf,
} from "../../src/play/stories/length/draws.ts";
import type { LnRound, RoundKind } from "../../src/play/stories/length/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const rounds = (band: "normal" | "steep", lang: "de" | "tr", n = 400, claimEvery = 0): LnRound[] =>
  sample(PRACTICE, band, n).map((d, i) => makeRound(d, band, lang, claimEvery > 0 && i % claimEvery === 0, i % 2 === 0));

const kinds = (rs: readonly LnRound[]) => new Set(rs.map((r) => r.kind));
const share = (rs: readonly LnRound[], k: RoundKind) => rs.filter((r) => r.kind === k).length / rs.length;

describe("length practice draws", () => {
  it("normal: measure, toCm and fit each take about a third; a claim round only when asked", () => {
    const rs = rounds("normal", "de", 600);
    expect([...kinds(rs)].sort()).toEqual(["fit", "measure", "toCm"]);
    for (const k of ["fit", "measure", "toCm"] as const) expect(share(rs, k), k).toBeGreaterThan(0.2);
    expect(kinds(rounds("normal", "de", 30, 3)).has("claim")).toBe(true);
  });

  it("a thing to measure lies on the ruler, off the 0, with a length its kind can have", () => {
    for (const r of rounds("normal", "de", 400, 3)) {
      if (r.kind !== "measure" && r.kind !== "claim") continue;
      const o = MEASURE_OBJS.find((x) => x.id === r.obj);
      expect(o, r.obj).toBeDefined();
      expect(r.len / 10).toBeGreaterThanOrEqual(o?.lo ?? 0);
      expect(r.len / 10).toBeLessThanOrEqual(o?.hi ?? 0);
      expect(r.start).toBeGreaterThanOrEqual(10);
      expect(r.start + r.len).toBeLessThanOrEqual(RULER.to);
      expect(r.start % 10).toBe(0);
    }
  });

  it("a wrong claim is her real slip: she reads the end of a thing that starts at 1 or 2", () => {
    for (const r of rounds("normal", "de", 300, 1)) {
      expect(r.kind).toBe("claim");
      expect([10, 20]).toContain(r.start);
      expect(r.said).toBe(r.truth ? r.len / 10 : (r.start + r.len) / 10);
    }
  });

  it("toCm: 1 to 3 m and 10 to 90 cm in tens", () => {
    for (const r of rounds("normal", "de").filter((x) => x.kind === "toCm")) {
      expect(r.m).toBeGreaterThanOrEqual(1);
      expect(r.m).toBeLessThanOrEqual(3);
      expect(r.cm % 10).toBe(0);
      expect(r.cm).toBeGreaterThanOrEqual(10);
      expect(r.cm).toBeLessThanOrEqual(90);
    }
  });

  it("steep: offset starts at 1 to 6 cm, 3 to 12 cm long, inside the ruler", () => {
    const rs = rounds("steep", "de").filter((x) => x.kind === "offset");
    expect(rs.length).toBeGreaterThan(40);
    for (const r of rs) {
      expect(r.start / 10).toBeGreaterThanOrEqual(1);
      expect(r.start / 10).toBeLessThanOrEqual(6);
      expect(r.len / 10).toBeGreaterThanOrEqual(3);
      expect(r.len / 10).toBeLessThanOrEqual(12);
      expect(r.start + r.len).toBeLessThanOrEqual(RULER.to);
    }
  });

  it("steep: mm rounds are 2 to 9 cm and 1 to 9 mm, on the short ruler; toM never a whole hundred", () => {
    const rs = rounds("steep", "de");
    for (const r of rs.filter((x) => x.kind === "mm")) {
      expect(Math.floor(r.len / 10)).toBeGreaterThanOrEqual(2);
      expect(Math.floor(r.len / 10)).toBeLessThanOrEqual(9);
      expect(r.len % 10).toBeGreaterThanOrEqual(1);
      expect(r.len).toBeLessThanOrEqual(SHORT_RULER.to);
    }
    for (const r of rs.filter((x) => x.kind === "toM")) {
      expect(r.cm).toBeGreaterThanOrEqual(101);
      expect(r.cm).toBeLessThanOrEqual(399);
      expect(r.cm % 100).not.toBe(0);
    }
    expect([...kinds(rs)].sort()).toEqual(["km", "mm", "offset", "toM"]);
  });

  it("steep: an offset or mm thing has a length its kind can have, in both languages", () => {
    for (const lang of ["de", "tr"] as const) {
      const rs = rounds("steep", lang).filter((x) => x.kind === "offset" || x.kind === "mm");
      expect(rs.length).toBeGreaterThan(40);
      for (const r of rs) {
        const o = MEASURE_OBJS.find((x) => x.id === r.obj);
        expect(o, r.obj).toBeDefined();
        expect(r.len, `${r.kind} ${r.obj} ${r.len}`).toBeGreaterThanOrEqual(10 * (o?.lo ?? 99));
        expect(r.len, `${r.kind} ${r.obj} ${r.len}`).toBeLessThanOrEqual(10 * (o?.hi ?? 0));
      }
    }
    // The reviewer's cases: no spoon of 7 cm, no spoon of 25 mm.
    expect(makeRound({ kind: 1, a: 0, b: 4 }, "steep", "de").obj).not.toBe("spoon");
    expect(makeRound({ kind: 2, a: 0, b: 4 }, "steep", "de").obj).not.toBe("spoon");
  });

  it("Turkish (D3): no km conversion and no mm picture in the normal unit rounds; steep keeps mm", () => {
    const steep = rounds("steep", "tr");
    expect(kinds(steep).has("km")).toBe(false);
    expect([...kinds(steep)].sort()).toEqual(["mm", "offset", "toM"]);
    for (const r of rounds("normal", "tr").filter((x) => x.kind === "fit")) expect(FIT_UNIT[r.fit]).not.toBe("mm");
    expect(fitPool("tr").some((f) => FIT_UNIT[f] === "mm")).toBe(false);
    expect(fitPool("de").some((f) => FIT_UNIT[f] === "mm")).toBe(true);
    for (const r of rounds("normal", "tr").filter((x) => x.kind === "fit")) expect(r.mmBand).toBe(false);
    for (const r of rounds("normal", "de").filter((x) => x.kind === "fit")) expect(r.mmBand).toBe(true);
  });

  it("Turkish main path (D3): three fits cards without the ant; step 5 counts 4 cm from 3", () => {
    expect(fitsCards("tr").map((c) => c.unit)).toEqual(["cm", "m", "km"]);
    expect(fitsCards("de").map((c) => c.unit)).toEqual(["mm", "cm", "m", "km"]);
    expect(COUNT_FROM + COUNT_LEN).toBeLessThanOrEqual(RULER.to);
    const rand = mulberry32(11);
    const places = new Set<number>();
    for (let i = 0; i < 12; i++) {
      const o = countOptions(rand);
      expect(o.filter((n) => n === COUNT_LEN / 10)).toHaveLength(1);
      expect(o.some((n) => [(COUNT_FROM + COUNT_LEN) / 10, COUNT_FROM / 10, COUNT_LEN / 10 + 1].includes(n)), JSON.stringify(o)).toBe(true);
      places.add(o.indexOf(COUNT_LEN / 10));
    }
    expect(places.size).toBeGreaterThanOrEqual(2);
  });
});

describe("length options", () => {
  it("every option list holds the right answer once, three options, and at least one of her slips", () => {
    const rand = mulberry32(3);
    for (const r of [...rounds("steep", "de", 300), ...rounds("normal", "de", 300)]) {
      if (r.kind === "measure" || r.kind === "claim" || r.kind === "fit") continue;
      const o = optionsOf(r, rand);
      const right = answerOf(r);
      expect(o.filter((n) => n === right), `${r.kind} ${JSON.stringify(o)}`).toHaveLength(1);
      expect(o).toHaveLength(3);
      const slips = slipsOf(r).filter((s) => s !== right && s >= 1);
      expect(o.some((n) => slips.includes(n)), `${r.kind}: a slip in ${JSON.stringify(o)}`).toBe(true);
    }
  });

  it("the slips the plan names: 1040 for 1 m 40 cm, 2 m 50 cm and 20 m 5 cm for 205 cm, 200 and 20000 for 2 km", () => {
    const base = makeRound({ kind: 2, a: 0, b: 3 }, "normal", "de");
    expect(base.kind).toBe("toCm");
    expect(answerOf(base)).toBe(140);
    expect(slipsOf(base)).toEqual([1040, 14, 104]);
    const toM = { ...base, kind: "toM" as const, cm: 205 };
    expect(slipsOf(toM)).toEqual([250, 2005, 200]);
    const km = { ...base, kind: "km" as const, m: 2, half: false };
    expect(slipsOf(km)).toEqual([200, 20000, 1500]);
  });

  it("the right answer's place moves under each key", () => {
    const rand = mulberry32(42);
    const r = makeRound({ kind: 1, a: 2, b: 4 }, "steep", "de");
    const places = new Set<number>();
    for (let i = 0; i < 12; i++) places.add(optionsOf(r, rand).indexOf(answerOf(r)));
    expect(places.size).toBeGreaterThanOrEqual(2);
    const bed = new Set<number>();
    for (let i = 0; i < 12; i++) bed.add(bedOptions(rand).indexOf(120));
    expect(bed.size).toBeGreaterThanOrEqual(2);
  });

  it("the story's fixed questions hold their answer and the listed slips", () => {
    const rand = mulberry32(8);
    expect(bedOptions(rand)).toContain(120);
    expect(ex2Options(rand)).toContain(30);
    expect(ex3Options(rand)).toContain(2000);
    expect(ex3UnitOptions(rand)).toContain(unitRank("km"));
    expect(ex3UnitOptions(rand)).toHaveLength(3);
  });

  it("unit choices: the right unit once, three units, all from the language's normal band", () => {
    const rand = mulberry32(5);
    for (const lang of ["de", "tr"] as const) {
      for (const f of fitPool(lang)) {
        const o = fitOptions(lang, f, rand);
        expect(o).toContain(unitRank(FIT_UNIT[f]));
        expect(o).toHaveLength(3);
        for (const u of o) expect(unitsOf(lang, "normal", "length")).toContain(u);
      }
    }
  });
});

describe("length ruler rules", () => {
  it("a slide to the 0 places, one tick nearer is kept, anything else is refused", () => {
    expect(slideVerdict(40, 0, 10)).toBe("zero");
    expect(slideVerdict(40, 30, 10)).toBe("nearer");
    expect(slideVerdict(40, 20, 10)).toBe("refuse");
    expect(slideVerdict(40, 50, 10)).toBe("refuse");
  });

  it("the ruler's ends sit 24 px in, so a thing of 12 cm spans 12 pitches at any width (nlLayoutLoose, kit export)", () => {
    for (const w of [612, 660, 768]) {
      const l = nlLayoutLoose(RULER, w);
      expect(l.x(0)).toBe(24);
      expect(l.x(200)).toBeCloseTo(w - 24);
      expect(l.x(120) - l.x(0)).toBeCloseTo(12 * l.pitch);
    }
    expect(nlLayoutLoose(RULER, 400).tooNarrow).toBe(true);
  });

  it("writes m and cm without decimals", () => {
    expect(mcm("de", 205)).toBe("2 m 5 cm");
    expect(mcm("tr", 120)).toBe("1 m 20 cm");
  });
});
