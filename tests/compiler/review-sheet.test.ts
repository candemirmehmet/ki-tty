// Task 0011: one review sheet per module, the document the parent reads at ADR-0015 gate 2. It is
// written inside the compile's new folder as review/<module>.md (owner, start of task 0011) and is
// never served by the dev server or copied into a build.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import react from "@vitejs/plugin-react";
import { build } from "vite";
import type { Plugin } from "vite";
import { describe, expect, it } from "vitest";
import { APP_NAME } from "../../src/app-info.ts";
import { renderLine } from "../../src/engine/line/index.ts";
import { instantiate } from "../../src/practice/index.ts";
import { Module } from "../../src/schemas/story.ts";
import type { Lang, PracticeEntry, Step } from "../../src/schemas/story.ts";
import { contentFilesOf } from "../../tools/content/folders.ts";
import { REVIEW_SAMPLE_SEEDS } from "../../tools/content/review-sheet.ts";
import { renderItem, TEST_DRAW_SEEDS } from "../../tools/content/test-draws.ts";
import { contentData } from "../../tools/content/vite-plugin.ts";
import { readYamlFile } from "../../tools/content/yaml.ts";
import { compile, fixtures, readJson, root, runCli, srcFrom, tempDir } from "./helpers.ts";
import type { LanguageFile } from "./helpers.ts";

const FIXTURE = "practice/review-sheet.yaml";
const SWAP = "practice/swap-multi.yaml";
const good = join(fixtures, "good");
const DASHES = /[–—]/;
const SCENE = "### `fixture.review-scene`";
const CHOICE = "### `fixture.review-choice`";

function sheetOf(out: string, id: string): string {
  return readFileSync(join(out, "review", `${id}.md`), "utf8");
}

function fixtureSheet(edits: readonly (readonly [string, string])[] = []): string {
  const result = compile(srcFrom({ [FIXTURE]: edits }));
  expect(result.diagnostics.filter((d) => d.kind === "error")).toEqual([]);
  return sheetOf(result.out, "review-sheet");
}

function swapSheet(edits: readonly (readonly [string, string])[] = []): string {
  const result = compile(srcFrom({ [SWAP]: edits }));
  expect(result.diagnostics.filter((d) => d.kind === "error")).toEqual([]);
  return sheetOf(result.out, "swap-multi");
}

/** The table row whose first cell is `first`, or starts with it before a line break. */
function rowOf(text: string, first: string): string {
  const row = text.split("\n").find((line) => line.startsWith(`| ${first} |`) || line.startsWith(`| ${first}<br>`));
  if (row === undefined) throw new Error(`no row for ${first}`);
  return row;
}

/** The row of a field under an entry heading (task 0023: rows show the field, not the full line id). */
const fieldRow = (text: string, field: string) => rowOf(text, `\`${field}\``);

/** The body rows of every table in `text`, without heads and separators. */
function tableRows(text: string): string[] {
  const lines = text.split("\n");
  return lines.filter((line, i) => line.startsWith("| ") && !line.startsWith("| ---") && !lines[i + 1]?.startsWith("| ---"));
}

/** The cells of a table row, split at pipes that are not escaped. */
function cellsOf(row: string): string[] {
  return row.slice(2, -2).split(/(?<!\\) \| /);
}

/** From a heading to the next heading of the same or a higher level. */
function section(sheet: string, heading: string): string {
  const start = sheet.indexOf(`${heading}\n`);
  if (start < 0) throw new Error(`no heading ${heading}`);
  const level = /^#+/.exec(heading)![0].length;
  const rest = sheet.slice(start + heading.length + 1);
  const end = rest.search(new RegExp(`^#{1,${level}} `, "m"));
  return end < 0 ? rest : rest.slice(0, end);
}

function practiceEntry(file: string): PracticeEntry {
  const entry = Module.parse(readYamlFile(join(root, "content/fixtures", file))).entries.find((e) => e.kind === "practice");
  if (entry?.kind !== "practice") throw new Error("no practice entry");
  return entry;
}

const fixtureEntry = () => practiceEntry(FIXTURE);

const filled = (text: string, lang: Lang, values: Parameters<typeof renderLine>[2]) =>
  renderLine(text, lang, values).map((part) => part.text).join("");

type AnswerStep = Exclude<Step, { kind: "scene" } | { kind: "why" }>;

/** The answer step of a sample item with its lines filled, as the sheet reads it. */
function answerOf(entry: PracticeEntry, band: "warmup" | "climb", seed: number, module: string) {
  const item = instantiate(entry, band, seed, { module });
  const step = renderItem(item).task.steps.find((s): s is AnswerStep => s.kind !== "scene" && s.kind !== "why");
  if (step?.options === undefined) throw new Error("no answer step with cards");
  return { item, step, options: step.options };
}

