// The content compiler (ADR-0021, schema.md sections 1, 2 and 6): reads every <module>.yaml of a
// source directory, validates it with the one schema and the expression parser, gives every line a
// stable id and a hash per language, runs the registered checks and writes the files the app reads.
// Nothing is written when any error is found, and nothing is ever deleted or overwritten: each run
// writes into a new folder it creates itself (see writeOutputs).
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import type { z } from "zod";
import { ExprError, parse, typeOf } from "../../src/engine/expr/index.ts";
import type { ExprType } from "../../src/engine/expr/index.ts";
import { LINE_TEXTS, LineError, renderLine, tokenizeLine } from "../../src/engine/line/index.ts";
import { cardGenerators } from "../../src/practice/index.ts";
import { COMPILED_ID_PATTERN, Module, ParamName, Task, UI_MODULE_ID, UiModule } from "../../src/schemas/story.ts";
import type { Lang, Line, PracticeEntry, ScenarioEntry } from "../../src/schemas/story.ts";
import type { Verifiers } from "../../src/practice/index.ts";
import { checks as shippedChecks } from "./checks.ts";
import type { ContentCheck, SourceLine } from "./checks.ts";
import { REVIEW_FOLDER } from "./folders.ts";
import { reviewSheet, sourceFolderLabel } from "./review-sheet.ts";
import { testDraws } from "./test-draws.ts";
import type { PracticeSource, TestDrawOptions } from "./test-draws.ts";
import { checkFirstStep, checkPracticeWhy } from "./structure/index.ts";
import { readYaml, YamlError } from "./yaml.ts";

export interface CompileOptions {
  readonly src: string;
  /** The new folder to write; leave out to check without writing (`--show`). */
  readonly out?: string;
  /** Create the output folder's missing parents, once the compile has no error. */
  readonly createParent?: boolean;
  /** Leave out draft modules (plan 0001 decision D7). */
  readonly release?: boolean;
  /** The check list; the shipped one if left out. */
  readonly checks?: readonly ContentCheck[];
  /** Treat a missing source directory as empty instead of an error. */
  readonly allowMissingSrc?: boolean;
  /** Where verified sets are; `<src>/../sets` if left out (content/sets for content/src). */
  readonly setsDir?: string;
  /** Verifiers of the verified sets; the shipped list if left out. */
  readonly verifiers?: Verifiers;
  /** Allow `generator: fixture-*`; false for content/src/ (schema.md section 3). */
  readonly allowFixtureGenerators?: boolean;
}

export interface Diagnostic {
  readonly kind: "error" | "warning" | "note";
  readonly file: string;
  readonly entryId?: string;
  /** Band and seed of a test draw (tools/content/test-draws.ts). */
  readonly band?: string;
  readonly seed?: number;
  readonly field?: string;
  readonly code?: string;
  readonly message: string;
}

export interface CompileResult {
  readonly ok: boolean;
  readonly diagnostics: Diagnostic[];
  /** Ids of the modules written. */
  readonly modules: string[];
  /** The practice entries of those modules, ready for items. */
  readonly practice: PracticeSource[];
}

interface CompiledModule {
  readonly file: string;
  readonly module: Module;
  readonly lines: SourceLine[];
  readonly practice: PracticeSource[];
}

// Entry ids become line ids and audio file names (public/audio/<lang>/<lineId>-<hash>.mp3).
const SAFE_ID = COMPILED_ID_PATTERN;
const LANGS: readonly Lang[] = ["de", "tr"];
const TEXT_KEYS: readonly string[] = ["de", "tr", "sayDe", "sayTr"];
const SAY = { de: "sayDe", tr: "sayTr" } as const;
const MARK = "[CHECK]";
const MARK_CODE = "CHECK_MARK";
const SECOND_ROUND =
  "this module did not parse, so these checks did not run: duplicate entry and why option ids, " +
  'expressions, "[CHECK]" marks, line braces and placeholders, and the content checks. Some schema ' +
  "rules (hints, card, answer options, bands, the one correct why reason) also wait until the rest " +
  "of their object is valid. A second round of errors may follow once these are fixed.";
