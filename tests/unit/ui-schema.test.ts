// Task 0015: the `ui` module's own shape (shared interface lines keyed by name), beside the story
// module shape, which is strict and has no place for them.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { Module, UI_MODULE_ID, UiModule } from "../../src/schemas/story.ts";
import { readYaml } from "../../tools/content/yaml.ts";

const root = resolve(import.meta.dirname, "../..");
const fixture = readYaml(readFileSync(join(root, "content/fixtures/ui/ui.yaml"), "utf8"));
const line = { de: "Wort", tr: "Kelime" };

function paths(result: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }): string[] {
  expect(result.success, "expected the parse to fail").toBe(false);
  return (result.error?.issues ?? []).map((issue) => issue.path.map(String).join("."));
}

describe("UiModule", () => {
  it("accepts the fixture ui module, a draft", () => {
    const parsed = UiModule.parse(fixture);
    expect(parsed.id).toBe(UI_MODULE_ID);
    expect(parsed.review).toBe("draft");
    expect(Object.keys(parsed.lines)).toEqual(["languageToggle", "settings", "calmMode", "calmLocked", "draft", "bubble", "taskCard"]);
  });

  it("is not a story module, and a story module is not a ui module", () => {
    expect(Module.safeParse(fixture).success).toBe(false);
    expect(UiModule.safeParse({ id: "ui", review: "draft", entries: [] }).success).toBe(false);
  });

  it("rejects unknown keys at the top and in a line", () => {
    expect(paths(UiModule.safeParse({ id: "ui", review: "draft", lines: { a: line }, extra: 1 }))).toContain("");
    expect(paths(UiModule.safeParse({ id: "ui", review: "draft", lines: { a: { ...line, colour: "red" } } }))).toContain(
      "lines.a",
    );
  });

  it("has the id ui, a review state and at least one line", () => {
    expect(paths(UiModule.safeParse({ id: "m1", review: "draft", lines: { a: line } }))).toContain("id");
    expect(paths(UiModule.safeParse({ id: "ui", review: "done", lines: { a: line } }))).toContain("review");
    expect(paths(UiModule.safeParse({ id: "ui", review: "draft", lines: {} }))).toContain("lines");
  });

  it.each(["Settings", "calm-mode", "calm.mode", "1st", "", "a b"])("rejects the line name %j", (name) => {
    expect(UiModule.safeParse({ id: "ui", review: "draft", lines: { [name]: line } }).success).toBe(false);
  });

  it.each(["constructor", "prototype"])("rejects %s as a line name", (name) => {
    expect(UiModule.safeParse({ id: "ui", review: "draft", lines: { [name]: line } }).success).toBe(false);
  });

  it("rejects __proto__ as a line name, which an ordinary record would drop without an error", () => {
    const raw: unknown = JSON.parse('{"id":"ui","review":"draft","lines":{"a":{"de":"x","tr":"y"},"__proto__":{"de":"x","tr":"y"}}}');
    expect(paths(UiModule.safeParse(raw))).toContain("lines.__proto__");
  });
});
