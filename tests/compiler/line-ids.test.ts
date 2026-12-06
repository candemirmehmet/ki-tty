// Task 0008: every line's id is its entry id plus field path, and its hash per language follows the
// spoken text only, so editing one line changes only that line's hash.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lineHash, VOICE_SETTINGS_VERSION } from "../../tools/content/compiler.ts";
import { compile, readJson, srcWith } from "./helpers.ts";
import type { LanguageFile } from "./helpers.ts";

function hashes(out: string, lang: "de" | "tr"): Record<string, string> {
  const file = readJson(out, `fixture-good.${lang}.json`) as LanguageFile;
  return Object.fromEntries(Object.entries(file.lines).map(([id, line]) => [id, line.hash]));
}

function changed(before: Record<string, string>, after: Record<string, string>): string[] {
  expect(Object.keys(after)).toEqual(Object.keys(before));
  return Object.keys(before).filter((id) => before[id] !== after[id]);
}

function compileEdited(edit: (text: string) => string) {
  const src = srcWith("good/fixture-good.yaml");
  const file = join(src, "fixture-good.yaml");
  const original = readFileSync(file, "utf8");
  const edited = edit(original);
  expect(edited).not.toBe(original);
  writeFileSync(file, edited);
  const result = compile(src);
  expect(result.ok).toBe(true);
  return result.out;
}

const base = compile(srcWith("good/fixture-good.yaml"));

describe("line ids", () => {
  it("are the entry id plus the field path", () => {
    expect(Object.keys(hashes(base.out, "de"))).toEqual(
      expect.arrayContaining([
        "fixture-good.opener.bubble",
        "fixture-good.opener.channels.0.prompt",
        "fixture-good.opener.steps.0.lines.0",
        "fixture-good.swap.card",
        "fixture-good.swap.hints.1",
        "fixture-good.swap.steps.0.options.0.text",
        "fixture-good.swap.steps.1.options.1.reaction",
        "fixture-good.pairs.slips.0.reaction",
      ]),
    );
  });

  it("are the same on every compile", () => {
    expect(hashes(compile(srcWith("good/fixture-good.yaml")).out, "de")).toEqual(hashes(base.out, "de"));
  });

  it("must be unique across modules", () => {
    const result = compile(srcWith("cases/dup-line-a.yaml", "cases/dup-line-b.yaml"));
    expect(result.ok).toBe(false);
    const error = result.diagnostics.find((d) => d.kind === "error");
    expect(error?.message).toMatch(/shared\.opener\.bubble.*dup-line-a\.yaml/);
  });

  it("two entries of one module whose ids and paths meet get a message about this module", () => {
    const result = compile(srcWith("cases/line-collision.yaml"));
    const errors = result.diagnostics.filter((d) => d.kind === "error");
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ entryId: "line-collision.t.steps.0", field: "bubble" });
    expect(errors[0]?.message).toMatch(/line-collision\.t\.steps\.0\.bubble.*entry line-collision\.t, field steps\.0\.bubble/);
    expect(errors[0]?.message).not.toMatch(/across modules|line-collision\.yaml/);
  });
});

describe("hashes", () => {
  it("cover the spoken text, the mood and the voice settings version (ADR-0024)", () => {
    expect(VOICE_SETTINGS_VERSION).toMatch(/^chatterbox-/);
    const reference = lineHash("Hallo", "happy");
    expect(lineHash("Hallo", "happy")).toBe(reference);
    expect(lineHash("Hallo", "sleepy")).not.toBe(reference);
    expect(lineHash("Hallo", undefined)).not.toBe(reference);
    expect(lineHash("Hallo", "happy", `${VOICE_SETTINGS_VERSION}-next`)).not.toBe(reference);
    expect(lineHash("Hallo!", "happy")).not.toBe(reference);
  });

  it("the compiled hash is lineHash of the spoken text and mood", () => {
    const de = readJson(base.out, "fixture-good.de.json") as LanguageFile;
    expect(de.lines["fixture-good.swap.card"]?.hash).toBe(lineHash("Probekarte drei plus vier", undefined));
    expect(de.lines["fixture-good.opener.bubble"]?.hash).toBe(lineHash("Probeblase Eröffnung", "curious"));
  });

  it("changing one line's mood changes only that line's hash, in both languages", () => {
    const out = compileEdited((t) => t.replace('tr: "Deneme sahne satırı bir", mood: happy', 'tr: "Deneme sahne satırı bir", mood: sleepy'));
    expect(changed(hashes(base.out, "de"), hashes(out, "de"))).toEqual(["fixture-good.opener.steps.0.lines.0"]);
    expect(changed(hashes(base.out, "tr"), hashes(out, "tr"))).toEqual(["fixture-good.opener.steps.0.lines.0"]);
  });

  it("editing one line's text changes only that line's hash, in that language", () => {
    const out = compileEdited((t) => t.replace("Probeszene Zeile eins", "Probeszene Zeile EINS"));
    expect(changed(hashes(base.out, "de"), hashes(out, "de"))).toEqual(["fixture-good.opener.steps.0.lines.0"]);
    expect(changed(hashes(base.out, "tr"), hashes(out, "tr"))).toEqual([]);
  });

  it("follow sayDe when present: editing the shown text alone keeps the hash, editing sayDe changes it", () => {
    const shown = compileEdited((t) => t.replace('de: "Probekarte 3 + 4"', 'de: "Probekarte 3 plus 4"'));
    expect(changed(hashes(base.out, "de"), hashes(shown, "de"))).toEqual([]);
    const spoken = compileEdited((t) => t.replace("Probekarte drei plus vier", "Probekarte vier plus drei"));
    expect(changed(hashes(base.out, "de"), hashes(spoken, "de"))).toEqual(["fixture-good.swap.card"]);
  });
});
