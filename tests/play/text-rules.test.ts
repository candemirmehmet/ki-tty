import { describe, expect, it } from "vitest";
import { literals, longLines, namesColour, siteCards, splitAllowed, stepCount, stepFindings, textEntries, whySites } from "../../scripts/text-rules.ts";

const steps = (n: number, head = "const STEPS: readonly StepDef<Step>[] = [") =>
  [head, ...Array.from({ length: n }, (_, i) => `  { id: "s${i}" },`), "];"].join("\n");

describe("literals", () => {
  it("reads one-line de and tr values with their line", () => {
    const src = "  x: { de: \"Hallo\", tr: 'Merhaba' },\n  y: {\n    de: `Zeile`,\n  },";
    expect(literals(src)).toEqual([
      { line: 1, lang: "de", text: "Hallo" },
      { line: 1, lang: "tr", text: "Merhaba" },
      { line: 3, lang: "de", text: "Zeile" },
    ]);
  });
  it("skips a template with an expression", () => expect(literals("de: `n ${n}`")).toEqual([]));
});
describe("longLines", () => {
  it("flags 231 characters, not 230", () => {
    const f = longLines("stories/a/text.ts", `de: "${"a".repeat(231)}"`);
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ rule: "long-line", line: 1, key: `stories/a/text.ts|de|${"a".repeat(40)}` });
    expect(longLines("stories/a/text.ts", `de: "${"a".repeat(230)}"`)).toEqual([]);
  });
});
describe("steps", () => {
  it("counts the ids in a STEPS list, exported or not", () => {
    expect(stepCount(steps(10))).toBe(10);
    expect(stepCount(steps(3, "export const STEPS: readonly StepDef<Step>[] = ["))).toBe(3);
    expect(stepCount("const X = 1;")).toBeNull();
  });
  it("flags more than 9, keyed by the story", () => {
    expect(stepFindings("coins", [steps(12)])).toMatchObject([{ rule: "steps", key: "coins" }]);
    expect(stepFindings("apples", [steps(9)])).toEqual([]);
    expect(stepFindings("none", ["const X = 1;"])).toEqual([]);
  });
});
describe("splitAllowed", () => {
  it("separates failing, allowed and stale entries", () => {
    const a = { rule: "steps", file: "x", line: 1, key: "a", say: "" } as const;
    const b = { ...a, key: "b" };
    expect(splitAllowed([a, b], ["a", "gone"])).toEqual({ fail: [b], allowed: [a], stale: ["gone"] });
  });
});
describe("textEntries", () => {
  it("reads one-line and multi-line entries, skips functions", () => {
    const src = [
      "export const T = {",
      '  whyA: { de: "Kurz", tr: "Kısa" },',
      "  whyB: {",
      '    de: "Lang und lang",',
      '    tr: "Uzun",',
      "  },",
      "  basket: (n: number): Bi => ({ de: `Korb ${n}`, tr: `${n}` }),",
      "};",
    ].join("\n");
    const m = textEntries(src);
    expect(m.get("whyA")).toEqual({ de: "Kurz", tr: "Kısa" });
    expect(m.get("whyB")).toEqual({ de: "Lang und lang", tr: "Uzun" });
    expect(m.has("basket")).toBe(false);
  });
});
describe("whySites", () => {
  it("reads inline reasons and the right prop", () => {
    const src = ["<WhyChooser", "  right=\"a\"", "  reasons={[", '    { id: "a", text: T.whyA },', '    { id: "b", text: T.whyB },', "  ]}", "/>"].join("\n");
    expect(whySites(src)).toEqual([{ line: 1, right: "a", cards: [{ id: "a", key: "whyA" }, { id: "b", key: "whyB" }] }]);
  });
  it("resolves a module constant and reports a missing right", () => {
    const src = ['const REASONS: readonly Reason[] = [', '  { id: "x", text: T.r1 },', "];", "<WhyChooser reasons={REASONS} onPick={pick} />"].join("\n");
    expect(whySites(src)).toEqual([{ line: 4, right: null, cards: [{ id: "x", key: "r1" }] }]);
  });
});
describe("siteCards", () => {
  const m = new Map([["whyA", { de: "Kurz", tr: "Kısa" }], ["whyB", { de: "Lang" }]]);
  it("builds both languages", () =>
    expect(siteCards({ line: 1, right: "a", cards: [{ id: "a", key: "whyA" }] }, m)).toEqual([{ id: "a", text: { de: "Kurz", tr: "Kısa" } }]));
  it("gives up when a language is missing", () =>
    expect(siteCards({ line: 1, right: "a", cards: [{ id: "a", key: "whyA" }, { id: "b", key: "whyB" }] }, m)).toBeNull());
});
describe("namesColour", () => {
  it("finds a button named by its colour", () => {
    expect(namesColour("Klick auf den grünen Knopf Jetzt üben", "de")).toBe(true);
    expect(namesColour("Drück den gelben Knopf.", "de")).toBe(true);
    expect(namesColour("Yeşil düğmeye tıkla.", "tr")).toBe(true);
    expect(namesColour("Der Apfel ist rot.", "de")).toBe(false);
  });
});
