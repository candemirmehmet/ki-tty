// The play project has no DOM, so these read the kit's source text, as kit-props.test.ts does.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const src = (path: string) => readFileSync(new URL(`../../src/play/kit/${path}`, import.meta.url), "utf8");

/** The CSS with every `@media (hover: hover) { ... }` block taken out (one level of nesting). */
function outsideHoverMedia(css: string): string {
  return css.replace(/@media \(hover: hover\) \{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
}

describe("kit: Monday batch", () => {
  const ui = src("ui.tsx");
  const css = src("play.css");

  it("BigButton hover lifts the button and keeps its size (MB-2)", () => {
    const fn = ui.slice(ui.indexOf("function BigButton("), ui.indexOf("export interface JudgeChoice"));
    expect(fn).toMatch(/whileHover=\{[^}]*\{ y: -3 \}\}/);
    expect(fn).not.toMatch(/whileHover=\{[^}]*scale/);
  });

  it("the your-turn pop in a compact row peaks lower than elsewhere", () => {
    const rule = css.match(/\[data-pl-turn="you"\] \.pl-actions\[data-compact\] \[data-pop\] \{ animation: (pl-[\w-]+) /);
    expect(rule).not.toBeNull();
    const name = rule![1];
    expect(name).not.toBe("pl-your-turn");
    const frames = css.match(new RegExp(`@keyframes ${name} \\{[^@]*?scale: (\\d\\.\\d+); \\} \\}`));
    expect(frames).not.toBeNull();
    expect(Number(frames![1])).toBeLessThanOrEqual(1.08);
  });

  it("a door clips its icon's blank margin; the icon box itself is not clipped (MB-3)", () => {
    expect(css).toMatch(/\.pl-doors \.pl-door \{[^}]*overflow: clip/);
    expect(css).not.toMatch(/\.pl-tile-icon \{[^}]*overflow: clip/);
  });

  it("grid hover rules sit only inside @media (hover: hover) (1b m8)", () => {
    const rest = outsideHoverMedia(css);
    expect(rest).not.toMatch(/\.pl-grid-spot:hover/);
    expect(rest).not.toMatch(/\.pl-grid-tap\[aria-disabled="true"\]:hover/);
    expect(css).toMatch(/@media \(hover: hover\) \{[^}]*\.pl-grid-tap:hover[^}]*\}\s*\.pl-grid-tap\[aria-disabled="true"\]:hover/);
  });

  it("JudgeButtons takes an optional order kept by its caller (MB-5)", () => {
    const fn = ui.slice(ui.indexOf("export function JudgeButtons<"), ui.indexOf("export function", ui.indexOf("export function JudgeButtons<") + 1));
    expect(fn).toMatch(/order\?: readonly number\[\]/);
    expect(fn).toMatch(/useMountOrder\(choices\.length\)/);
    expect(src("README.md")).toMatch(/JudgeButtons[^\n]*`order`/);
  });

  it("the README names the widths the BalanceScale beam was tested at", () => {
    expect(src("README.md")).toMatch(/BalanceScale[^\n]*452[^\n]*540/);
  });
});
