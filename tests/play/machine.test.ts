import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import type { Band, Draw } from "../../src/play/kit/practice.ts";
import {
  SPEC,
  backwardSlips,
  forwardLine,
  forwardSlips,
  judge,
  mainBack,
  mainForward,
  optionsFor,
  retarget,
  setup,
} from "../../src/play/stories/machine/draws.ts";
import type { K, Setup } from "../../src/play/stories/machine/draws.ts";
import { apply, fitsRow, mal, plus, ruleKey } from "../../src/play/stories/machine/rules.ts";
import { T } from "../../src/play/stories/machine/text.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const BANDS: readonly Band[] = ["normal", "steep"];
const digit = /\d/;
const numbersIn = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
const sorted = (a: readonly number[]) => [...a].sort((x, y) => x - y);

/** Every draw the band can make. */
function every(band: Band): Draw<K>[] {
  const s = SPEC[band];
  const out: Draw<K>[] = [];
  const keys = Object.keys(s) as K[];
  const walk = (i: number, d: Partial<Draw<K>>) => {
    if (i === keys.length) {
      if (SPEC.where?.(d as Draw<K>, band) ?? true) out.push(d as Draw<K>);
      return;
    }
    const key = at(keys, i);
    const [lo, hi] = s[key];
    for (let v = lo; v <= hi; v++) walk(i + 1, { ...d, [key]: v });
  };
  walk(0, {});
  return out;
}

/** One entry per distinct round (the options depend on these only). */
function rounds(): Setup[] {
  const seen = new Map<string, Setup>();
  for (const band of BANDS)
    for (const d of every(band)) {
      const s = setup(d, band);
      // The tray only matters for the three suspects, whose tray is fixed.
      const key = [s.kind, ruleKey(s.rule), s.decoy ? ruleKey(s.decoy) : "-", s.fx, s.by].join("|");
      if (!seen.has(key)) seen.set(key, s);
    }
  return [...seen.values()];
}
const ROUNDS = rounds();

