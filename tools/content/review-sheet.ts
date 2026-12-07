// The review sheet (ADR-0015 gate 2, plan 0001 section 3.5 step 6): one Markdown file per module, read
// by the parent to approve it. No time and no path in it, so the same source always gives the same
// bytes and a diff of two sheets shows exactly what changed. Every text is escaped, so Markdown never
// changes what the parent reads.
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
}

const SAY = { de: "sayDe", tr: "sayTr" } as const;
const LANGS: readonly Lang[] = ["de", "tr"];
const LINE_HEAD = ["Line", "Mood", "Deutsch", "Türkçe", "Marks"];
const DRAFT_NOTE = (id: string) =>
  id === UI_MODULE_ID ? " (a release build stops until this module is approved)" : " (a release build leaves this module out)";
const UI_LINE_HEAD = ["Line", "Deutsch", "Türkçe", "Marks"];
const LANG_NAME = { de: "German", tr: "Turkish" } as const;

export function reviewSheet({ module, lines, practice, warnings }: ReviewInput): string {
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
    out.push(...lineTable(linesOf(entry.id)), "", "#### Answer key", "", ...list(answerKey(entry)), "");
    out.push("#### Channels", "", ...list(channels(entry.channels)), "");
  }
  out.push("## Practice generators", "");
  if (generators.length === 0) out.push("None in this module.", "");
  for (const entry of generators) {
    const source = practice.find((p) => p.entry === entry);
    // The compiler writes only modules without errors, and those have every entry ready for items.
    if (source === undefined) throw new Error(`${entry.id} has no test-drawn source`);
    out.push(...generatorPart(source, linesOf(entry.id)));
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

// The mark covers the whole line in both languages (the schema keeps no language); a part written in
// the other language is named, since that is usually what needs the native speaker.
function nativeCheckLanguages(line: Line): string {
  const parts = LANGS.flatMap((lang) =>
    [line[lang], line[SAY[lang]]].flatMap((text) =>
      text === undefined ? [] : tokenizeLine(text, lang).flatMap((t) => (t.kind === "part" ? [`the ${LANG_NAME[lang]} text holds a ${LANG_NAME[t.lang]} part`] : [])),
    ),
  );
  return `German and Turkish${parts.length === 0 ? "" : ` (${[...new Set(parts)].join("; ")})`}`;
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
    if (step.kind === "why") return [`${at}: ${whyReasons(step.options.map((o) => ({ ...o, when: o.correct ? "right" : "wrong" })))}`];
    const parts = [`right: ${checkText(step)}`];
    (step.expectedSlips ?? []).forEach((slip, i) =>
      parts.push(`expected slip ${[slip.answer].flat().map((a) => code(String(a))).join(" + ")} (reaction ${code(`steps.${s}.expectedSlips.${i}.reaction`)})`),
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
    return ids.map((id) => `${code(id)} (${cellText(step.options?.find((o) => o.id === id)?.text.de ?? "")})`).join(" + ");
  }
  const { type, ...rest } = check;
  return `${type} ${code(JSON.stringify(rest))}`;
}

function whyReasons(options: readonly { id: string; when: string; misconception?: string | undefined }[]): string {
  return options
    .map((o) => `reason ${code(o.id)} ${o.when}${o.misconception === undefined ? "" : `, misconception ${code(o.misconception)}`}`)
    .join("; ");
}

// A material is a Line, so its text in both languages is in the line table under its id; the channel
// names each one by that id, which keeps every material distinct and a blank one visible.
function channels(options: readonly ChannelOption[]): string[] {
  return options.map((c, i) => {
    const named = (c.materials ?? []).map((m, j) => `${code(`channels.${i}.materials.${j}`)} (${cellText(m.de)})`);
    const materials = named.length === 0 ? "none" : named.join(", ");
    return (
      `${code(`channels.${i}`)}: ${c.channel}; safety ${c.safety}; away from the screen: ${c.awayFromScreen ? "**yes**" : "no"}; ` +
      `materials: ${materials}${c.twin === undefined ? "" : `; twin ${c.twin}`}`
    );
  });
}

function generatorPart(source: PracticeSource, lines: readonly SourceLine[]): string[] {
  const { entry } = source;
  const card = lines.filter((l) => l.field === "card");
  const out = [
    `### ${code(entry.id)}`,
    "",
    `Big idea ${code(entry.bigIdea)}, checker ${entry.checker}, widget ${code(entry.widget)}` +
      `${entry.step === undefined ? "" : `, answer step ${entry.step}`}.`,
    "",
    "#### Card template",
    "",
    ...lineTable(card),
    "",
    "#### Other lines",
    "",
    ...lineTable(lines.filter((l) => l.field !== "card")),
    "",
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
    ...rangeTable(source.ranges),
    "",
    "#### Sample items",
    "",
    `${REVIEW_SAMPLE_SEEDS.length} seeds per band. Show one again with ` +
      `\`npm run content -- --show ${entry.id} --band <band> --seed <seed>\`.`,
    "",
  ];
  for (const band of Level.options) {
    if (entry.bands[band] === undefined) continue;
    for (const seed of REVIEW_SAMPLE_SEEDS) out.push(`##### ${band}, seed ${seed}`, "", ...sampleItem(source, lines, band, seed), "");
  }
  return out;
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
      return `Why reason ${code(option.id)} is ${when}${option.misconception === undefined ? "" : `; misconception ${code(option.misconception)}`}`;
    }),
  ];
}

