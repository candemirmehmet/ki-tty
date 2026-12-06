// Task 0004: over 1,000 seeds per band of a fixture generator, every whole number lies in the band's
// range, every oneOf value is from its list, and every constraint holds.
import { describe, expect, it } from "vitest";
import { evaluate, parse } from "../../src/engine/expr/index.ts";
import { draw } from "../../src/practice/index.ts";
import { Level } from "../../src/schemas/story.ts";
import { practiceFixture } from "../helpers/practice-fixtures.ts";

const SEEDS = 1000;
const entry = practiceFixture("draw-good");
const params = entry.params ?? {};
const symbols = Object.values(params).flatMap((param) =>
  "oneOf" in param ? param.oneOf.filter((value): value is string => typeof value === "string") : [],
);
const constraints = entry.constraints.map((source) => {
  const parsed = parse(source);
  if (!parsed.ok) throw parsed.error;
  return parsed.tree;
});
const bands = Level.options.filter((level) => entry.bands[level] !== undefined);

describe(`draws of ${entry.id}`, () => {
  it("covers more than one band", () => {
    expect(bands.length).toBeGreaterThan(1);
  });

  it.each(bands)(`stay inside band %s for ${SEEDS} seeds`, (level) => {
    const ranges = entry.bands[level] ?? {};
    for (let seed = 0; seed < SEEDS; seed++) {
      const result = draw(entry, level, seed);
      for (const [name, param] of Object.entries(params)) {
        const value = result.params[name];
        if ("int" in param) {
          const [min, max] = ranges[param.int.slice("band.".length)] ?? [Number.NaN, Number.NaN];
          if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
            expect.fail(`seed ${seed}: ${name} = ${JSON.stringify(value)} is not a whole number in [${min}, ${max}]`);
          }
        } else if ("oneOf" in param) {
          if (typeof value === "object" || !param.oneOf.includes(value as string | number)) {
            expect.fail(`seed ${seed}: ${name} = ${JSON.stringify(value)} is not one of ${JSON.stringify(param.oneOf)}`);
          }
        }
      }
      const scalars = Object.fromEntries(
        Object.entries(result.params).filter((pair): pair is [string, number | string] => typeof pair[1] !== "object"),
      );
      constraints.forEach((tree, i) => {
        if (evaluate(tree, scalars, symbols) !== true) {
          expect.fail(`seed ${seed}: constraint "${entry.constraints[i]}" fails for ${JSON.stringify(result.params)}`);
        }
      });
    }
  });
});
