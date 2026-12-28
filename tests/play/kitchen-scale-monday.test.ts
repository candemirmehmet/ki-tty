import { describe, expect, it } from "vitest";
import { roundLines } from "../../src/play/stories/kitchen-scale/Practice.tsx";
import type { KsRound } from "../../src/play/stories/kitchen-scale/draws.ts";
import { T } from "../../src/play/stories/kitchen-scale/text.ts";

const base: KsRound = { kind: "convert", g: 0, t: 0, x: 1250, slip: 0, sack: "nuts", pan: [], placed: {}, truth: true, claim: true, pair: null };

describe("kitchen-scale practice lines", () => {
  it("a steep convert claim: help and hint are the claim hint (Ja / Nein only, no number to tap)", () => {
    const { help, hint } = roundLines(base, "start");
    expect(hint).toBe(T.practice.bigHint);
    expect(help).toBe(T.practice.bigHint);
    expect(help).not.toBe(T.practice.convertHelp);
  });

  it("a steep convert without a claim keeps its help and hint", () => {
    const { help, hint } = roundLines({ ...base, claim: false }, "start");
    expect(help).toBe(T.practice.convertHelp);
    expect(hint).toBe(T.practice.convertHint);
  });
});