describe("the review sheet", () => {
  it("of a module with one scenario and one generator matches its snapshot", async () => {
    await expect(fixtureSheet()).toMatchFileSnapshot("__snapshots__/review-sheet.md");
  });

  it("of a MULTI module matches its snapshot (task 0023)", async () => {
    await expect(swapSheet()).toMatchFileSnapshot("__snapshots__/review-sheet-multi.md");
  });

  it("is written for every module as review/<module>.md inside the new folder; a release only for approved ones", () => {
    const all = compile(good);
    expect(all.ok).toBe(true);
    expect(readdirSync(join(all.out, "review")).sort()).toEqual(["fixture-draft.md", "fixture-good.md", "ui.md"]);
    const release = compile(good, { release: true });
    expect(release.ok).toBe(true);
    expect(readdirSync(join(release.out, "review")).sort()).toEqual(["fixture-good.md", "ui.md"]);
  });

  it("starts with the module id and its review state", () => {
    const { out } = compile(good);
    expect(sheetOf(out, "fixture-good")).toMatch(/^# Review sheet: `fixture-good`\n\nReview state: \*\*approved\*\*/);
    expect(sheetOf(out, "fixture-draft")).toMatch(/^# Review sheet: `fixture-draft`\n\nReview state: \*\*draft\*\*/);
  });

  it("shows scenario lines in task and step order, German and Turkish side by side, with field, mood, spoken form and native check", () => {
    const { out } = compile(good);
    const sheet = sheetOf(out, "fixture-good");
    const de = readJson(out, "fixture-good.de.json") as LanguageFile;
    const tr = readJson(out, "fixture-good.tr.json") as LanguageFile;
    for (const entryId of ["fixture-good.opener", "fixture-good.swap"]) {
      const part = section(sheet, `### \`${entryId}\``);
      const ids = Object.keys(de.lines).filter((id) => id.startsWith(`${entryId}.`));
      expect(ids.length).toBeGreaterThan(3);
      const fields = ids.map((id) => id.slice(entryId.length + 1));
      const places = fields.map((field) => part.indexOf(fieldRow(part, field)));
      expect(places).toEqual([...places].sort((a, b) => a - b));
      for (const id of ids) {
        const [, , german, turkish] = cellsOf(fieldRow(part, id.slice(entryId.length + 1)));
        expect(german, id).toContain(de.lines[id]!.text.replace(/[*{}]/g, "").split(" ")[0]);
        expect(turkish, id).toContain(tr.lines[id]!.text.split(" ")[0]);
      }
    }
    const opener = section(sheet, "### `fixture-good.opener`");
    const swap = section(sheet, "### `fixture-good.swap`");
    // In step order: the answer step's options before the why step's prompt.
    expect(swap.indexOf("| `steps.0.options.1.text` |")).toBeLessThan(swap.indexOf("| `steps.1.prompt` |"));

    expect(cellsOf(fieldRow(opener, "bubble"))).toEqual(["`bubble`", "curious", "Probeblase Eröffnung", "Deneme açılış balonu", ""]);
    expect(cellsOf(fieldRow(swap, "card"))).toEqual([
      "`card`",
      "",
      "Probekarte 3 + 4<br>*spoken:* Probekarte drei plus vier",
      "Deneme kartı 3 + 4<br>*spoken:* Deneme kartı üç artı dört",
      "",
    ]);
    expect(cellsOf(fieldRow(opener, "steps.0.lines.1")).at(-1)).toBe("**native check: Turkish**");
    expect(cellsOf(fieldRow(opener, "steps.0.lines.0")).at(-1)).toBe("");
  });

  // Task 0023, criterion 3.
  it("shows the field under an entry heading, never the full line id", () => {
    const sheet = fixtureSheet();
    for (const heading of [SCENE, CHOICE]) {
      const part = section(sheet, heading);
      expect(part).not.toMatch(/^\| `fixture\./m);
      expect(tableRows(part).length).toBeGreaterThan(10);
    }
    expect(cellsOf(fieldRow(section(sheet, SCENE), "hints.0"))[0]).toBe("`hints.0`");
    // The summary names lines outside any entry, so it keeps the full id.
    expect(section(sheet, "## Summary")).toContain("- `fixture.review-scene.steps.0.lines.1`: ");
  });

  // Task 0023, criterion 1.
  it("lists a generator's lines in play order, each slip's reaction beside its slip, with one numbering of the slips", () => {
    const generator = section(fixtureSheet(), CHOICE);
    const templates = section(generator, "#### Templates");
    const fields = tableRows(templates).map((row) => /^\| `([^`]+)`/.exec(row)?.[1]);
    expect(fields).toEqual([
      "bubble", "card", "channels.0.prompt", "claim.line", "hints.0", "hints.1", "slips.0.reaction", "rightReaction", "gentleReaction",
      "why.prompt", "why.options.0.text", "why.options.0.reaction", "why.options.1.text", "why.options.1.reaction",
      "why.rightReaction", "why.gentleReaction",
    ]);
    expect(cellsOf(fieldRow(templates, "slips.0.reaction"))[0]).toBe("`slips.0.reaction`<br>after slip `sum + 1`");
    // One numbering: the slip is slips.0 in the derived values, the ranges and the samples too.
    expect(section(generator, "#### Derived values")).toContain("- Slip `slips.0`: `sum + 1`\n");
    expect(section(generator, "#### Ranges over the test draws")).toContain("| Slip `slips.0` card |");
    expect(section(generator, "#### Sample items")).toContain(" (slip `slips.0`)");
    expect(generator).not.toMatch(/[Ss]lip [0-9]/);
  });

  it("shows each generator's metadata, templates, parameters, bands, constraints and derived values", () => {
    const generator = section(fixtureSheet(), CHOICE);
    expect(generator).toContain("Big idea `fixture.review`, checker CHOICE, widget `select-cards`, answer step compare.\n");
    expect(generator).toContain("Purpose training, tool none, production no, meta moment `none`.\n");
    const templates = section(generator, "#### Templates");
    expect(cellsOf(fieldRow(templates, "card"))).toEqual(["`card`", "", "Probekarte {a} und {b}", "Deneme kartı {a:acc} ve {b:dat}", ""]);
    expect(cellsOf(fieldRow(templates, "gentleReaction")).at(-1)).toBe("**native check: German and Turkish**");
    expect(section(generator, "#### Parameters")).toContain("- `a`: a whole number from `band.a`");
    const bands = section(generator, "#### Bands");
    expect(bands).toContain("| Band | a | b |");
    expect(bands).toContain("| warmup | 2 to 9 | 2 to 9 |");
    expect(bands).toContain("| climb | 2 to 20 | 2 to 20 |");
    expect(section(generator, "#### Constraints")).toContain("- `a != b`");
    const derived = section(generator, "#### Derived values");
    for (const text of [
      "- `sum = a + b`",
      "- `bigger = a > b`",
      "- Answer: `sum`",
      "- Slip `slips.0`: `sum + 1`",
      "- Distractor 1: `sum + 2`",
      "- KI-tty's claim holds when: `bigger`",
      "- Why reason `first-bigger` (Probegrund erste grösser) is right when: `bigger`",
      "- Why reason `second-bigger` (Probegrund zweite grösser) is right when: `not bigger`",
    ]) {
      expect(derived).toContain(text);
    }
  });

  // Task 0023, criterion 5.
  it("renders scenario lines as she sees them, the source under them only where it differs; practice templates keep the source, with a legend", () => {
    const sheet = fixtureSheet([
      ['            tr: "Deneme karışık sahne"\n', '            tr: "Deneme karışık sahne"\n            sayDe: "Probe {tr:elma} gesagt"\n'],
    ]);
    const scene = section(sheet, SCENE);
    expect(cellsOf(fieldRow(scene, "steps.0.lines.1")).slice(2, 4)).toEqual([
      "Probeszene mit elma gemischt<br>*source:* Probeszene mit {tr:elma} gemischt<br>*spoken:* Probe elma gesagt<br>*spoken source:* Probe {tr:elma} gesagt",
      "Deneme karışık sahne",
    ]);
    expect(cellsOf(fieldRow(scene, "bubble"))[2]).toBe("Probeblase Rückblick");
    // What she sees holds no brace; only a source line under it may.
    for (const row of tableRows(scene)) {
      for (const cell of cellsOf(row).slice(2, 4)) expect(cell.split("<br>")[0], row).not.toContain("{");
    }
    expect(scene.split("\n").filter((line) => line.includes("{"))).toEqual([fieldRow(scene, "steps.0.lines.1")]);

    const templates = section(section(sheet, CHOICE), "#### Templates");
    expect(cellsOf(fieldRow(templates, "card"))[3]).toBe("Deneme kartı {a:acc} ve {b:dat}");
    const legend = templates.split("\n").filter((line) => line.includes("`{tr:...}`"));
    expect(legend).toHaveLength(1);
    for (const form of ["`{a}`", "`{a:word.m}`", "`{a:word.f}`", "`{a:acc}`", "`{a:dat}`", "`{a:loc}`", "`{a:abl}`", "`{de:...}`"]) {
      expect(legend[0]).toContain(form);
    }
    expect(section(sheet, SCENE)).not.toContain("`{tr:...}`");
  });

  // Task 0023, criteria 2 and 4.
  it("shows the samples as one table per band, one row per seed, with the draw, the cards (right ones bold, each number once), the claim, the why reason and the card", () => {
    expect(REVIEW_SAMPLE_SEEDS.length).toBeGreaterThanOrEqual(3);
    // Each sample item was built and checked by the test draws.
    for (const seed of REVIEW_SAMPLE_SEEDS) expect(TEST_DRAW_SEEDS).toContain(seed);

    const sheet = fixtureSheet();
    const entry = fixtureEntry();
    const samples = section(section(sheet, CHOICE), "#### Sample items");
    const total = REVIEW_SAMPLE_SEEDS.length;
    for (const band of ["warmup", "climb"] as const) {
      const table = section(samples, `##### ${band}`);
      expect(table).toContain(
        "| Sample | Seed | Drawn | Cards | KI-tty's claim holds | Right why reason | Card (Deutsch) | Card (Türkçe) |\n",
      );
      const rows = tableRows(table);
      expect(rows).toHaveLength(total);
      REVIEW_SAMPLE_SEEDS.forEach((seed, i) => {
        const { item, options } = answerOf(entry, band, seed, "review-sheet");
        const { a, b } = item.params as { a: number; b: number };
        const sum = a + b;
        const cards = options
          .map(({ text }) => `${text.de === String(sum) ? `**${text.de}**` : text.de}${text.de === String(sum + 1) ? " (slip `slips.0`)" : ""}`)
          .join(", ");
        expect(cards).toContain(`**${sum}**`);
        expect(cellsOf(rows[i]!)).toEqual([
          `${band} ${i + 1} of ${total}`,
          String(seed),
          `\`a = ${a}\`, \`b = ${b}\`; \`sum = ${sum}\`, \`bigger = ${a > b ? "yes" : "no"}\``,
          cards,
          a > b ? "yes" : "no, so KI-tty is wrong on purpose",
          a > b ? "`first-bigger` (Probegrund erste grösser)" : "`second-bigger` (Probegrund zweite grösser)",
          filled(entry.card.de, "de", item.values),
          filled(entry.card.tr, "tr", item.values),
        ]);
      });
    }
    expect(sheet).not.toContain("##### steep");
    expect(sheet).not.toMatch(/^##### \w+, seed/m);
    // A number card equal in both languages is shown once.
    expect(sheet).not.toMatch(/^\| \d+ \| \d+ \|/m);
  });

  it("shows a card whose two languages differ as both, and one that reads the same once", () => {
    const sheet = swapSheet([['tr: "{a} + {b}", sayDe', 'tr: "{a:acc} + {b}", sayDe']]);
    const entry = practiceEntry(SWAP);
    const cells = tableRows(section(section(sheet, "### `fixture.swap-multi`"), "#### Sample items"))
      .filter((row) => /^\| (warmup|climb) \d of \d \| \d+ \|/.test(row))
      .map((row) => cellsOf(row)[3]!);
    expect(cells).toHaveLength(2 * REVIEW_SAMPLE_SEEDS.length);
    let plus = 0;
    REVIEW_SAMPLE_SEEDS.forEach((seed, i) => {
      const { item } = answerOf(entry, "warmup", seed, "swap-multi");
      const { a, b } = item.params as { a: number; b: number };
      if (cells[i]!.includes(`${a} + ${b}`)) {
        plus++;
        expect(cells[i]).toContain(`${a} + ${b} / ${filled("{a:acc}", "tr", { a })} + ${b}`);
      }
      expect(cells[i]).not.toContain(`${a} × ${b} /`);
    });
    expect(plus).toBeGreaterThan(0);
  });

  // Task 0023: a MULTI slip that adds no card is named on the right cards it leaves out.
  it("names a MULTI slip that only leaves out right cards on the cards it leaves out", () => {
    const sheet = swapSheet([["- answer: face == plus or face == times or face == minus", "- answer: face == plus"]]);
    const rows = tableRows(section(section(sheet, "### `fixture.swap-multi`"), "##### warmup")).filter((row) => /^\| warmup \d of \d \| \d+ \|/.test(row));
    expect(rows).toHaveLength(REVIEW_SAMPLE_SEEDS.length);
    let both = 0;
    for (const row of rows) {
      const cards = cellsOf(row)[3]!;
      expect(cards).not.toContain("(slip `slips.0`)");
      if (/\*\*\d+ \+ \d+\*\*/.test(cards) && /\*\*\d+ × \d+\*\*/.test(cards)) {
        both++;
        expect(cards).toMatch(/\*\*\d+ × \d+\*\* \(left out in slip `slips\.0`\)/);
        expect(cards).not.toMatch(/\+ \d+\*\* \(left out/);
      }
    }
    expect(both).toBeGreaterThan(0);
  });

  it("renders the spoken form of the card in both languages", () => {
    const sheet = fixtureSheet([
      ['card: { de: "Probekarte {a} und {b}", tr: "Deneme kartı {a:acc} ve {b:dat}" }',
        'card: { de: "Probekarte {a} und {b}", tr: "Deneme kartı {a:acc} ve {b:dat}", sayDe: "Probe {a:word.f} und {b}", sayTr: "Deneme {a:acc} söyle" }'],
    ]);
    const seed = REVIEW_SAMPLE_SEEDS[0]!;
    const drawn = instantiate(fixtureEntry(), "warmup", seed);
    const { a, b } = drawn.params as { a: number; b: number };
    const row = rowOf(section(section(sheet, CHOICE), "##### warmup"), "warmup 1 of 5");
    const [german, turkish] = cellsOf(row).slice(-2);
    expect(german).toBe(`Probekarte ${a} und ${b}<br>*spoken:* ${filled("Probe {a:word.f} und {b}", "de", drawn.values)}`);
    expect(turkish).toBe(`Deneme kartı ${filled("{a:acc}", "tr", drawn.values)} ve ${filled("{b:dat}", "tr", drawn.values)}<br>*spoken:* Deneme ${filled("{a:acc}", "tr", drawn.values)} söyle`);
  });

  it("escapes Markdown in texts and ids, so the parent reads the text exactly and every row keeps its columns", () => {
    const sheet = fixtureSheet([
      ['de: "Probeszene 3 * 4"', 'de: "Probe | *b* <i>x</i> [l](u) \\\\ ` $m$ _u_ & ~s~\\nzwei"'],
      ["id: first-bigger", 'id: "a|b`c"'],
    ]);
    const row = fieldRow(section(sheet, SCENE), "steps.0.lines.0");
    expect(cellsOf(row)[2]).toBe(
      "Probe \\| \\*b\\* \\<i\\>x\\</i\\> \\[l\\](u) \\\\ \\` \\$m\\$ \\_u\\_ \\& \\~s\\~<br>zwei<br>*spoken:* Probeszene drei mal vier",
    );
    expect(cellsOf(row)).toHaveLength(5);
    expect(sheet).toContain("Why reason ``a|b`c`` (Probegrund erste grösser) is right when: `bigger`");
  });

  // Review of round 1 of task 0011 (blocking): a sample line carries the field of its template line.
  it("fills the entry's other draw-dependent lines per sample, under the same fields as their templates", () => {
    const sheet = fixtureSheet([
      ['line: { de: "Probebehauptung erste grösser", tr: "Deneme iddiası ilk büyük", mood: thinking }',
        'line: { de: "Probebehauptung {a} grösser", tr: "Deneme iddiası {a:abl} büyük", mood: thinking }'],
      ['gentleReaction: { de: "Probesanft Summe", tr: "Deneme nazik toplam", nativeCheck: both }',
        'gentleReaction: { de: "Probesanft {b}", tr: "Deneme nazik {b:loc}", sayDe: "Probesanft {b:word.f}", nativeCheck: both }'],
    ]);
    const entry = fixtureEntry();
    const seed = REVIEW_SAMPLE_SEEDS[1]!;
    const drawn = instantiate(entry, "climb", seed).values;
    const band = section(section(sheet, CHOICE), "##### climb");
    expect(band).toContain("| Sample | Line | Deutsch | Türkçe |\n");
    const rows = tableRows(band).filter((row) => row.startsWith("| climb 2 of 5 | `"));
    expect(rows.map(cellsOf)).toEqual([
      ["climb 2 of 5", "`claim.line`", filled("Probebehauptung {a} grösser", "de", drawn), filled("Deneme iddiası {a:abl} büyük", "tr", drawn)],
      [
        "climb 2 of 5",
        "`gentleReaction`",
        `${filled("Probesanft {b}", "de", drawn)}<br>*spoken:* ${filled("Probesanft {b:word.f}", "de", drawn)}`,
        filled("Deneme nazik {b:loc}", "tr", drawn),
      ],
    ]);
    // The card is in the sample table itself, and every field is one of the entry's own.
    expect(band).not.toContain("| `card` |");
    expect(section(sheet, CHOICE)).not.toMatch(/steps\.\d+\.gentleReaction/);
    // Without such lines there is no second table.
    expect(section(fixtureSheet(), "##### climb")).not.toContain("| Sample | Line |");
  });

  it("gives each scenario's answer key: right options, expected slips and why reasons with their German text, KI-tty wrong on purpose, misconceptions", () => {
    const key = section(section(fixtureSheet(), SCENE), "#### Answer key");
    expect(key).toContain(
      "- `steps.1` (decide, widget `select-cards`): right: `disagree` (Probeoption stimmt nicht); " +
        "expected slip `agree` (Probeoption stimmt), reaction `steps.1.expectedSlips.0.reaction`; **KI-tty is wrong on purpose** in this step\n",
    );
    expect(key).toContain(
      "- `steps.2` (why, widget `why-cards`): reason `count` (Probegrund gezählt) right; reason `guess` (Probegrund geraten) wrong, misconception `guessing`\n",
    );
    expect(key).not.toContain("`steps.0`");
    // A MULTI step lists every right card, here two.
    const multi = section(
      section(fixtureSheet([["check: { type: CHOICE, correct: disagree }", "check: { type: MULTI, correct: [agree, disagree] }"], ["- answer: agree", "- answer: [agree]"]]), SCENE),
      "#### Answer key",
    );
    expect(multi).toContain("right: `agree` (Probeoption stimmt) + `disagree` (Probeoption stimmt nicht); expected slip `agree` (Probeoption stimmt), reaction");
    // Another checker shows its check.
    const num = section(
      fixtureSheet([["check: { type: CHOICE, correct: disagree }\n        expectedSlips:\n          - answer: agree\n            reaction: { de: \"Probereaktion zugestimmt\", tr: \"Deneme katılma tepkisi\" }\n", "check: { type: NUM, exact: 7 }\n        expectedSlips:\n          - answer: 8\n            reaction: { de: \"Probereaktion zugestimmt\", tr: \"Deneme katılma tepkisi\" }\n"],
        ["        options:\n          - { id: agree, text: { de: \"Probeoption stimmt\", tr: \"Deneme seçenek doğru\" } }\n          - { id: disagree, text: { de: \"Probeoption stimmt nicht\", tr: \"Deneme seçenek tutmuyor\" } }\n", ""]]),
      "#### Answer key",
    );
    expect(num).toContain('right: NUM `{"exact":7}`; expected slip `8`, reaction `steps.1.expectedSlips.0.reaction`');
  });

  // Task 0023, criterion 10 (task 0011 round-2 review).
  it("shows a COMPARE check in words, not JSON", () => {
    const key = section(
      section(
        fixtureSheet([
          ["check: { type: CHOICE, correct: disagree }\n        expectedSlips:\n          - answer: agree\n            reaction: { de: \"Probereaktion zugestimmt\", tr: \"Deneme katılma tepkisi\" }\n",
            "check:\n          type: COMPARE\n          ways:\n            - { by: count, text: { de: \"Probeweg zählen\", tr: \"Deneme sayma yolu\" } }\n            - { by: draw, text: { de: \"Probeweg malen\", tr: \"Deneme çizim yolu\" } }\n"],
          ["        options:\n          - { id: agree, text: { de: \"Probeoption stimmt\", tr: \"Deneme seçenek doğru\" } }\n          - { id: disagree, text: { de: \"Probeoption stimmt nicht\", tr: \"Deneme seçenek tutmuyor\" } }\n", ""],
        ]),
        SCENE,
      ),
      "#### Answer key",
    );
    expect(key).toContain("right: COMPARE, she compares the ways by `count` (Probeweg zählen) and by `draw` (Probeweg malen);");
    expect(key).not.toContain("{");
  });

  it("prints nothing for an empty misconception", () => {
    const sheet = fixtureSheet([["misconception: guessing", 'misconception: ""'], ["misconception: order", 'misconception: ""']]);
    expect(section(section(sheet, SCENE), "#### Answer key")).toContain("reason `guess` (Probegrund geraten) wrong\n");
    const derived = section(section(sheet, CHOICE), "#### Derived values");
    expect(derived).toContain("- Why reason `first-bigger` (Probegrund erste grösser) is right when: `bigger`\n");
    expect(derived).toContain("- Why reason `second-bigger` (Probegrund zweite grösser) is right when: `not bigger`; misconception `order`\n");
    expect(sheet).not.toContain("misconception ``");
  });

  // Fix round 1 of task 0023: the schema takes a blank misconception, and it names nothing either.
  it("prints nothing for a blank misconception", () => {
    const blank = 'misconception: "   "';
    const sheet = fixtureSheet([["misconception: guessing", blank], ["misconception: order", blank], ["misconception: order", blank]]);
    expect(section(section(sheet, SCENE), "#### Answer key")).toContain("reason `guess` (Probegrund geraten) wrong\n");
    const derived = section(section(sheet, CHOICE), "#### Derived values");
    expect(derived).toContain("- Why reason `first-bigger` (Probegrund erste grösser) is right when: `bigger`\n");
    expect(derived).toContain("- Why reason `second-bigger` (Probegrund zweite grösser) is right when: `not bigger`\n");
    expect(sheet).not.toContain("misconception");
  });

  // Fix round 1 of task 0023 (review should-fix): a generator's why reason carries its German text wherever
  // the sheet names it: the source text in Derived values and Ranges, the filled text in the samples.
  it("names a generator's why reason with its German text: the source in Derived values and Ranges, filled in the samples", () => {
    const sheet = fixtureSheet([['text: { de: "Probegrund erste grösser"', 'text: { de: "Probegrund {a} grösser"']]);
    const generator = section(sheet, CHOICE);
    expect(section(generator, "#### Derived values")).toContain("- Why reason `first-bigger` (Probegrund {a} grösser) is right when: `bigger`");
    const ranges = section(generator, "#### Ranges over the test draws");
    expect(ranges).toMatch(/^\| Why reason `first-bigger` \(Probegrund \{a\} grösser\) right \|/m);
    expect(ranges).toMatch(/^\| Why reason `second-bigger` \(Probegrund zweite grösser\) right \|/m);
    let first = 0;
    for (const band of ["warmup", "climb"] as const) {
      const rows = tableRows(section(generator, `##### ${band}`)).filter((row) => /^\| \w+ \d of \d \| \d+ \|/.test(row));
      expect(rows).toHaveLength(REVIEW_SAMPLE_SEEDS.length);
      rows.forEach((row, i) => {
        const { a, b } = instantiate(fixtureEntry(), band, REVIEW_SAMPLE_SEEDS[i]!).params as { a: number; b: number };
        if (a > b) first++;
        expect(cellsOf(row)[5], row).toBe(a > b ? `\`first-bigger\` (Probegrund ${a} grösser)` : "`second-bigger` (Probegrund zweite grösser)");
      });
    }
    expect(first).toBeGreaterThan(0);
  });

  it("shows each task's metadata, so the parent can check one meta moment per task", () => {
    const plain = fixtureSheet();
    expect(section(plain, SCENE)).toContain(
      "Level warmup, big idea `fixture.review`, purpose training.\n\nTool none, production no, meta moment `none`, callback to none.\n",
    );
    const sheet = fixtureSheet([
      ["    production: false\n    metaMoment: none\n", "    tool: ZE\n    production: true\n    metaMoment: tool-pick\n    callbackTo: fixture.earlier\n"],
      ["    production: false\n    metaMoment: none\n", "    tool: KS\n    production: true\n    metaMoment: compare\n"],
    ]);
    expect(section(sheet, SCENE)).toContain("Tool `ZE`, production yes, meta moment `tool-pick`, callback to `fixture.earlier`.\n");
    expect(section(sheet, CHOICE)).toContain("Purpose training, tool `KS`, production yes, meta moment `compare`.\n");
  });

  it("marks claim lines, parent audio and aboutWord beside the native check", () => {
    const sheet = fixtureSheet();
    expect(cellsOf(fieldRow(section(sheet, SCENE), "steps.0.lines.2")).at(-1)).toBe("claim, audio: parent");
    const about = fixtureSheet([["claim: true, audio: parent }", "claim: true, audio: parent, aboutWord: true }"]]);
    expect(cellsOf(fieldRow(section(about, SCENE), "steps.0.lines.2")).at(-1)).toBe("claim, audio: parent, about the word");
  });

  it("shows safety, away-from-screen and twin for every channel option, its materials one per line", () => {
    const sheet = fixtureSheet();
    const scene = section(section(sheet, SCENE), "#### Channels");
    expect(scene).toContain("- `channels.0`: screen; safety none; away from the screen: no; materials: none\n");
    expect(scene).toContain("- `channels.1`: hands; safety together; away from the screen: **yes**; twin seated; materials:\n  - Probepapier\n  - Probestift\n");
    expect(section(section(sheet, CHOICE), "#### Channels")).toContain("- `channels.0`: screen; safety none");
    const odd = section(section(fixtureSheet([["materials: [Probepapier, Probestift]", 'materials: ["Probepapier, Probestift", " "]']]), SCENE), "#### Channels");
    expect(odd).toContain("; materials:\n  - Probepapier, Probestift\n  - *(blank)*\n");
  });

  it("starts with a summary: counts, the native-check lines with their language, and the compiler warnings", () => {
    const sheet = fixtureSheet();
    const top = section(sheet, "## Summary");
    expect(top).toContain("- 1 scenario, 1 practice generator, 36 lines.\n");
    expect(top).toContain("  - `fixture.review-scene.steps.0.lines.1`: Turkish (the German text holds a Turkish part)\n");
    expect(top).toContain("  - `fixture.review-choice.gentleReaction`: German and Turkish\n");
    expect(top).toContain("- Compiler warnings: none.\n");
    expect(sheet.indexOf("## Summary")).toBeLessThan(sheet.indexOf("## Scenarios"));
    const german = fixtureSheet([['tr: "Deneme nazik toplam", nativeCheck: both', 'tr: "Deneme nazik toplam", nativeCheck: de']]);
    expect(section(german, "## Summary")).toContain("  - `fixture.review-choice.gentleReaction`: German\n");
    expect(cellsOf(fieldRow(section(german, CHOICE), "gentleReaction")).at(-1)).toBe("**native check: German**");

    const narrow = section(fixtureSheet([["climb: { a: [2, 20], b: [2, 20] }", "climb: { a: [2, 2], b: [3, 3] }"]]), "## Summary");
    expect(narrow).toMatch(/\n {2}- `NARROW_BAND` entry `fixture\.review-choice`, band climb, field `bands\.climb`: band climb gives only 1 different draws/);
  });

  it("shows per band the range of every value over all test draws", () => {
    const ranges = section(fixtureSheet(), "#### Ranges over the test draws");
    const entry = fixtureEntry();
    const cells: Record<string, string[]> = {};
    for (const band of ["warmup", "climb"] as const) {
      const items = TEST_DRAW_SEEDS.map((seed) => instantiate(entry, band, seed).params as { a: number; b: number });
      const span = (values: number[]) => `${Math.min(...values)} to ${Math.max(...values)}`;
      const sums = items.map(({ a, b }) => a + b);
      const bigger = items.filter(({ a, b }) => a > b).length;
      const add = (label: string, value: string) => (cells[label] ??= []).push(value);
      add("`a`", span(items.map((i) => i.a)));
      add("`sum`", span(sums));
      add("`bigger`", `yes ${bigger}, no ${items.length - bigger}`);
      add("Right card", span(sums));
      add("Slip `slips.0` card", span(sums.map((n) => n + 1)));
      add("Other cards", span(sums.map((n) => n + 2)));
      add("KI-tty's claim holds", `${bigger} of ${items.length}`);
      add("Why reason `first-bigger` (Probegrund erste grösser) right", `${bigger} of ${items.length}`);
      add("Why reason `second-bigger` (Probegrund zweite grösser) right", `${items.length - bigger} of ${items.length}`);
    }
    expect(ranges).toContain("| Value | warmup | climb |\n");
    for (const [label, values] of Object.entries(cells)) expect(ranges).toContain(`| ${label} | ${values.join(" | ")} |\n`);
  });

  it("caps the word list of a range cell and counts the rest", () => {
    const words = Array.from({ length: 12 }, (_, i) => `w${String(i).padStart(2, "0")}`);
    const ranges = section(fixtureSheet([["      b: { int: band.b }\n", `      b: { int: band.b }\n      w: { oneOf: [${words.join(", ")}] }\n`]]), "#### Ranges over the test draws");
    const row = cellsOf(rowOf(ranges, "`w`"));
    expect(row[1]).toBe(`${words.slice(0, 8).map((w) => `\`${w}\``).join(", ")}, and 4 more`);
  });

  // Fix round 1 of task 0023: at exactly the cap the list is whole and counts nothing.
  it("lists a word list of exactly the cap whole, without a count of the rest", () => {
    const words = Array.from({ length: 8 }, (_, i) => `w${String(i).padStart(2, "0")}`);
    const ranges = section(fixtureSheet([["      b: { int: band.b }\n", `      b: { int: band.b }\n      w: { oneOf: [${words.join(", ")}] }\n`]]), "#### Ranges over the test draws");
    const row = cellsOf(rowOf(ranges, "`w`"));
    expect(row[1]).toBe(words.map((w) => `\`${w}\``).join(", "));
    expect(ranges).not.toContain("more");
  });

  // Task 0023, criterion 6.
  it("names the source folder in the --show hint: relative to the repository inside it, else a placeholder", () => {
    const hint = (sheet: string) => sheet.split("\n").filter((line) => line.includes("--show"));
    expect(hint(fixtureSheet())).toEqual([
      "5 seeds per band. Show one again with `npm run content -- --src <source folder> --show fixture.review-choice --band <band> --seed <seed>`.",
    ]);
    const inside = compile(join(root, "content/fixtures/practice"), { allowFixtureGenerators: true });
    expect(hint(sheetOf(inside.out, "review-sheet"))).toEqual([
      "5 seeds per band. Show one again with `npm run content -- --src content/fixtures/practice --show fixture.review-choice --band <band> --seed <seed>`.",
    ]);
  }, 30_000);

  it("is byte-identical for the same source, wherever it is compiled from, and one changed text changes one line", () => {
    const src = srcFrom({ [FIXTURE]: [] });
    const first = sheetOf(compile(src).out, "review-sheet");
    expect(sheetOf(compile(src).out, "review-sheet")).toBe(first);
    // Inside the repository: an absolute path in-process and a relative one on the command line.
    const inside = sheetOf(compile(join(root, "content/fixtures/practice"), { allowFixtureGenerators: true }).out, "review-sheet");
    const out = join(tempDir(), "out");
    const cli = runCli("--src", "content/fixtures/practice", "--out", out);
    expect(cli.status).toBe(0);
    expect(sheetOf(out, "review-sheet")).toBe(inside);
    expect(inside).toBe(first.replace("--src <source folder>", "--src content/fixtures/practice"));

    const changed = fixtureSheet([['de: "Probeblase Rückblick"', 'de: "Probeblase Rückschau"']]).split("\n");
    const before = first.split("\n");
    expect(changed).toHaveLength(before.length);
    const differing = before.filter((line, i) => line !== changed[i]);
    expect(differing).toHaveLength(1);
    expect(differing[0]).toMatch(/^\| `bubble` \| curious \| Probeblase Rückblick \|/);
  }, 30_000);

  // Task 0023, criterion 7.
  it("has its path printed by npm run content, one line per sheet", () => {
    const out = join(tempDir(), "out");
    const cli = runCli("--src", "content/fixtures/practice", "--out", out);
    expect(cli.status).toBe(0);
    const printed = cli.stdout.split("\n").filter((line) => line.includes("review"));
    expect(printed).toEqual(
      ["add-choice", "pairs-choice", "review-sheet", "swap-multi"].map((id) => `${APP_NAME} content: review sheet ${join(out, "review", `${id}.md`)}`),
    );
  }, 30_000);

  // Task 0023, criterion 8.
  it("shows a MULTI generator's cards in its template section: faces with text, belongs and props, and the card constraints", () => {
    const generator = section(swapSheet(), "### `fixture.swap-multi`");
    const templates = section(generator, "#### Templates");
    expect(templates).toContain("Cards from the card generator `face-cards`; a card is right when its face's belongs holds.\n");
    expect(templates).toContain("| Face | Deutsch | Türkçe | Belongs when | Props | Marks |\n");
    expect(cellsOf(fieldRow(templates, "plus"))).toEqual([
      "`plus`",
      "{a} + {b}<br>*spoken:* {a} plus {b}",
      "{a} + {b}<br>*spoken:* {a} artı {b}",
      "`a + b == b + a`",
      "`left = a`, `right = b`, `sign = face`",
      "",
    ]);
    expect(tableRows(templates).filter((row) => /^\| `(plus|times|minus|divide)` \|/.test(row))).toHaveLength(4);
    expect(templates).toContain("Card constraints:\n\n- `face != divide or whole(a / b)`\n");
    expect(generator).not.toContain("cards.faces");
    expect(section(generator, "#### Derived values")).toContain("- Answer: every card whose face's belongs holds (see the cards above)\n");
  });

  // Fix round 1 of task 0023 (review should-fix): each drawn card's spoken form, filled, so a spoken form
  // with a Turkish suffix can be checked. One row per card, in the order of the Cards cell.
  it("shows the filled spoken form of each drawn MULTI card in German and Turkish", () => {
    const plain = tableRows(section(section(swapSheet(), "### `fixture.swap-multi`"), "##### warmup"));
    expect(plain.filter((row) => row.startsWith("| warmup 1 of 5 | card 1 of "))).toEqual([
      "| warmup 1 of 5 | card 1 of 3 | 5 + 2<br>*spoken:* 5 plus 2 | 5 + 2<br>*spoken:* 5 artı 2 |",
    ]);
    const sheet = swapSheet([['sayTr: "{a} artı {b}"', 'sayTr: "{a:dat} artı {b}"']]);
    const SPOKEN: Record<string, readonly [string, string]> = { "+": ["plus", "artı"], "×": ["mal", "kere"], "−": ["minus", "eksi"], ":": ["geteilt durch", "bölü"] };
    let plus = 0;
    for (const band of ["warmup", "climb"] as const) {
      const rows = tableRows(section(section(sheet, "### `fixture.swap-multi`"), `##### ${band}`));
      const samples = rows.map(cellsOf).filter((cells) => /^\d+$/.test(cells[1]!));
      expect(samples).toHaveLength(REVIEW_SAMPLE_SEEDS.length);
      for (const [label, , , cardsCell] of samples) {
        const cards = cardsCell!.split(/, (?![^()]*\))/);
        const expected = cards.map((card, i) => {
          const [, a, sign, b] = /(\d+) ([+×−:]) (\d+)/.exec(card) ?? [];
          expect(sign, card).toBeDefined();
          const [de, tr] = SPOKEN[sign!]!;
          if (sign === "+") plus++;
          const spokenTr = sign === "+" ? `${filled("{a:dat}", "tr", { a: Number(a) })} artı ${b}` : `${a} ${tr} ${b}`;
          const text = `${a} ${sign} ${b}`;
          return [label, `card ${i + 1} of ${cards.length}`, `${text}<br>*spoken:* ${a} ${de} ${b}`, `${text}<br>*spoken:* ${spokenTr}`];
        });
        expect(rows.filter((row) => row.startsWith(`| ${label} | card `)).map(cellsOf)).toEqual(expected);
      }
    }
    expect(plus).toBeGreaterThan(0);
    // A number card has no spoken form, so a CHOICE sample adds no card rows.
    expect(section(fixtureSheet(), CHOICE)).not.toMatch(/\| card \d+ of \d+ \|/);
  });

  // Fix round 1 of task 0023 (review should-fix): one example per Turkish suffix form, in the forms' order.
  it("gives the legend one example per Turkish suffix form, in the order of the forms", () => {
    const templates = section(section(fixtureSheet(), CHOICE), "#### Templates");
    const legend = templates.split("\n").find((line) => line.includes("`{tr:...}`"))!;
    const [, forms, examples] = /((?:`\{a:\w+\}`(?:, | and ))+`\{a:\w+\}`) the number with its Turkish suffix \(([^)]*)\)/.exec(legend) ?? [];
    const suffixes = [...(forms ?? "").matchAll(/`\{a:(\w+)\}`/g)].map((m) => m[1]!);
    expect(suffixes).toEqual(["acc", "dat", "loc", "abl"]);
    const shown = (examples ?? "").split(", ");
    expect(shown).toHaveLength(suffixes.length);
    shown.forEach((example, i) => {
      const n = Number(/^\d+/.exec(example)?.[0]);
      expect(example, suffixes[i]).toBe(filled(`{n:${suffixes[i]}}`, "tr", { n }));
    });
  });

  it("carries no em or en dash written by the compiler (DASH)", () => {
    expect(readFileSync(join(root, "tools/content/review-sheet.ts"), "utf8")).not.toMatch(DASHES);
    const { out } = compile(good);
    const practice = compile(join(root, "content/fixtures/practice"), { allowFixtureGenerators: true });
    for (const [dir, id] of [[out, "fixture-good"], [out, "fixture-draft"], [practice.out, "review-sheet"], [practice.out, "add-choice"], [practice.out, "pairs-choice"], [practice.out, "swap-multi"]] as const) {
      expect(sheetOf(dir, id), id).not.toMatch(DASHES);
    }
  }, 30_000);
});

describe("the review folder", () => {
  /** A copy of a compiled folder without review/, plus `extra` named review. */
  function folderWithReview(extra: (path: string) => void): string {
    const { out } = compile(good);
    const copy = join(tempDir(), "copy");
    mkdirSync(copy);
    for (const file of contentFilesOf(out, { release: false })) copyFileSync(join(out, file), join(copy, file));
    extra(join(copy, "review"));
    return copy;
  }

  it("is never listed for serving; a file or a link named review makes the folder damaged", () => {
    const { out } = compile(good);
    const files = contentFilesOf(out, { release: false });
    expect(files).not.toContain("review");
    expect(files.filter((f) => !f.endsWith(".json"))).toEqual([]);

    expect(() => contentFilesOf(folderWithReview((p) => writeFileSync(p, "x")), { release: false })).toThrow(/unexpected file review/);
    const target = join(tempDir(), "elsewhere");
    mkdirSync(target);
    expect(() => contentFilesOf(folderWithReview((p) => symlinkSync(target, p)), { release: false })).toThrow(/unexpected file review/);
  });

  it("is not answered by the dev server", () => {
    const content = join(tempDir(), "content");
    mkdirSync(content);
    expect(compile(good, { out: join(content, "2026-12-06T10-00-00-000Z") }).ok).toBe(true);
    let handler: ((req: { url?: string }, res: FakeResponse, next: () => void) => void) | undefined;
    const plugin = contentData({ root: content }) as Plugin & { configureServer: (server: unknown) => void };
    plugin.configureServer({ middlewares: { use: (fn: typeof handler) => (handler = fn) } });
    for (const url of ["/data/review/fixture-good.md", "/data/review", "/data/review%2Ffixture-good.md"]) {
      const res = new FakeResponse();
      handler!({ url }, res, () => expect.unreachable());
      expect(res.statusCode, url).toBe(404);
    }
  });

  it("never reaches dist/ in a build, normal or release", async () => {
    for (const release of [false, true]) {
      const { out } = compile(good, { release });
      expect(readdirSync(join(out, "review")).length).toBeGreaterThan(0);
      const outDir = join(tempDir(), "dist");
      await build({
        configFile: false,
        root,
        mode: release ? "release" : "production",
        logLevel: "silent",
        plugins: [react(), contentData({ folder: out })],
        build: { outDir, emptyOutDir: true },
      });
      const shipped = readdirSync(outDir, { recursive: true, withFileTypes: true }).map((e) => relative(outDir, join(e.parentPath, e.name)));
      expect(shipped.filter((path) => /review|\.md$/i.test(path))).toEqual([]);
      expect(readdirSync(join(outDir, "data")).sort()).toEqual(contentFilesOf(out, { release }));
      for (const path of shipped) {
        if (path.startsWith("data/")) expect(readFileSync(join(outDir, path), "utf8")).not.toContain("Review sheet");
      }
    }
  }, 60_000);
});

class FakeResponse {
  statusCode = 200;
  body = "";
  readonly headers: Record<string, string> = {};
  setHeader(name: string, value: string): void {
    this.headers[name] = value;
  }
  end(body: string | Buffer = ""): void {
    this.body = String(body);
  }
}
