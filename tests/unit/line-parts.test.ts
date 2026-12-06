import { describe, expect, it } from "vitest";
import { LineError, renderLine, tokenizeLine } from "../../src/engine/line/index.ts";
import type { LineErrorKind } from "../../src/engine/line/index.ts";
import type { Lang } from "../../src/schemas/story.ts";

function tokenizeError(line: string, lang: Lang): LineError {
  try {
    tokenizeLine(line, lang);
  } catch (error) {
    if (error instanceof LineError) return error;
    throw error;
  }
  throw new Error(`expected a line error for ${JSON.stringify(line)}`);
}

function expectError(line: string, lang: Lang, kind: LineErrorKind, position: number): void {
  const error = tokenizeError(line, lang);
  expect(error.kind).toBe(kind);
  expect(error.position).toBe(position);
  expect(error.line).toBe(line);
}

describe("parts", () => {
  it("a line with no braces is one part in its own language", () => {
    expect(renderLine("Hallo, ich bin KI-tty.", "de")).toEqual([{ lang: "de", text: "Hallo, ich bin KI-tty." }]);
    expect(renderLine("Merhaba, ben KI-tty.", "tr")).toEqual([{ lang: "tr", text: "Merhaba, ben KI-tty." }]);
  });

  it("{tr:...} inside a German line is a Turkish part", () => {
    expect(renderLine("KI-tty sagt Apfel, aber Oma sagt {tr:elma}.", "de")).toEqual([
      { lang: "de", text: "KI-tty sagt Apfel, aber Oma sagt " },
      { lang: "tr", text: "elma" },
      { lang: "de", text: "." },
    ]);
  });

  it("{de:...} inside a Turkish line is a German part", () => {
    expect(renderLine("Almancada {de:Apfel} deriz.", "tr")).toEqual([
      { lang: "tr", text: "Almancada " },
      { lang: "de", text: "Apfel" },
      { lang: "tr", text: " deriz." },
    ]);
  });

  it("leaves no empty part at the start or the end", () => {
    expect(renderLine("{tr:elma}", "de")).toEqual([{ lang: "tr", text: "elma" }]);
    expect(renderLine("{tr:elma} und {tr:armut}", "de")).toEqual([
      { lang: "tr", text: "elma" },
      { lang: "de", text: " und " },
      { lang: "tr", text: "armut" },
    ]);
  });

  it("an empty line has no parts", () => {
    expect(renderLine("", "de")).toEqual([]);
  });

  it("a part may hold a colon and spaces", () => {
    expect(renderLine("{tr:saat: dokuz}", "de")).toEqual([{ lang: "tr", text: "saat: dokuz" }]);
  });

  it("joins a placeholder into the text around it", () => {
    expect(renderLine("{a} Äpfel, auf Türkisch {tr:elma}", "de", { a: 3 })).toEqual([
      { lang: "de", text: "3 Äpfel, auf Türkisch " },
      { lang: "tr", text: "elma" },
    ]);
  });
});

describe("one tokenizer for parts and placeholders", () => {
  it("tells a language part from a placeholder", () => {
    expect(tokenizeLine("{a:acc} ve {de:Apfel}", "tr")).toEqual([
      { kind: "placeholder", source: "{a:acc}", name: "a", form: "acc", position: 0 },
      { kind: "text", text: " ve ", position: 7 },
      { kind: "part", lang: "de", text: "Apfel", position: 11 },
    ]);
  });

  it("reads {a} as the digits form", () => {
    expect(tokenizeLine("{a}", "de")).toEqual([
      { kind: "placeholder", source: "{a}", name: "a", form: "digits", position: 0 },
    ]);
  });
});

describe("errors", () => {
  it("an unclosed brace", () => {
    expectError("Oma sagt {tr:elma", "de", "unclosed-brace", 9);
    expectError("{a", "de", "unclosed-brace", 0);
  });

  it("a nested brace", () => {
    expectError("{tr:{de:Apfel}}", "de", "nested-brace", 4);
    expectError("{tr:{a:acc}}", "de", "nested-brace", 4);
  });

  it("a closing brace with no opening one", () => {
    expectError("elma}", "de", "unmatched-brace", 4);
  });

  it("a part in the line's own language", () => {
    expectError("Oma sagt {de:Apfel}", "de", "same-language-part", 9);
    expectError("Oma {tr:elma} der", "tr", "same-language-part", 4);
  });

  it("an empty part", () => {
    expectError("{tr:}", "de", "empty-part", 0);
    expectError("{tr: }", "de", "empty-part", 0);
  });

  it.each(["{}", "{ a }", "{3}", "{a:b:c}", "{de}", "{tr}", "{a-b}"])("not a placeholder: %s", (line) => {
    expectError(line, "de", "bad-placeholder", 0);
  });

  it("names the line and the position in its message", () => {
    expect(tokenizeError("ab {tr:elma", "de").message).toBe('unclosed brace at position 3 in "ab {tr:elma"');
  });
});
