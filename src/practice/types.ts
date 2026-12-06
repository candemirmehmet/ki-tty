// Shared types of src/practice/: what a draw holds, what a named generator and a verifier are.

import type { SetEntry } from "../schemas/story.ts";
import type { RandomSource } from "./random.ts";

/** One drawn parameter: a whole number, a word from a oneOf list, or a verified-set entry. */
export type ParamValue = number | string | readonly number[];

/** The ranges of one level band, for example `{ a: [2, 12], b: [2, 12] }`. */
export type BandRanges = Readonly<Record<string, readonly [number, number]>>;

/**
 * A small named generator (schema.md section 4, "Extendable"): for what expressions cannot say.
 * It gets the draw's random source and the band, and returns parameter values. It must take every
 * random number from `random`, so the same seed gives the same parameters.
 */
export type NamedGenerator = (random: RandomSource, band: BandRanges) => Readonly<Record<string, ParamValue>>;
export type Generators = Readonly<Record<string, NamedGenerator>>;

/** A verifier says whether one entry of a named verified set is right (for example: makes 24). */
export type Verifier = (entry: SetEntry) => boolean;
export type Verifiers = Readonly<Record<string, Verifier>>;
