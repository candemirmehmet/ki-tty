// Task 0015: the compiler reads the `ui` module (id ui) with its own shape and writes the same three
// files as for a story module; its lines are ui.<name>, checked like every other line.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ContentCheck } from "../../tools/content/checks.ts";
import { compile, filesIn, readJson, root, srcFrom } from "./helpers.ts";
import type { LanguageFile } from "./helpers.ts";

const uiFixture = join(root, "content/fixtures/ui");

describe("the ui module", () => {
  const result = compile(uiFixture);

  it("compiles into a structure file and one file per language", () => {
    expect(result.diagnostics).toEqual([]);
    expect(result.ok).toBe(true);
    expect(filesIn(result.out)).toEqual(["modules.json", "review", "ui.de.json", "ui.structure.json", "ui.tr.json", "voice-manifest.json"]);
    expect(readJson(result.out, "modules.json")).toEqual({ release: false, modules: [{ id: "ui", review: "draft" }] });
  });

  it("lists its lines by name in the structure file, with their marks and without text", () => {
    expect(readJson(result.out, "ui.structure.json")).toEqual({
      id: "ui",
      review: "draft",
      lines: {
        languageToggle: { line: "ui.languageToggle" },
        settings: { line: "ui.settings" },
        calmMode: { line: "ui.calmMode", nativeCheck: "tr" },
        calmLocked: { line: "ui.calmLocked", nativeCheck: "tr" },
        draft: { line: "ui.draft" },
        bubble: { line: "ui.bubble", nativeCheck: "both" },
        taskCard: { line: "ui.taskCard", nativeCheck: "both" },
      },
    });
  });

  it("writes each line's text as ui.<name> in both language files", () => {
    const de = readJson(result.out, "ui.de.json") as LanguageFile;
    const tr = readJson(result.out, "ui.tr.json") as LanguageFile;
    expect(de.module).toBe("ui");
    expect(de.lines["ui.settings"]?.text).toBe("Einstellungen");
    expect(tr.lines["ui.draft"]?.text).toBe("Taslak");
    expect(tr.lines["ui.languageToggle"]?.text).toBe("{de:Deutsch}");
    expect(Object.keys(tr.lines)).toEqual(Object.keys(de.lines));
  });

  it("reports a schema error with its field and the second-round note", () => {
    const bad = compile(srcFrom({ "ui/ui.yaml": [["settings:", "Settings:"]] }));
    expect(bad.ok).toBe(false);
    expect(bad.diagnostics.some((d) => d.kind === "error" && d.field === "lines.Settings")).toBe(true);
    const note = bad.diagnostics.find((d) => d.kind === "note");
    expect(note?.message).toMatch(/ui module did not parse/);
    expect(note?.message).not.toMatch(/entr|why/i);
  });

  it('refuses "[CHECK]" in a ui line', () => {
    const bad = compile(srcFrom({ "ui/ui.yaml": [['"Sakin mod"', '"Sakin mod [CHECK]"']] }));
    expect(bad.diagnostics).toContainEqual(expect.objectContaining({ code: "CHECK_MARK", field: "calmMode.tr" }));
  });

  it("keeps a number placeholder in a ui line for the screen to fill (task 0028)", () => {
    const filled = compile(srcFrom({ "ui/ui.yaml": [['"Entwurf"', '"Entwurf {n}"']] }));
    expect(filled.diagnostics).toEqual([]);
    expect((readJson(filled.out, "ui.de.json") as LanguageFile).lines["ui.draft"]?.text).toBe("Entwurf {n}");
  });

  it("refuses a broken language part in a ui line", () => {
    const bad = compile(srcFrom({ "ui/ui.yaml": [['"{de:Deutsch}"', '"{de:Deutsch"']] }));
    expect(bad.ok).toBe(false);
    expect(bad.diagnostics.filter((d) => d.kind === "error").map((d) => d.field)).toContain("languageToggle.tr");
  });

  it("runs the content checks over the ui lines", () => {
    const seen: string[] = [];
    const spy: ContentCheck = {
      code: "SPY",
      kind: "warning",
      run: ({ lines }) => {
        seen.push(...lines.map((l) => l.id));
        return [];
      },
    };
    compile(uiFixture, { checks: [spy] });
    expect(seen).toEqual(["ui.languageToggle", "ui.settings", "ui.calmMode", "ui.calmLocked", "ui.draft", "ui.bubble", "ui.taskCard"]);
  });

  it("leaves a draft ui module out of a release build", () => {
    const release = compile(uiFixture, { release: true });
    expect(release.ok).toBe(false);
  });

  // A release needs the approved ui module (schema.md 2.1), so its draft note differs from a story's.
  it("its review sheet says a release build stops until a draft ui module is approved", () => {
    const sheet = readFileSync(join(result.out, "review", "ui.md"), "utf8");
    const state = sheet.split("\n").filter((line) => line.startsWith("Review state:"));
    expect(state).toEqual(["Review state: **draft** (a release build stops until this module is approved)"]);
    expect(sheet).not.toContain("leaves this module out");
  });

  it("its review sheet lists every ui line with its id, both texts and its marks", () => {
    const sheet = readFileSync(join(result.out, "review", "ui.md"), "utf8");
    expect(sheet).toContain("## Interface lines\n\n| Line | Deutsch | Türkçe | Marks |\n| --- | --- | --- | --- |\n");
    const rows = sheet.split("\n").filter((line) => line.startsWith("| `ui."));
    expect(rows).toEqual([
      "| `ui.languageToggle` | {tr:Türkçe} | {de:Deutsch} |  |",
      "| `ui.settings` | Einstellungen | Ayarlar |  |",
      "| `ui.calmMode` | Ruhiger Modus | Sakin mod | **native check: Turkish** |",
      "| `ui.calmLocked` | Das hat der Computer eingeschaltet. | Bunu bilgisayar açtı. | **native check: Turkish** |",
      "| `ui.draft` | Entwurf | Taslak |  |",
      "| `ui.bubble` | Sprechblase | Konuşma balonu | **native check: German and Turkish** |",
      "| `ui.taskCard` | Aufgabe | Görev | **native check: German and Turkish** |",
    ]);
  });
});

