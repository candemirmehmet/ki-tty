// Number grammar for lines built with a number. Pure functions: a story's text.ts imports this file
// directly ("../../kit/numbers.ts"), not the kit index, so the voice script can still load the text in Node.
import type { Bi } from "./types.ts";

/** German: the form for exactly one, or the form for any other count. `one(n, "ist", "sind")`. */
export function one(n: number, single: string, many: string): string {
  return n === 1 ? single : many;
}

/** "ist" or "sind" for a count. */
export const sein = (n: number): string => one(n, "ist", "sind");

/**
 * A count with its noun: "1 Setzling", "3 Setzlinge" / "3 fide". Turkish keeps the singular after a number.
 * Pass the German forms in the case the sentence needs.
 */
export function count(n: number, noun: { de: readonly [single: string, many: string]; tr: string }): Bi {
  return { de: `${n} ${one(n, noun.de[0], noun.de[1])}`, tr: `${n} ${noun.tr}` };
}

// How the last spoken word of a Turkish number ends: its last vowel, whether it ends in a vowel, and
// whether it ends in a voiceless consonant (ç, k, ş, t: the suffix then starts with t).
type End = readonly [vowel: string, open: boolean, voiceless: boolean];
const ONES: readonly End[] = [
  ["ı", false, false], // sıfır
  ["i", false, false], // bir
  ["i", true, false], // iki
  ["ü", false, true], // üç
  ["ö", false, true], // dört
  ["e", false, true], // beş
  ["ı", true, false], // altı
  ["i", true, false], // yedi
  ["i", false, false], // sekiz
  ["u", false, false], // dokuz
];
const TENS: readonly End[] = [
  ["o", false, false], // on
  ["i", true, false], // yirmi
  ["u", false, false], // otuz
  ["ı", false, true], // kırk
  ["i", true, false], // elli
  ["ı", false, true], // altmış
  ["i", false, true], // yetmiş
  ["e", false, false], // seksen
  ["a", false, false], // doksan
];

function trEnd(n: number): End {
  const v = Math.abs(Math.trunc(n));
  if (v % 10 !== 0 || v === 0) return ONES[v % 10] as End;
  if (v % 100 !== 0) return TENS[(v % 100) / 10 - 1] as End;
  if (v % 1000 !== 0) return ["ü", false, false]; // yüz
  if (v % 1_000_000 !== 0) return ["i", false, false]; // bin
  return ["o", false, false]; // milyon
}

const front = (vowel: string): boolean => "eiöü".includes(vowel);
/** The narrow vowel that follows `vowel` (ı, i, u, ü). */
const narrow = (vowel: string): string => ("aı".includes(vowel) ? "ı" : "ei".includes(vowel) ? "i" : "ou".includes(vowel) ? "u" : "ü");

/** Turkish "de" or "da" (the word "too") after a number: `${n} ${trToo(n)}` gives "3 de", "6 da". */
export function trToo(n: number): string {
  return front(trEnd(n)[0]) ? "de" : "da";
}

export type TrCase = "dat" | "loc" | "abl" | "acc" | "gen";

/** A number with a Turkish case ending: trCase(3, "abl") is "3'ten", trCase(6, "dat") is "6'ya", trCase(10, "acc") is "10'u". */
export function trCase(n: number, c: TrCase): string {
  const [vowel, open, voiceless] = trEnd(n);
  const wide = front(vowel) ? "e" : "a";
  const d = voiceless ? "t" : "d";
  const tail =
    c === "dat"
      ? `${open ? "y" : ""}${wide}`
      : c === "loc"
        ? `${d}${wide}`
        : c === "abl"
          ? `${d}${wide}n`
          : c === "acc"
            ? `${open ? "y" : ""}${narrow(vowel)}`
            : `${open ? "n" : ""}${narrow(vowel)}n`;
  return `${n}'${tail}`;
}
