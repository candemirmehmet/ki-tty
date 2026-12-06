// Task 0008: reading YAML 1.2, validating with the one schema and the expression parser, and
// reporting every error with file, entry id, field path and a plain message.
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { formatDiagnostic } from "../../tools/content/compiler.ts";
import { Module } from "../../src/schemas/story.ts";
import { readYaml, readYamlFile } from "../../tools/content/yaml.ts";
import { compile, fixtures, readJson, root, runCli, srcWith, tempDir } from "./helpers.ts";
import type { LanguageFile } from "./helpers.ts";

function errorsOf(result: ReturnType<typeof compile>) {
  return result.diagnostics.filter((d) => d.kind === "error");
}

describe("YAML 1.2", () => {
  it("keeps no, yes, on and off as strings (ADR-0021)", () => {
    expect(readYaml("a: no\nb: yes\nc: on\nd: off\ne: true\n")).toEqual({ a: "no", b: "yes", c: "on", d: "off", e: true });
    const result = compile(srcWith("cases/yaml-words.yaml"));
    expect(errorsOf(result)).toEqual([]);
    const de = readJson(result.out, "yaml-words.de.json") as LanguageFile;
    const tr = readJson(result.out, "yaml-words.tr.json") as LanguageFile;
    expect(de.lines["yaml-words.opener.steps.0.lines.0"]?.text).toBe("no");
    expect(tr.lines["yaml-words.opener.steps.0.lines.0"]?.text).toBe("yes");
    expect(de.lines["yaml-words.opener.steps.0.lines.1"]?.text).toBe("off");
    expect(tr.lines["yaml-words.opener.steps.0.lines.1"]?.text).toBe("on");
  });

  it("reports a YAML syntax error and a duplicate key with the file and line", () => {
    const dir = srcWith();
    writeFileSync(join(dir, "broken.yaml"), "id: broken\nreview: [draft\n");
    writeFileSync(join(dir, "twice.yaml"), "id: twice\nid: twice\nreview: draft\nentries: []\n");
    const errors = errorsOf(compile(dir));
    expect(errors.map((e) => e.file.split("/").pop()).sort()).toEqual(["broken.yaml", "twice.yaml"]);
    for (const error of errors) expect(error.field).toMatch(/^line \d+, column \d+$/);
  });
});

describe("schema errors", () => {
  it("name file, entry id, field path and a plain message, with a note on a second round", () => {
    const result = compile(join(fixtures, "bad"));
    expect(result.ok).toBe(false);
    const errors = errorsOf(result);
    const level = errors.find((e) => e.field === "level");
    expect(level).toMatchObject({ entryId: "fixture-bad.task" });
    expect(level?.file).toMatch(/fixture-bad\.yaml$/);
    expect(level?.message).toMatch(/warmup/);
    const typo = errors.find((e) => e.field === "steps.0");
    expect(typo?.message).toMatch(/kittywrong/);
    const printed = formatDiagnostic(level!);
    expect(printed).toMatch(/^error in .*fixture-bad\.yaml, entry fixture-bad\.task, field level: /);
    expect(result.diagnostics.some((d) => /second round/.test(d.message))).toBe(true);
    expect(existsSync(result.out)).toBe(false);
  });

  it("whenever a module fails to parse, the note names the checks that did not run", () => {
    const result = compile(srcWith("cases/refine-only.yaml"));
    const errors = errorsOf(result);
    // Only the refinement is reported; the broken constraint "a !=" waits for the second round.
    expect(errors.map((e) => [e.entryId, e.field])).toEqual([["refine-only.task", "card"]]);
    const notes = result.diagnostics.filter((d) => d.kind === "note");
    expect(notes).toHaveLength(1);
    for (const skipped of ["duplicate", "expressions", "[CHECK]", "placeholders", "content checks"]) {
      expect(notes[0]?.message).toContain(skipped);
    }
    expect(formatDiagnostic(notes[0]!)).toMatch(/^note in .*refine-only\.yaml: /);
  });

  it("a valid scenario passes as a Task once its kind is stripped", () => {
    const result = compile(srcWith("good/fixture-good.yaml"));
    expect(errorsOf(result)).toEqual([]);
  });

  it("a module id must be its file name, and an entry id a safe name", () => {
    expect(errorsOf(compile(srcWith("cases/module-name.yaml")))[0]?.message).toMatch(/other-name.*module-name\.yaml/);
    const entry = errorsOf(compile(srcWith("cases/entry-id.yaml")))[0];
    expect(entry).toMatchObject({ entryId: "entry id/one", field: "id" });
  });

  it("duplicate entry ids and duplicate why option ids are errors with their path", () => {
    const errors = errorsOf(compile(srcWith("cases/duplicate-ids.yaml")));
    expect(errors.map((e) => [e.entryId, e.field])).toEqual([
      ["duplicate-ids.same", "id"],
      ["duplicate-ids.why", "steps.0.options.1.id"],
    ]);
    expect(errors[0]?.message).toMatch(/entries\.0/);
  });

  it("a placeholder in a scenario line and a broken brace are errors naming the line", () => {
    const errors = errorsOf(compile(srcWith("cases/scenario-placeholder.yaml")));
    expect(errors.map((e) => e.field).sort()).toEqual(["steps.0.lines.0.de", "steps.0.lines.0.tr"]);
    expect(errors.find((e) => e.field?.endsWith(".de"))?.message).toMatch(/\{a\}/);
  });
});

