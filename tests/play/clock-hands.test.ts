import { describe, expect, it } from "vitest";
import { bandAt, chooserAbove, handGap, handsApart, numberUnderKnob, polar } from "../../src/play/kit/clock-math.ts";
import type { HandBand } from "../../src/play/kit/clock-math.ts";
describe("hands", () => {
  it("handGap wraps at 360", () => { expect(handGap(350, 10)).toBe(20); expect(handGap(0, 180)).toBe(180); });
  it("12:00 and 1:05 are close, 3:00 is apart", () => {
    expect(handsApart(0)).toBe(false);
    expect(handsApart(65)).toBe(false);
    expect(handsApart(180)).toBe(true);
  });
  it("works past 12 hours and below zero", () => { expect(handsApart(900)).toBe(true); expect(handsApart(-540)).toBe(true); });
});

// Size 280 (R 140) with the knob: the long hand at 12 covers the number 12 (48 px circle at 0.7 R).
const R = 140;
const knob = polar(0, 0, 0.86 * R, 0);
const twelve = polar(0, 0, 0.7 * R, 0);
describe("the covered number", () => {
  it("a tap 0.6 of the knob's radius from its centre, inside the number, is the number's ring", () => {
    const p = { x: knob.x, y: knob.y + 0.6 * 28 };
    expect(numberUnderKnob(p, twelve, knob, 48, 56)).toBe(true);
  });
  it("the knob's centre stays the knob's, a point off the number is not the number's", () => {
    expect(numberUnderKnob(knob, twelve, knob, 48, 56)).toBe(false);
    expect(numberUnderKnob({ x: twelve.x + 30, y: twelve.y }, twelve, knob, 48, 56)).toBe(false);
  });
});

describe("hand bands", () => {
  // 3:00 at size 280 with the knob: the long band ends where the knob's circle begins.
  const bands: HandBand[] = [["short", 0.18 * R, 0.55 * R, 56, 90], ["long", 0.18 * R, 0.86 * R - 28, 48, 0]];
  it("a tap on the long hand under the covered 12 is the long hand's", () => {
    expect(bandAt(0, -80, 0, 0, bands)).toBe("long");
    expect(bandAt(60, 0, 0, 0, bands)).toBe("short");
  });
  it("past the band's end or beside both hands is no hand", () => {
    expect(bandAt(0, -100, 0, 0, bands)).toBe(null);
    expect(bandAt(-60, 60, 0, 0, bands)).toBe(null);
  });
});

describe("the hand chooser's place", () => {
  it("goes above the centre while the long hand points into the lower half (6:30), else below", () => {
    expect(chooserAbove(180)).toBe(true);
    expect(chooserAbove(91)).toBe(true);
    expect(chooserAbove(0)).toBe(false);
    expect(chooserAbove(90)).toBe(false);
    expect(chooserAbove(270)).toBe(false);
    expect(chooserAbove(540)).toBe(true);
  });
});
