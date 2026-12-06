// Turkish number words 0 to 100 and the case suffix after a written number (7'yi, 4'e, 3'ten).
// Checked against tests/numbers/tr-reference.tsv, which awaits one native-speaker check.

import { requireWordNumber } from "./range.ts";

export const TURKISH_CASES = ["acc", "dat", "loc", "abl"] as const;
export type TurkishCase = (typeof TURKISH_CASES)[number];

const UNITS = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const TENS = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];

/** The spoken Turkish word; compounds are separate words as TDK writes them (on bir, kırk dört). */
export function turkishNumberWord(n: number): string {
  requireWordNumber(n);
  if (n === 0) return "sıfır";
  if (n === 100) return "yüz";
  return [TENS[Math.floor(n / 10)]!, UNITS[n % 10]!].filter((word) => word !== "").join(" ");
}

const VOWELS = "aıoueiöü";
const BACK_VOWELS = "aıou";
// The high vowel of four-way harmony, by the last vowel of the word.
const HIGH: Record<string, string> = { a: "ı", ı: "ı", o: "u", u: "u", e: "i", i: "i", ö: "ü", ü: "ü" };
// After these the locative and ablative start with t (fıstıkçı şahap).
const VOICELESS = "fstkçşhp";

/**
 * The suffix after a spoken Turkish number word, without the apostrophe: the last vowel picks the
 * vowel, the last sound picks the buffer y (after a vowel) or t for d (after a voiceless consonant).
 * Only the last word of a compound counts. Internal: right only for number words, not for
 * loanwords such as "saat" (saatte, not saatta).
 */
function turkishSuffixAfter(spoken: string, grammaticalCase: TurkishCase): string {
  const word = spoken.split(" ").at(-1) ?? "";
  const lastVowel = [...word].reverse().find((letter) => VOWELS.includes(letter));
  if (lastVowel === undefined) throw new RangeError(`"${spoken}" has no vowel`);
  const lastSound = word.at(-1)!;
  const endsInVowel = VOWELS.includes(lastSound);
  const low = BACK_VOWELS.includes(lastVowel) ? "a" : "e";
  const d = VOICELESS.includes(lastSound) ? "t" : "d";
  switch (grammaticalCase) {
    case "acc":
      return (endsInVowel ? "y" : "") + HIGH[lastVowel]!;
    case "dat":
      return (endsInVowel ? "y" : "") + low;
    case "loc":
      return d + low;
    case "abl":
      return `${d}${low}n`;
  }
}

/** The digits, an apostrophe and the suffix the spoken word takes: 7 and acc give "7'yi". */
export function turkishNumberWithSuffix(n: number, grammaticalCase: TurkishCase): string {
  return `${n}'${turkishSuffixAfter(turkishNumberWord(n), grammaticalCase)}`;
}
