// draw(entry, band, seed): the parameter values and derived values of one practice item
// (schema.md section 4, ADR-0022). The same entry, band and seed always give the same values.
//
// Parameters come from the band's ranges (`int: band.a`), a oneOf list, a named verified set, or a
// named generator. A draw that breaks a constraint is rejected and drawn again from the same random
// source, at most MAX_DRAW_ATTEMPTS times; after that the error names the entry, the band and the
// constraint that rejected most draws. Constraints are checked in the order written and the first
// one that fails counts the rejection, so an earlier constraint can guard a later one
// (`b != 0` before `whole(a / b)`).

import { evaluate, ExprError, parse } from "../engine/expr/index.ts";
import type { Expr, Params } from "../engine/expr/index.ts";
import { ParamName } from "../schemas/story.ts";
import type { Level, PracticeEntry } from "../schemas/story.ts";
import { PracticeError } from "./error.ts";
import { generators as shippedGenerators } from "./generators/index.ts";
import { createRandom } from "./random.ts";
import type { RandomSource } from "./random.ts";
import type { VerifiedSet } from "./sets.ts";
import type { BandRanges, DrawnCard, Generators, NamedGenerator, ParamValue } from "./types.ts";

/**
 * Rejection cap: draws tried per item before the generator counts as unable to meet its constraints.
 * 10,000 so that a generator accepting only 0.1% of draws still almost never hits it by chance
 * (0.999^10000 is about 1 in 22,000), while an unmeetable one fails in milliseconds.
 */
export const MAX_DRAW_ATTEMPTS = 10_000;

export interface DrawContext {
  /** Named generators; the shipped list if left out. */
  readonly generators?: Generators;
  /** Loaded verified sets by name (see loadSet). */
  readonly sets?: Readonly<Record<string, VerifiedSet>>;
  /**
   * Extra rejection tests, asked in order once the constraints hold and the derived values are
   * computed (task 0009: slip collisions). Each counts toward the same cap under its name.
   */
  readonly rejectionTests?: readonly RejectionTest[];
  /** Draws a MULTI item's cards once the constraints hold, from the same random source (task 0022). */
  readonly cards?: (random: RandomSource, band: BandRanges) => readonly DrawnCard[];
}

export interface RejectionTest {
  readonly name: string;
  readonly rejects: (draw: Draw) => boolean;
}

export interface Draw {
  readonly params: Readonly<Record<string, ParamValue>>;
  readonly derived: Readonly<Record<string, number | boolean>>;
  readonly cards?: readonly DrawnCard[];
}

const BAND_PREFIX = "band.";
/** The name under which a MULTI card's expressions see its face (task 0022, src/practice/multi.ts). */
export const FACE = "face";

export function draw(entry: PracticeEntry, band: Level, seed: number, context: DrawContext = {}): Draw {
  const ranges = entry.bands[band];
  if (ranges === undefined) {
    throw new PracticeError("missing-band", `${entry.id} has no band ${band}`, { entryId: entry.id, band });
  }
  checkNames(entry, band);
  const random = createRandom(seed);
  const generator = entry.generator === undefined ? undefined : namedGenerator(entry, context.generators);
  const symbols = symbolsOf(entry);
  const constraints = entry.constraints.map((source) => compile(entry, band, source));
  const derive = Object.entries(entry.derive).map(([name, source]) => [name, compile(entry, band, source)] as const);

  const extra = context.rejectionTests ?? [];
  const rejections = [...constraints, ...extra].map(() => 0);
  for (let attempt = 0; attempt < MAX_DRAW_ATTEMPTS; attempt++) {
    const params = drawParams(entry, band, ranges, random, generator, context.sets);
    const scalars = scalarsOf(params);
    let failed = constraints.findIndex((tree) => !holds(entry, band, tree, scalars, symbols));
    if (failed === -1) {
      const derived = Object.fromEntries(
        derive.map(([name, tree]) => [name, derivedValue(entry, band, seed, name, run(entry, band, tree, scalars, symbols))]),
      );
      const cards = context.cards?.(random, ranges);
      const result = cards === undefined ? { params, derived } : { params, derived, cards };
      const rejectedBy = extra.findIndex((test) => test.rejects(result));
      if (rejectedBy === -1) return result;
      failed = constraints.length + rejectedBy;
    }
    rejections[failed] = (rejections[failed] ?? 0) + 1;
  }

  // Sorting is stable, so equal counts keep the order written.
  const counts = [...entry.constraints, ...extra.map((test) => test.name)]
    .map((constraint, i) => ({ constraint, count: rejections[i] ?? 0 }))
    .sort((x, y) => y.count - x.count);
  const constraint = counts[0]?.constraint ?? "";
  throw new PracticeError(
    "rejection-cap",
    `${entry.id}, band ${band}: no draw met the constraints in ${MAX_DRAW_ATTEMPTS} attempts; rejections: ` +
      counts.map((c) => `"${c.constraint}" ${c.count}`).join(", "),
    { entryId: entry.id, band, constraint, rejections: counts },
  );
}

