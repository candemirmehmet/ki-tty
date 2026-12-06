// German number words 0 to 100, Swiss Standard spelling (ADR-0008): dreissig, never with sharp s.
// Checked against tests/numbers/de-reference.tsv, which awaits one native-speaker check.

import { requireWordNumber } from "./range.ts";

/** `m` stands for masculine and neuter alike: ein Apfel, ein Buch; `f` gives eine Birne. */
export type GermanGender = "m" | "f";

const SMALL = [
  "null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun",
  "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn",
];
// Units in front of "und": 21 is einundzwanzig, never einsundzwanzig.
const UNITS = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"];
const TENS = ["", "", "zwanzig", "dreissig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];

/**
 * The German word for a whole number from 0 to 100. Without a gender, 1 is "eins" (counting on its
 * own); before a noun it is "ein" or "eine". Only the nominative is covered: "einen Franken" is not.
 */
export function germanNumberWord(n: number, gender?: GermanGender): string {
  requireWordNumber(n);
  if (n === 1 && gender !== undefined) return gender === "m" ? "ein" : "eine";
  if (n < 20) return SMALL[n]!;
  if (n === 100) return "hundert";
  const tens = TENS[Math.floor(n / 10)]!;
  const units = n % 10;
  return units === 0 ? tens : `${UNITS[units]!}und${tens}`;
}
