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
// The DOM order of pans, stand and chips is render-tested in tests/kit; the pixels by walk:balance-scale-under.