// The CHOICE cards: the answer, each slip and each distractor. A MULTI entry's cards (task 0022): the
// faces' belongs rules and the card constraints; their full layout is task 0023.
function cardDefinitions(entry: PracticeEntry): string[] {
  const { cards } = entry;
  return [
    ...(entry.answer === undefined ? [] : [`Answer: ${code(entry.answer)}`]),
    ...(cards === undefined
      ? []
      : [
          `Answer: every card whose face's belongs holds; the cards come from the card generator ${code(cards.generator)}`,
          ...Object.entries(cards.faces).map(([name, face]) => `Face ${code(name)} belongs when: ${code(face.belongs)}`),
          ...(cards.constraints ?? []).map((source) => `Card constraint: ${code(source)}`),
        ]),
    ...entry.slips.map((slip, i) => `Slip ${i + 1}: ${code(slip.answer)}`),
    ...(entry.distractors ?? []).map((source, i) => `Distractor ${i + 1}: ${code(source)}`),
  ];
}

// One column per band, over all TEST_DRAW_SEEDS: smallest and largest numbers, yes/no counts, the words.
function rangeTable(ranges: PracticeSource["ranges"]): string[] {
  const bands = Level.options.flatMap((band) => {
    const r = ranges[band];
    return r === undefined ? [] : [[band, r] as const];
  });
  const rows: [string, (r: DrawRanges) => string][] = [];
  const names = [...new Set(bands.flatMap(([, r]) => [...r.values.keys()]))];
  for (const name of names) rows.push([cellCode(name), (r) => tallyText(r.values.get(name))]);
  rows.push(["Right card", (r) => tallyText(r.right)]);
  const slips = Math.max(0, ...bands.map(([, r]) => r.slips.length));
  for (let i = 0; i < slips; i++) rows.push([`Slip ${i + 1} card`, (r) => tallyText(r.slips[i])]);
  if (bands.some(([, r]) => tallied(r.other))) rows.push(["Other cards", (r) => tallyText(r.other)]);
  if (bands.some(([, r]) => r.claims > 0)) rows.push(["KI-tty's claim holds", (r) => `${r.claimHolds} of ${r.claims}`]);
  const reasons = [...new Set(bands.flatMap(([, r]) => [...r.why.keys()]))];
  for (const id of reasons) rows.push([`Why reason ${cellCode(id)} right`, (r) => `${r.why.get(id) ?? 0} of ${r.draws}`]);
  return [
    `Every one of the ${TEST_DRAW_SEEDS.length} test-draw seeds, per band.`,
    "",
    ...table(["Value", ...bands.map(([band]) => band)], rows.map(([label, of]) => [label, ...bands.map(([, r]) => of(r))])),
  ];
}

function tallied(t: Tally): boolean {
  return t.min !== undefined || t.yes + t.no > 0 || t.words.size > 0;
}