describe("expressions", () => {
  it("a syntax error in a constraint or a NUM consistentWith names its field", () => {
    const errors = errorsOf(compile(srcWith("cases/expr-syntax.yaml")));
    expect(errors.map((e) => [e.entryId, e.field])).toEqual([
      ["expr-syntax.gen", "constraints.0"],
      ["expr-syntax.num", "steps.0.check.consistentWith"],
    ]);
  });

  it("finds unknown names on a side no draw reaches, in constraints and slips", () => {
    const errors = errorsOf(compile(srcWith("cases/expr-names.yaml")));
    expect(errors.map((e) => e.field)).toEqual(["constraints.0", "slips.0.answer"]);
    expect(errors[0]?.message).toMatch(/Unknown name "c"/);
    expect(errors[1]?.message).toMatch(/Unknown name "q"/);
  });

  it("finds type mistakes on both sides of and and or, and a constraint that is a number", () => {
    const errors = errorsOf(compile(srcWith("cases/expr-types.yaml")));
    expect(errors.map((e) => e.field)).toEqual(["constraints.0", "constraints.1", "derive.same"]);
    expect(errors[1]?.message).toMatch(/yes or no/);
  });

  it("an item's answer, slips and distractors are numbers, its claim and why reasons yes or no (task 0009)", () => {
    const errors = errorsOf(compile(srcWith("cases/item-types.yaml")));
    expect(errors.map((e) => e.field)).toEqual(["answer", "slips.0.answer", "distractors.1", "claim.holds", "why.options.1.correct"]);
    expect(errors[0]?.message).toMatch(/"big" is yes or no; it must be a number/);
    expect(errors[3]?.message).toMatch(/"a \+ 1" is a number; it must be yes or no/);
  });

  it("a parameter or derived value named like a symbol of the same module is an error", () => {
    const errors = errorsOf(compile(srcWith("cases/expr-symbol-param.yaml")));
    expect(errors.map((e) => [e.entryId, e.field])).toEqual([
      ["expr-symbol-param.named", "params.plus"],
      ["expr-symbol-param.named", "derive.minus"],
    ]);
  });
});

// Each case starts Node processes; under a loaded machine that outlasts the 5 s default.
describe("npm run content", { timeout: 30_000 }, () => {
  it("exits 0 with no source files and with the good fixtures, non-zero with the bad ones", () => {
    const empty = srcWith();
    expect(runCli("--src", empty, "--out", join(tempDir(), "out")).status).toBe(0);
    expect(runCli("--src", "content/fixtures/compiler/good", "--out", join(tempDir(), "out")).status).toBe(0);
    const bad = runCli("--src", "content/fixtures/compiler/bad", "--out", join(tempDir(), "out"));
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toMatch(/error in .*fixture-bad\.yaml, entry fixture-bad\.task, field level: /);
  });

  it("refuses an unknown option", () => {
    const result = runCli("--srcdir", "x");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/--srcdir/);
  });
});

describe("module fixtures of task 0004", () => {
  it("are YAML now, read by the same reader; verified sets stay JSON", () => {
    const practice = readdirSync(join(root, "content/fixtures/practice"));
    expect(practice.length).toBeGreaterThan(0);
    expect(practice.filter((f) => !f.endsWith(".yaml"))).toEqual([]);
    const sets = readdirSync(join(root, "content/fixtures/sets"));
    expect(sets.length).toBeGreaterThan(0);
    expect(sets.filter((f) => !f.endsWith(".json"))).toEqual([]);
    expect(existsSync(join(root, "content/fixtures/draw/draw-good.yaml"))).toBe(true);
  });

  it("draw-only fixtures sit in content/fixtures/draw/ with module ids equal to their file names (task 0010)", () => {
    const draw = readdirSync(join(root, "content/fixtures/draw")).sort();
    expect(draw).toEqual(["draw-fraction.yaml", "draw-good.yaml", "draw-unmeetable.yaml"]);
    for (const file of draw) {
      expect(Module.parse(readYamlFile(join(root, "content/fixtures/draw", file))).id).toBe(file.replace(/\.yaml$/, ""));
    }
  });

  it("content/fixtures/practice/ holds only playable entries and compiles (task 0010)", () => {
    const result = runCli("--src", "content/fixtures/practice", "--out", join(tempDir(), "out"));
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
  }, 30_000);
});
