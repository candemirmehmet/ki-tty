import { describe, expect, it } from "vitest";
import { CARDS, NOTE, PRICE } from "../../src/play/stories/change/Count.tsx";

// R1 m9: the card sums come from the scene's amounts, so a changed price or note cannot leave a stale card behind.
describe("change: the cards follow the scene's amounts", () => {
  it("shows the same sums as before for 37 and 50", () => {
    expect(CARDS).toEqual({
      path: "37 → 40 → 50",
      jumps: "3 + 10 = 13",
      minus: "50 − 37 = 13",
      minusAsk: "50 − 37 = ?",
      plus: "37 + 13 = 50",
      upAll: "37 + 3 + 10 = 50",
      landed: "64",
      quick: 2700,
    });
  });

  it("each sum adds up", () => {
    const whole = (v: number) => v / 100;
    expect(CARDS.minus).toBe(`${whole(NOTE)} − ${whole(PRICE)} = ${whole(NOTE - PRICE)}`);
    expect(Number(CARDS.landed)).toBe(whole(PRICE + CARDS.quick));
  });
});
