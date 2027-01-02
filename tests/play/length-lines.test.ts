import { describe, expect, it } from "vitest";
import { KIT } from "../../src/play/kit/text.ts";
import { PRACTICE, makeRound } from "../../src/play/stories/length/draws.ts";
import type { LnRound } from "../../src/play/stories/length/draws.ts";
import { opener, rightLine, roundLines } from "../../src/play/stories/length/Practice.tsx";
import { T } from "../../src/play/stories/length/text.ts";
import { sample } from "./sample.ts";

const all = (): LnRound[] => [
  ...sample(PRACTICE, "normal", 200).map((d, i) => makeRound(d, "normal", "de", i % 3 === 0, i % 2 === 0)),
  ...sample(PRACTICE, "steep", 200).map((d) => makeRound(d, "steep", "de")),
];

describe("length practice lines", () => {
  it("every kind has a help and a hint in each phase, and the done pair at the end", () => {
    for (const r of all()) {
      for (const phase of ["start", "read", "check"] as const) {
        const { help, hint } = roundLines(r, phase);
        expect(help.de.length, `${r.kind} ${phase}`).toBeGreaterThan(0);
        expect(hint.de.length, `${r.kind} ${phase}`).toBeGreaterThan(0);
      }
      expect(roundLines(r, "done")).toEqual({ help: T.p.doneHelp, hint: T.p.doneHint });
    }
  });

  it("a claim is said in recorded pieces: the fixed line, the number, the unit", () => {
    const r = all().find((x) => x.kind === "claim");
    expect(r).toBeDefined();
    if (!r) return;
    const line = opener(r);
    expect(line.parts?.de).toEqual([T.p.iSay.de, String(r.said), T.unit.cm.de]);
  });

  it("a right line has a clip for every piece: numbers at most 1000, general wording for km and m-and-cm", () => {
    for (const r of all()) {
      const line = rightLine(r);
      for (const p of line.parts?.de ?? []) if (/^\d+$/.test(p)) expect(Number(p)).toBeLessThanOrEqual(1000);
      if (r.kind === "km") expect(line).toBe(T.p.kmRight);
      if (r.kind === "toM") expect(line).toBe(T.p.toMRight);
    }
  });

  it("a fit round's help names the units of the band it was drawn in (D3: Turkish has no mm)", () => {
    const tr = sample(PRACTICE, "normal", 200).map((d) => makeRound(d, "normal", "tr")).filter((r) => r.kind === "fit");
    expect(tr.length).toBeGreaterThan(0);
    for (const r of tr) expect(roundLines(r, "read").help).toBe(T.p.fitHelp3);
    const de = all().filter((r) => r.kind === "fit");
    for (const r of de) expect(roundLines(r, "read").help).toBe(T.p.fitHelp);
  });

  it("the Turkish main path never says milimetre (D3)", () => {
    const main = [T.idea.rules, T.fits.scene3, T.fits.help3, T.p.fitHelp3, ...Object.values(T.count)];
    for (const line of main) expect(line.tr, line.tr).not.toMatch(/milimetre/i);
    for (const line of [T.fits.scene3, T.fits.help3, T.p.fitHelp3, ...Object.values(T.count)]) expect(line.de, line.de).not.toMatch(/Millimeter/);
  });

  it("the verdict pair is the kit's (D6)", () => {
    expect(KIT.yes.de).toBe("Ja, das stimmt");
    expect(KIT.no.tr).toBe("Hayır, farklı");
  });
});