const UI_SECOND_ROUND =
  'the ui module did not parse, so these checks did not run: "[CHECK]" marks, line braces and ' +
  "placeholders, and the content checks. A second round of errors may follow once these are fixed.";

/**
 * The voice settings audio is rendered with (ADR-0024: Chatterbox Multilingual, built-in voice,
 * lively). It is part of every line's hash, so changing the settings means a new value here, and
 * every line is rendered again.
 */
export const VOICE_SETTINGS_VERSION = "chatterbox-multilingual-lively-1";

export function formatDiagnostic(d: Diagnostic): string {
  if (d.kind === "note") return `note in ${d.file}: ${d.message}`;
  const code = d.code === undefined ? "" : ` ${d.code}`;
  const draw = d.band === undefined ? "" : `, band ${d.band}${d.seed === undefined ? "" : `, seed ${d.seed}`}`;
  return `${d.kind}${code} in ${d.file}, entry ${d.entryId ?? "(none)"}${draw}, field ${d.field ?? "(none)"}: ${d.message}`;
}

export function compileContent(options: CompileOptions): CompileResult {
  const diagnostics: Diagnostic[] = [];
  let names: string[] = [];
  if (existsSync(options.src)) names = readdirSync(options.src).filter((name) => name.endsWith(".yaml")).sort();
  else if (!options.allowMissingSrc) {
    diagnostics.push({ kind: "error", file: options.src, message: "the source directory does not exist" });
  }

  if (options.out !== undefined && existsSync(options.out)) {
    diagnostics.push({
      kind: "error",
      file: options.out,
      message: "the output folder already exists; the compiler writes only into a new folder it creates itself",
    });
  }

  const draws: TestDrawOptions = {
    checks: options.checks ?? shippedChecks,
    setsDir: options.setsDir ?? join(options.src, "..", "sets"),
    verifiers: options.verifiers,
    allowFixtureGenerators: options.allowFixtureGenerators ?? false,
  };
  const compiled = names.flatMap((name) => {
    const one = compileFile(join(options.src, name), draws, diagnostics);
    return one === undefined ? [] : [one];
  });
  checkLineIdsAcrossModules(compiled, diagnostics);

  const kept = options.release ? compiled.filter((c) => c.module.review === "approved") : compiled;
  const hasErrors = () => diagnostics.some((d) => d.kind === "error");
  // Decision D7 is about story content: the ui module is required for every release (below), so it
  // never counts as the module that is left.
  const stories = (list: readonly CompiledModule[]) => list.filter((c) => c.module.id !== UI_MODULE_ID);
  if (options.release && stories(kept).length === 0 && !hasErrors()) {
    diagnostics.push({
      kind: "error",
      file: options.src,
      message: `no approved story module is left for a release build (the ui module does not count); ${
        stories(compiled).length === 0 ? "there is no story module at all" : "every story module is a draft (review: draft)"
      }`,
    });
  }
  // Without the ui module the app has no interface text at all, only its heading.
  if (options.release && kept.length > 0 && !kept.some((c) => c.module.id === UI_MODULE_ID) && !hasErrors()) {
    const draft = compiled.some((c) => c.module.id === UI_MODULE_ID);
    diagnostics.push({
      kind: "error",
      file: options.src,
      message: `a release build needs the approved ui module, and the ui module is ${
        draft ? "a draft (review: draft); approve ui.yaml first" : `missing; add ${UI_MODULE_ID}.yaml to the source folder`
      }`,
    });
  }
  if (hasErrors()) return { ok: false, diagnostics, modules: [], practice: [] };
  const done = { ok: true, diagnostics, modules: kept.map((c) => c.module.id), practice: kept.flatMap((c) => c.practice) };
  if (options.out === undefined) return done;
  // Before the folder exists, so a sheet that cannot be written leaves nothing behind.
  const sheets = kept.map((c) => {
    const warnings = diagnostics.filter((d) => d.file === c.file && d.kind === "warning");
    return [c.module.id, reviewSheet({ ...c, warnings, sourceFolder: sourceFolderLabel(options.src) })] as const;
  });
  try {
    // Only now, so a failed compile leaves no new empty parent folder behind.
    if (options.createParent) mkdirSync(dirname(options.out), { recursive: true });
    // Not recursive, and failing when it exists: the folder is new, so no earlier file can survive in it.
    mkdirSync(options.out);
  } catch (error) {
    const reason = (error as NodeJS.ErrnoException).code ?? String(error);
    diagnostics.push({ kind: "error", file: options.out, message: `cannot create the output folder (${reason})` });
    return { ok: false, diagnostics, modules: [], practice: [] };
  }
  writeOutputs(options.out, kept, sheets, options.release ?? false);
  return done;
}

