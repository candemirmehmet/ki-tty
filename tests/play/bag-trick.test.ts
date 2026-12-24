import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Band } from "../../src/play/kit/practice.ts";
import { SPEC, STEEP, addOf, cfgOf, exBOptions, exCLine, exCOptions, readLine, readOptions, specOf, tipLine, tipOptions } from "../../src/play/stories/bag-trick/draws.ts";
import type { Kind, RoundSpec } from "../../src/play/stories/bag-trick/draws.ts";
import { groups } from "../../src/play/stories/bag-trick/trick.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const BANDS: readonly Band[] = ["normal", "steep"];

/** Every tip question a round can ask: [kind, share, add]. Normal k 2 to 10, triple k 2 to 3, example A adds 8, 12, 14. */
function tipQuestions(): [Kind, number, number][] {
  const out: [Kind, number, number][] = [];
  for (let k = 2; k <= 10; k++) out.push(["normal", k, 2 * k]);
  for (let k = 2; k <= 3; k++) out.push(["triple", k, 3 * k]);
  for (const a of [8, 12, 14]) out.push(["normal", a / 2, a]);
  return out;
}

const shareOf = (spec: RoundSpec): number => addOf(spec) / groups(cfgOf(spec.kind, spec.s, addOf(spec)));

describe("bag-trick", () => {
  it("draws as before", () => {
    expect(SPEC.normal).toEqual({ kind: [0, 0], k: [2, 10], s: [4, 20], who: [0, 3] });
    expect(SPEC.steep).toEqual({ kind: [1, 3], k: [0, 11], s: [0, 119], who: [0, 3] });
    expect(STEEP).toEqual({ 1: [2, 2, 4, 12], 2: [2, 4, 10, 31], 3: [2, 4, 3, 10] });
    const range: Record<Kind, [number, number, number, number]> = {
      normal: [2, 10, 4, 20],
      triple: [2, 3, 4, 15],
      read: [2, 5, 10, 40],
      contrast: [2, 5, 3, 12],
    };
    const kinds = new Map<Kind, number>();
    for (const band of BANDS) {
      for (const d of sample(SPEC, band, 600)) {
        const spec = specOf(d);
        const [kLo, kHi, sLo, sHi] = range[spec.kind];
        expect(spec.k).toBeGreaterThanOrEqual(kLo);
        expect(spec.k).toBeLessThanOrEqual(kHi);
        expect(spec.s).toBeGreaterThanOrEqual(sLo);
        expect(spec.s).toBeLessThanOrEqual(sHi);
        expect(band === "normal").toBe(spec.kind === "normal");
        expect(shareOf(spec)).toBe(spec.k);
        kinds.set(spec.kind, (kinds.get(spec.kind) ?? 0) + 1);
      }
    }
    for (const kind of ["triple", "read", "contrast"] as const) expect(kinds.get(kind)).toBeGreaterThan(120);
    // Add 10 in two rows comes as two Fuenferpaeckli; three rows stay singles.
    expect(cfgOf("normal", 7, 10).units).toEqual(["five", "five"]);
    expect(cfgOf("normal", 7, 14).units).toEqual(["five", "five", "one", "one", "one", "one"]);
    expect(cfgOf("normal", 7, 8).units).toEqual(Array(8).fill("one"));
    expect(cfgOf("triple", 7, 9).units).toEqual(Array(9).fill("one"));
    expect(cfgOf("read", 7, 6).last).toBe("read");
    expect(cfgOf("contrast", 7, 6).last).toBe("addOwn");
    expect(cfgOf("triple", 7, 6).copies).toBe(2);
  });

  it("tip options: 4, distinct, from 1, the share among them, add among them", () => {
    const rand = mulberry32(45);
    for (const [, share, add] of tipQuestions()) {
      for (let i = 0; i < 20; i++) {
        const o = tipOptions(share, add, rand);
        expect(o).toHaveLength(4);
        expect(new Set(o).size).toBe(4);
        expect([...o].sort((a, b) => a - b)).toEqual(o);
        for (const n of o) expect(n).toBeGreaterThanOrEqual(1);
        expect(o).toContain(share);
        // add lies above the share: it is there unless the share takes the top place (the finding's fix).
        if (o.indexOf(share) < 3) expect(o).toContain(add);
        else expect(o).not.toContain(add);
      }
    }
  });

  it("5 is a slip only when add is 10", () => {
    const rand = mulberry32(5);
    // add 10 with another share (no drawn round has it today: two rows make the share 5): 5 is a named slip.
    // It sits after add in her slips, so it shows wherever the share's place leaves room for it on its side.
    for (const share of [2, 3, 4, 6]) {
      for (let i = 0; i < 12; i++) {
        const o = tipOptions(share, 10, rand);
        const room = share < 5 ? o.indexOf(share) <= 1 : o.indexOf(share) >= 1;
        if (room) expect(o).toContain(5);
      }
    }
    for (const band of BANDS) {
      for (const d of sample(SPEC, band, 400)) {
        const spec = specOf(d);
        if (spec.kind !== "normal" && spec.kind !== "triple") continue;
        const share = shareOf(spec);
        const add = addOf(spec);
        const o = tipOptions(share, add, rand);
        if (add === 10 && share !== 5) {
          if (o.indexOf(share) <= 1) expect(o).toContain(5);
        } else if (o.includes(5) && share !== 5) expect(Math.abs(5 - share)).toBeLessThanOrEqual(3); // a filler next to the share
      }
    }
  });

  it("the share's place moves", () => {
    const rand = mulberry32(7);
    const all = new Set<number>();
    for (const [, share, add] of tipQuestions()) {
      const places = new Set<number>();
      for (let i = 0; i < 24; i++) places.add(tipOptions(share, add, rand).indexOf(share));
      expect(places.size).toBeGreaterThanOrEqual(2);
      for (const p of places) all.add(p);
    }
    expect([...all].sort()).toEqual([0, 1, 2, 3]);
  });

  it("every wrong tip option has a fitting line", () => {
    const rand = mulberry32(11);
    // tipOther and tipThird name no number, so they fit any filler.
    const text = readFileSync(new URL("../../src/play/stories/bag-trick/text.ts", import.meta.url), "utf8");
    for (const key of ["tipOther", "tipThird"]) {
      const m = new RegExp(`\\n  ${key}: \\{([\\s\\S]*?)\\}, // NEW`).exec(text);
      expect(m, key).not.toBeNull();
      expect(m![1]).not.toMatch(/\d/);
    }
    for (const [kind, share, add] of tipQuestions()) {
      for (let i = 0; i < 12; i++) {
        for (const t of tipOptions(share, add, rand)) {
          const line = tipLine(kind, t, share, add);
          if (t === share) expect(line).toBe("tipRight");
          else if (kind === "triple") expect(line).toBe("tipThird");
          else if (t === add) expect(line).toBe("tipAll");
          else if (t === 5) {
            // "Hier legst du eine andere Zahl dazu": true only where the add card is not Papa's 10.
            expect(line).toBe("tipFive");
            expect(add).not.toBe(10);
          } else expect(line).toBe("tipOther");
        }
      }
    }
    for (let i = 0; i < 24; i++) {
      for (const n of exCOptions(rand)) if (n !== 5) expect(exCLine(n)).toBe(n === 100 ? "exC100" : n === 105 ? "exC105" : "exCOther");
    }
  });

  it("read and example options hold their answers", () => {
    const rand = mulberry32(3);
    for (let k = 2; k <= 5; k++) {
      for (let s = 10; s <= 40; s++) {
        const places = new Set<number>();
        for (let i = 0; i < 12; i++) {
          const o = readOptions(s, s + k, k, rand);
          expect(o).toHaveLength(4);
          expect(new Set(o).size).toBe(4);
          expect(o).toContain(s);
          // Both slips lie above the secret, in order: said, then said plus a share.
          const at = o.indexOf(s);
          if (at < 3) expect(o).toContain(s + k);
          if (at < 2) expect(o).toContain(s + 2 * k);
          places.add(at);
          // Only what the person said is the bag with the row; every other wrong pick hears a line with no number.
          for (const n of o) if (n !== s) expect(readLine(n, s + k)).toBe(n === s + k ? "readOther" : "helpReadPickTail");
        }
        expect(places.size).toBeGreaterThanOrEqual(2);
      }
    }
    const bPlaces = new Set<number>();
    const cPlaces = new Set<number>();
    for (let i = 0; i < 24; i++) {
      const b = exBOptions(rand);
      expect(b).toHaveLength(4);
      expect(b).toContain(3);
      // Her slips lie above the answer and fill its upper side in order (6 first, 100 first).
      if (b.indexOf(3) < 3) expect(b).toContain(6);
      bPlaces.add(b.indexOf(3));
      const c = exCOptions(rand);
      expect(c).toHaveLength(4);
      expect(c).toContain(5);
      if (c.indexOf(5) < 3) expect(c).toContain(100);
      if (c.indexOf(5) < 2) expect(c).toContain(105);
      cPlaces.add(c.indexOf(5));
      for (const n of [...b, ...c]) expect(n).toBeGreaterThanOrEqual(1);
    }
    expect(bPlaces.size).toBeGreaterThanOrEqual(2);
    expect(cPlaces.size).toBeGreaterThanOrEqual(2);
  });
});
