// Task 0011: one review sheet per module, the document the parent reads at ADR-0015 gate 2. It is
// written inside the compile's new folder as review/<module>.md (owner, start of task 0011) and is
// never served by the dev server or copied into a build.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import react from "@vitejs/plugin-react";
import { build } from "vite";
import type { Plugin } from "vite";
import { describe, expect, it } from "vitest";
import { renderLine } from "../../src/engine/line/index.ts";
import { instantiate } from "../../src/practice/index.ts";
import { Module } from "../../src/schemas/story.ts";
import type { Lang, PracticeEntry } from "../../src/schemas/story.ts";
import { contentFilesOf } from "../../tools/content/folders.ts";
import { REVIEW_SAMPLE_SEEDS } from "../../tools/content/review-sheet.ts";
import { TEST_DRAW_SEEDS } from "../../tools/content/test-draws.ts";
import { contentData } from "../../tools/content/vite-plugin.ts";
import { readYamlFile } from "../../tools/content/yaml.ts";
import { compile, fixtures, readJson, root, runCli, srcFrom, tempDir } from "./helpers.ts";
import type { LanguageFile } from "./helpers.ts";

const FIXTURE = "practice/review-sheet.yaml";
const good = join(fixtures, "good");
const DASHES = /[–—]/;

function sheetOf(out: string, id: string): string {
  return readFileSync(join(out, "review", `${id}.md`), "utf8");
}

function fixtureSheet(edits: readonly (readonly [string, string])[] = []): string {
  const result = compile(srcFrom({ [FIXTURE]: edits }));
  expect(result.diagnostics.filter((d) => d.kind === "error")).toEqual([]);
  return sheetOf(result.out, "review-sheet");
}

