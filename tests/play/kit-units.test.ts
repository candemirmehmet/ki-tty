import { describe, expect, it } from "vitest";
import {
  UNITS,
  UNIT_WORDS,
  convert,
  mcm,
  mixedText,
  mixedWords,
  partnerOf,
  splitUnits,
  unitAt,
  unitRank,
  unitSymbol,
  unitText,
  unitWord,
  unitWords,
  unitsOf,
  usedIn,
} from "../../src/play/kit/units.ts";
import type { UnitKind } from "../../src/play/kit/units.ts";

const KINDS: readonly UnitKind[] = ["length", "mass", "volume", "time", "money"];

describe("kit units: the table", () => {
  it("ranks run smallest first inside each kind, kinds in the order length, mass, volume, time, money", () => {
    UNITS.forEach((u, i) => expect(u.rank).toBe(i));
    const kinds = UNITS.map((u) => u.kind);
    expect([...new Set(kinds)]).toEqual(KINDS);
    for (let i = 1; i < UNITS.length; i++) {
      const a = UNITS[i - 1];
      const b = UNITS[i];
      if (a && b && a.kind === b.kind) expect(b.per).toBeGreaterThan(a.per);
    }
    expect(UNITS.map((u) => u.id).join(" ")).toBe("mm cm dm m km g kg t ml dl l s min h minor major");
  });
  it("every unit has a word in both languages and a symbol where the language uses it", () => {
    for (const u of UNITS) {
      expect(unitWord(u.id).de.length).toBeGreaterThan(0);
      expect(unitWord(u.id).tr.length).toBeGreaterThan(0);
      expect(UNIT_WORDS[u.id]).toEqual(unitWord(u.id));
      for (const lang of ["de", "tr"] as const) {
        if (usedIn(lang, u.id)) expect(unitSymbol(lang, u.id).length).toBeGreaterThan(0);
        // No symbol inside a spoken word.
        expect(unitWord(u.id)[lang].split(" ")).not.toContain(unitSymbol(lang, partnerOf(lang, u.id)));
      }
    }
  });
  it("local norms: l and dl in German, L and mL in Turkish; Franken and Rappen, lira and kuruş", () => {
    expect(unitSymbol("de", "l")).toBe("l");
    expect(unitSymbol("tr", "l")).toBe("L");
    expect(unitSymbol("tr", "ml")).toBe("mL");
    expect(usedIn("tr", "dl")).toBe(false);
    expect(usedIn("tr", "dm")).toBe(false);
    expect(unitWord("major")).toEqual({ de: "Franken", tr: "lira" });
    expect(unitWord("minor")).toEqual({ de: "Rappen", tr: "kuruş" });
    expect(unitSymbol("de", "major")).toBe("Fr.");
    expect(unitSymbol("tr", "major")).toBe("TL");
    expect(unitSymbol("tr", "min")).toBe("dk");
  });
  it("a rank and an id name the same unit", () => {
    expect(unitRank("cm")).toBe(1);
    expect(unitAt(1).id).toBe("cm");
    expect(unitSymbol("de", unitRank("km"))).toBe("km");
    expect(() => unitAt(99)).toThrow(RangeError);
  });
});

describe("kit units: the sets per language and band", () => {
  it("normal: exactly the sets units.md section 2 lists per language", () => {
    const ids = (lang: "de" | "tr") => unitsOf(lang, "normal").map((r) => unitAt(r).id);
    expect(ids("de")).toEqual(["mm", "cm", "m", "km", "g", "kg", "l", "min", "h", "minor", "major"]);
    expect(ids("tr")).toEqual(["cm", "m", "km", "g", "kg", "l", "s", "min", "h", "minor", "major"]);
    expect(unitsOf("tr", "normal", "time").map((r) => unitAt(r).id)).toEqual(["s", "min", "h"]);
  });
  it("steep holds normal and more: German adds dm, t, ml, dl, s; Turkish mm, t, ml", () => {
    const de = unitsOf("de", "steep").map((r) => unitAt(r).id);
    const tr = unitsOf("tr", "steep").map((r) => unitAt(r).id);
    for (const r of unitsOf("de", "normal")) expect(unitsOf("de", "steep")).toContain(r);
    expect(de.filter((id) => !unitsOf("de", "normal").includes(unitRank(id)))).toEqual(["dm", "t", "ml", "dl", "s"]);
    expect(tr.filter((id) => !unitsOf("tr", "normal").includes(unitRank(id)))).toEqual(["mm", "t", "ml"]);
  });
  it("one kind only, smallest first", () => {
    expect(unitsOf("de", "steep", "length").map((r) => unitAt(r).id)).toEqual(["mm", "cm", "dm", "m", "km"]);
    expect(unitsOf("tr", "steep", "volume").map((r) => unitAt(r).id)).toEqual(["ml", "l"]);
  });
  it("partners: a German unit Turkish lacks maps to its partner, every other unit to itself", () => {
    expect(unitAt(partnerOf("tr", "dl")).id).toBe("ml");
    expect(unitAt(partnerOf("tr", "dm")).id).toBe("cm");
    expect(partnerOf("tr", "l")).toBe(unitRank("l"));
    for (const u of UNITS) {
      expect(partnerOf("de", u.rank)).toBe(u.rank);
      expect(usedIn("tr", partnerOf("tr", u.rank))).toBe(true);
      expect(unitAt(partnerOf("tr", u.rank)).kind).toBe(u.kind);
    }
  });
});

