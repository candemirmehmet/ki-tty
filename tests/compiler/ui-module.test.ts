// Task 0015: the compiler reads the `ui` module (id ui) with its own shape and writes the same three
// files as for a story module; its lines are ui.<name>, checked like every other line.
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
    expect(filesIn(result.out)).toEqual(["modules.json", "ui.de.json", "ui.structure.json", "ui.tr.json", "voice-manifest.json"]);
    expect(readJson(result.out, "modules.json")).toEqual({ release: false, modules: [{ id: "ui", review: "draft" }] });
  });

  it("lists its lines by name in the structure file, with their marks and without text", () => {
    expect(readJson(result.out, "ui.structure.json")).toEqual({
      id: "ui",
      review: "draft",
      lines: {
        languageToggle: { line: "ui.languageToggle" },
        settings: { line: "ui.settings" },
        calmMode: { line: "ui.calmMode", nativeCheck: true },
        draft: { line: "ui.draft" },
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
    expect(bad.diagnostics.some((d) => d.kind === "note")).toBe(true);
  });

  it('refuses "[CHECK]" in a ui line', () => {
    const bad = compile(srcFrom({ "ui/ui.yaml": [['"Sakin mod"', '"Sakin mod [CHECK]"']] }));
    expect(bad.diagnostics).toContainEqual(expect.objectContaining({ code: "CHECK_MARK", field: "calmMode.tr" }));
  });

  it("refuses a number placeholder and a broken language part in a ui line", () => {
    const bad = compile(srcFrom({ "ui/ui.yaml": [['"Entwurf"', '"Entwurf {n}"'], ['"{de:Deutsch}"', '"{de:Deutsch"']] }));
    expect(bad.ok).toBe(false);
    const fields = bad.diagnostics.filter((d) => d.kind === "error").map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(["draft.de", "languageToggle.tr"]));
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
    expect(seen).toEqual(["ui.languageToggle", "ui.settings", "ui.calmMode", "ui.draft"]);
  });

  it("leaves a draft ui module out of a release build", () => {
    const release = compile(uiFixture, { release: true });
    expect(release.ok).toBe(false);
  });
});
