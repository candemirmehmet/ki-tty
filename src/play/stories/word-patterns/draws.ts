// The Turkish vowel rule and the practice draws: no React and no text.ts, so the tests load in node.
import type { PracticeSpec } from "../../kit/practice.ts";

/** front: the last vowel is e, i, ö or ü; back: a, ı, o or u. */
export type Side = "front" | "back";
export const PLURAL: Readonly<Record<Side, string>> = { front: "ler", back: "lar" };
export const LOC: Readonly<Record<Side, string>> = { front: "de", back: "da" };

const VOWELS = "aeıioöuü";
export function lastVowelAt(w: string): number {
  for (let i = w.length - 1; i >= 0; i--) if (VOWELS.includes(w.charAt(i))) return i;
  return -1;
}
export const lastVowel = (w: string): string => w.charAt(lastVowelAt(w));
export const sideOf = (w: string): Side => ("eiöü".includes(lastVowel(w)) ? "front" : "back");

/**
 * k: 0 a Turkish word, 1 a German compound; i: which one in its list. Steep draws from the harder lists.
 * `len` holds the list lengths (Turkish words, German pairs; normal and steep), so every draw names a real entry.
 */
export function practiceSpec(len: { tr: number; trSteep: number; de: number; deSteep: number }): PracticeSpec<"k" | "i"> {
  return {
    normal: { k: [0, 1], i: [0, Math.max(len.tr, len.de) - 1] },
    steep: { k: [0, 1], i: [0, Math.max(len.trSteep, len.deSteep) - 1] },
    where: (n, band) => n.i < (n.k === 0 ? (band === "steep" ? len.trSteep : len.tr) : band === "steep" ? len.deSteep : len.de),
  };
}
