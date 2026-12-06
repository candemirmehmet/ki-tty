// The one list of named generators (schema.md section 4). A practice entry refers to one by name
// (`generator: <name>`); add a generator as src/practice/generators/<name>.ts and register it here
// with one line. The engine (src/engine/) never imports from this folder.
// Test-only generators are registered in tests, never here. The one exception is fixture-pairs, which
// task 0009 registers here so the fixture plays and the compiler can draw it without test code.

import type { CardGenerators, Generators } from "../types.ts";
import { faceCards } from "./face-cards.ts";
import { fixturePairs } from "./fixture-pairs.ts";

export const generators: Generators = {
  "fixture-pairs": fixturePairs,
};

// Card generators draw a MULTI item's cards (task 0022); an entry names one in `cards.generator`.
export const cardGenerators: CardGenerators = {
  "face-cards": faceCards,
};
