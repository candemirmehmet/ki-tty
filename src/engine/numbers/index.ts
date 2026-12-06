// Number language for German and Turkish lines (plan 0001 section 3.4). No React, no browser API
// and no Node API here, so the compiler and the app share this code.

export { germanNumberWord } from "./de.ts";
export type { GermanGender } from "./de.ts";
export { TURKISH_CASES, turkishNumberWithSuffix, turkishNumberWord, turkishSuffixAfter } from "./tr.ts";
export type { TurkishCase } from "./tr.ts";
export { isWordNumber, MAX_WORD_NUMBER } from "./range.ts";
