import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import { answerOptions } from "../../src/play/kit/practice.ts";
import {
  CHECK_TRAINS,
  MAIN,
  drawBig,
  drawFall,
  drawFar,
  drawSnow,
  fallOptions,
  fallPoolSize,
  farOptions,
  farPool,
  firstRound,
  nextRound,
  relang,
  snowOptions,
  wagonAt,
} from "../../src/play/stories/number-train/draws.ts";
import type { Round } from "../../src/play/stories/number-train/draws.ts";
import { mulberry32 } from "./rng.ts";

const jumps = (xs: readonly number[]) => xs.slice(1).map((x, i) => x - at(xs, i));

describe("number-train wagons", () => {
  it("the main train: start 2, jump 5; wagon 20 is 97 and KI-tty's rule gives 100", () => {
    expect([1, 2, 3, 4, 5, 6].map((k) => wagonAt(MAIN.a, MAIN.d, k))).toEqual([2, 7, 12, 17, 22, 27]);
    expect(wagonAt(2, 5, 20)).toBe(97);
    expect(20 * 5).toBe(100);
    expect(20 * 5).not.toBe(wagonAt(2, 5, 20));
  });

  it("CHECK_TRAINS: the right form jumps 3 each time, the wrong one 3, 6, 12, 24, 48", () => {
    expect(new Set(jumps(CHECK_TRAINS.right))).toEqual(new Set([3]));
    expect(jumps(CHECK_TRAINS.wrong)).toEqual([3, 6, 12, 24, 48]);
  });
});

describe("number-train far wagon", () => {
  it("pool sizes per jump: normal 220, 220, 220, 190, 130, 87, 56, 30 (1153); far2 sums to 4960", () => {
    const sizes = [2, 3, 4, 5, 6, 7, 8, 9].map((d) => farPool(d, "normal").length);
    expect(sizes).toEqual([220, 220, 220, 190, 130, 87, 56, 30]);
    expect(sizes.reduce((s, n) => s + n, 0)).toBe(1153);
    expect([2, 3, 4, 5, 6, 7, 8, 9].reduce((s, d) => s + farPool(d, "far2").length, 0)).toBe(4960);
  });

  it("normal draws: d 2 to 9, a 1 to 20, f 10 to 20, wagon f at most 100, never the last (a, d) nor the last f", () => {
    const rand = mulberry32(3);
    let last: { a: number; d: number; f: number } | undefined;
    for (let i = 0; i < 300; i++) {
      const rule = at(["none", "holds", "fails"] as const, i % 3);
      const r = drawFar(last, "normal", rule, rand);
      expect(r.d).toBeGreaterThanOrEqual(2);
      expect(r.d).toBeLessThanOrEqual(9);
      expect(r.a).toBeGreaterThanOrEqual(1);
      expect(r.a).toBeLessThanOrEqual(20);
      expect(r.f).toBeGreaterThanOrEqual(10);
      expect(r.f).toBeLessThanOrEqual(20);
      expect(wagonAt(r.a, r.d, r.f)).toBeLessThanOrEqual(100);
      if (last) {
        expect(`${r.a},${r.d}`).not.toBe(`${last.a},${last.d}`);
        expect(r.f).not.toBe(last.f);
      }
      if (rule === "holds") expect(r.a).toBe(r.d);
      if (rule === "fails") expect(r.a).not.toBe(r.d);
      last = r;
    }
  });

  it("far2 draws: f 20 to 50, wagon f at most 500", () => {
    const rand = mulberry32(5);
    for (let i = 0; i < 300; i++) {
      const r = drawFar(undefined, "far2", "none", rand);
      expect(r.f).toBeGreaterThanOrEqual(20);
      expect(r.f).toBeLessThanOrEqual(50);
      expect(wagonAt(r.a, r.d, r.f)).toBeLessThanOrEqual(500);
    }
  });

  it("farOptions: the right answer, all distinct, f x d absent when a = d", () => {
    const rand = mulberry32(9);
    for (let i = 0; i < 300; i++) {
      const r = drawFar(undefined, "normal", i % 2 ? "holds" : "fails", rand);
      const right = wagonAt(r.a, r.d, r.f);
      const o = farOptions(r.a, r.d, r.f, 3, rand);
      expect(o).toContain(right);
      expect(new Set(o).size).toBe(o.length);
      // With a = d the slip f x d is the answer itself (KI-tty's rule holds), so it never shows as a wrong face.
      if (r.a === r.d) expect(o.filter((n) => n === r.f * r.d)).toEqual([right]);
    }
  });

  it("step tunnel: the four slips around 97 leave no face without a gentle line", () => {
    const rand = mulberry32(13);
    for (let i = 0; i < 50; i++) {
      for (const n of answerOptions(97, [100, 95, 102, 92], { count: 3, key: "p03-far", min: 80, max: 110, rand })) expect([92, 95, 97, 100, 102]).toContain(n);
    }
  });
});