// A release that keeps story modules but no approved ui module would ship an app with no interface.
describe("a release build and the ui module", () => {
  const story = "compiler/good/fixture-good.yaml";
  const approvedUi = ["review: draft", "review: approved"] as const;

  it("fails with a clear error when the ui module is missing", () => {
    const release = compile(srcFrom({ [story]: [] }), { release: true });
    expect(release.ok).toBe(false);
    expect(release.diagnostics).toContainEqual(expect.objectContaining({ kind: "error", message: expect.stringMatching(/ui module is missing/) }));
  });

  it("fails with a clear error when the ui module is a draft", () => {
    const release = compile(srcFrom({ [story]: [], "ui/ui.yaml": [] }), { release: true });
    expect(release.ok).toBe(false);
    expect(release.diagnostics).toContainEqual(expect.objectContaining({ kind: "error", message: expect.stringMatching(/ui module is a draft/) }));
  });

  it("passes with an approved ui module, and a normal build needs no ui module", () => {
    const release = compile(srcFrom({ [story]: [], "ui/ui.yaml": [approvedUi] }), { release: true });
    expect(release.diagnostics.filter((d) => d.kind === "error")).toEqual([]);
    expect(readJson(release.out, "modules.json")).toMatchObject({ modules: [{ id: "fixture-good" }, { id: "ui" }] });
    const sheet = readFileSync(join(release.out, "review", "ui.md"), "utf8");
    expect(sheet.split("\n").filter((line) => line.startsWith("Review state:"))).toEqual(["Review state: **approved**"]);
    expect(compile(srcFrom({ [story]: [] })).ok).toBe(true);
  });
});