function compileFile(file: string, draws: TestDrawOptions, diagnostics: Diagnostic[]): CompiledModule | undefined {
  const { checks } = draws;
  const errorsBefore = diagnostics.filter((d) => d.kind === "error").length;
  const report = (entryId: string | undefined, field: string, message: string): void => {
    diagnostics.push({ kind: "error", file, ...(entryId === undefined ? {} : { entryId }), field, message });
  };

  const text = readFileSync(file, "utf8");
  for (const check of checks) {
    for (const finding of check.source?.({ file, text }) ?? []) diagnostics.push({ kind: check.kind, file, code: check.code, ...finding });
  }
  let raw: unknown;
  try {
    raw = readYaml(text);
  } catch (error) {
    if (!(error instanceof YamlError)) throw error;
    report(undefined, `line ${error.line}, column ${error.column}`, error.message);
    diagnostics.push({ kind: "note", file, message: SECOND_ROUND });
    return undefined;
  }
  if (isRecord(raw) && raw.id === UI_MODULE_ID) return compileUiFile(file, raw, checks, diagnostics);
  const parsed = Module.safeParse(raw);
  if (!parsed.success) {
    reportIssues(raw, parsed.error.issues, [], report);
    diagnostics.push({ kind: "note", file, message: SECOND_ROUND });
    return undefined;
  }
  const module = parsed.data;
  const stem = basename(file, ".yaml");
  if (!SAFE_ID.test(module.id)) report(undefined, "id", "a module id names files, so it holds only letters, digits, '.', '-' and '_'");
  if (module.id !== stem) {
    report(undefined, "id", `the module id ${module.id} is not its file name ${stem}.yaml; rename one so they match`);
  }

  const firstIndex = new Map<string, number>();
  module.entries.forEach((entry, i) => {
    if (!SAFE_ID.test(entry.id)) {
      report(entry.id, "id", "an entry id names lines and audio files, so it holds only letters, digits, '.', '-' and '_'");
    }
    const first = firstIndex.get(entry.id);
    if (first === undefined) firstIndex.set(entry.id, i);
    else report(entry.id, "id", `the entry id ${entry.id} is used twice, at entries.${first} and entries.${i}`);
  });

  const tasks: Task[] = [];
  const practice: PracticeEntry[] = [];
  const symbols = new Set(module.entries.flatMap((entry) => (entry.kind === "practice" ? wordsOf(entry) : [])));
  module.entries.forEach((entry, i) => {
    const at = (field: string, message: string) => report(entry.id, field, message);
    if (entry.kind === "practice") {
      practice.push(entry);
      checkPracticeExpressions(entry, symbols, at);
      checkPracticeWhy(entry, at);
      return;
    }
    checkScenario(entry, at);
    checkFirstStep(entry, at);
    // The compiled Task has no `kind` (task 0002 tester's note), so strip it before validating.
    const { kind: _kind, ...rest } = entry;
    const task = Task.safeParse(rest);
    if (task.success) tasks.push(task.data);
    else reportIssues(raw, task.error.issues, ["entries", i], report);
  });

  const lines = module.entries.flatMap((entry) =>
    collectLines(entry, []).map(({ field, line }) => ({ id: `${entry.id}.${field}`, entryId: entry.id, field, line })),
  );
  const mark = (entryId: string, field: string, message: string) =>
    diagnostics.push({ kind: "error", file, code: MARK_CODE, entryId, field, message });
  for (const entry of module.entries) findMarks(entry, entry.id, [], mark);
  for (const source of lines) {
    checkLineSyntax(source, module.entries.find((e) => e.id === source.entryId)?.kind === "scenario", report);
  }

  for (const check of checks) {
    for (const finding of check.run({ file, module, tasks, practice, lines })) {
      diagnostics.push({ kind: check.kind, file, code: check.code, ...finding });
    }
  }
  // Items are built only from a module without errors: their expressions and lines are then valid.
  const clean = diagnostics.filter((d) => d.kind === "error").length === errorsBefore;
  return { file, module, lines, practice: clean ? testDraws(file, module, draws, diagnostics) : [] };
}

