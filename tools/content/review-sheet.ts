// The review sheet (ADR-0015 gate 2, plan 0001 section 3.5 step 6): one Markdown file per module, read
// by the parent to approve it. No time and no machine path in it (the source folder is named relative to
// the repository, or not at all), so the same source always gives the same bytes and a diff of two
// sheets shows exactly what changed. Every text is escaped, so Markdown never changes what the parent
// reads. Layout (task 0023): the lines in the order she meets them, scenario lines as she sees them,
// one sample table per band, and fields instead of full line ids under an entry heading.
import { isAbsolute, relative, resolve, sep } from "node:path";
import { renderLine, tokenizeLine } from "../../src/engine/line/index.ts";
import type { PlaceholderValues } from "../../src/engine/line/index.ts";
import { instantiate } from "../../src/practice/index.ts";
import { Level, UI_MODULE_ID } from "../../src/schemas/story.ts";
import type { ChannelOption, Lang, Line, Module, PracticeEntry, ScenarioEntry, Step } from "../../src/schemas/story.ts";
import type { SourceLine } from "./checks.ts";
import type { Diagnostic } from "./compiler.ts";
import type { DrawRanges, Tally } from "./draw-ranges.ts";
import { renderItem, TEST_DRAW_SEEDS } from "./test-draws.ts";
import type { PracticeSource } from "./test-draws.ts";

/**
 * The seeds of the sample items, the same in every band. They are the first test-draw seeds, so every
 * sample item was built and checked by the test draws before the sheet is written.
 */
export const REVIEW_SAMPLE_SEEDS: readonly number[] = TEST_DRAW_SEEDS.slice(0, 5);

export interface ReviewInput {
  readonly module: Module;
  /** The module's lines with their ids, in the compiler's order. */
  readonly lines: readonly SourceLine[];
  readonly practice: readonly PracticeSource[];
  /** The compiler's warnings for this module (errors never reach a written sheet). */
  readonly warnings: readonly Diagnostic[];
  /**
   * The source folder as the `--show` hint names it: relative to the repository, or a placeholder for
   * a folder outside it, so the sheet holds no machine path (`sourceFolderLabel`).
   */
  readonly sourceFolder: string;
}

/** What the sheet calls a source folder outside the repository. */
export const OUTSIDE_SOURCE_FOLDER = "<source folder>";

const REPOSITORY = resolve(import.meta.dirname, "../..");

/**
 * The source folder for the `--show` hint: relative to the repository with "/" when inside it, else
 * OUTSIDE_SOURCE_FOLDER, so a sheet is the same on every machine and from any working directory.
 */
export function sourceFolderLabel(src: string): string {
  const path = relative(REPOSITORY, resolve(src));
  if (path === "") return ".";
  if (isAbsolute(path) || path === ".." || path.startsWith(`..${sep}`)) return OUTSIDE_SOURCE_FOLDER;
  return path.split(sep).join("/");
}

const SAY = { de: "sayDe", tr: "sayTr" } as const;
const LANGS: readonly Lang[] = ["de", "tr"];
const LINE_HEAD = ["Line", "Mood", "Deutsch", "Türkçe", "Marks"];
const FACE_HEAD = ["Face", "Deutsch", "Türkçe", "Belongs when", "Props", "Marks"];
/** How many words a range cell lists before it counts the rest. */
const RANGE_WORDS = 8;
const DRAFT_NOTE = (id: string) =>
  id === UI_MODULE_ID ? " (a release build stops until this module is approved)" : " (a release build leaves this module out)";
const UI_LINE_HEAD = ["Line", "Deutsch", "Türkçe", "Marks"];
const LANG_NAME = { de: "German", tr: "Turkish" } as const;
const NATIVE_CHECK = { de: "German", tr: "Turkish", both: "German and Turkish" } as const;
// One line under the Templates heading: practice templates keep their source text.
const LEGEND =
  "Templates show the source text. `{a}` is the number a in digits; `{a:word.m}` and `{a:word.f}` its German word " +
  "(ein, eine); `{a:acc}`, `{a:dat}`, `{a:loc}` and `{a:abl}` the number with its Turkish suffix (7'yi, 4'e, 6'da, 3'ten); " +
  "`{tr:...}` in a German text and `{de:...}` in a Turkish text are words in the other language.";

