// Task 0015: all shell text comes from the compiled `ui` module, so no German or Turkish word of that
// module is written in src/ui/. Reads content/src/ui.yaml once task 0014 writes it, the fixture until then.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { tokenizeLine } from "../../src/engine/line/index.ts";
import { UiModule } from "../../src/schemas/story.ts";
import { readYaml } from "../../tools/content/yaml.ts";

const root = resolve(import.meta.dirname, "../..");
const real = join(root, "content/src/ui.yaml");
const source = existsSync(real) ? real : join(root, "content/fixtures/ui/ui.yaml");

// Words of the real ui module that ordinary code also writes: the app's name ("KI-tty behauptet")
// and a keyword ("unter null").
const CODE_WORDS: readonly string[] = ["tty", "null"];

// Every word of three letters or more in the module's German and Turkish texts (two-letter words
// such as "im" or "de" would match ordinary code).
function uiWords(): string[] {
  const ui = UiModule.parse(readYaml(readFileSync(source, "utf8")));
  const texts = Object.values(ui.lines).flatMap((line) =>
    // Tokens, not renderLine: a ui line may hold a number placeholder (task 0028), which has no words.
    (["de", "tr"] as const).flatMap((lang) => tokenizeLine(line[lang], lang).flatMap((token) => (token.kind === "placeholder" ? [] : [token.text]))),
  );
  return [...new Set(texts.flatMap((text) => text.match(/\p{L}{3,}/gu) ?? []))].filter((word) => !CODE_WORDS.includes(word));
}

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

function hits(words: readonly string[], text: string): string[] {
  return words.filter((word) => new RegExp(`(?<![\\p{L}\\p{N}_])${word}(?![\\p{L}\\p{N}_])`, "iu").test(text));
}

describe("src/ui/", () => {
  const words = uiWords();

  it("reads the words of the ui module", () => {
    expect(words.length).toBeGreaterThanOrEqual(6);
    expect(words).toEqual(expect.arrayContaining(["Einstellungen", "Ayarlar", "Türkçe", "Deutsch"]));
  });

  it("would find a word written in code, in any case", () => {
    expect(hits(words, 'const label = "einstellungen";')).toEqual(["Einstellungen"]);
    expect(hits(words, "<b>TÜRKÇE</b>")).toEqual(["Türkçe"]);
    expect(hits(words, "const settingsLine = 1;")).toEqual([]);
  });

  it("holds no German or Turkish word of the ui module", () => {
    const found = filesUnder(join(root, "src/ui")).flatMap((file) =>
      hits(words, readFileSync(file, "utf8")).map((word) => `${relative(root, file)}: ${word}`),
    );
    expect(found).toEqual([]);
  });
});
