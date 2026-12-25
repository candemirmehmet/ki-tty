import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { panWidth, tiltOf } from "../../src/play/kit/balance-scale.tsx";

describe("BalanceScale maths", () => {
  it("the heavier side goes down: 1 for the left, -1 for the right, 0 level", () => {
    expect(tiltOf(5, 3)).toBe(1);
    expect(tiltOf(3, 5)).toBe(-1);
    expect(tiltOf(4, 4)).toBe(0);
    expect(tiltOf(250, 250)).toBe(0);
  });

  it("each pan is half of the width less the 28 px between the pans", () => {
    expect(panWidth(540)).toBe(256);
    expect(panWidth(452)).toBe(212);
  });
});

// The play project has no DOM, so this reads the source. The pixels are measured by walk:balance-scale-under.
describe("BalanceScale under chips", () => {
  const src = readFileSync(new URL("../../src/play/kit/balance-scale.tsx", import.meta.url), "utf8");
  const jsx = src.slice(src.indexOf("export function BalanceScale("));

  it("a pan holds only its load and its dish, so a chip on one side never lifts that dish", () => {
    const pans = jsx.slice(jsx.indexOf('className="pl-scale-pans"'), jsx.indexOf('className="pl-scale-stand"'));
    expect(pans).not.toContain("under");
    expect(pans.match(/className="pl-scale-pan"/g)).toHaveLength(2);
  });

  it("the chips have their own row after the stand, each moving with its pan", () => {
    const stand = jsx.indexOf('className="pl-scale-stand"');
    const row = jsx.indexOf('className="pl-scale-unders"');
    expect(row).toBeGreaterThan(stand);
    const chips = jsx.slice(row);
    expect(chips).toMatch(/className="pl-scale-under" animate=\{\{ y: tilt \* 18 \}\}[\s\S]*under\?\.left/);
    expect(chips).toMatch(/className="pl-scale-under" animate=\{\{ y: -tilt \* 18 \}\}[\s\S]*under\?\.right/);
  });

  it("without under there is no chip row (balance today)", () => {
    expect(jsx).toMatch(/\(under\?\.left !== undefined \|\| under\?\.right !== undefined\) && \(/);
  });
});