// The schema's naming rule again, for an entry that reaches draw without passing the schema: the
// parameter, derived value, range names of every band, card face and card prop names (task 0022). In an entry with cards, card
// expressions see the card's face as `face` and face names as words, so neither may share a name
// with a parameter or derived value; the schema leaves that to the compiler and to this check.
function checkNames(entry: PracticeEntry, band: Level): void {
  const fail = (message: string): never => {
    throw new PracticeError("name", `${entry.id}: ${message}`, { entryId: entry.id, band });
  };
  const params = Object.keys(entry.params ?? {});
  const derived = Object.keys(entry.derive);
  const faces = Object.entries(entry.cards?.faces ?? {});
  const named: [string, string][] = [
    ...[...params, ...derived].map((name): [string, string] => [name, "a parameter or derived value name"]),
    ...Object.entries(entry.bands).flatMap(([level, ranges]) =>
      Object.keys(ranges ?? {}).map((name): [string, string] => [name, `a range name of band ${level}`]),
    ),
    ...faces.map(([name]): [string, string] => [name, "a card face name"]),
    ...faces.flatMap(([face, { props }]) => Object.keys(props ?? {}).map((name): [string, string] => [name, `a prop name of the ${face} card`])),
  ];
  for (const [name, what] of named) {
    if (!ParamName.safeParse(name).success) fail(`${JSON.stringify(name)} is not ${what}`);
  }
  const twice = derived.find((name) => params.includes(name));
  if (twice !== undefined) fail(`the derived value ${twice} has the name of a parameter`);
  if (entry.cards === undefined) return;
  const drawn = [...params, ...derived];
  if (drawn.includes(FACE)) fail(`${FACE} names a card's face in card expressions, so it is not a parameter or derived name`);
  const clash = faces.find(([name]) => drawn.includes(name));
  if (clash !== undefined) fail(`the face ${clash[0]} is also a parameter or derived name, so a card expression could not tell them apart`);
}

// A derived value is a whole number or yes/no; a fraction such as 5 / 2 fails the compiler's test draws.
function derivedValue(entry: PracticeEntry, band: Level, seed: number, name: string, value: number | boolean): number | boolean {
  if (typeof value === "number" && !Number.isInteger(value)) {
    throw new PracticeError(
      "derived-not-whole",
      `${entry.id}, band ${band}, seed ${seed}: the derived value ${name} is ${value}, not a whole number`,
      { entryId: entry.id, band },
    );
  }
  return value;
}

function namedGenerator(entry: PracticeEntry, registry: Generators = shippedGenerators): NamedGenerator {
  const name = entry.generator ?? "";
  const generator = Object.hasOwn(registry, name) ? registry[name] : undefined;
  if (generator === undefined) {
    throw new PracticeError("unknown-generator", `${entry.id} names the generator ${name}, which is not registered`, {
      entryId: entry.id,
    });
  }
  return generator;
}

// Bare words an expression may compare with: the words of the entry's oneOf lists (schema.md 4.1).
export function symbolsOf(entry: PracticeEntry): string[] {
  return Object.values(entry.params ?? {}).flatMap((param) =>
    "oneOf" in param ? param.oneOf.filter((value): value is string => typeof value === "string") : [],
  );
}

export function compile(entry: PracticeEntry, band: Level, source: string): Expr {
  const parsed = parse(source);
  if (!parsed.ok) {
    throw new PracticeError("expression", `${entry.id}: "${source}" does not parse: ${parsed.error.message}`, {
      entryId: entry.id,
      band,
    }, { cause: parsed.error });
  }
  return parsed.tree;
}