describe("kit units: conversion and mixed units", () => {
  it("convert: within one kind, whole results only", () => {
    expect(convert(2, "m", "cm")).toBe(200);
    expect(convert(3, "km", "m")).toBe(3000);
    expect(convert(13, "dl", "ml")).toBe(1300);
    expect(convert(1, "l", "dl")).toBe(10);
    expect(convert(2, "h", "min")).toBe(120);
    expect(convert(5, "major", "minor")).toBe(500);
    expect(convert(300, "cm", "m")).toBe(3);
    expect(() => convert(250, "cm", "m")).toThrow(RangeError);
    expect(() => convert(2, "m", "kg")).toThrow(RangeError);
    expect(() => convert(1.5, "m", "cm")).toThrow(RangeError);
  });
  it("splitUnits: the big part and the rest", () => {
    expect(splitUnits(230, "m", "cm")).toEqual({ big: 2, small: 30 });
    expect(splitUnits(205, "m", "cm")).toEqual({ big: 2, small: 5 });
    expect(splitUnits(13, "l", "dl")).toEqual({ big: 1, small: 3 });
    expect(splitUnits(35, "cm", "mm")).toEqual({ big: 3, small: 5 });
    expect(() => splitUnits(5, "cm", "m")).toThrow(RangeError);
    expect(() => splitUnits(-1, "m", "cm")).toThrow(RangeError);
  });
  it("unitText and mixedText: screen text, no thousands separator", () => {
    expect(unitText("de", 30, "cm")).toBe("30 cm");
    expect(unitText("tr", 1300, "ml")).toBe("1300 mL");
    expect(unitText("de", 1300, "ml")).toBe("1300 ml");
    expect(unitText("de", 5, "major")).toBe("5 Fr.");
    expect(mixedText("de", 230, "m", "cm")).toBe("2 m 30 cm");
    expect(mixedText("de", 200, "m", "cm")).toBe("2 m");
    expect(mixedText("de", 30, "m", "cm")).toBe("30 cm");
    expect(mixedText("de", 13, "l", "dl")).toBe("1 l 3 dl");
    expect(mixedText("tr", 1300, "l", "ml")).toBe("1 L 300 mL");
    expect(mixedText("de", 2500, "km", "m")).toBe("2 km 500 m");
    expect(mcm("de", 205)).toBe("2 m 5 cm");
    expect(mcm("tr", 120)).toBe("1 m 20 cm");
    for (let cm = 101; cm <= 999; cm++) {
      const { big, small } = splitUnits(cm, "m", "cm");
      expect(big * 100 + small).toBe(cm);
    }
  });
  it("a unit a language lacks is written in that language's partner", () => {
    expect(unitText("tr", 3, "dl")).toBe("300 mL");
    expect(mixedText("tr", 13, "l", "dl")).toBe("1 L 300 mL");
    expect(unitText("tr", 2, "dm")).toBe("20 cm");
  });
  it("words for labels and screen readers: German plural where it has one, Turkish singular after a number", () => {
    expect(unitWords("de", 1, "t")).toBe("1 Tonne");
    expect(unitWords("de", 5, "t")).toBe("5 Tonnen");
    expect(unitWords("tr", 5, "t")).toBe("5 ton");
    expect(unitWords("de", 5, "cm")).toBe("5 Zentimeter");
    expect(unitWords("de", 3, "min")).toBe("3 Minuten");
    expect(unitWords("tr", 3, "min")).toBe("3 dakika");
    expect(mixedWords("de", 205, "m", "cm")).toBe("2 Meter 5 Zentimeter");
    expect(mixedWords("tr", 205, "m", "cm")).toBe("2 metre 5 santimetre");
    expect(mixedWords("de", 100, "m", "cm")).toBe("1 Meter");
    expect(mixedWords("tr", 13, "l", "dl")).toBe("1 litre 300 mililitre");
  });
  it("no sharp s and no dashes in any word or symbol", () => {
    for (const u of UNITS) {
      for (const lang of ["de", "tr"] as const) {
        const all = `${unitWord(u.id)[lang]} ${unitWords(lang, 2, u.id)} ${unitSymbol(lang, partnerOf(lang, u.id))}`;
        expect(all).not.toMatch(/[ß\u2013\u2014]/);
      }
    }
  });
});
