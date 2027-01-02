import { describe, expect, it } from "vitest";
import type { Bi } from "../../src/play/kit/types.ts";
import { PRACTICE, makeRound } from "../../src/play/stories/units/draws.ts";
import type { UnRound } from "../../src/play/stories/units/draws.ts";
import { opener, rightLine, roundLines } from "../../src/play/stories/units/Practice.tsx";
import { REF_LINE, T } from "../../src/play/stories/units/text.ts";
import { sample } from "./sample.ts";

const all: UnRound[] = [
  ...sample(PRACTICE, "normal", 200).map((d, i) => makeRound(d, "normal", { claim: i % 3 === 0, truth: i % 2 === 0, big: i % 4 < 2 })),
  ...sample(PRACTICE, "steep", 200).map((d, i) => makeRound(d, "steep", { claim: i % 3 === 0, truth: i % 2 === 0, big: i % 4 < 2 })),
];

const lines = (o: object): Bi[] =>
  Object.values(o).flatMap((v) => (typeof v === "function" ? [] : v && typeof v === "object" && "de" in v ? [v as Bi] : lines(v as object)));

const { L: _labels, ...SPOKEN } = T;

describe("units practice lines", () => {
  it("every kind has a help, a hint and an opener; the done pair at the end; no number in the right line", () => {
    for (const r of all) {
      for (const phase of ["start", "fix"] as const) {
        const { help, hint } = roundLines(r, phase);
        expect(help.de.length, `${r.kind} ${phase}`).toBeGreaterThan(0);
        expect(hint.tr.length, `${r.kind} ${phase}`).toBeGreaterThan(0);
      }
      expect(opener(r).de.length).toBeGreaterThan(0);
      expect(roundLines(r, "done")).toEqual({ help: T.practice.doneHelp, hint: T.practice.doneHint });
      expect(rightLine(r).de, "general wording").not.toMatch(/\d/);
    }
  });

  it("spoken lines never say a unit symbol: those are screen text", () => {
    for (const line of [...lines(SPOKEN), ...lines(REF_LINE)]) {
      expect(line.de, line.de).not.toMatch(/\d\s*(mm|cm|dm|m|km|g|kg|t|ml|dl|l|s|min|h|Rp\.|Fr\.)(?=[\s.,!?]|$)/);
      expect(line.tr, line.tr).not.toMatch(/\d\s*(mm|cm|m|km|g|kg|t|mL|L|sn|dk|sa|kr|TL)(?=[\s.,!?]|$)/);
    }
  });

  it("the Turkish main path never says milimetre, mililitre or a deci unit (D3)", () => {
    const main = [T.intro, T.ask, T.refs, T.fit, T.claim, T.why, T.idea, T.ex, { a: T.whyA, b: T.whyB, c: T.whyC }];
    const refs = [REF_LINE.cm, REF_LINE.m, REF_LINE.km, REF_LINE.g, REF_LINE.kg, REF_LINE.l, REF_LINE.half];
    for (const line of [...main.flatMap(lines), ...refs]) expect(line.tr, line.tr).not.toMatch(/milimetre|mililitre|desi/i);
  });

  it("KI-tty's claim step says her wrong unit and the fitting one: 3 Meter, then 3 Zentimeter", () => {
    expect(T.claim.claim.de).toMatch(/3 Meter/);
    expect(T.claim.fixed.de).toMatch(/3 Zentimeter/);
    expect(T.claim.claim.tr).toMatch(/3 metre/);
    expect(T.claim.fixed.tr).toMatch(/3 santimetre/);
  });
});