// The ui module (task 0015): lines keyed by name, no entries. Its lines are ui.<name>; the content
// checks see them with an empty entry list. A line may hold a number placeholder, which the screen
// that shows it fills (task 0028: "{n} unter null").
function compileUiFile(file: string, raw: unknown, checks: readonly ContentCheck[], diagnostics: Diagnostic[]): CompiledModule | undefined {
  const report = (entryId: string | undefined, field: string, message: string): void => {
    diagnostics.push({ kind: "error", file, ...(entryId === undefined ? {} : { entryId }), field, message });
  };
  const parsed = UiModule.safeParse(raw);
  if (!parsed.success) {
    reportIssues(raw, parsed.error.issues, [], report);
    diagnostics.push({ kind: "note", file, message: UI_SECOND_ROUND });
    return undefined;
  }
  const { id, review } = parsed.data;
  if (basename(file, ".yaml") !== id) report(undefined, "id", `the module id ${id} is not its file name ${basename(file)}; rename the file ${id}.yaml`);
  const module: Module = { id, review, entries: [] };
  const lines = Object.entries(parsed.data.lines).map(([name, line]) => ({ id: `${id}.${name}`, entryId: id, field: name, line }));
  findMarks(parsed.data.lines, id, [], (entryId, field, message) =>
    diagnostics.push({ kind: "error", file, code: MARK_CODE, entryId, field, message }),
  );
  for (const source of lines) checkLineSyntax(source, false, report);
  for (const check of checks) {
    for (const finding of check.run({ file, module, tasks: [], practice: [], lines })) {
      diagnostics.push({ kind: check.kind, file, code: check.code, ...finding });
    }
  }
  return { file, module, lines, practice: [] };
}

