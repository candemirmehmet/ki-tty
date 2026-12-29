import { at as atIndex } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import { PIECES, pieceKey, stacksTotal } from "../../src/play/kit/money-math.ts";
import { nlTicks } from "../../src/play/kit/number-line-math.ts";
import type { Band } from "../../src/play/kit/practice.ts";
import type { Lang } from "../../src/play/kit/types.ts";
import { whyGiveaway } from "../../src/play/kit/why-check.ts";
import { PRACTICE, claimKind, comicOptions, drawRound, land, relang, roundOf, slipOf, totalOptions, validRound } from "../../src/play/stories/change/draws.ts";
import type { Round, RoundState } from "../../src/play/stories/change/draws.ts";
import { changePieces, digitByDigit, digitCount, hintFor, jumpText, lineFor, mistakeFor, openers, restStays, skipsToNote, standAt, stops, viewFor } from "../../src/play/stories/change/jumps.ts";
import type { Stand } from "../../src/play/stories/change/jumps.ts";
import { T } from "../../src/play/stories/change/text.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const LANGS: readonly Lang[] = ["de", "tr"];
const BANDS: readonly Band[] = ["normal", "steep"];
const rounds = (lang: Lang, band: Band, n = 500): Round[] => sample(PRACTICE[lang][band], band, n).map((d) => roundOf(d, band, lang));
const r = (price: number, note: number, band: Band, lang: Lang): Round => ({ price, note, band, lang, claim: null });
const placeOf = (options: readonly number[], right: number) => [...options].sort((a, b) => a - b).indexOf(right);

describe("change: Opa's stops", () => {
  it("counts up to the whole Franken, the ten, then the note", () => {
    expect(stops(300, 2000, "normal", "de")).toEqual([1000, 2000]);
    expect(stops(350, 2000, "normal", "de")).toEqual([400, 1000, 2000]);
    expect(stops(950, 2000, "normal", "de")).toEqual([1000, 2000]);
    expect(stops(1350, 2000, "normal", "de")).toEqual([1400, 2000]);
    expect(stops(3500, 20000, "normal", "tr")).toEqual([4000, 20000]);
    expect(stops(1005, 5000, "steep", "de")).toEqual([1100, 2000, 5000]);
    expect(stops(4895, 5000, "steep", "de")).toEqual([4900, 5000]);
    expect(stops(3700, 5000, "steep", "tr")).toEqual([4000, 5000]);
  });

  it("every view on the way is a whole-number line of at most 20 ticks that holds the next stop", () => {
    for (const lang of LANGS)
      for (const band of BANDS)
        for (const round of rounds(lang, band, 200)) {
          let at = round.price;
          const normal = viewFor(round.price, atIndex(stops(round.price, round.note, band, lang), 0), band, lang);
          for (const next of stops(round.price, round.note, band, lang)) {
            const view = band === "normal" ? normal : viewFor(at, next, band, lang);
            const ticks = nlTicks(view);
            expect(ticks.length, `${lang} ${band} ${at} to ${next}`).toBeLessThanOrEqual(20);
            expect(ticks).toContain(next);
            expect(view.from).toBeLessThanOrEqual(at);
            at = next;
          }
        }
  });
});

describe("change: practice draws", () => {
  it("keep the ranges of script section 3, with two stops at least and the change never the price", () => {
    for (const lang of LANGS)
      for (const band of BANDS)
        for (const round of rounds(lang, band)) {
          const { price, note } = round;
          const where = `${lang} ${band} ${price} of ${note}`;
          expect(stops(price, note, band, lang).length, where).toBeGreaterThanOrEqual(2);
          expect(note - price, where).not.toBe(price);
          expect(validRound(round), where).toBe(true);
          if (lang === "de" && band === "normal") {
            expect(note).toBe(2000);
            const whole = price % 100 === 0;
            expect(whole ? price >= 300 && price <= 900 : price % 100 === 50 && price >= 350 && price <= 1850, where).toBe(true);
            expect(whole && price >= 1000, where).toBe(false);
          }
          if (lang === "tr" && band === "normal") {
            expect(note).toBe(20000);
            expect(price % 100 === 0 && (price / 100) % 10 === 5 && price >= 3500 && price <= 18500, where).toBe(true);
          }
          if (lang === "de" && band === "steep") {
            expect([5000, 10000]).toContain(note);
            expect(price % 5 === 0 && price % 50 !== 0 && price >= 1005 && price <= note - 105, where).toBe(true);
          }
          if (lang === "tr" && band === "steep") {
            expect([5000, 10000, 20000]).toContain(note);
            expect(price % 100 === 0 && (price / 100) % 5 !== 0 && price >= 1100 && price <= note - 1100, where).toBe(true);
          }
        }
  });

  it("pays every jump with pieces of the language's money", () => {
    for (const lang of LANGS)
      for (const band of BANDS)
        for (const round of rounds(lang, band, 200)) {
          let at = round.price;
          for (const next of stops(round.price, round.note, band, lang)) {
            const pieces = changePieces(next - at, lang);
            expect(pieces.reduce((s, p) => s + p.value, 0)).toBe(next - at);
            for (const p of pieces) expect(PIECES[lang].map(pieceKey)).toContain(pieceKey(p));
            at = next;
          }
        }
    expect(changePieces(2700, "tr").map(pieceKey)).toEqual(["n2000", "c500", "c100", "c100"]);
    expect(changePieces(2700, "de").map(pieceKey)).toEqual(["n2000", "c500", "c200"]);
  });
});

