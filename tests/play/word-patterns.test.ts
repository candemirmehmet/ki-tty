import { describe, expect, it } from "vitest";
import { LOC, PLURAL, lastVowel, lastVowelAt, practiceSpec, sideOf } from "../../src/play/stories/word-patterns/draws.ts";
import { DE_PAIRS, DE_STEEP, TR_LOC, TR_PRACTICE, TR_SCENE, TR_STEEP, TR_VOWELS } from "../../src/play/stories/word-patterns/text.ts";
import { sample } from "./sample.ts";

const LEN = { tr: TR_PRACTICE.length, trSteep: TR_STEEP.length, de: DE_PAIRS.length, deSteep: DE_STEEP.length };
const FRONT = "eiöü";
const BACK = "aıou";

describe("word-patterns: the vowel rule", () => {
  it("the last vowel and its side for every practice word", () => {
    for (const { w } of [...TR_SCENE, ...TR_LOC, ...TR_PRACTICE, ...TR_STEEP]) {
      const at = lastVowelAt(w);
      expect(at, w).toBeGreaterThanOrEqual(0);
      // No vowel after it: the one found is the last one.
      expect([...w.slice(at + 1)].some((c) => TR_VOWELS.includes(c)), w).toBe(false);
      const v = lastVowel(w);
      // The vowel lines are picked by this index (pShow, pTrRight), so it must be one of the eight.
      expect(TR_VOWELS.indexOf(v), w).toBeGreaterThanOrEqual(0);
      expect(sideOf(w), w).toBe(FRONT.includes(v) ? "front" : "back");
      expect(FRONT.includes(v) || BACK.includes(v), w).toBe(true);
    }
  });

  it("mixed vowels: only the last one counts (steep words)", () => {
    const want: Record<string, "front" | "back"> = {
      kelebek: "front", penguen: "front", sandalye: "front", kaplumbağa: "back", bilgisayar: "back", televizyon: "back",
      öğretmen: "front", dinozor: "back", zürafa: "back", örümcek: "front", sincap: "back", gözlük: "front",
      pencere: "front", uçurtma: "back",
    };
    expect(TR_STEEP.map((t) => t.w).sort()).toEqual(Object.keys(want).sort());
    for (const { w } of TR_STEEP) expect(sideOf(w), w).toBe(want[w]);
    // Dotless ı is a back vowel, dotted i a front one.
    expect(sideOf("kız")).toBe("back");
    expect(sideOf("şehir")).toBe("front");
    expect(PLURAL).toEqual({ front: "ler", back: "lar" });
    expect(LOC).toEqual({ front: "de", back: "da" });
  });
});

describe("word-patterns: practice draws", () => {
  it("practice draws stay inside the word lists, both languages, both bands", () => {
    const spec = practiceSpec(LEN);
    for (const band of ["normal", "steep"] as const) {
      const d = sample(spec, band, 3000);
      const tr = band === "steep" ? TR_STEEP : TR_PRACTICE;
      const de = band === "steep" ? DE_STEEP : DE_PAIRS;
      const seenTr = new Set<number>();
      const seenDe = new Set<number>();
      d.forEach((n, j) => {
        expect(n.k === 0 || n.k === 1).toBe(true);
        expect(n.i).toBeGreaterThanOrEqual(0);
        if (n.k === 0) {
          expect(n.i).toBeLessThan(tr.length);
          seenTr.add(n.i);
        } else {
          expect(n.i).toBeLessThan(de.length);
          seenDe.add(n.i);
        }
        if (j > 0) expect(n).not.toEqual(d[j - 1]);
      });
      // Every entry of both lists can come up.
      expect(seenTr.size, `${band} tr`).toBe(tr.length);
      expect(seenDe.size, `${band} de`).toBe(de.length);
    }
  });

  it("steep German pairs have three parts, normal ones two", () => {
    for (const p of DE_PAIRS) expect(p).toHaveLength(2);
    for (const p of DE_STEEP) expect(p).toHaveLength(3);
  });
});