function reportIssues(
  raw: unknown,
  issues: readonly z.core.$ZodIssue[],
  prefix: readonly PropertyKey[],
  report: (entryId: string | undefined, field: string, message: string) => void,
): void {
  for (const issue of issues) {
    const path = [...prefix, ...issue.path].map(String);
    if (path[0] === "entries" && path[1] !== undefined) {
      const entry = (raw as { entries?: unknown[] }).entries?.[Number(path[1])] as { id?: unknown } | undefined;
      const entryId = typeof entry?.id === "string" ? entry.id : `entries.${path[1]}`;
      report(entryId, path.slice(2).join(".") || "(entry)", issue.message);
    } else {
      report(undefined, path.join(".") || "(module)", issue.message);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Expressions (schema.md section 4.1): parsed, then names and types checked on every branch.

const TYPE_WORD = { number: "a number", boolean: "yes or no", symbol: "a symbol" } as const;

function wordsOf(entry: PracticeEntry): string[] {
  return Object.values(entry.params ?? {}).flatMap((p) => ("oneOf" in p ? p.oneOf.filter((v) => typeof v === "string") : []));
}

function checkPracticeExpressions(entry: PracticeEntry, moduleSymbols: ReadonlySet<string>, at: (field: string, message: string) => void): void {
  const names: Record<string, ExprType | "any"> = {};
  for (const [name, param] of Object.entries(entry.params ?? {})) {
    if (!("oneOf" in param)) {
      names[name] = "number"; // `int`, or a verified set; list sets are checked by the test draws (task 0010)
      continue;
    }
    const words = param.oneOf.filter((v) => typeof v === "string").length;
    names[name] = words === param.oneOf.length ? "symbol" : words === 0 ? "number" : "any";
    if (names[name] === "any") at(`params.${name}`, "a oneOf list holds only words or only whole numbers, not both");
  }
  const own = [...Object.keys(entry.params ?? {}).map((n) => ["params", n]), ...Object.keys(entry.derive).map((n) => ["derive", n])];
  for (const [where, name] of own) {
    if (moduleSymbols.has(name!)) {
      at(`${where}.${name}`, `${name} is also a word of a oneOf list in this module, so an expression could not tell them apart`);
    }
  }

  const symbols = wordsOf(entry);
  // A named generator's outputs are only known per draw; its names are checked by the test draws.
  const unknownNames = entry.generator === undefined ? "error" : "any";
  const typed = (field: string, source: string, scope: Record<string, ExprType | "any">) => {
    const result = parse(source);
    if (!result.ok) return at(field, result.error.message);
    try {
      return typeOf(result.tree, scope, symbols, { unknownNames });
    } catch (error) {
      if (!(error instanceof ExprError)) throw error;
      return at(field, error.message);
    }
  };

  entry.constraints.forEach((source, i) => {
    if (typed(`constraints.${i}`, source, names) === "number") {
      at(`constraints.${i}`, `the constraint "${source}" is a number; a constraint is yes or no`);
    }
  });
  const drawn = { ...names };
  for (const [name, source] of Object.entries(entry.derive)) drawn[name] = typed(`derive.${name}`, source, names) ?? "any";
  // Task 0009: the item's cards are numbers, its claim and why reasons yes or no.
  const expect = (field: string, source: string, want: ExprType) => {
    const type = typed(field, source, drawn);
    if (type !== undefined && type !== "any" && type !== want) {
      at(field, `"${source}" is ${TYPE_WORD[type]}; it must be ${TYPE_WORD[want]}`);
    }
  };
  if (entry.answer !== undefined) expect("answer", entry.answer, "number");
  // A CHOICE item shows its slips as number cards; a MULTI item's slips are checked per card below.
  entry.slips.forEach((slip, i) => {
    if (entry.checker === "CHOICE") expect(`slips.${i}.answer`, slip.answer, "number");
    else if (entry.cards === undefined) typed(`slips.${i}.answer`, slip.answer, drawn);
  });
  (entry.distractors ?? []).forEach((source, i) => expect(`distractors.${i}`, source, "number"));
  if (entry.claim !== undefined) expect("claim.holds", entry.claim.holds, "boolean");
  entry.why?.options.forEach((option, i) => {
    if (typeof option.correct === "string") expect(`why.options.${i}.correct`, option.correct, "boolean");
  });
  checkCardExpressions(entry, drawn, at);
}

// Task 0022: card expressions see the draw, `face` (the card's face, a word) and the values the card
// generator declares. Names are checked strictly, except beside a named generator, whose outputs are
// only known per draw.
function checkCardExpressions(entry: PracticeEntry, drawn: Record<string, ExprType | "any">, at: (field: string, message: string) => void): void {
  const cards = entry.cards;
  if (cards === undefined) return;
  const fieldOf = (name: string) => (Object.hasOwn(entry.params ?? {}, name) ? `params.${name}` : `derive.${name}`);
  if (Object.hasOwn(drawn, "face")) at(fieldOf("face"), "face names a card's face in card expressions, so it is not a parameter or derived name");
  const faces = Object.keys(cards.faces);
  for (const face of faces) {
    if (Object.hasOwn(drawn, face)) at(`cards.faces.${face}`, `the face ${face} is also a parameter or derived name, so an expression could not tell them apart`);
  }
  const generator = Object.hasOwn(cardGenerators, cards.generator) ? cardGenerators[cards.generator] : undefined;
  if (generator === undefined) at("cards.generator", `the card generator ${cards.generator} is not registered`);
  const values = generator?.values ?? [];
  for (const name of values) {
    if (Object.hasOwn(drawn, name)) at("cards.generator", `${cards.generator} gives each card a value ${name}, which is also a parameter or derived name`);
  }

  const scope: Record<string, ExprType | "any"> = { ...drawn, ...Object.fromEntries(values.map((name) => [name, "number"])), face: "symbol" };
  const symbols = [...wordsOf(entry), ...faces];
  const unknownNames = entry.generator === undefined ? "error" : "any";
  const typed = (field: string, source: string) => {
    const result = parse(source);
    if (!result.ok) return at(field, result.error.message);
    try {
      return typeOf(result.tree, scope, symbols, { unknownNames });
    } catch (error) {
      if (!(error instanceof ExprError)) throw error;
      return at(field, error.message);
    }
  };
  const yesOrNo = (field: string, source: string) => {
    const type = typed(field, source);
    if (type === "number" || type === "symbol") at(field, `"${source}" is ${TYPE_WORD[type]}; it must be yes or no`);
  };
  // A bare name passes its value as it is (src/practice/multi.ts): a number, the face, or a oneOf word,
  // whose words must then all be names. Anything else is an expression, a number.
  const prop = (field: string, source: string) => {
    const parsed = parse(source);
    const root = parsed.ok ? parsed.tree.root : undefined;
    if (root?.type !== "name") {
      if (typed(field, source) === "boolean") at(field, `"${source}" is yes or no; a prop is a number or a word, so it cannot tell whether the card belongs`);
      return;
    }
    const type = Object.hasOwn(scope, root.name) ? scope[root.name] : undefined;
    if (type === "boolean") return at(field, `"${source}" is yes or no; a prop is a number or a word, so it cannot tell whether the card belongs`);
    if (type === undefined && symbols.includes(root.name)) {
      return at(field, `"${source}" is a bare word; a word prop names the face or a oneOf parameter, never the word itself`);
    }
    if (type === undefined && unknownNames === "error") return at(field, `Unknown name "${root.name}" in "${source}"`);
    const param = entry.params?.[root.name];
    if (param !== undefined && "oneOf" in param && param.oneOf.some((word) => typeof word === "string" && !ParamName.safeParse(word).success)) {
      at(field, `${root.name} holds a word that is not a name (letters, digits and _); a word prop never carries free text`);
    }
  };

  (cards.constraints ?? []).forEach((source, i) => yesOrNo(`cards.constraints.${i}`, source));
  for (const [name, face] of Object.entries(cards.faces)) {
    yesOrNo(`cards.faces.${name}.belongs`, face.belongs);
    for (const [key, source] of Object.entries(face.props ?? {})) prop(`cards.faces.${name}.props.${key}`, source);
    for (const [key, lang] of LINE_TEXTS) {
      const text = face.text[key];
      if (text === undefined) continue;
      try {
        for (const token of tokenizeLine(text, lang)) {
          if (token.kind !== "placeholder" || Object.hasOwn(scope, token.name) || unknownNames === "any") continue;
          at(`cards.faces.${name}.text.${key}`, `${token.source} names nothing the card has: not a parameter, derived value or card value`);
        }
      } catch (error) {
        if (!(error instanceof LineError)) throw error; // reported with the other line errors
      }
    }
  }
  entry.slips.forEach((slip, i) => yesOrNo(`slips.${i}.answer`, slip.answer));
}

function checkScenario(entry: ScenarioEntry, at: (field: string, message: string) => void): void {
  entry.steps.forEach((step, s) => {
    if (step.kind === "why") {
      const seen = new Set<string>();
      step.options.forEach((option, o) => {
        if (seen.has(option.id)) at(`steps.${s}.options.${o}.id`, `the why option id ${option.id} is used twice in this step`);
        seen.add(option.id);
      });
    }
    if ("check" in step && step.check?.type === "NUM" && step.check.consistentWith !== undefined) {
      const result = parse(step.check.consistentWith);
      if (!result.ok) at(`steps.${s}.check.consistentWith`, result.error.message);
    }
  });
}

// ---------------------------------------------------------------------------------------------
// Lines: every { de, tr } object outside a widget's layout-only `props`.

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isLine(value: unknown): value is Line {
  return isRecord(value) && typeof value.de === "string" && typeof value.tr === "string";
}

function collectLines(value: unknown, path: readonly (string | number)[]): { field: string; line: Line }[] {
  if (Array.isArray(value)) return value.flatMap((v, i) => collectLines(v, [...path, i]));
  if (isLine(value)) return [{ field: path.join("."), line: value }];
  if (!isRecord(value)) return [];
  return Object.entries(value).flatMap(([key, v]) => (key === "props" ? [] : collectLines(v, [...path, key])));
}

function findMarks(value: unknown, entryId: string, path: readonly (string | number)[], report: (e: string, f: string, m: string) => void): void {
  if (typeof value === "string") {
    if (!value.includes(MARK)) return;
    const last = String(path.at(-1));
    const where = TEXT_KEYS.includes(last) ? `line ${entryId}.${path.slice(0, -1).join(".")}` : path.join(".");
    report(entryId, path.join("."), `${where} still carries "${MARK}"; take it out and mark the line with nativeCheck: de, tr or both`);
  } else if (Array.isArray(value)) value.forEach((v, i) => findMarks(v, entryId, [...path, i], report));
  else if (isRecord(value)) for (const [key, v] of Object.entries(value)) findMarks(v, entryId, [...path, key], report);
}

function checkLineSyntax(source: SourceLine, scenario: boolean, report: (e: string, f: string, m: string) => void): void {
  for (const lang of LANGS) {
    for (const key of [lang, SAY[lang]] as const) {
      const text = source.line[key];
      if (text === undefined) continue;
      try {
        const placeholder = tokenizeLine(text, lang).find((t) => t.kind === "placeholder");
        if (scenario && placeholder?.kind === "placeholder") {
          report(source.entryId, `${source.field}.${key}`, `a scenario line has no numbers to fill ${placeholder.source}; placeholders belong to practice entries`);
        }
      } catch (error) {
        if (!(error instanceof LineError)) throw error;
        report(source.entryId, `${source.field}.${key}`, error.message);
      }
    }
  }
}

function spokenOf(line: Line, lang: Lang): string {
  return line[SAY[lang]] ?? line[lang];
}

/** Names a line's audio: it changes when the spoken text, the mood or the voice settings change. */
export function lineHash(spoken: string, mood: string | undefined, version: string = VOICE_SETTINGS_VERSION): string {
  return createHash("sha256").update(JSON.stringify([version, mood ?? null, spoken])).digest("hex").slice(0, 16);
}

function checkLineIdsAcrossModules(compiled: readonly CompiledModule[], diagnostics: Diagnostic[]): void {
  const owners = new Map<string, { file: string; entryId: string; field: string }>();
  for (const { file, lines } of compiled) {
    for (const line of lines) {
      const owner = owners.get(line.id);
      // Two entries of one id in one module are already reported as a duplicate entry id.
      if (owner !== undefined && !(owner.file === file && owner.entryId === line.entryId)) {
        const message =
          owner.file === file
            ? `the line id ${line.id} is also made by entry ${owner.entryId}, field ${owner.field}, in this module; rename one entry so their line ids differ`
            : `the line id ${line.id} is also used in ${owner.file}; entry ids must be unique across modules`;
        diagnostics.push({ kind: "error", file, entryId: line.entryId, field: line.field, message });
      }
      if (owner === undefined) owners.set(line.id, { file, entryId: line.entryId, field: line.field });
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Output.

// A Line becomes a reference to its id plus its marks (mood, claim, audio, nativeCheck), so the
// structure file holds no German or Turkish text.
function structureOf(value: unknown, entryId: string, path: readonly (string | number)[]): unknown {
  if (Array.isArray(value)) return value.map((v, i) => structureOf(v, entryId, [...path, i]));
  if (isLine(value)) {
    const marks = Object.entries(value).filter(([key]) => !TEXT_KEYS.includes(key));
    return { line: `${entryId}.${path.join(".")}`, ...Object.fromEntries(marks) };
  }
  if (!isRecord(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, v]) => [key, key === "props" ? v : structureOf(v, entryId, [...path, key])]),
  );
}

// "wx": a file that exists already is an error, never overwritten.
function writeJson(path: string, value: unknown): void {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, { flag: "wx" });
}

const MODULE_FILES = (id: string) => [`${id}.structure.json`, `${id}.de.json`, `${id}.tr.json`];

// `out` is the new, empty folder compileContent just created. modules.json is written last: a folder
// without it is incomplete, and tools/content/vite-plugin.ts refuses to serve it. The review sheets go
// in review/, which is never served or shipped (folders.ts).
function writeOutputs(out: string, kept: readonly CompiledModule[], sheets: readonly (readonly [string, string])[], release: boolean): void {
  const manifest: unknown[] = [];
  for (const { module, lines } of kept) {
    const [structure, de, tr] = MODULE_FILES(module.id) as [string, string, string];
    writeJson(join(out, structure), {
      id: module.id,
      review: module.review,
      ...(module.id === UI_MODULE_ID
        ? { lines: Object.fromEntries(lines.map(({ entryId, field, line }) => [field, structureOf(line, entryId, [field])])) }
        : { entries: module.entries.map((entry) => structureOf(entry, entry.id, [])) }),
    });
    for (const [lang, name] of [["de", de], ["tr", tr]] as const) {
      const texts = lines.map(({ id, line }) => [id, { text: line[lang], hash: lineHash(spokenOf(line, lang), line.mood) }]);
      writeJson(join(out, name), { module: module.id, lang, lines: Object.fromEntries(texts) });
    }
    for (const { id, line } of lines) {
      for (const lang of LANGS) {
        const spoken = spokenOf(line, lang);
        // A practice card is a template; plan 0004 assembles its numbers, so it is not rendered here.
        if (tokenizeLine(spoken, lang).some((t) => t.kind === "placeholder")) continue;
        const parts = renderLine(spoken, lang);
        manifest.push({
          id,
          lang,
          say: parts.map((p) => p.text).join(""),
          mood: line.mood ?? null,
          parts,
          hash: lineHash(spoken, line.mood),
          ...(line.audio === undefined ? {} : { audio: line.audio }),
        });
      }
    }
  }
  writeJson(join(out, "voice-manifest.json"), { lines: manifest });
  mkdirSync(join(out, REVIEW_FOLDER));
  for (const [id, sheet] of sheets) writeFileSync(join(out, REVIEW_FOLDER, `${id}.md`), sheet, { flag: "wx" });
  writeJson(join(out, "modules.json"), {
    release,
    modules: kept.map((c) => ({ id: c.module.id, review: c.module.review })),
  });
}
