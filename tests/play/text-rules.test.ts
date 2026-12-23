import { describe, expect, it } from "vitest";
import { literals, longLines, splitAllowed, stepCount, stepFindings } from "../../scripts/text-rules.ts";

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