describe("machine", () => {
  it("draws and setups as before", () => {
    for (const band of BANDS)
      for (const d of sample(SPEC, band, 1500)) {
        const s = setup(d, band);
        expect(fitsRow(s.rule, s.first)).toBe(true);
        expect(s.fx).toBe(d.x);
        expect(s.by).toBe(d.y);
        expect(s.t).toBe(apply(s.rule, d.y));
        if (s.kind === "three") {
          expect(s.cards.map(ruleKey)).toEqual(["plus-2", "mal-2", "sq"]);
          expect(s.rack).toEqual([0, 10]);
          continue;
        }
        // The decoy fits Papa's row too; every other card on the tray misses it.
        if (s.decoy) expect(fitsRow(s.decoy, s.first)).toBe(true);
        for (const c of s.cards) if (ruleKey(c) !== ruleKey(s.rule) && (!s.decoy || ruleKey(c) !== ruleKey(s.decoy))) expect(fitsRow(c, s.first)).toBe(false);
        expect(s.cards).toHaveLength(4);
        expect(s.rack).toEqual(s.kind === "bakery" ? [1, 20] : [s.rule.kind === "minus" ? s.rule.n : 0, 10]);
      }
    // Fixed cases, worked out from the code before the move.
    const m2 = setup({ r: 1, n: 1, a: 3, k: 0, b: 0, x: 5, y: 7 }, "normal");
    expect(ruleKey(m2.rule)).toBe("mal-2");
    expect(m2.decoy && ruleKey(m2.decoy)).toBe("plus-3");
    expect(m2.first).toEqual({ x: 3, y: 6 });
    expect(m2.cards.map(ruleKey)).toEqual(["plus-3", "plus-4", "plus-5", "mal-2"]);
    expect([m2.fx, m2.by, m2.t]).toEqual([5, 7, 14]);
    const bakery = setup({ r: 0, n: 0, a: 2, k: 3, b: 1, x: 12, y: 4 }, "steep");
    expect(ruleKey(bakery.rule)).toBe("mp-3-1");
    expect(bakery.decoy && ruleKey(bakery.decoy)).toBe("plus-5");
    expect(bakery.first).toEqual({ x: 2, y: 7 });
    expect(bakery.t).toBe(13);
    // retarget moves a ball she already tested, and judge reads the plate as before.
    const moved = retarget(m2, [m2.first, { x: 5, y: 10 }]);
    expect(moved.fx).not.toBe(5);
    expect(moved.t).toBe(apply(m2.rule, moved.by));
    expect(judge(plus(3), [m2.first, { x: 5, y: 10 }], m2.cards, false).kind).toBe("miss");
    expect(judge(mal(2), [m2.first], m2.cards, false).kind).toBe("also");
    expect(judge(mal(2), [m2.first, { x: 5, y: 10 }], m2.cards, false).kind).toBe("found");
  });

  it("practice options: forward and backward hold their answers, distinct, from 0", () => {
    const fixed: string[] = [];
    // Problems are collected and checked once: a sweep of every round with an expect per number is too slow.
    const bad: string[] = [];
    for (const s of ROUNDS) {
      const rx = apply(s.rule, s.fx);
      const okBall = (z: number) => (s.kind === "bakery" ? z >= 1 : apply(s.rule, z) >= 0);
      const sides = [
        { right: rx, slips: forwardSlips(s, s), ok: (n: number) => n >= 0, places: new Set<number>() },
        { right: s.by, slips: backwardSlips(s, s), ok: (n: number) => n >= 0 && okBall(n), places: new Set<number>() },
      ];
      // Something allowed below the answer other than its next one down: a slip or a number 2 to 4 below.
      const farBelow = (right: number, slips: number[], ok: (n: number) => boolean) =>
        [...slips, right - 2, right - 3, right - 4].some((n) => n < right && ok(n));
      const rand = mulberry32(s.fx * 97 + s.by);
      for (let i = 0; i < 12; i++) {
        const { forward, backward } = optionsFor(s, s, rand);
        for (const [o, side] of [
          [forward, at(sides, 0)],
          [backward, at(sides, 1)],
        ] as const) {
          const { right, slips, ok } = side;
          // A filler next to the answer gives its place away: the next one up never, the next one down only
          // when nothing else lies below a small answer.
          const fine =
            o.length === 4 &&
            new Set(o).size === 4 &&
            sorted(o).join() === o.join() &&
            o.includes(right) &&
            o.every(ok) &&
            (slips.includes(right + 1) || !o.includes(right + 1)) &&
            (slips.includes(right - 1) || !farBelow(right, slips, ok) || !o.includes(right - 1));
          if (!fine) bad.push(JSON.stringify({ s, o }));
          side.places.add(o.indexOf(right));
        }
      }
      // The place moves, except where nothing allowed lies below the answer (reported for section 11).
      for (const { right, ok, places } of sides) {
        // The bounds are monotone, so something allowed lies below exactly when the next one down is allowed.
        if (ok(right - 1)) {
          if (places.size < 2) bad.push(`place stuck: ${JSON.stringify(s)}`);
        } else {
          fixed.push(s.kind + ":" + ruleKey(s.rule) + ":" + right);
          if ([...places].join() !== "0") bad.push(`edge not first: ${JSON.stringify(s)}`);
        }
      }
    }
    expect(bad.slice(0, 3)).toEqual([]);
    expect(ROUNDS.length).toBeGreaterThan(100);
    // Left first: an answer 0 (forward), ball 1 in the bakery, ball m on a minus m machine.
    const edge = /^(normal:minus-\d:0|normal:mal-\d:0|bakery:mp-\d-\d:1|normal:minus-(\d):\2)$/;
    expect(fixed.filter((f) => !edge.test(f))).toEqual([]);
    expect(fixed.length).toBeLessThan(ROUNDS.length / 15);
    // About 3.5 s alone; a walk beside it pushes it past the 5 s default.
  }, 20000);

  it("main options: the answer's place moves", () => {
    for (const ball of [6, 7, 8]) {
      const rand = mulberry32(ball);
      const places = new Set<number>();
      for (let i = 0; i < 16; i++) {
        const o = mainForward(ball, rand);
        expect(o).toHaveLength(4);
        expect(new Set(o).size).toBe(4);
        expect(sorted(o)).toEqual(o);
        expect(o).toContain(2 * ball);
        expect(o.every((n) => n >= 0)).toBe(true);
        places.add(o.indexOf(2 * ball));
      }
      expect(places.size).toBeGreaterThanOrEqual(2);
    }
    for (const ball of [6, 9]) {
      const rand = mulberry32(100 + ball);
      const places = new Set<number>();
      for (let i = 0; i < 16; i++) {
        const o = mainBack(ball, rand);
        expect(o).toHaveLength(4);
        expect(new Set(o).size).toBe(4);
        expect(o).toContain(ball);
        expect(o.every((n) => n >= 1)).toBe(true);
        places.add(o.indexOf(ball));
      }
      expect(places.size).toBeGreaterThanOrEqual(2);
    }
  });

  it("every wrong option has a fitting line", () => {
    // Main forward: b + 2 hears the plus 2 line, which names her number; every other wrong number hears the line
    // that names only the machine's output, Papa's ball and the rule (mal 2).
    for (const ball of [6, 7, 8]) {
      const rand = mulberry32(ball * 3);
      for (let i = 0; i < 40; i++)
        for (const n of mainForward(ball, rand)) {
          const key = forwardLine(ball, n);
          if (n === 2 * ball) {
            expect(key).toBe("forwardRight");
            continue;
          }
          // Read the table the story reads (Story.tsx picks forwardPlus2 or forwardMiss), not the union with forwardRight.
          const line = (key === "forwardPlus2" ? T.forwardPlus2 : T.forwardMiss)[`n${ball}`];
          if (line === undefined) throw new Error(`no line for ball ${ball}`);
          if (key === "forwardPlus2") {
            expect(n).toBe(ball + 2);
            expect(numbersIn(line.de)).toContain(n);
          } else {
            expect(key).toBe("forwardMiss");
            for (const l of [line.de, line.tr]) for (const said of numbersIn(l)) expect([ball, 2 * ball, 2]).toContain(said);
            expect(n === ball).toBe(false);
          }
        }
    }
    // Main backward, practice forward and backward, and a card on the plate that misses: lines without a number.
    for (const line of [T.backWrong, T.pForwardMiss, T.cardCross]) {
      expect(digit.test(line.de)).toBe(false);
      expect(digit.test(line.tr)).toBe(false);
    }
  });
});