describe("change: KI-tty's slips", () => {
  it("the rest stays, and digit by digit", () => {
    expect(restStays(2000, 1360, "de")).toBe(760);
    expect(restStays(2000, 1350, "de")).toBe(750);
    expect(restStays(20000, 13500, "tr")).toBe(7500);
    expect(digitByDigit(5000, 3700)).toBe(2700);
  });

  it("claims only where the slip differs from the price and the answer", () => {
    expect(claimKind(r(1050, 2000, "normal", "de"), "normal", "de")).toBeNull();
    expect(claimKind(r(10500, 20000, "normal", "tr"), "normal", "tr")).toBeNull();
    expect(claimKind(r(3700, 5000, "steep", "tr"), "steep", "tr")).toBe("digits");
    for (const lang of LANGS)
      for (const band of BANDS)
        for (const round of rounds(lang, band)) {
          const kind = claimKind(round, band, lang);
          if (lang === "de" && band === "normal" && kind !== null) expect(round.price % 100).toBe(50);
          if (lang === "tr" && band === "steep" && round.note === 5000) expect(kind === null || kind === "digits").toBe(true);
          if (kind !== null) {
            const slip = slipOf(round, kind);
            expect(slip).not.toBe(round.price);
            expect(slip).not.toBe(round.note - round.price);
          }
        }
  });

  it("the one mistake of a round has the answer's digit count and differs from the price and the answer", () => {
    const rand = mulberry32(7);
    expect(mistakeFor(r(1050, 2000, "normal", "de"), rand)).toBeNull();
    for (const lang of LANGS)
      for (const band of BANDS)
        for (const round of rounds(lang, band)) {
          const m = mistakeFor(round, rand);
          if (m === null) continue;
          const answer = round.note - round.price;
          expect(digitCount(m, lang)).toBe(digitCount(answer, lang));
          expect(m).not.toBe(answer);
          expect(m).not.toBe(round.price);
        }
  });

  it("the first round after Jetzt üben or a band switch has no claim; later claims only where claimKind allows", () => {
    const rand = mulberry32(11);
    for (const lang of LANGS)
      for (const band of BANDS)
        for (let i = 0; i < 200; i++) {
          expect(drawRound(band, lang, null, true, rand).round.claim).toBeNull();
          const s = drawRound(band, lang, null, false, rand);
          if (s.round.claim !== null) expect(s.round.claim).toBe(claimKind(s.round, band, lang));
          else expect(s.right).toBe(false);
        }
  });
});

describe("change: lines by language", () => {
  it("the Turkish path never picks a German-only line", () => {
    const keys = (["rappen", "whole", "round"] as Stand[]).flatMap((s) => [lineFor(s, "tr"), hintFor(s, "tr")]);
    for (const price of [3500, 13600, 3700]) keys.push(...Object.values(openers(price, "tr")));
    for (const key of keys) expect(T.practice[key].tr, key).not.toBe("");
    expect(lineFor("rappen", "de")).toBe("nextR");
    expect(openers(1350, "de").scene).toBe("sceneR");
    expect(openers(1300, "de").scene).toBe("scene");
  });

  it("a first tap on the note waits for a stop short of it, in every band", () => {
    for (const lang of LANGS)
      for (const band of BANDS)
        for (const round of rounds(lang, band, 100)) {
          expect(skipsToNote(0, round.note, round.note)).toBe(true);
          expect(skipsToNote(1, round.note, round.note)).toBe(false);
          expect(skipsToNote(0, atIndex(stops(round.price, round.note, band, lang), 0), round.note)).toBe(false);
        }
    expect(openers(1350, "de").big).toBe("bigR");
    expect(openers(13500, "tr").big).toBe("big");
  });

  it("arc text uses the coin caption form", () => {
    expect(jumpText("de", 40)).toBe("40 Rp.");
    expect(jumpText("de", 600)).toBe("6 Fr.");
    expect(jumpText("tr", 400)).toBe("4 TL");
  });

  it("names the note when it is the next stop", () => {
    expect(standAt(1400, 2000, "normal", "de")).toBe("round");
    expect(standAt(1350, 2000, "normal", "de")).toBe("rappen");
    expect(standAt(400, 2000, "normal", "de")).toBe("whole");
    expect(standAt(1000, 2000, "normal", "de")).toBe("round");
    expect(standAt(3700, 5000, "steep", "tr")).toBe("whole");
  });

  it("the WHY cards give nothing away", () => {
    expect(whyGiveaway([{ id: "a", text: T.whyA }, { id: "b", text: T.whyB }, { id: "c", text: T.whyC }], "a")).toBeNull();
  });
});

