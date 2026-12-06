// Practice draws (schema.md section 4, ADR-0022): one seeded random source, parameter draws from a
// level band, constraints with a rejection cap, derived values, named verified sets and the
// named-generator registry; items built from a draw, and the recent draws they avoid. No React, no browser API and no Node API, so the compiler and the app
// share this code.

export { draw, MAX_DRAW_ATTEMPTS } from "./draw.ts";
export type { Draw, DrawContext, RejectionTest } from "./draw.ts";
export { DISTRACTOR_COLLISION, instantiate, SLIP_COLLISION, WHY_NOT_ONE } from "./instantiate.ts";
export type { InstantiateContext, PracticeItem } from "./instantiate.ts";
export { CARD_COLLISION, MULTI_SLIP_COLLISION, NO_RIGHT_CARD } from "./multi.ts";
export {
  localStorageRecentDraws,
  MAX_SEED_TRIES,
  memoryRecentDraws,
  nextItem,
  RECENT_DRAWS,
  RECENT_DRAWS_KEY,
} from "./recent.ts";
export type { DrawnParams, RecentDraws, SeedSource, StringStorage } from "./recent.ts";
export { PracticeError } from "./error.ts";
export type { PracticeErrorDetails, PracticeErrorKind, Rejections } from "./error.ts";
export { cardGenerators, generators } from "./generators/index.ts";
export { createRandom, isSeed } from "./random.ts";
export type { RandomSource } from "./random.ts";
export { loadSet } from "./sets.ts";
export type { VerifiedSet } from "./sets.ts";
export type {
  BandRanges,
  CardGenerator,
  CardGenerators,
  DrawnCard,
  Generators,
  NamedGenerator,
  ParamValue,
  Verifier,
  Verifiers,
} from "./types.ts";
export { verifiers } from "./verifiers/index.ts";
