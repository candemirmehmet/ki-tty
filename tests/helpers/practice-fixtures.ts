// Test-only helpers for task 0004: read fixture modules and sets, and the toy generator and toy
// verifier, which are registered only here, never in the shipped lists (schema.md section 3,
// "Test-only generators and fixtures live under tests/").
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Module } from "../../src/schemas/story.ts";
import { readYamlFile } from "../../tools/content/yaml.ts";
import type { PracticeEntry, SetEntry } from "../../src/schemas/story.ts";
import type { NamedGenerator, Verifier } from "../../src/practice/index.ts";

export const root = resolve(import.meta.dirname, "../..");

/** The one practice entry of a playable fixture module in content/fixtures/practice/, read like content/src/. */
export function practiceFixture(name: string): PracticeEntry {
  return entryOf("content/fixtures/practice", name);
}

/** The one practice entry of a draw-only fixture module in content/fixtures/draw/ (task 0004). */
export function drawFixture(name: string): PracticeEntry {
  return entryOf("content/fixtures/draw", name);
}

function entryOf(folder: string, name: string): PracticeEntry {
  const module = Module.parse(readYamlFile(resolve(root, folder, `${name}.yaml`)));
  const [entry] = module.entries;
  if (entry?.kind !== "practice") throw new Error(`fixture ${name} has no practice entry`);
  return entry;
}

/** The parsed JSON of a set file in content/fixtures/sets/, not yet verified. */
export function setFixture(name: string): unknown {
  return JSON.parse(readFileSync(resolve(root, "content/fixtures/sets", `${name}.json`), "utf8"));
}

/** Toy verifier: an entry is a list of whole numbers that adds up to ten. */
export const toySumIsTen: Verifier = (entry: SetEntry) =>
  Array.isArray(entry) && entry.reduce((sum, n) => sum + n, 0) === 10;

/** Toy generator: two different whole numbers from the band's ranges a and b. */
export const toyPair: NamedGenerator = (random, band) => {
  const [aMin, aMax] = band.a ?? [0, 0];
  const [bMin, bMax] = band.b ?? [0, 0];
  const a = random.int(aMin, aMax);
  let b = random.int(bMin, bMax);
  while (b === a) b = random.int(bMin, bMax);
  return { a, b };
};
