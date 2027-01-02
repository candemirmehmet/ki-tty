import { describe, expect, it } from "vitest";
import type { Bi } from "../../src/play/kit/types.ts";
import { PRACTICE, makeRound } from "../../src/play/stories/liquids/draws.ts";
import type { LqRound } from "../../src/play/stories/liquids/draws.ts";
import { Fragment, createElement } from "react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { choiceText, opener, question, rightLine, roundLines, withLitre } from "../../src/play/stories/liquids/Practice.tsx";
import { T } from "../../src/play/stories/liquids/text.ts";
import { sample } from "./sample.ts";

const all = (lang: "de" | "tr"): LqRound[] => [
  ...sample(PRACTICE, "normal", 200).map((d, i) => makeRound(d, "normal", lang, { right: i % 2 === 0 })),
  ...sample(PRACTICE, "steep", 200).map((d, i) => makeRound(d, "steep", lang, { same: i % 5 === 0 })),
];

const lines = (o: object): Bi[] =>
  Object.values(o).flatMap((v) => (typeof v === "function" ? [] : v && typeof v === "object" && "de" in v ? [v as Bi] : lines(v as object)));

describe("liquids practice lines", () => {
  it("every kind has a help, a hint and an opener; the done pair at the end", () => {
    for (const r of all("de")) {
      for (const phase of ["start", "check"] as const) {
        const { help, hint } = roundLines(r, phase);
        expect(help.de.length, `${r.kind} ${phase}`).toBeGreaterThan(0);
        expect(hint.de.length, `${r.kind} ${phase}`).toBeGreaterThan(0);
      }
      expect(opener(r).de.length).toBeGreaterThan(0);
      expect(roundLines(r, "done")).toEqual({ help: T.practice.doneHelp, hint: T.practice.doneHint });
      expect(rightLine(r).parts, "general wording, no number piece").toBeUndefined();
    }
  });

  it("screen text: German dl and ml, Turkish çay bardağı in normal and mL in steep (D4)", () => {
    const de = all("de");
    const tr = all("tr");
    const two = de.find((r) => r.kind === "two");
    const trTwo = tr.find((r) => r.kind === "two");
    expect(two && question("de", two)).toMatch(/^1 l \d dl = \? dl$/);
    expect(trTwo && question("tr", trTwo)).toMatch(/^1 L \d00 mL = \? mL$/);
    if (two) expect(choiceText("tr", two, 13)).toBe("1300 mL");
    const read = tr.find((r) => r.kind === "read");
    if (read) expect(choiceText("tr", read, 3)).toBe("3 çay bardağı");
  });

  it("the Turkish main path never says mililitre; only the steep lines do (D4)", () => {
    const main = [T.intro, T.tall, T.guess, T.fill, T.why, T.half, T.idea, T.ex, { a: T.whyA, b: T.whyB, c: T.whyC }];
    for (const line of main.flatMap(lines)) expect(line.tr, line.tr).not.toMatch(/mililitre/i);
    const normal = [T.practice.fill, T.practice.fillHelp, T.practice.read, T.practice.readHelp, T.practice.tallClaim, T.practice.tallHelp];
    for (const line of normal) expect(line.tr).not.toMatch(/mililitre/i);
  });

  it("the German litre on screen is the serif l; Turkish L and dl stay plain text", () => {
    const html = (n: ReactNode) => renderToStaticMarkup(createElement(Fragment, null, n));
    expect(html(withLitre("1 l 3 dl = ? dl"))).toBe('1\u00a0<span class="pl-unit">l</span> 3 dl = ? dl');
    expect(html(withLitre("1 l"))).toBe('1\u00a0<span class="pl-unit">l</span>');
    expect(withLitre("1 L 300 mL = ? mL")).toBe("1 L 300 mL = ? mL");
    expect(withLitre("13 dl")).toBe("13 dl");
  });

  it("spoken lines never say a unit symbol (dl, l, ½): those are screen text", () => {
    const spoken = [T.intro, T.tall, T.guess, T.fill, T.why, T.half, T.idea, T.ex, T.practice, { a: T.whyA, b: T.whyB, c: T.whyC }].flatMap(lines);
    for (const line of spoken) {
      expect(line.de, line.de).not.toMatch(/\d\s*(dl|ml|l)\b|½/);
      expect(line.tr, line.tr).not.toMatch(/\d\s*(mL|L)\b|½/);
    }
  });
});
