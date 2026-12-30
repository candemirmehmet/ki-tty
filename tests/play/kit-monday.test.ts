// These read the kit stylesheet and README as text; the components themselves are render-tested in tests/kit.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MOTION_VARS } from "../../src/play/kit/motion.ts";
import { EMPH, GLOW } from "../../src/play/kit/tuning.ts";

const src = (path: string) => readFileSync(new URL(`../../src/play/kit/${path}`, import.meta.url), "utf8");

/** The CSS with every `@media (hover: hover) { ... }` block taken out (one level of nesting). */
function outsideHoverMedia(css: string): string {
  return css.replace(/@media \(hover: hover\) \{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
}

describe("kit: Monday batch", () => {
  const css = src("play.css");

  it("the your-turn pop in a compact row peaks lower than elsewhere", () => {
    const rule = css.match(/\[data-pl-turn="you"\] \.pl-actions\[data-compact\] \[data-pop\] \{ animation: (pl-[\w-]+) /);
    expect(rule).not.toBeNull();
    const name = rule![1];
    expect(name).not.toBe("pl-your-turn");
    // The peaks are CSS variables the stage fills from EMPH in tuning.ts.
    const frames = css.match(new RegExp(`@keyframes ${name} \\{[^@]*?scale: var\\((--[\\w-]+)\\); \\} \\}`));
    expect(frames).not.toBeNull();
    const peak = new Map([["--pl-emph", EMPH.peak], ["--pl-emph-soft", EMPH.soft]]).get(frames?.[1] ?? "");
    expect(peak).toBeDefined();
    expect(peak!).toBeLessThanOrEqual(1.08);
    expect(peak!).toBeLessThan(EMPH.peak);
  });

  it("the stage gives play.css the motion values of tuning.ts", () => {
    expect(MOTION_VARS).toMatchObject({ "--pl-emph": String(EMPH.peak), "--pl-emph-soft": String(EMPH.soft), "--pl-glow-period": `${GLOW.periodS}s` });
    for (const v of ["--pl-emph", "--pl-emph-soft", "--pl-emph-s", "--pl-glow-period", "--pl-glow-gold", "--pl-glow-calm"]) expect(css).toContain(`var(${v})`);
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

  it("the README names JudgeButtons' order prop (MB-5)", () => {
    expect(src("README.md")).toMatch(/JudgeButtons[^\n]*`order`/);
  });

  it("the README names the widths the BalanceScale beam was tested at", () => {
    expect(src("README.md")).toMatch(/BalanceScale[^\n]*452[^\n]*540/);
  });
});
