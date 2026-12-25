// The play project has no DOM, so these read the kit's source text. They pin that the props exist and reach BigButton.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const src = (path: string) => readFileSync(new URL(`../../src/play/kit/${path}`, import.meta.url), "utf8");

/** The source from `export function <name>(` up to the next `export`. */
function body(text: string, name: string): string {
  const start = text.indexOf(`export function ${name}(`);
  expect(start).toBeGreaterThanOrEqual(0);
  const end = text.indexOf("\nexport ", start + 1);
  return text.slice(start, end < 0 ? undefined : end);
}

describe("kit props", () => {
  const ui = src("ui.tsx");

  it("StartButton takes quiet and pop, default false", () => {
    expect(ui).toMatch(/export function StartButton\(\{[^}]*quiet[^}]*pop/);
    const fn = body(ui, "StartButton");
    expect(fn).toMatch(/quiet = false/);
    expect(fn).toMatch(/pop = false/);
    expect(fn).toMatch(/<BigButton[^>]*quiet=\{quiet( \?\? false)?\}/);
    expect(fn).toMatch(/<BigButton[^>]*pop=\{pop( \?\? false)?\}/);
  });

  it("MoreExamples takes quiet", () => {
    expect(ui).toMatch(/export function MoreExamples\(\{[^}]*quiet/);
    const fn = body(ui, "MoreExamples");
    expect(fn).toMatch(/quiet = false/);
    expect(fn).toMatch(/<BigButton[^>]*quiet=\{quiet( \?\? false)?\}/);
  });

  it("step dots carry data-kind", () => {
    expect(src("steps.tsx")).toContain("data-kind=");
  });
});
