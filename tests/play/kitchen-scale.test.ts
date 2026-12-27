import { describe, expect, it } from "vitest";
import {
  PRACTICE,
  SET,
  THINGS,
  bigPair,
  convertOptions,
  fewest,
  grams,
  greedy,
  kiloOptions,
  relang,
  twoUnits,
  weighOptions,
} from "../../src/play/stories/kitchen-scale/draws.ts";
import type { KsRound } from "../../src/play/stories/kitchen-scale/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const sum = (a: readonly number[]) => a.reduce((x, y) => x + y, 0);

describe("kitchen-scale weights", () => {
  it("greedy lays every target from 10 to 1990 g with the fewest weights, each weight once", () => {
    for (let t = 10; t <= 1990; t += 10) {
      const g = greedy(t);
      expect(sum(g), `t ${t}`).toBe(t);
      expect(g.length, `t ${t}`).toBe(fewest(t));
      const left = [...SET];
      for (const w of g) {
        const i = left.indexOf(w);
        expect(i, `t ${t}: ${w} from the set`).toBeGreaterThanOrEqual(0);
        left.splice(i, 1);
      }
    }
  });

  it("knows the fewest weights of a few targets", () => {
    expect(fewest(750)).toBe(3);
    expect(fewest(10)).toBe(1);
    expect(fewest(990)).toBe(6);
    expect(fewest(1300)).toBe(3);
    expect(fewest(1990)).toBe(7);
    expect(greedy(750)).toEqual([500, 200, 50]);
  });

  it("writes grams and kilo plus gram without a separator", () => {
    expect(grams(750)).toBe("750 g");
    expect(grams(1300)).toBe("1300 g");
    expect(twoUnits(1300)).toBe("1 kg 300 g");
    expect(twoUnits(1000)).toBe("1 kg");
  });
});

describe("kitchen-scale practice draws", () => {
  it("draws steep fewest targets of 110 to 1990 g, not a whole hundred, three weights or more", () => {
    const steep = sample(PRACTICE, "steep", 200);
    for (const d of steep) {
      const t = d.t * 10;
      expect(t).toBeGreaterThanOrEqual(110);
      expect(t).toBeLessThanOrEqual(1990);
      expect(t % 10).toBe(0);
      expect(t % 100).not.toBe(0);
      expect(fewest(t)).toBeGreaterThanOrEqual(3);
      expect(d.x * 50).toBeGreaterThanOrEqual(50);
      expect(d.x * 50).toBeLessThanOrEqual(950);
    }
  });

  it("never draws a weigh round that one weight lays (100, 200, 500, 1000 g)", () => {
    const normal = sample(PRACTICE, "normal", 300);
    const weigh = normal.filter((d) => d.kind !== 2).map((d) => d.g * 50);
    expect(weigh.length).toBeGreaterThan(100);
    for (const g of weigh) {
      expect(g).toBeGreaterThanOrEqual(150);
      expect(g).toBeLessThanOrEqual(950);
      expect(SET.includes(g), `${g} is one weight`).toBe(false);
    }
    // About two in three normal rounds weigh.
    expect(weigh.length / normal.length).toBeGreaterThan(0.5);
  });
});

describe("kitchen-scale options", () => {
  it("convertOptions holds the sum once, and no wrong face equals it", () => {
    const o = convertOptions(300, mulberry32(3));
    expect(o.filter((n) => n === 1300)).toHaveLength(1);
    expect(o).toHaveLength(3);
  });

  it("weigh faces are tens and convert faces fifties, none below 10", () => {
    const rand = mulberry32(11);
    for (let i = 0; i < 200; i++) {
      const g = 150 + 50 * Math.floor(rand() * 17);
      for (const n of weighOptions(g, [200, 50], rand)) {
        expect(n % 10).toBe(0);
        expect(n).toBeGreaterThanOrEqual(10);
      }
      const x = 50 * (1 + Math.floor(rand() * 19));
      for (const n of convertOptions(x, rand)) {
        expect(n % 50).toBe(0);
        expect(n).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it("weighOptions holds one of her slips: the smallest weight forgotten or the biggest counted twice", () => {
    const o = weighOptions(750, [500, 200, 50], mulberry32(5));
    expect(o).toContain(750);
    expect(o.includes(700) || o.includes(1250), JSON.stringify(o)).toBe(true);
  });

  it("kiloOptions holds 1 kg and 2 kg in every row", () => {
    const rand = mulberry32(9);
    for (let i = 0; i < 50; i++) {
      const o = kiloOptions(rand);
      expect(o).toHaveLength(3);
      expect(o).toContain(1000);
      expect(o).toContain(2000);
    }
  });

  const placeSweep = (make: (rand: () => number) => { options: number[]; right: number }) => {
    const rand = mulberry32(42);
    const places = new Set<number>();
    for (let i = 0; i < 12; i++) {
      const { options, right } = make(rand);
      places.add([...options].sort((a, b) => a - b).indexOf(right));
    }
    return places.size;
  };

  it("the right one moves between places under each key", () => {
    expect(placeSweep((r) => ({ options: weighOptions(450, [200, 200, 50], r), right: 450 }))).toBeGreaterThanOrEqual(2);
    expect(placeSweep((r) => ({ options: convertOptions(350, r), right: 1350 }))).toBeGreaterThanOrEqual(2);
    expect(placeSweep((r) => ({ options: kiloOptions(r), right: 1000 }))).toBeGreaterThanOrEqual(2);
  });
});

describe("kitchen-scale big pairs", () => {
  it("KI-tty right: the bigger thing is heavier; KI-tty wrong: the smaller one", () => {
    const rand = mulberry32(7);
    for (let i = 0; i < 50; i++) {
      for (const truth of [true, false]) {
        const p = bigPair(truth, rand);
        const bigger = THINGS[p.left].big ? "left" : "right";
        expect(THINGS[p.left].big).not.toBe(THINGS[p.right].big);
        expect(THINGS[p.left].g).not.toBe(THINGS[p.right].g);
        const heavier = THINGS[p.left].g > THINGS[p.right].g ? "left" : "right";
        expect(p.heavier).toBe(heavier);
        expect(p.heavier === bigger).toBe(truth);
      }
    }
  });
});

describe("kitchen-scale language switch", () => {
  it("relang keeps the kind and the numbers and empties the pan", () => {
    const r: KsRound = {
      kind: "weigh",
      g: 450,
      t: 0,
      x: 0,
      truth: false,
      claim: false,
      slip: 0,
      pair: null,
      sack: "nuts",
      pan: ["w200a", "w200b", "w50"],
      placed: {},
    };
    const n = relang(r);
    expect(n.kind).toBe("weigh");
    expect(n.g).toBe(450);
    expect(n.sack).toBe("nuts");
    expect(n.pan).toEqual([]);
  });
});
