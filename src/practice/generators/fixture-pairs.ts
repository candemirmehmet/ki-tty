// Fixture generator of task 0009 (content/fixtures/practice/pairs-choice.yaml): two different whole
// numbers, `first` and `second`, from the band range `pair`. It proves that a practice type needing
// code is one file here and one line in the registry. Only fixtures use it, no story.

import { PracticeError } from "../error.ts";
import type { NamedGenerator } from "../types.ts";

export const fixturePairs: NamedGenerator = (random, band) => {
  const range = Object.hasOwn(band, "pair") ? band.pair : undefined;
  if (range === undefined || range[0] >= range[1]) {
    throw new PracticeError("range", "fixture-pairs needs a band range pair holding at least two numbers");
  }
  const [min, max] = range;
  const first = random.int(min, max);
  // One draw from the range without `first`, so no loop and every other number equally likely.
  const other = random.int(min, max - 1);
  return { first, second: other >= first ? other + 1 : other };
};
