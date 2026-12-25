import { describe, expect, it } from "vitest";
import { CATEGORIES, DOOR_INK } from "../../src/play/kit/categories.tsx";

/** WCAG 2 relative luminance of a #rrggbb colour. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("doors", () => {
  it("Messen hangs right after Zeit und Geld", () => {
    const ids = CATEGORIES.map((c) => c.id);
    expect(ids).toContain("messen");
    expect(ids.indexOf("messen")).toBe(ids.indexOf("zeit-geld") + 1);
  });

  it("every door has its own colour", () => {
    const colours = CATEGORIES.map((c) => c.color.toLowerCase());
    expect(new Set(colours).size).toBe(colours.length);
  });

  it("the ink on the Messen door has a contrast of at least 4.5 to 1", () => {
    const messen = CATEGORIES.find((c) => c.id === "messen");
    expect(messen).toBeDefined();
    expect(contrast(messen?.color ?? "#ffffff", DOOR_INK)).toBeGreaterThanOrEqual(4.5);
  });
});
