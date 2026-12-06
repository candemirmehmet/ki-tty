// Test draws (schema.md section 4, plan 0001 section 3.5 steps 3 and 4): every practice entry becomes
// an item for every seed of TEST_DRAW_SEEDS in every band; each item's lines are filled in both
// languages and every registered check runs on them. Before that, an entry must have what an item is
// built from, may name a fixture-* generator only outside content/src/, and its verified sets must
// load and pass their verifier.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { LineError, renderLine } from "../../src/engine/line/index.ts";
import { instantiate, loadSet, PracticeError, RECENT_DRAWS, verifiers as shippedVerifiers } from "../../src/practice/index.ts";
import type { PracticeItem, VerifiedSet, Verifiers } from "../../src/practice/index.ts";
import { missingForItem } from "../../src/practice/instantiate.ts";
import { Level } from "../../src/schemas/story.ts";
import type { Lang, Line, Module, PracticeEntry, Task } from "../../src/schemas/story.ts";
import type { ContentCheck, SourceLine } from "./checks.ts";
import { addDraw, newRanges } from "./draw-ranges.ts";
import type { DrawRanges } from "./draw-ranges.ts";
import type { Diagnostic } from "./compiler.ts";

/**
 * The fixed seeds of the test draws: 1,000 per band, spread over the whole 32-bit seed range (a step
 * of the golden ratio times 2^32, odd, so no two repeat). Changing them changes which items are tried.
 */
export const TEST_DRAW_SEEDS: readonly number[] = Array.from({ length: 1000 }, (_, i) => Math.imul(i + 1, 0x9e3779b1) >>> 0);

export const NARROW_BAND = "NARROW_BAND";
const FIXTURE_GENERATOR = /^fixture-/;
// A set is a file in the sets folder; a plain name cannot reach outside it.
const SET_NAME = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const TEXT_LANG: Readonly<Record<string, Lang>> = { de: "de", tr: "tr", sayDe: "de", sayTr: "tr" };

/** A practice entry ready for items: where it comes from and the verified sets it picks from. */
export interface PracticeSource {
  readonly file: string;
  readonly module: string;
  readonly entry: PracticeEntry;
  readonly sets: Readonly<Record<string, VerifiedSet>>;
  /** Per band, what the test draws gave (for the review sheet). */
  readonly ranges: Readonly<Partial<Record<Level, DrawRanges>>>;
}

export interface TestDrawOptions {
  readonly checks: readonly ContentCheck[];
  readonly setsDir: string;
  readonly verifiers?: Verifiers | undefined;
  /** False for content/src/, which may not name a fixture-* generator (schema.md section 3). */
  readonly allowFixtureGenerators: boolean;
}

type Report = (d: Omit<Diagnostic, "file">) => void;

export function testDraws(file: string, module: Module, options: TestDrawOptions, diagnostics: Diagnostic[]): PracticeSource[] {
  const report: Report = (d) => diagnostics.push({ file, ...d });
  const sources: PracticeSource[] = [];
  for (const entry of module.entries) {
    if (entry.kind !== "practice") continue;
    const sets = readyForItems(entry, options, report);
    if (sets === undefined) continue;
    const source = { file, module: module.id, entry, sets };
    const ranges: Partial<Record<Level, DrawRanges>> = {};
    for (const band of Level.options) {
      if (entry.bands[band] !== undefined) ranges[band] = drawBand(source, module, band, options.checks, report);
    }
    sources.push({ ...source, ranges });
  }
  return sources;
}

function readyForItems(entry: PracticeEntry, options: TestDrawOptions, report: Report): Record<string, VerifiedSet> | undefined {
  let ready = true;
  const error = (field: string, message: string) => {
    report({ kind: "error", entryId: entry.id, field, message });
    ready = false;
  };
  const missing = missingForItem(entry);
  if (missing === undefined) error("checker", `practice items with the checker ${entry.checker} are not built yet`);
  for (const field of missing ?? []) error(field, `${field} is missing; an item needs it, so every practice entry has it`);
  for (const [field, generator] of [["generator", entry.generator], ["cards.generator", entry.cards?.generator]] as const) {
    if (generator !== undefined && FIXTURE_GENERATOR.test(generator) && !options.allowFixtureGenerators) {
      error(field, `${generator} is a fixture generator; an entry in content/src/ may not name one`);
    }
  }
  const sets: Record<string, VerifiedSet> = {};
  for (const [name, param] of Object.entries(entry.params ?? {})) {
    if (!("set" in param)) continue;
    const field = `params.${name}.set`;
    if (!SET_NAME.test(param.set)) {
      error(field, `the set ${JSON.stringify(param.set)} is not a plain name (letters, digits, - and _), its file name in ${options.setsDir}`);
      continue;
    }
    const path = join(options.setsDir, `${param.set}.json`);
    let text: string;
    try {
      text = readFileSync(path, "utf8");
    } catch (caught) {
      error(field, `cannot read the set file ${path} (${(caught as NodeJS.ErrnoException).code ?? String(caught)})`);
      continue;
    }
    try {
      sets[param.set] = loadSet(param.set, JSON.parse(text), options.verifiers ?? shippedVerifiers);
    } catch (caught) {
      if (!(caught instanceof PracticeError || caught instanceof SyntaxError)) throw caught;
      error(field, caught.message);
    }
  }
  return ready ? sets : undefined;
}