export function reviewSheet({ module, lines, practice, warnings, sourceFolder }: ReviewInput): string {
  const linesOf = (entryId: string) => lines.filter((l) => l.entryId === entryId);
  const scenarios = module.entries.filter((e): e is ScenarioEntry => e.kind === "scenario");
  const generators = module.entries.filter((e): e is PracticeEntry => e.kind === "practice");
  const out = [
    `# Review sheet: ${code(module.id)}`,
    "",
    `Review state: **${module.review}**${module.review === "draft" ? DRAFT_NOTE(module.id) : ""}`,
    "",
    `Written by \`npm run content\` from ${code(`${module.id}.yaml`)}; change the source, not this sheet.`,
    "",
    ...summary(scenarios.length, generators.length, lines, warnings),
  ];
  // The ui module has lines but no entries, so the entry sections below would show none of them.
  if (module.id === UI_MODULE_ID) {
    out.push("## Interface lines", "", ...uiLineTable(lines));
    return `${out.join("\n").trimEnd()}\n`;
  }
  out.push("## Scenarios", "");
  if (scenarios.length === 0) out.push("None in this module.", "");
  for (const entry of scenarios) {
    out.push(`### ${code(entry.id)}`, "", `Level ${entry.level}, big idea ${code(entry.bigIdea)}, purpose ${entry.purpose}.`, "");
    out.push(
      `Tool ${optionalCode(entry.tool)}, production ${yesNo(entry.production)}, meta moment ${code(entry.metaMoment)}, ` +
        `callback to ${optionalCode(entry.callbackTo)}.`,
      "",
    );
    out.push(...lineTable(linesOf(entry.id), "seen"), "", "#### Answer key", "", ...list(answerKey(entry)), "");
    out.push("#### Channels", "", ...list(channels(entry.channels)), "");
  }
  out.push("## Practice generators", "");
  if (generators.length === 0) out.push("None in this module.", "");
  for (const entry of generators) {
    const source = practice.find((p) => p.entry === entry);
    // The compiler writes only modules without errors, and those have every entry ready for items.
    if (source === undefined) throw new Error(`${entry.id} has no test-drawn source`);
    out.push(...generatorPart(source, linesOf(entry.id), sourceFolder));
  }
  return `${out.join("\n").trimEnd()}\n`;
}

function summary(scenarios: number, generators: number, lines: readonly SourceLine[], warnings: readonly Diagnostic[]): string[] {
  const checks = lines.filter((l) => l.line.nativeCheck);
  return [
    "## Summary",
    "",
    `- ${count(scenarios, "scenario")}, ${count(generators, "practice generator")}, ${count(lines.length, "line")}.`,
    `- Native check (a native speaker reads these before approval):${checks.length === 0 ? " none." : ""}`,
    ...checks.map((l) => `  - ${code(l.id)}: ${nativeCheckLanguages(l.line)}`),
    `- Compiler warnings:${warnings.length === 0 ? " none." : ""}`,
    ...warnings.map((w) => `  - ${warningText(w)}`),
    "",
  ];
}

// The language the mark names, and any part written in the other language, since that is usually what
// needs the native speaker.
function nativeCheckLanguages(line: Line): string {
  const parts = LANGS.flatMap((lang) =>
    [line[lang], line[SAY[lang]]].flatMap((text) =>
      text === undefined ? [] : tokenizeLine(text, lang).flatMap((t) => (t.kind === "part" ? [`the ${LANG_NAME[lang]} text holds a ${LANG_NAME[t.lang]} part`] : [])),
    ),
  );
  const languages = line.nativeCheck === undefined ? "" : NATIVE_CHECK[line.nativeCheck];
  return `${languages}${parts.length === 0 ? "" : ` (${[...new Set(parts)].join("; ")})`}`;
}