describe("number-train snow, big and fall", () => {
  it("every snow draw: a + 5d at most 100, hidden among 2 to 5, wagons 1 and 6 visible, a run of 1 or 2", () => {
    const rand = mulberry32(17);
    let last;
    for (let i = 0; i < 300; i++) {
      const s = drawSnow(last, rand);
      expect(s.a + 5 * s.d).toBeLessThanOrEqual(100);
      expect(s.hidden.length === 1 || s.hidden.length === 2).toBe(true);
      for (const h of s.hidden) {
        expect(h).toBeGreaterThanOrEqual(2);
        expect(h).toBeLessThanOrEqual(5);
      }
      if (s.hidden.length === 2) expect(s.hidden[1]).toBe(at(s.hidden, 0) + 1);
      last = s;
    }
  });

  it("every big draw: 7 wagons, jump 11 to 25, start 1 to 50, numbers at most 200, one run of 2 or 3 among 2 to 6", () => {
    const rand = mulberry32(19);
    for (let i = 0; i < 300; i++) {
      const b = drawBig(undefined, rand);
      expect(b.d).toBeGreaterThanOrEqual(11);
      expect(b.d).toBeLessThanOrEqual(25);
      expect(b.a).toBeGreaterThanOrEqual(1);
      expect(b.a).toBeLessThanOrEqual(50);
      expect(wagonAt(b.a, b.d, 7)).toBeLessThanOrEqual(200);
      expect([2, 3]).toContain(b.hidden.length);
      expect(b.hidden[0]).toBeGreaterThanOrEqual(2);
      expect(b.hidden[b.hidden.length - 1]).toBeLessThanOrEqual(6);
      b.hidden.forEach((h, j) => expect(h).toBe(at(b.hidden, 0) + j));
    }
  });

  it("every fall draw: start 100 to 200, every number down to wagon f at least 0; the pool holds 8257", () => {
    expect(fallPoolSize()).toBe(8257);
    const rand = mulberry32(23);
    for (let i = 0; i < 300; i++) {
      const r = drawFall(undefined, rand);
      expect(r.a).toBeGreaterThanOrEqual(100);
      expect(r.a).toBeLessThanOrEqual(200);
      expect(r.d).toBeLessThanOrEqual(-2);
      expect(r.d).toBeGreaterThanOrEqual(-9);
      expect(wagonAt(r.a, r.d, r.f)).toBeGreaterThanOrEqual(0);
    }
  });

  it("fallOptions: no face below 0, the right one always there", () => {
    const rand = mulberry32(29);
    for (let i = 0; i < 300; i++) {
      const r = drawFall(undefined, rand);
      const o = fallOptions(r.a, r.d, r.f, rand);
      expect(o).toContain(wagonAt(r.a, r.d, r.f));
      for (const n of o) expect(n).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("number-train answer places", () => {
  it("farOptions and snowOptions put the answer in at least 2 places over 12 seeded calls", () => {
    const rand = mulberry32(31);
    const farPlaces = new Set<number>();
    const snowPlaces = new Set<number>();
    for (let i = 0; i < 12; i++) {
      const o = farOptions(2, 5, 20, 3, rand);
      farPlaces.add(o.indexOf(97));
      const s = snowOptions(17, 13, 4, i % 2 === 0, rand);
      snowPlaces.add(s.indexOf(17));
    }
    expect(farPlaces.size).toBeGreaterThanOrEqual(2);
    expect(snowPlaces.size).toBeGreaterThanOrEqual(2);
  });
});

describe("number-train rounds", () => {
  it("normal: far and snow, the same kind at most twice running; claims only in far", () => {
    const rand = mulberry32(37);
    let r: Round = firstRound(rand);
    const kinds: string[] = [r.kind];
    for (let i = 0; i < 200; i++) {
      r = nextRound(r, "normal", false, rand);
      kinds.push(r.kind);
      expect(["far", "snow"]).toContain(r.kind);
      if (r.kind !== "far" && r.kind !== "far2") expect("claim" in r && r.claim).toBeFalsy();
    }
    for (let i = 2; i < kinds.length; i++) expect(kinds[i] === kinds[i - 1] && kinds[i] === kinds[i - 2]).toBe(false);
  });

  it("steep: check first after Steiler, then big, fall and far2, at most twice running; claims only in far2", () => {
    const rand = mulberry32(41);
    let r: Round = nextRound(firstRound(rand), "steep", true, rand);
    expect(r.kind).toBe("check");
    const kinds: string[] = [];
    for (let i = 0; i < 200; i++) {
      r = nextRound(r, "steep", false, rand);
      kinds.push(r.kind);
      expect(["big", "fall", "far2"]).toContain(r.kind);
      if (r.kind === "fall" || r.kind === "big") expect("claim" in r ? r.claim : null).toBeFalsy();
    }
    for (let i = 2; i < kinds.length; i++) expect(kinds[i] === kinds[i - 1] && kinds[i] === kinds[i - 2]).toBe(false);
  });

  it("every claim round holds KI-tty's number f x d among the options (normal and steep, 2000 rounds each)", () => {
    const rand = mulberry32(47);
    let seen = 0;
    for (const band of ["normal", "steep"] as const) {
      let r: Round = nextRound(firstRound(rand), band, band === "steep", rand);
      for (let i = 0; i < 2000; i++) {
        r = nextRound(r, band, false, rand);
        if ((r.kind !== "far" && r.kind !== "far2") || !r.claim) continue;
        seen++;
        const right = wagonAt(r.a, r.d, r.f);
        expect(r.options).toContain(r.f * r.d);
        expect(r.options).toContain(right);
        expect(r.options).toHaveLength(r.kind === "far" ? 3 : 4);
        expect(new Set(r.options).size).toBe(r.options.length);
        expect([...r.options].sort((x, y) => x - y)).toEqual(r.options);
        expect(r.options.includes(right - 1) && r.options.includes(right + 1)).toBe(false);
        expect(Math.min(...r.options)).toBeGreaterThanOrEqual(1);
      }
    }
    expect(seen).toBeGreaterThan(200);
  });

  it("farOptions with KI-tty's number kept: every fails draw, count 3 and 4, holds f x d", () => {
    const rand = mulberry32(53);
    for (let i = 0; i < 2000; i++) {
      const band = i % 2 ? "normal" : "far2";
      const r = drawFar(undefined, band, "fails", rand);
      const o = farOptions(r.a, r.d, r.f, band === "normal" ? 3 : 4, rand, r.f * r.d);
      expect(o).toContain(r.f * r.d);
      expect(o).toContain(wagonAt(r.a, r.d, r.f));
      expect(new Set(o).size).toBe(o.length);
    }
  });

  it("relang keeps the kind and the numbers", () => {
    const rand = mulberry32(43);
    const r = nextRound(firstRound(rand), "steep", false, rand);
    expect(relang(r)).toEqual(r);
  });
});