// One error per entry, band, check and field, naming the first seed that failed, so a check failing
// on most items does not print a thousand lines. An item that cannot be built stops its band.
function drawBand(
  source: Omit<PracticeSource, "ranges">,
  module: Module,
  band: Level,
  checks: readonly ContentCheck[],
  report: Report,
): DrawRanges | undefined {
  const { entry } = source;
  const ranges = newRanges();
  const failures = new Map<string, { diagnostic: Omit<Diagnostic, "file">; more: number }>();
  const draws = new Set<string>();
  for (const seed of TEST_DRAW_SEEDS) {
    let rendered: { task: Task; lines: SourceLine[] };
    try {
      const item = instantiate(entry, band, seed, { module: source.module, sets: source.sets });
      draws.add(JSON.stringify(item.params));
      rendered = renderItem(item);
      addDraw(ranges, item, rendered.task);
    } catch (caught) {
      if (caught instanceof PracticeError) {
        report({ kind: "error", entryId: entry.id, band, seed, message: caught.message });
        return undefined;
      }
      if (caught instanceof ItemLineError) {
        report({ kind: "error", entryId: entry.id, band, seed, field: caught.field, message: caught.message });
        return undefined;
      }
      throw caught;
    }
    const input = { file: source.file, module, tasks: [rendered.task], practice: [entry], lines: rendered.lines, item: { band, seed } };
    for (const check of checks) {
      for (const finding of check.run(input)) {
        const key = JSON.stringify([check.code, finding.entryId, finding.field]);
        const seen = failures.get(key);
        if (seen === undefined) failures.set(key, { diagnostic: { kind: check.kind, code: check.code, band, seed, ...finding }, more: 0 });
        else seen.more++;
      }
    }
  }
  for (const { diagnostic, more } of failures.values()) {
    report(more === 0 ? diagnostic : { ...diagnostic, message: `${diagnostic.message} (and at ${more} more seeds)` });
  }
  if (draws.size < RECENT_DRAWS + 1) {
    report({
      kind: "warning",
      code: NARROW_BAND,
      entryId: entry.id,
      band,
      field: `bands.${band}`,
      message:
        `band ${band} gives only ${draws.size} different draws in ${TEST_DRAW_SEEDS.length} seeds; the device avoids the ` +
        `last ${RECENT_DRAWS}, so she will see repeats. Widen the band or add parameters`,
    });
  }
  return ranges;
}

class ItemLineError extends Error {
  readonly field: string;
  constructor(field: string, message: string) {
    super(message);
    this.field = field;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * The item's task with every line (outside a widget's layout-only `props`) filled from the item's
 * values in both languages, shown and spoken, and those lines with ids as the compiler gives them.
 */
export function renderItem(item: PracticeItem): { task: Task; lines: SourceLine[] } {
  const lines: SourceLine[] = [];
  const walk = (value: unknown, path: readonly (string | number)[]): unknown => {
    if (Array.isArray(value)) return value.map((v, i) => walk(v, [...path, i]));
    if (!isRecord(value)) return value;
    const field = path.join(".");
    if (typeof value.de === "string" && typeof value.tr === "string") {
      const line = Object.fromEntries(
        Object.entries(value).map(([key, text]) => {
          const lang = Object.hasOwn(TEXT_LANG, key) ? TEXT_LANG[key] : undefined;
          return [key, lang === undefined || typeof text !== "string" ? text : filled(text, lang, item, `${field}.${key}`)];
        }),
      ) as Line;
      lines.push({ id: `${item.task.id}.${field}`, entryId: item.task.id, field, line });
      return line;
    }
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, key === "props" ? v : walk(v, [...path, key])]));
  };
  return { task: walk(item.task, []) as Task, lines };
}

function filled(text: string, lang: Lang, item: PracticeItem, field: string): string {
  try {
    return renderLine(text, lang, item.values).map((part) => part.text).join("");
  } catch (caught) {
    if (!(caught instanceof LineError)) throw caught;
    throw new ItemLineError(field, caught.message);
  }
}