function warningText(w: Diagnostic): string {
  const where = [
    w.entryId === undefined ? undefined : `entry ${code(w.entryId)}`,
    w.band === undefined ? undefined : `band ${w.band}`,
    w.seed === undefined ? undefined : `seed ${w.seed}`,
    w.field === undefined ? undefined : `field ${code(w.field)}`,
  ].filter((part) => part !== undefined);
  return `${w.code === undefined ? "" : `${code(w.code)} `}${where.join(", ")}: ${cellText(w.message)}`;
}

type AnswerStep = Exclude<Step, { kind: "scene" } | { kind: "why" }>;

// What the app counts as right in each step, and the marks that change how a step plays.
function answerKey(entry: ScenarioEntry): string[] {
  return entry.steps.flatMap((step, s): string[] => {
    const at = `${code(`steps.${s}`)} (${step.kind}${step.widget === undefined ? "" : `, widget ${code(step.widget)}`})`;
    if (step.kind === "scene") return [];
    if (step.kind === "why") {
      const reasons = step.options.map((o) => `reason ${code(o.id)} (${seenText(o.text, "de")}) ${o.correct ? "right" : "wrong"}${misconceptionText(o.misconception)}`);
      return [`${at}: ${reasons.join("; ")}`];
    }
    const parts = [`right: ${checkText(step)}`];
    (step.expectedSlips ?? []).forEach((slip, i) =>
      parts.push(
        `expected slip ${[slip.answer].flat().map((a) => optionText(step, String(a))).join(" + ")}, ` +
          `reaction ${code(`steps.${s}.expectedSlips.${i}.reaction`)}`,
      ),
    );
    if (step.kittyWrong) parts.push("**KI-tty is wrong on purpose** in this step");
    return [`${at}: ${parts.join("; ")}`];
  });
}

function checkText(step: AnswerStep): string {
  const { check } = step;
  if (check.type === "CHOICE" || check.type === "MULTI") {
    const ids = [check.correct].flat();
    if (ids.length === 0) return "no card";
    return ids.map((id) => optionText(step, id)).join(" + ");
  }
  if (check.type === "COMPARE") return `COMPARE, she compares the ways ${andList(check.ways.map((way) => `by ${code(way.by)} (${seenText(way.text, "de")})`))}`;
  const { type, ...rest } = check;
  return `${type} ${code(JSON.stringify(rest))}`;
}

/** An answer as an id, with the German text of the option it names (none for a number). */
function optionText(step: AnswerStep, id: string): string {
  const option = step.options?.find((o) => o.id === id);
  return option === undefined ? code(id) : `${code(id)} (${seenText(option.text, "de")})`;
}

// An empty or blank misconception names nothing, so it prints nothing.
function misconceptionText(misconception: string | undefined, separator = ", "): string {
  return misconception === undefined || misconception.trim() === "" ? "" : `${separator}misconception ${code(misconception)}`;
}