/** The table row of a line id: the first row whose first cell is that id. */
function rowOf(sheet: string, id: string): string {
  const row = sheet.split("\n").find((line) => line.startsWith(`| \`${id}\` |`));
  if (row === undefined) throw new Error(`no row for ${id}`);
  return row;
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

function fixtureEntry(): PracticeEntry {
  const entry = Module.parse(readYamlFile(join(root, "content/fixtures", FIXTURE))).entries.find((e) => e.kind === "practice");
  if (entry?.kind !== "practice") throw new Error("no practice entry");
  return entry;
}

const filled = (text: string, lang: Lang, values: Parameters<typeof renderLine>[2]) =>
  renderLine(text, lang, values).map((part) => part.text).join("");

describe("the review sheet", () => {
  it("of a module with one scenario and one generator matches its snapshot", async () => {
    await expect(fixtureSheet()).toMatchFileSnapshot("__snapshots__/review-sheet.md");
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

  it("shows scenario lines in task and step order, German and Turkish side by side, with id, mood, spoken form and native check", () => {
    const { out } = compile(good);
    const sheet = sheetOf(out, "fixture-good");
    const de = readJson(out, "fixture-good.de.json") as LanguageFile;
    const tr = readJson(out, "fixture-good.tr.json") as LanguageFile;
    const ids = Object.keys(de.lines).filter((id) => /^fixture-good\.(opener|swap)\./.test(id));
    expect(ids.length).toBeGreaterThan(10);
    const places = ids.map((id) => sheet.indexOf(rowOf(sheet, id)));
    expect(places).toEqual([...places].sort((a, b) => a - b));
    for (const id of ids) {
      const [, , german, turkish] = cellsOf(rowOf(sheet, id));
      expect(german, id).toContain(de.lines[id]!.text.replace(/[*{}]/g, "").split(" ")[0]);
      expect(turkish, id).toContain(tr.lines[id]!.text.split(" ")[0]);
    }
    // In step order: the answer step's options before the why step's prompt.
    expect(sheet.indexOf("fixture-good.swap.steps.0.options.1.text")).toBeLessThan(sheet.indexOf("fixture-good.swap.steps.1.prompt"));

    expect(cellsOf(rowOf(sheet, "fixture-good.opener.bubble"))).toEqual([
      "`fixture-good.opener.bubble`", "curious", "Probeblase Eröffnung", "Deneme açılış balonu", "",
    ]);
    expect(cellsOf(rowOf(sheet, "fixture-good.swap.card"))).toEqual([
      "`fixture-good.swap.card`",
      "",
      "Probekarte 3 + 4<br>*spoken:* Probekarte drei plus vier",
      "Deneme kartı 3 + 4<br>*spoken:* Deneme kartı üç artı dört",
      "",
    ]);
    expect(cellsOf(rowOf(sheet, "fixture-good.opener.steps.0.lines.1")).at(-1)).toBe("**native check**");
    expect(cellsOf(rowOf(sheet, "fixture-good.opener.steps.0.lines.0")).at(-1)).toBe("");
  });

  it("shows each generator's card template, lines, parameters, bands, constraints and derived values", () => {
    const sheet = fixtureSheet();
    const generator = section(sheet, "### `fixture.review-choice`");
    expect(cellsOf(rowOf(section(generator, "#### Card template"), "fixture.review-choice.card"))).toEqual([
      "`fixture.review-choice.card`", "", "Probekarte {a} und {b}", "Deneme kartı {a:acc} ve {b:dat}", "",
    ]);
    const lines = section(generator, "#### Other lines");
    for (const field of ["channels.0.prompt", "claim.line", "why.prompt", "why.options.1.reaction", "slips.0.reaction", "hints.1", "bubble", "rightReaction"]) {
      expect(lines).toContain(`| \`fixture.review-choice.${field}\` |`);
    }
    expect(cellsOf(rowOf(lines, "fixture.review-choice.gentleReaction")).at(-1)).toBe("**native check**");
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
      "- Slip 1: `sum + 1`",
      "- Distractor 1: `sum + 2`",
      "- KI-tty's claim holds when: `bigger`",
      "- Why reason `first-bigger` is right when: `bigger`",
      "- Why reason `second-bigger` is right when: `not bigger`",
    ]) {
      expect(derived).toContain(text);
    }
  });

  it("shows a fixed sample of drawn items per band, each with its seed, in German and Turkish", () => {
    expect(REVIEW_SAMPLE_SEEDS.length).toBeGreaterThanOrEqual(3);
    // Each sample item was built and checked by the test draws.
    for (const seed of REVIEW_SAMPLE_SEEDS) expect(TEST_DRAW_SEEDS).toContain(seed);

    const sheet = fixtureSheet();
    const entry = fixtureEntry();
    for (const band of ["warmup", "climb"] as const) {
      for (const seed of REVIEW_SAMPLE_SEEDS) {
        const item = section(sheet, `##### ${band}, seed ${seed}`);
        const drawn = instantiate(entry, band, seed, { module: "review-sheet" });
        const { a, b } = drawn.params as { a: number; b: number };
        expect(item).toContain(`Drawn: \`a = ${a}\`, \`b = ${b}\`. Derived: \`sum = ${a + b}\`, \`bigger = ${a > b ? "yes" : "no"}\`.`);
        expect(item).toContain(`| ${a + b} | ${a + b} | right |`);
        expect(item).toContain(`| ${a + b + 1} | ${a + b + 1} | slip 1: \`sum + 1\` |`);
        expect(item).toContain(`| ${a + b + 2} | ${a + b + 2} |  |`);
        expect(item).toContain(`KI-tty's claim holds: ${a > b ? "yes" : "no, so KI-tty is wrong on purpose"}.`);
        expect(item).toContain(`Right why reason: \`${a > b ? "first-bigger" : "second-bigger"}\`.`);
        const row = cellsOf(rowOf(item, "fixture.review-choice.card"));
        expect(row).toEqual([
          "`fixture.review-choice.card`",
          filled(entry.card.de, "de", drawn.values),
          filled(entry.card.tr, "tr", drawn.values),
        ]);
        expect(row[2]).not.toMatch(/[{}]/);
      }
    }
    expect(sheet).not.toContain("##### steep");
  });

  it("renders the spoken form of a draw-dependent line in both languages", () => {
    const sheet = fixtureSheet([
      ['card: { de: "Probekarte {a} und {b}", tr: "Deneme kartı {a:acc} ve {b:dat}" }',
        'card: { de: "Probekarte {a} und {b}", tr: "Deneme kartı {a:acc} ve {b:dat}", sayDe: "Probe {a:word.f} und {b}", sayTr: "Deneme {a:acc} söyle" }'],
    ]);
    const seed = REVIEW_SAMPLE_SEEDS[0]!;
    const drawn = instantiate(fixtureEntry(), "warmup", seed);
    const { a, b } = drawn.params as { a: number; b: number };
    const [, german, turkish] = cellsOf(rowOf(section(sheet, `##### warmup, seed ${seed}`), "fixture.review-choice.card"));
    expect(german).toBe(`Probekarte ${a} und ${b}<br>*spoken:* ${filled("Probe {a:word.f} und {b}", "de", drawn.values)}`);
    expect(turkish).toBe(`Deneme kartı ${filled("{a:acc}", "tr", drawn.values)} ve ${filled("{b:dat}", "tr", drawn.values)}<br>*spoken:* Deneme ${filled("{a:acc}", "tr", drawn.values)} söyle`);
  });

  it("escapes Markdown in texts and ids, so the parent reads the text exactly and every row keeps its columns", () => {
    const sheet = fixtureSheet([
      ['de: "Probeszene 3 * 4"', 'de: "Probe | *b* <i>x</i> [l](u) \\\\ ` $m$ _u_ & ~s~\\nzwei"'],
      ["id: first-bigger", 'id: "a|b`c"'],
    ]);
    const row = rowOf(sheet, "fixture.review-scene.steps.0.lines.0");
    expect(cellsOf(row)[2]).toBe(
      "Probe \\| \\*b\\* \\<i\\>x\\</i\\> \\[l\\](u) \\\\ \\` \\$m\\$ \\_u\\_ \\& \\~s\\~<br>zwei<br>*spoken:* Probeszene drei mal vier",
    );
    expect(cellsOf(row)).toHaveLength(5);
    expect(sheet).toContain("Why reason ``a|b`c`` is right when: `bigger`");
  });

  // Review of round 1 (blocking): a sample line carries the id of its template line.
  it("fills the entry's own draw-dependent lines in each sample, under the same ids as their templates", () => {
    // Since task 0013 (SPOKEN_NUMBER) only the card of a practice entry may hold a placeholder, so the
    // card is the one draw-dependent line; a spoken line reads as written in the tables above.
    const sheet = fixtureSheet();
    const entry = fixtureEntry();
    const seed = REVIEW_SAMPLE_SEEDS[1]!;
    const drawn = instantiate(entry, "climb", seed).values;
    const item = section(sheet, `##### climb, seed ${seed}`);
    expect(cellsOf(rowOf(item, "fixture.review-choice.card"))).toEqual([
      "`fixture.review-choice.card`",
      filled("Probekarte {a} und {b}", "de", drawn),
      filled("Deneme kartı {a:acc} ve {b:dat}", "tr", drawn),
    ]);
    expect(item).not.toContain("`fixture.review-choice.claim.line`");
    expect(item).not.toContain("`fixture.review-choice.gentleReaction`");
    // Every line id in the sheet is one the language files know.
    expect(sheet).not.toMatch(/fixture\.review-choice\.steps\./);
  });

  it("gives each scenario's answer key: right options, expected slips, KI-tty wrong on purpose, why reasons and misconceptions", () => {
    const key = section(section(fixtureSheet(), "### `fixture.review-scene`"), "#### Answer key");
    expect(key).toContain(
      "- `steps.1` (decide, widget `select-cards`): right: `disagree` (Probeoption stimmt nicht); " +
        "expected slip `agree` (reaction `steps.1.expectedSlips.0.reaction`); **KI-tty is wrong on purpose** in this step\n",
    );
    expect(key).toContain("- `steps.2` (why, widget `why-cards`): reason `count` right; reason `guess` wrong, misconception `guessing`\n");
    expect(key).not.toContain("`steps.0`");
    // A MULTI step lists every right card; another checker shows its check.
    const good = sheetOf(compile(join(fixtures, "good")).out, "fixture-good");
    expect(section(section(good, "### `fixture-good.swap`"), "#### Answer key")).toContain("right: `plus` (Probeoption plus)");
    const num = section(
      fixtureSheet([["check: { type: CHOICE, correct: disagree }\n        expectedSlips:\n          - answer: agree\n            reaction: { de: \"Probereaktion zugestimmt\", tr: \"Deneme katılma tepkisi\" }\n", "check: { type: NUM, exact: 7 }\n"],
        ["        options:\n          - { id: agree, text: { de: \"Probeoption stimmt\", tr: \"Deneme seçenek doğru\" } }\n          - { id: disagree, text: { de: \"Probeoption stimmt nicht\", tr: \"Deneme seçenek tutmuyor\" } }\n", ""]]),
      "#### Answer key",
    );
    expect(num).toContain('right: NUM `{"exact":7}`');
  });

  it("marks claim lines and parent audio beside the native check", () => {
    const sheet = fixtureSheet();
    expect(cellsOf(rowOf(sheet, "fixture.review-scene.steps.0.lines.2")).at(-1)).toBe("claim, audio: parent");
  });

  it("shows safety, materials and away-from-screen for every channel option", () => {
    const sheet = fixtureSheet();
    const scene = section(section(sheet, "### `fixture.review-scene`"), "#### Channels");
    expect(scene).toContain("- `channels.0`: screen; safety none; away from the screen: no; materials: none\n");
    expect(scene).toContain("- `channels.1`: hands; safety together; away from the screen: **yes**; materials: `channels.1.materials.0` (Probepapier), `channels.1.materials.1` (Probestift); twin seated\n");
    expect(section(section(sheet, "### `fixture.review-choice`"), "#### Channels")).toContain("- `channels.0`: screen; safety none");
  });

  it("shows a material as a Line in the line table, with its id and both languages", () => {
    const sheet = fixtureSheet();
    const lines = section(sheet, "### `fixture.review-scene`");
    expect(cellsOf(rowOf(lines, "fixture.review-scene.channels.1.materials.0"))).toEqual([
      "`fixture.review-scene.channels.1.materials.0`",
      "",
      "Probepapier",
      "Deneme kağıdı",
      "",
    ]);
    expect(cellsOf(rowOf(lines, "fixture.review-scene.channels.1.materials.1")).slice(2, 4)).toEqual(["Probestift", "Deneme kalemi"]);
  });

  it("starts with a summary: counts, the native-check lines with their languages, and the compiler warnings", () => {
    const sheet = fixtureSheet();
    const top = section(sheet, "## Summary");
    expect(top).toContain("- 1 scenario, 1 practice generator, 38 lines.\n");
    expect(top).toContain("  - `fixture.review-scene.steps.0.lines.1`: German and Turkish (the German text holds a Turkish part)\n");
    expect(top).toContain("  - `fixture.review-choice.gentleReaction`: German and Turkish\n");
    expect(top).toContain("- Compiler warnings: none.\n");
    expect(sheet.indexOf("## Summary")).toBeLessThan(sheet.indexOf("## Scenarios"));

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
      add("Slip 1 card", span(sums.map((n) => n + 1)));
      add("Other cards", span(sums.map((n) => n + 2)));
      add("KI-tty's claim holds", `${bigger} of ${items.length}`);
      add("Why reason `first-bigger` right", `${bigger} of ${items.length}`);
      add("Why reason `second-bigger` right", `${items.length - bigger} of ${items.length}`);
    }
    expect(ranges).toContain("| Value | warmup | climb |\n");
    for (const [label, values] of Object.entries(cells)) expect(ranges).toContain(`| ${label} | ${values.join(" | ")} |\n`);
  });

  it("is byte-identical for the same source, wherever it is compiled from, and one changed text changes one line", () => {
    const src = srcFrom({ [FIXTURE]: [] });
    const first = sheetOf(compile(src).out, "review-sheet");
    expect(sheetOf(compile(src).out, "review-sheet")).toBe(first);
    const out = join(tempDir(), "out");
    const cli = runCli("--src", "content/fixtures/practice", "--out", out);
    expect(cli.status).toBe(0);
    expect(sheetOf(out, "review-sheet")).toBe(first);

    const changed = fixtureSheet([['de: "Probeblase Rückblick"', 'de: "Probeblase Rückschau"']]).split("\n");
    const before = first.split("\n");
    expect(changed).toHaveLength(before.length);
    const differing = before.filter((line, i) => line !== changed[i]);
    expect(differing).toHaveLength(1);
    expect(differing[0]).toMatch(/^\| `fixture\.review-scene\.bubble` \|/);
  }, 30_000);

  it("carries no em or en dash written by the compiler (DASH)", () => {
    expect(readFileSync(join(root, "tools/content/review-sheet.ts"), "utf8")).not.toMatch(DASHES);
    const { out } = compile(good);
    const practice = compile(join(root, "content/fixtures/practice"), { allowFixtureGenerators: true });
    for (const [dir, id] of [[out, "fixture-good"], [out, "fixture-draft"], [practice.out, "review-sheet"], [practice.out, "add-choice"], [practice.out, "pairs-choice"]] as const) {
      expect(sheetOf(dir, id), id).not.toMatch(DASHES);
    }
  });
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