describe("change: options", () => {
  it("the total's place moves over every band and language, all options of one width", () => {
    for (const lang of LANGS)
      for (const band of BANDS)
        for (const round of rounds(lang, band, 60)) {
          const rand = mulberry32(round.price);
          const answer = round.note - round.price;
          const places = new Set<number>();
          for (let i = 0; i < 12; i++) {
            const o = totalOptions(round, rand);
            expect(o).toContain(answer);
            expect(o.length).toBe(3);
            for (const n of o) expect(digitCount(n, lang), `${lang} ${band} ${round.price}: ${o}`).toBe(digitCount(answer, lang));
            places.add(placeOf(o, answer));
          }
          expect(places.size, `${lang} ${band} ${round.price}`).toBeGreaterThanOrEqual(2);
        }
  });

  it("step 7: 6.40 against the slip 7.60 (64 and 76 lira), the place drawn", () => {
    for (const [lang, right, slip] of [["de", 640, 760], ["tr", 6400, 7600]] as const) {
      const rand = mulberry32(5);
      const places = new Set<number>();
      let slips = 0;
      for (let i = 0; i < 12; i++) {
        const o = comicOptions(lang, rand);
        expect(o).toContain(right);
        if (o.includes(slip)) slips += 1;
        for (const n of o) expect(digitCount(n, lang)).toBe(digitCount(right, lang));
        for (const n of o) expect(n % (lang === "de" ? 10 : 100)).toBe(0);
        places.add(placeOf(o, right));
      }
      expect(places.size).toBeGreaterThanOrEqual(2);
      expect(slips).toBeGreaterThan(0);
    }
  });
});

describe("change: a round in play", () => {
  const start = (round: Round): RoundState => ({ round, right: true, reached: [], tray: {} });

  it("a landing lays that jump's change in the tray", () => {
    const s = land(land(start(r(1350, 2000, "normal", "de")), 1400), 2000);
    expect(s.reached).toEqual([1400, 2000]);
    expect(stacksTotal(s.tray)).toBe(650);
  });

  it("relang keeps the round kind; the times-ten image keeps her stops and tray, a new draw starts empty", () => {
    const plain = land(start(r(1350, 2000, "normal", "de")), 1400);
    const tr = relang(plain, "tr");
    expect(tr.round).toMatchObject({ price: 13500, note: 20000, band: "normal", lang: "tr", claim: null });
    expect(tr.reached).toEqual([14000]);
    expect(tr.tray).toEqual(land(start(tr.round), 14000).tray);
    const back = relang(tr, "de");
    expect(back.round).toEqual(plain.round);
    expect(back.reached).toEqual([1400]);
    expect(back.tray).toEqual(plain.tray);
    for (const band of BANDS)
      for (const round of rounds("de", band, 100)) {
        const claim = claimKind(round, band, "de");
        const first = atIndex(stops(round.price, round.note, band, "de"), 0);
        const s = land({ ...start({ ...round, claim }), right: false }, first);
        const t = relang(s, "tr");
        expect(t.round.lang).toBe("tr");
        expect(t.round.band).toBe(band);
        expect(t.round.claim === null).toBe(claim === null);
        expect(t.right).toBe(false);
        expect(validRound(t.round)).toBe(true);
        const image = t.round.price === round.price * 10 && t.round.note === round.note * 10;
        expect(t.reached).toEqual(image ? [first * 10] : []);
        expect(t.tray).toEqual(image ? land(start(t.round), first * 10).tray : {});
        const back = relang(t, "de");
        expect(back.round.claim === null).toBe(claim === null);
      }
  });

  it("2000 round trips de, tr, de give back the same German round, and tr, de, tr the same Turkish one", () => {
    const rand = mulberry32(2026);
    for (let i = 0; i < 2000; i++) {
      const band = atIndex(BANDS, i % 2);
      const de = drawRound(band, "de", null, i % 3 === 0, rand);
      const tr = relang(de, "tr");
      const back = relang(tr, "de");
      expect(back.round).toEqual(de.round);
      expect(back.right).toBe(de.right);
      expect(relang(back, "tr").round).toEqual(tr.round);
    }
  });
});
