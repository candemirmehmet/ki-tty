// Task 0008: the structure file without German or Turkish text, one file per language, the module
// list and the voice manifest.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readYaml } from "../../tools/content/yaml.ts";
import { compile, filesIn, fixtures, readJson } from "./helpers.ts";
import type { LanguageFile, ManifestLine } from "./helpers.ts";

const good = compile(join(fixtures, "good"));

// Every de, tr, sayDe and sayTr text of a source file.
function textsOf(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(textsOf);
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, v]) =>
    ["de", "tr", "sayDe", "sayTr"].includes(key) && typeof v === "string" ? [v] : textsOf(v),
  );
}

describe("compiled files", () => {
  it("writes structure, German, Turkish, the module list and the voice manifest", () => {
    expect(good.ok).toBe(true);
    expect(filesIn(good.out)).toEqual([
      "fixture-draft.de.json",
      "fixture-draft.structure.json",
      "fixture-draft.tr.json",
      "fixture-good.de.json",
      "fixture-good.structure.json",
      "fixture-good.tr.json",
      "modules.json",
      "review",
      "ui.de.json",
      "ui.structure.json",
      "ui.tr.json",
      "voice-manifest.json",
    ]);
    // Task 0011: one review sheet per module, inside the new folder.
    expect(filesIn(join(good.out, "review"))).toEqual(["fixture-draft.md", "fixture-good.md", "ui.md"]);
    expect(readJson(good.out, "modules.json")).toEqual({
      release: false,
      modules: [
        { id: "fixture-draft", review: "draft" },
        { id: "fixture-good", review: "approved" },
        { id: "ui", review: "approved" },
      ],
    });
  });

  it("the structure file holds no German or Turkish text, only line ids and line marks", () => {
    const source = readYaml(readFileSync(join(fixtures, "good/fixture-good.yaml"), "utf8"));
    const structure = readFileSync(join(good.out, "fixture-good.structure.json"), "utf8");
    const texts = textsOf(source);
    expect(texts.length).toBeGreaterThan(30);
    for (const text of texts) expect(structure).not.toContain(text);
    const parsed = JSON.parse(structure);
    expect(parsed.review).toBe("approved");
    const opener = parsed.entries[0];
    expect(opener.bubble).toEqual({ line: "fixture-good.opener.bubble", mood: "curious" });
    expect(opener.steps[0].lines[1]).toEqual({ line: "fixture-good.opener.steps.0.lines.1", nativeCheck: true });
    expect(parsed.entries[2].constraints).toEqual(["a != b", "op != times or a * b <= 50"]);
  });

  it("each language file maps every line id to its text and hash", () => {
    const de = readJson(good.out, "fixture-good.de.json") as LanguageFile;
    const tr = readJson(good.out, "fixture-good.tr.json") as LanguageFile;
    expect(de.module).toBe("fixture-good");
    expect(de.lang).toBe("de");
    expect(tr.lang).toBe("tr");
    expect(Object.keys(de.lines)).toEqual(Object.keys(tr.lines));
    expect(de.lines["fixture-good.swap.card"]?.text).toBe("Probekarte 3 + 4");
    expect(tr.lines["fixture-good.pairs.card"]?.text).toBe("Deneme kartı {a:acc} ve {b:dat}");
    expect(de.lines["fixture-good.swap.steps.1.options.1.reaction"]?.text).toBe("Probereaktion Grösse");
    for (const entry of Object.values(de.lines)) expect(entry.hash).toMatch(/^[0-9a-f]{16}$/);
  });

  it("the voice manifest has line id, language, spoken text after say, mood, parts and hash", () => {
    const { lines } = readJson(good.out, "voice-manifest.json") as { lines: ManifestLine[] };
    const card = lines.find((l) => l.id === "fixture-good.swap.card" && l.lang === "de");
    expect(card).toEqual({
      id: "fixture-good.swap.card",
      lang: "de",
      say: "Probekarte drei plus vier",
      mood: null,
      parts: [{ lang: "de", text: "Probekarte drei plus vier" }],
      hash: (readJson(good.out, "fixture-good.de.json") as LanguageFile).lines["fixture-good.swap.card"]?.hash,
    });
    const mixed = lines.find((l) => l.id === "fixture-good.opener.steps.0.lines.1" && l.lang === "de");
    expect(mixed?.parts).toEqual([
      { lang: "de", text: "Probeszene mit " },
      { lang: "tr", text: "elma" },
      { lang: "de", text: " gemischt" },
    ]);
    expect(lines.find((l) => l.id === "fixture-good.opener.bubble" && l.lang === "tr")?.mood).toBe("curious");
    // A practice card is a template; its numbers are spoken by plan 0004's assembly, not rendered here.
    expect(lines.some((l) => l.id === "fixture-good.pairs.card")).toBe(false);
    expect(lines.some((l) => l.id === "fixture-good.pairs.hints.0")).toBe(true);
    // Both languages of every line, and the draft module too in a normal build.
    expect(lines.filter((l) => l.lang === "de").length).toBe(lines.filter((l) => l.lang === "tr").length);
    expect(lines.some((l) => l.id.startsWith("fixture-draft."))).toBe(true);
  });
});