function andList(items: readonly string[]): string {
  return items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

// A material is a Line, so both languages are in the line table; the channel names each by its
// field, one per line, so "paper, pen" written as one material reads as one.
function channels(options: readonly ChannelOption[]): string[] {
  return options.map((c, i) => {
    const materials =
      c.materials === undefined || c.materials.length === 0
        ? " none"
        : c.materials.map((m, j) => `\n  - ${code(`channels.${i}.materials.${j}`)} (${seenText(m, "de")})`).join("");
    return (
      `${code(`channels.${i}`)}: ${c.channel}; safety ${c.safety}; away from the screen: ${c.awayFromScreen ? "**yes**" : "no"}; ` +
      `${c.twin === undefined ? "" : `twin ${c.twin}; `}materials:${materials}`
    );
  });
}

function generatorPart(source: PracticeSource, lines: readonly SourceLine[], sourceFolder: string): string[] {
  const { entry } = source;
  const out = [
    `### ${code(entry.id)}`,
    "",
    `Big idea ${code(entry.bigIdea)}, checker ${entry.checker}, widget ${code(entry.widget)}` +
      `${entry.step === undefined ? "" : `, answer step ${entry.step}`}.`,
    "",
    `Purpose ${entry.purpose ?? "not set"}, tool ${optionalCode(entry.tool)}, production ${entry.production === undefined ? "not set" : yesNo(entry.production)}, ` +
      `meta moment ${optionalCode(entry.metaMoment, "not set")}.`,
    "",
    "#### Templates",
    "",
    LEGEND,
    "",
    ...lineTable(inPlayOrder(lines), "source", slipNote(entry)),
    "",
    ...cardsPart(entry),
    "#### Channels",
    "",
    ...list(channels(entry.channels ?? [])),
    "",
    "#### Parameters",
    "",
    ...parameters(entry),
    "",
    "#### Bands",
    "",
    ...bands(entry),
    "",
    "#### Constraints",
    "",
    ...list(entry.constraints.map((c) => code(c))),
    "",
    "#### Derived values",
    "",
    ...list(derived(entry)),
    "",
    "#### Ranges over the test draws",
    "",
    ...rangeTable(source),
    "",
    "#### Sample items",
    "",
    `${REVIEW_SAMPLE_SEEDS.length} seeds per band. Show one again with ` +
      `\`npm run content -- --src ${sourceFolder} --show ${entry.id} --band <band> --seed <seed>\`.`,
    "",
  ];
  for (const band of Level.options) {
    if (entry.bands[band] === undefined) continue;
    out.push(`##### ${band}`, "", ...sampleTables(source, lines, band), "");
  }
  return out;
}

// The order she meets a practice item's lines in: the bubble, the card, the channel prompt, KI-tty's
// claim, the hints, each slip's reaction, the right and gentle reaction, then the why block. A MULTI
// face text is a card, shown in the cards part instead. A field this list does not know yet keeps the
// compiler's order at the end, so no line is ever left out.
const PLAY_ORDER: readonly RegExp[] = [
  /^bubble$/,
  /^card$/,
  /^channels\.\d+\.prompt$/,
  /^claim\.line$/,
  /^hints\.\d+$/,
  /^slips\.\d+\.reaction$/,
  /^rightReaction$/,
  /^gentleReaction$/,
  /^why\.prompt$/,
  /^why\.options\.\d+\.(text|reaction)$/,
  /^why\.rightReaction$/,
  /^why\.gentleReaction$/,
];

function inPlayOrder(lines: readonly SourceLine[]): SourceLine[] {
  const shown = lines.filter((l) => !l.field.startsWith("cards."));
  const rank = (field: string): number[] => {
    const group = PLAY_ORDER.findIndex((pattern) => pattern.test(field));
    // Within a group: by index (channels, hints, slips, why options), a why option's text before its reaction.
    const index = Number(/\.(\d+)(\.|$)/.exec(field)?.[1] ?? 0);
    return [group < 0 ? PLAY_ORDER.length : group, index, field.endsWith(".reaction") && field.startsWith("why.") ? 1 : 0];
  };
  const order = new Map(shown.map((l, i) => [l, [...rank(l.field), i]] as const));
  const compare = (a: SourceLine, b: SourceLine) => {
    const [x, y] = [order.get(a)!, order.get(b)!];
    const at = x.findIndex((v, i) => v !== y[i]);
    return at < 0 ? 0 : x[at]! - y[at]!;
  };
  return [...shown].sort(compare);
}

/** Beside a slip's reaction: the slip it answers, under the one numbering of the sheet (`slips.0`). */
function slipNote(entry: PracticeEntry): (field: string) => string {
  return (field) => {
    const slip = /^slips\.(\d+)\.reaction$/.exec(field);
    const answer = slip === null ? undefined : entry.slips[Number(slip[1])]?.answer;
    return answer === undefined ? "" : `<br>after slip ${cellCode(answer)}`;
  };
}

// A MULTI entry's cards (task 0022): each face with its text, when it belongs and its props, then the
// rules every card must keep.
function cardsPart(entry: PracticeEntry): string[] {
  const { cards } = entry;
  if (cards === undefined) return [];
  const rows = Object.entries(cards.faces).map(([name, face]) => [
    cellCode(name),
    lineCell(face.text, "de"),
    lineCell(face.text, "tr"),
    cellCode(face.belongs),
    Object.entries(face.props ?? {})
      .map(([prop, value]) => cellCode(`${prop} = ${value}`))
      .join(", "),
    marks(face.text),
  ]);
  const constraints = cards.constraints ?? [];
  return [
    `Cards from the card generator ${code(cards.generator)}; a card is right when its face's belongs holds.`,
    "",
    ...table(FACE_HEAD, rows),
    "",
    ...(constraints.length === 0 ? ["Card constraints: none.", ""] : ["Card constraints:", "", ...list(constraints.map((c) => code(c))), ""]),
  ];
}

function parameters(entry: PracticeEntry): string[] {
  const out = Object.entries(entry.params ?? {}).map(([name, param]) => {
    if ("int" in param) return `${code(name)}: a whole number from ${code(param.int)}`;
    if ("oneOf" in param) return `${code(name)}: one of ${param.oneOf.map((v) => code(String(v))).join(", ")}`;
    return `${code(name)}: an entry of the verified set ${code(param.set)}`;
  });
  if (entry.generator !== undefined) out.push(`Values of the named generator ${code(entry.generator)}, shown in each sample item`);
  return list(out);
}

function bands(entry: PracticeEntry): string[] {
  const present = Level.options.flatMap((band) => {
    const ranges = entry.bands[band];
    return ranges === undefined ? [] : [[band, ranges] as const];
  });
  const names = [...new Set(present.flatMap(([, ranges]) => Object.keys(ranges)))];
  const rows = present.map(([band, ranges]) => [
    band,
    ...names.map((name) => {
      const range = Object.hasOwn(ranges, name) ? ranges[name] : undefined;
      return range === undefined ? "" : `${range[0]} to ${range[1]}`;
    }),
  ]);
  return table(["Band", ...names.map(cellText)], rows);
}

// Everything that depends on the numbers (schema.md section 4): derived values, the cards, the claim
// and the why reasons.
function derived(entry: PracticeEntry): string[] {
  return [
    ...Object.entries(entry.derive).map(([name, source]) => code(`${name} = ${source}`)),
    ...cardDefinitions(entry),
    ...(entry.claim === undefined ? [] : [`KI-tty's claim holds when: ${code(entry.claim.holds)}`]),
    ...(entry.why?.options ?? []).map((option) => {
      const when = typeof option.correct === "string" ? `right when: ${code(option.correct)}` : option.correct ? "always right" : "never right";
      return `Why reason ${reasonText(option, code)} is ${when}${misconceptionText(option.misconception, "; ")}`;
    }),
  ];
}

// The CHOICE cards: the answer, each slip and each distractor. A MULTI entry's faces and card
// constraints are in the Templates part, beside the other texts.
function cardDefinitions(entry: PracticeEntry): string[] {
  return [
    ...(entry.answer === undefined ? [] : [`Answer: ${code(entry.answer)}`]),
    ...(entry.cards === undefined ? [] : ["Answer: every card whose face's belongs holds (see the cards above)"]),
    ...entry.slips.map((slip, i) => `Slip ${code(`slips.${i}`)}: ${code(slip.answer)}`),
    ...(entry.distractors ?? []).map((source, i) => `Distractor ${i + 1}: ${code(source)}`),
  ];
}

// A why reason named by its id and its German text, since the Templates table lists the text without the id.
function reasonText(option: { readonly id: string; readonly text: Line }, asCode: (text: string) => string): string {
  return `${asCode(option.id)} (${cellText(option.text.de)})`;
}

// One column per band, over all TEST_DRAW_SEEDS: smallest and largest numbers, yes/no counts, the words.
function rangeTable({ ranges, entry }: PracticeSource): string[] {
  const bands = Level.options.flatMap((band) => {
    const r = ranges[band];
    return r === undefined ? [] : [[band, r] as const];
  });
  const rows: [string, (r: DrawRanges) => string][] = [];
  const names = [...new Set(bands.flatMap(([, r]) => [...r.values.keys()]))];
  for (const name of names) rows.push([cellCode(name), (r) => tallyText(r.values.get(name))]);
  rows.push(["Right card", (r) => tallyText(r.right)]);
  const slips = Math.max(0, ...bands.map(([, r]) => r.slips.length));
  for (let i = 0; i < slips; i++) rows.push([`Slip ${cellCode(`slips.${i}`)} card`, (r) => tallyText(r.slips[i])]);
  if (bands.some(([, r]) => tallied(r.other))) rows.push(["Other cards", (r) => tallyText(r.other)]);
  if (bands.some(([, r]) => r.claims > 0)) rows.push(["KI-tty's claim holds", (r) => `${r.claimHolds} of ${r.claims}`]);
  const reasons = [...new Set(bands.flatMap(([, r]) => [...r.why.keys()]))];
  for (const id of reasons) {
    const option = entry.why?.options.find((o) => o.id === id);
    rows.push([`Why reason ${option === undefined ? cellCode(id) : reasonText(option, cellCode)} right`, (r) => `${r.why.get(id) ?? 0} of ${r.draws}`]);
  }
  return [
    `Every one of the ${TEST_DRAW_SEEDS.length} test-draw seeds, per band.`,
    "",
    ...table(["Value", ...bands.map(([band]) => band)], rows.map(([label, of]) => [label, ...bands.map(([, r]) => of(r))])),
  ];
}

function tallied(t: Tally): boolean {
  return t.min !== undefined || t.yes + t.no > 0 || t.words.size > 0;
}

// A word list stops after RANGE_WORDS words and counts the rest, so a set of many entries keeps the
// table readable.
function tallyText(t: Tally | undefined): string {
  if (t === undefined) return "";
  const parts: string[] = [];
  if (t.min !== undefined && t.max !== undefined) parts.push(t.min === t.max ? `${t.min}` : `${t.min} to ${t.max}`);
  if (t.yes + t.no > 0) parts.push(`yes ${t.yes}, no ${t.no}`);
  if (t.words.size > 0) {
    const words = [...t.words].sort();
    const rest = words.length - RANGE_WORDS;
    parts.push(`${words.slice(0, RANGE_WORDS).map(cellCode).join(", ")}${rest > 0 ? `, and ${rest} more` : ""}`);
  }
  return parts.join("; ");
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// One table per band, one row per seed: the draw, the cards (the right ones bold, each slip named),
// whether KI-tty's claim holds, the right why reason and the card she reads. Driven by the item, not by
// the checker: the cards are the answer step's options, and the right ones are one id (CHOICE) or a
// list (MULTI). A second table holds the entry's other lines whose text depends on the draw.
function sampleTables(source: PracticeSource, templates: readonly SourceLine[], band: Level): string[] {
  const { entry } = source;
  const head = ["Sample", "Seed", "Drawn", "Cards"];
  if (entry.claim !== undefined) head.push("KI-tty's claim holds");
  if (entry.why !== undefined) head.push("Right why reason");
  head.push("Card (Deutsch)", "Card (Türkçe)");
  const rows: string[][] = [];
  const lineRows: string[][] = [];
  REVIEW_SAMPLE_SEEDS.forEach((seed, i) => {
    const label = `${band} ${i + 1} of ${REVIEW_SAMPLE_SEEDS.length}`;
    const item = instantiate(entry, band, seed, { module: source.module, sets: source.sets });
    const { task } = renderItem(item);
    // Filling from the whole draw is only a guard: item.values holds only the names the item's lines show.
    const whole: PlaceholderValues = { ...item.params, ...item.derived };
    const answer = task.steps.find((s): s is AnswerStep => s.kind !== "scene" && s.kind !== "why");
    const row = [label, String(seed), drawnText(item.params, item.derived), answer === undefined ? "" : cardsText(answer, item.slipSources)];
    if (entry.claim !== undefined) row.push(answer?.kittyWrong === undefined ? "" : answer.kittyWrong ? "no, so KI-tty is wrong on purpose" : "yes");
    if (entry.why !== undefined) {
      const why = task.steps.find((s) => s.kind === "why");
      row.push(why?.kind === "why" ? why.options.filter((o) => o.correct).map((o) => reasonText(o, cellCode)).join(", ") : "");
    }
    const card = templates.find((l) => l.field === "card");
    const filledCard = card === undefined ? undefined : fillLine(card.line, whole);
    row.push(filledCard === undefined ? "" : lineCell(filledCard, "de"), filledCard === undefined ? "" : lineCell(filledCard, "tr"));
    rows.push(row);

    // The entry's own lines whose text depends on the draw, under the fields of the Templates table;
    // every other line reads as written there. The reaction of a MULTI slip left out of the item cannot
    // play in it, so `playing` drops its row (the fix for the dropped-slip crash of task 0022).
    const playing = (field: string) => {
      const slip = /^slips\.(\d+)\.reaction$/.exec(field);
      return slip === null || item.slipSources.includes(Number(slip[1]));
    };
    // A card with a spoken form (a MULTI face) gets a row at the card's place in play order, filled, so a
    // spoken form with a Turkish suffix is checked on real numbers. A number card has none.
    const options = answer?.options ?? [];
    const spokenCards = options.flatMap((option, place) =>
      option.text.sayDe === undefined && option.text.sayTr === undefined
        ? []
        : [[label, `card ${place + 1} of ${options.length}`, lineCell(option.text, "de"), lineCell(option.text, "tr")]],
    );
    for (const { field, line } of inPlayOrder(templates)) {
      if (field === "card") lineRows.push(...spokenCards);
      if (field === "card" || !playing(field) || !hasPlaceholder(line)) continue;
      const filled = fillLine(line, whole);
      lineRows.push([label, cellCode(field), lineCell(filled, "de"), lineCell(filled, "tr")]);
    }
  });
  const out = table(head, rows);
  if (lineRows.length > 0) out.push("", ...table(["Sample", "Line", "Deutsch", "Türkçe"], lineRows));
  return out;
}

function drawnText(params: PlaceholderValues, derivedValues: PlaceholderValues): string {
  const values = (record: PlaceholderValues) =>
    Object.entries(record)
      .map(([name, value]) => cellCode(`${name} = ${valueText(value)}`))
      .join(", ");
  const derivedText = values(derivedValues);
  return `${values(params)}${derivedText === "" ? "" : `; ${derivedText}`}`;
}

// The cards in the order she sees them: the right ones bold, a number equal in both languages once,
// and each card that makes a slip named by the slip's field. A MULTI slip that only leaves out right
// cards names those instead. A slip left out of the item is named by where it came from (slipSources).
function cardsText(answer: AnswerStep, slipSources: readonly number[]): string {
  const options = answer.options ?? [];
  const right = answer.check.type === "CHOICE" ? [answer.check.correct] : answer.check.type === "MULTI" ? answer.check.correct : [];
  const notes = new Map<string, string[]>(options.map((o) => [o.id, []]));
  (answer.expectedSlips ?? []).forEach((slip, i) => {
    const ids = [slip.answer].flat().map(String);
    const name = cellCode(`slips.${slipSources[i] ?? i}`);
    const added = ids.filter((id) => !right.includes(id));
    if (added.length > 0 || answer.check.type !== "MULTI") {
      for (const id of added) notes.get(id)?.push(`slip ${name}`);
      return;
    }
    for (const id of right.filter((id) => !ids.includes(id))) notes.get(id)?.push(`left out in slip ${name}`);
  });
  return options
    .map((option) => {
      const de = cellText(option.text.de);
      const tr = cellText(option.text.tr);
      const text = de === tr ? de : `${de} / ${tr}`;
      const note = notes.get(option.id) ?? [];
      return `${right.includes(option.id) ? `**${text}**` : text}${note.length === 0 ? "" : ` (${note.join(", ")})`}`;
    })
    .join(", ");
}

function hasPlaceholder(line: Line): boolean {
  return LANGS.some((lang) =>
    [line[lang], line[SAY[lang]]].some((text) => text !== undefined && tokenizeLine(text, lang).some((t) => t.kind === "placeholder")),
  );
}

function fillLine(line: Line, values: PlaceholderValues): Line {
  const text = (source: string, lang: Lang) => renderLine(source, lang, values).map((part) => part.text).join("");
  const say = (lang: Lang) => {
    const source = line[SAY[lang]];
    return source === undefined ? {} : { [SAY[lang]]: text(source, lang) };
  };
  return { ...line, de: text(line.de, "de"), tr: text(line.tr, "tr"), ...say("de"), ...say("tr") };
}

const yesNo = (value: boolean) => (value ? "yes" : "no");

/** A code span, or `none` when the field is left out. */
function optionalCode(value: string | undefined, absent = "none"): string {
  return value === undefined ? absent : code(value);
}

function valueText(value: PlaceholderValues[string]): string {
  if (typeof value === "boolean") return value ? "yes" : "no";
  if (typeof value === "object") return `[${value.join(", ")}]`;
  return String(value);
}

// ---------------------------------------------------------------------------------------------
// Markdown.

// Under an entry heading a row names the field (`hints.0`); the summary keeps full ids. Scenario lines
// are shown as she sees them (`seen`), the source under them where it differs; practice templates keep
// the source text (`source`), which the legend above them explains. Interface lines keep their source.
type Shown = "seen" | "source";

function lineTable(lines: readonly SourceLine[], shown: Shown, note: (field: string) => string = () => ""): string[] {
  if (lines.length === 0) return ["None."];
  const cell = shown === "seen" ? seenCell : lineCell;
  return table(
    LINE_HEAD,
    lines.map(({ field, line }) => [`${cellCode(field)}${note(field)}`, line.mood ?? "", cell(line, "de"), cell(line, "tr"), marks(line)]),
  );
}

function uiLineTable(lines: readonly SourceLine[]): string[] {
  if (lines.length === 0) return ["None."];
  return table(UI_LINE_HEAD, lines.map(({ id, line }) => [cellCode(id), lineCell(line, "de"), lineCell(line, "tr"), marks(line)]));
}

function marks(line: Line): string {
  return [
    line.nativeCheck === undefined ? "" : `**native check: ${NATIVE_CHECK[line.nativeCheck]}**`,
    line.claim ? "claim" : "",
    line.audio === undefined ? "" : `audio: ${line.audio}`,
    line.aboutWord ? "about the word" : "",
  ]
    .filter((mark) => mark !== "")
    .join(", ");
}

function lineCell(line: Line, lang: Lang): string {
  const say = line[SAY[lang]];
  return say === undefined ? cellText(line[lang]) : `${cellText(line[lang])}<br>*spoken:* ${cellText(say)}`;
}

/** A text as she sees or hears it: language parts joined in (a line without placeholders). */
function seen(text: string, lang: Lang): string {
  return renderLine(text, lang).map((part) => part.text).join("");
}

function seenText(line: Line, lang: Lang): string {
  return cellText(seen(line[lang], lang));
}

function seenCell(line: Line, lang: Lang): string {
  const both = (text: string, label: string) => {
    const shown = seen(text, lang);
    return shown === text ? [cellText(shown)] : [cellText(shown), `*${label}source:* ${cellText(text)}`];
  };
  const say = line[SAY[lang]];
  return [...both(line[lang], ""), ...(say === undefined ? [] : both(say, "spoken ").map((text, i) => (i === 0 ? `*spoken:* ${text}` : text)))].join("<br>");
}

function table(head: readonly string[], rows: readonly (readonly string[])[]): string[] {
  const row = (cells: readonly string[]) => `| ${cells.join(" | ")} |`;
  return [row(head), row(head.map(() => "---")), ...rows.map(row)];
}

function list(items: readonly string[]): string[] {
  return items.length === 0 ? ["None."] : items.map((item) => `- ${item}`);
}

// Backslash-escapes every character that Markdown (with GitHub's tables, strikethrough and math)
// would turn into formatting, a link or HTML; a line break becomes <br>, so a table row stays one line.
function cellText(text: string): string {
  return text.replace(/[\\`*_[\]<>|~&$]/g, "\\$&").replace(/\r\n|\r|\n/g, "<br>");
}

/** A code span that holds any text: a fence longer than any backtick run inside, line breaks as \n. */
function code(text: string): string {
  const flat = text.replace(/\r\n|\r|\n/g, "\\n");
  const longest = Math.max(0, ...(flat.match(/`+/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(longest + 1);
  const pad = flat.startsWith("`") || flat.endsWith("`") || (flat.startsWith(" ") && flat.endsWith(" "));
  return pad ? `${fence} ${flat} ${fence}` : `${fence}${flat}${fence}`;
}

// Inside a table, GitHub ends a cell at "|" even in a code span unless it is escaped.
function cellCode(text: string): string {
  return code(text).replaceAll("|", "\\|");
}
