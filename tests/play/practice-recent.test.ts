import { describe, expect, it } from "vitest";
import { drawAvoiding, keepsAway, pictureOrder } from "../../src/play/kit/practice.ts";
import type { Past } from "../../src/play/kit/practice.ts";

const R = { i: [0, 5] } as const;
const past = (...is: number[]): Past<"i">[] => is.map((i) => ({ nums: { i }, band: "normal" }));

describe("kit practice recent window", () => {
  it("recent keeps a key away for that many rounds", () => {
    const avoid = [{ by: (n: { i: number }) => n.i, recent: 3 }];
    expect(keepsAway({ i: 2 }, "normal", past(1, 2, 3), avoid)).toBe(false);
    expect(keepsAway({ i: 2 }, "normal", past(2, 1, 3, 4), avoid)).toBe(true);
    for (let t = 0; t < 200; t++) expect([1, 2, 3]).not.toContain(drawAvoiding(R, undefined, past(1, 2, 3), avoid, "normal").i);
  });

  it("run stops one key more than run rounds running", () => {
    const avoid = [{ by: (n: { i: number }) => (n.i % 2 === 0 ? "even" : "odd"), run: 2 }];
    expect(keepsAway({ i: 4 }, "normal", past(0, 2), avoid)).toBe(false);
    expect(keepsAway({ i: 4 }, "normal", past(1, 2), avoid)).toBe(true);
    for (let t = 0; t < 200; t++) expect(drawAvoiding(R, undefined, past(0, 2), avoid, "normal").i % 2).toBe(1);
  });

  it("the key sees the band of each past round", () => {
    const avoid = [{ by: (n: { i: number }, band: string) => `${band}${n.i}`, recent: 1 }];
    expect(keepsAway({ i: 1 }, "steep", past(1), avoid)).toBe(true);
    expect(keepsAway({ i: 1 }, "normal", past(1), avoid)).toBe(false);
  });

  it("when nothing keeps away it falls back to the usual rule: a new draw, the last only when nothing else fits", () => {
    const avoid = [{ by: (n: { i: number }) => n.i, recent: 3 }];
    const small = { i: [0, 2] } as const;
    for (let t = 0; t < 100; t++) expect(drawAvoiding(small, undefined, past(0, 1, 2), avoid, "normal").i).not.toBe(2);
    expect(drawAvoiding({ i: [4, 4] }, undefined, past(4), avoid, "normal").i).toBe(4);
  });

  it("without avoid it never repeats the last draw and keeps where", () => {
    for (let t = 0; t < 200; t++) {
      const n = drawAvoiding(R, (d) => d.i > 1, past(3), [], "normal");
      expect(n.i).toBeGreaterThan(1);
      expect(n.i).not.toBe(3);
    }
  });
});

describe("kit pictureOrder", () => {
  it("shows the right one and the first count - 1 slips, each once", () => {
    for (let t = 0; t < 50; t++) {
      const o = pictureOrder("R", ["a", "b", "c", "d"], { count: 3, key: `pic-${t}` });
      expect([...o].sort()).toEqual(["R", "a", "b"]);
    }
    expect(pictureOrder("R", ["a"], { count: 4, key: "pic-short" }).sort()).toEqual(["R", "a"]);
    expect(pictureOrder("R", [], { key: "pic-none" })).toEqual(["R"]);
  });

  it("the right one takes every place, and under one key never the same place three times running", () => {
    const seen = new Set<number>();
    const places: number[] = [];
    for (let t = 0; t < 300; t++) {
      const p = pictureOrder("R", ["a", "b", "c"], { count: 4, key: "pic-run" }).indexOf("R");
      seen.add(p);
      places.push(p);
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
    for (let i = 2; i < places.length; i++) expect(places[i] === places[i - 1] && places[i] === places[i - 2]).toBe(false);
  });
});
