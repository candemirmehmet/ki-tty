import { describe, expect, it } from "vitest";
import { handMove, practiceSpec, repairMove } from "../../src/play/stories/recipe/draws.ts";
import { sample } from "./sample.ts";

// 5 is PRACTICE_ROUTINES.length (routines.tsx: DRESS, TEETH, SEED, TEA, CAT); draws.ts loads without React.
describe("recipe", () => {
  it("practice: every routine comes up, never the same one twice in a row", () => {
    for (const band of ["normal", "steep"] as const) {
      const d = sample(practiceSpec(5), band, 500);
      expect(new Set(d.map((x) => x.r))).toEqual(new Set([0, 1, 2, 3, 4]));
      for (let i = 1; i < d.length; i++) expect(d[i]?.r).not.toBe(d[i - 1]?.r);
    }
  });

  it("the hand never places a card; it takes one back only after a failed run", () => {
    expect(handMove({ card: "plate", slot: 0 }, false)).toBeNull();
    expect(handMove({ card: "plate", slot: 0 }, true)).toBeNull();
    expect(handMove({ back: 2 }, false)).toBeNull();
    expect(handMove({ back: 2 }, true)).toEqual({ back: 2 });
    expect(handMove(null, true)).toBeNull();
    expect(handMove(null, false)).toBeNull();
  });

  // Stand-ins for simulate: `rank` cards keep that order; "s" must come before "j", "h" goes anywhere (the snow example).
  type C = { readonly id: string };
  const cards = (ids: string) => [...ids].map((id) => ({ id }));
  const strict =
    (order: string) =>
    (row: readonly C[]): boolean =>
      row.every((c, i) => c.id === order[i]);
  const snow = (row: readonly C[]): boolean => {
    const ids = row.map((c) => c.id);
    return !ids.includes("j") || !ids.includes("s") || ids.indexOf("s") < ids.indexOf("j");
  };

  it("walk:recipe-takeback-after-run: a swapped pair comes apart card by card, never a tray card", () => {
    // Row a, c, b failed at c; she took c back. The hand taps b next, then leaves the tray to her.
    expect(repairMove(cards("abc"), ["a", null, "b"], strict("abc"))).toEqual({ back: 2 });
    expect(repairMove(cards("abc"), ["a", null, null], strict("abc"))).toBeNull();
  });

  it("a rotation: the hand taps the card in the way, not the one the run blamed again", () => {
    // Row j, h, s failed at s; she took s back. Putting s back on place 3 fails the same way: j has to move.
    expect(repairMove(cards("sjh"), ["j", "h", null], snow)).toEqual({ back: 0 });
    expect(repairMove(cards("sjh"), [null, "h", null], snow)).toBeNull();
  });

  it("a card that may stay in a working order is never taken back", () => {
    const free = (row: readonly C[]): boolean => row.every((c, i) => (i === 0 ? c.id === "a" : i === 3 ? c.id === "d" : c.id !== "a" && c.id !== "d"));
    expect(repairMove(cards("abcd"), ["a", "c", "b", null], free)).toBeNull();
    expect(repairMove(cards("abcd"), ["a", "d", "b", null], free)).toEqual({ back: 1 });
  });
});