function tallyText(t: Tally | undefined): string {
  if (t === undefined) return "";
  const parts: string[] = [];
  if (t.min !== undefined && t.max !== undefined) parts.push(t.min === t.max ? `${t.min}` : `${t.min} to ${t.max}`);
  if (t.yes + t.no > 0) parts.push(`yes ${t.yes}, no ${t.no}`);
  if (t.words.size > 0) parts.push([...t.words].sort().map(cellCode).join(", "));
  return parts.join("; ");
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// Driven by the item, not by the checker: the cards are the answer step's options, and the right
// ones are one id (CHOICE) or a list (MULTI).
function sampleItem(source: PracticeSource, templates: readonly SourceLine[], band: Level, seed: number): string[] {
  const { entry } = source;
  const item = instantiate(entry, band, seed, { module: source.module, sets: source.sets });
  const { task } = renderItem(item);
  const out: string[] = [];

  const params = Object.entries(item.params);
  // The whole draw: item.values holds only the names the item's lines show (task 0022).
  const derivedValues = Object.entries(item.derived);
  const values = (pairs: readonly (readonly [string, PlaceholderValues[string]])[]) =>
    pairs.map(([name, value]) => code(`${name} = ${valueText(value)}`)).join(", ");
  out.push(`Drawn: ${values(params)}.${derivedValues.length === 0 ? "" : ` Derived: ${values(derivedValues)}.`}`, "");

  const answer = task.steps.find((s): s is AnswerStep => s.kind !== "scene" && s.kind !== "why");
  if (answer?.options !== undefined) {
    const right = answer.check.type === "CHOICE" ? [answer.check.correct] : answer.check.type === "MULTI" ? answer.check.correct : [];
    const slips = (answer.expectedSlips ?? []).map((slip) => [slip.answer].flat().map(String));
    const rows = answer.options.map((option) => {
      const roles = right.includes(option.id) ? ["right"] : [];
      slips.forEach((ids, i) => {
        if (!ids.includes(option.id)) return;
        // A MULTI slip that picks no card is left out of the item, so each is named by where it came from.
        const from = item.slipSources[i] ?? i;
        const expression = entry.slips[from]?.answer;
        roles.push(`slip ${from + 1}${expression === undefined ? "" : `: ${cellCode(expression)}`}`);
      });
      return [lineCell(option.text, "de"), lineCell(option.text, "tr"), roles.join(", ")];
    });
    out.push(...table(["Card (Deutsch)", "Card (Türkçe)", "Role"], rows), "");
    if (answer.kittyWrong !== undefined) {
      out.push(`KI-tty's claim holds: ${answer.kittyWrong ? "no, so KI-tty is wrong on purpose" : "yes"}.`, "");
    }
  }
  for (const step of task.steps) {
    if (step.kind !== "why") continue;
    out.push(`Right why reason: ${step.options.filter((o) => o.correct).map((o) => code(o.id)).join(", ")}.`, "");
  }

  // The entry's own lines whose text depends on the draw, under the same ids as in the tables above;
  // every other line reads as written there. A MULTI face text is shown filled as a card above, only
  // for the cards drawn (and it may name card values that the item's values do not hold). The reaction of
  // a MULTI slip left out of the item cannot play in it, so `playing` drops its row; that filter is the
  // fix for the dropped-slip crash. Filling from the whole draw is only a guard, as on the Drawn line.
  const playing = (field: string) => {
    const slip = /^slips\.(\d+)\.reaction$/.exec(field);
    return slip === null || item.slipSources.includes(Number(slip[1]));
  };
  const drawn = templates.filter(({ field, line }) => !field.startsWith("cards.") && playing(field) && hasPlaceholder(line));
  const whole: PlaceholderValues = { ...item.params, ...item.derived };
  const rows = drawn.map(({ id, line }) => {
    const filled = fillLine(line, whole);
    return [cellCode(id), lineCell(filled, "de"), lineCell(filled, "tr")];
  });
  if (rows.length === 0) out.push("No line of this item depends on the draw.");
  else out.push(...table(["Line", "Deutsch", "Türkçe"], rows));
  return out;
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

function valueText(value: PlaceholderValues[string]): string {
  if (typeof value === "boolean") return value ? "yes" : "no";
  if (typeof value === "object") return `[${value.join(", ")}]`;
  return String(value);
}

// ---------------------------------------------------------------------------------------------
// Markdown.

function lineTable(lines: readonly SourceLine[]): string[] {
  if (lines.length === 0) return ["None."];
  return table(
    LINE_HEAD,
    lines.map(({ id, line }) => [cellCode(id), line.mood ?? "", lineCell(line, "de"), lineCell(line, "tr"), marks(line)]),
  );
}

function uiLineTable(lines: readonly SourceLine[]): string[] {
  if (lines.length === 0) return ["None."];
  return table(UI_LINE_HEAD, lines.map(({ id, line }) => [cellCode(id), lineCell(line, "de"), lineCell(line, "tr"), marks(line)]));
}

function marks(line: Line): string {
  return [line.nativeCheck ? "**native check**" : "", line.claim ? "claim" : "", line.audio === undefined ? "" : `audio: ${line.audio}`]
    .filter((mark) => mark !== "")
    .join(", ");
}

function lineCell(line: Line, lang: Lang): string {
  const say = line[SAY[lang]];
  return say === undefined ? cellText(line[lang]) : `${cellText(line[lang])}<br>*spoken:* ${cellText(say)}`;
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