export function run(entry: PracticeEntry, band: Level, tree: Expr, params: Params, symbols: readonly string[]): number | boolean {
  try {
    return evaluate(tree, params, symbols);
  } catch (error) {
    if (!(error instanceof ExprError)) throw error;
    throw new PracticeError(
      "expression",
      `${entry.id}, band ${band}: "${tree.source}" fails for ${JSON.stringify(params)}: ${error.message}`,
      { entryId: entry.id, band },
      { cause: error },
    );
  }
}

function holds(entry: PracticeEntry, band: Level, tree: Expr, params: Params, symbols: readonly string[]): boolean {
  const value = run(entry, band, tree, params, symbols);
  if (typeof value !== "boolean") {
    throw new PracticeError("expression", `${entry.id}: the constraint "${tree.source}" is a number, not yes or no`, {
      entryId: entry.id,
      band,
    });
  }
  return value;
}

function drawParams(
  entry: PracticeEntry,
  band: Level,
  ranges: BandRanges,
  random: RandomSource,
  generator: NamedGenerator | undefined,
  sets: Readonly<Record<string, VerifiedSet>> = {},
): Record<string, ParamValue> {
  // Collected in a Map and turned into an object by Object.fromEntries, which defines own properties,
  // so no name can set the object's prototype.
  const params = new Map<string, ParamValue>();

  if (generator !== undefined) {
    const output = generator(random, ranges);
    for (const [name, value] of Object.entries(output)) {
      if (!ParamName.safeParse(name).success) {
        throw new PracticeError(
          "generator-output",
          `${entry.id}: the generator ${entry.generator} returns the parameter name ${JSON.stringify(name)}; ` +
            "a name is letters, digits and _, not starting with a digit, and not de, tr, __proto__, constructor or prototype",
          { entryId: entry.id, band },
        );
      }
      // A card's expressions see its face as `face` (task 0022), which would hide an output of that name.
      if (Object.hasOwn(entry.params ?? {}, name) || Object.hasOwn(entry.derive, name) || (entry.cards !== undefined && name === FACE)) {
        throw new PracticeError(
          "generator-output",
          `${entry.id}: the generator ${entry.generator} returns ${name}, which the entry also defines`,
          { entryId: entry.id, band },
        );
      }
      if (!isParamValue(value)) {
        throw new PracticeError(
          "generator-output",
          `${entry.id}: the generator ${entry.generator} returns ${name} = ${JSON.stringify(value)}; ` +
            "a parameter is a whole number, a word or a list of whole numbers",
          { entryId: entry.id, band },
        );
      }
      params.set(name, value);
    }
  }

  for (const [name, param] of Object.entries(entry.params ?? {})) {
    if ("int" in param) {
      const rangeName = param.int.slice(BAND_PREFIX.length);
      const range = Object.hasOwn(ranges, rangeName) ? ranges[rangeName] : undefined;
      if (range === undefined) {
        throw new PracticeError("missing-band", `${entry.id}: band ${band} has no range ${rangeName}`, {
          entryId: entry.id,
          band,
        });
      }
      params.set(name, random.int(range[0], range[1]));
    } else if ("oneOf" in param) {
      params.set(name, random.pick(param.oneOf));
    } else {
      const set = Object.hasOwn(sets, param.set) ? sets[param.set] : undefined;
      if (set === undefined) {
        throw new PracticeError("unknown-set", `${entry.id}: the set ${param.set} for ${name} is not loaded`, {
          entryId: entry.id,
          band,
          setName: param.set,
        });
      }
      params.set(name, random.pick(set.entries));
    }
  }
  return Object.fromEntries(params);
}

export function isParamValue(value: unknown): value is ParamValue {
  if (typeof value === "number") return Number.isSafeInteger(value);
  if (typeof value === "string") return value.length > 0;
  return Array.isArray(value) && value.length > 0 && value.every((n) => Number.isSafeInteger(n));
}

// Expressions see whole numbers and words; a list from a verified set is not an expression value.
export function scalarsOf(params: Readonly<Record<string, ParamValue>>): Params {
  return Object.fromEntries(
    Object.entries(params).filter((pair): pair is [string, number | string] => typeof pair[1] !== "object"),
  );
}
