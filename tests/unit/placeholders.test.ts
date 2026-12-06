import { describe, expect, it } from "vitest";
import { fillPlaceholders, LineError, renderLine } from "../../src/engine/line/index.ts";
import type { LineErrorKind, PlaceholderValues } from "../../src/engine/line/index.ts";
import type { Lang } from "../../src/schemas/story.ts";

function text(line: string, lang: Lang, values: PlaceholderValues): string {
  const parts = renderLine(line, lang, values);
  expect(parts.every((part) => part.lang === lang)).toBe(true);
  return parts.map((part) => part.text).join("");
}

function renderError(line: string, lang: Lang, values: PlaceholderValues = {}): LineError {
  try {
    renderLine(line, lang, values);
  } catch (error) {
    if (error instanceof LineError) return error;
    throw error;
  }
  throw new Error(`expected a line error for ${JSON.stringify(line)}`);
}

function expectError(
  line: string,
  lang: Lang,
  values: PlaceholderValues,
  kind: LineErrorKind,
  placeholder: string,
): void {
  const error = renderError(line, lang, values);
  expect(error.kind).toBe(kind);
  expect(error.placeholder).toBe(placeholder);
  expect(error.message).toContain(placeholder);
}

describe("digits", () => {
  it("{a} writes the digits in a German and a Turkish line", () => {
    expect(text("{a} plus {b}", "de", { a: 7, b: 12 })).toBe("7 plus 12");
    expect(text("{a} artı {b}", "tr", { a: 7, b: 12 })).toBe("7 artı 12");
  });

  it("writes digits above 100 too, with no separator", () => {
    expect(text("{a}", "de", { a: 1000 })).toBe("1000");
  });
});

describe("list values of verified sets (task 0009)", () => {
  it("{cards} writes the digits of a list, joined by a comma, in both languages", () => {
    expect(text("Karten {cards}", "de", { cards: [1, 9, 12] })).toBe("Karten 1, 9, 12");
    expect(text("Kartlar {cards}", "tr", { cards: [4] })).toBe("Kartlar 4");
  });

  it.each([
    ["{cards:word.m}", "de"],
    ["{cards:acc}", "tr"],
  ] as const)("refuses %s: a list shows only as digits", (line, lang) => {
    expectError(line, lang, { cards: [1, 9] }, "not-a-number", line);
  });

  it.each([
    ["a fraction", [1, 2.5]],
    ["a negative number", [-1, 2]],
  ] as const)("refuses a list holding %s", (_label, cards) => {
    expectError("{cards}", "de", { cards }, "not-a-number", "{cards}");
  });

  it("refuses an empty list rather than showing nothing (task 0022)", () => {
    expectError("Karten {cards}", "de", { cards: [] }, "empty-list", "{cards}");
    expectError("Kartlar {cards}", "tr", { cards: [] }, "empty-list", "{cards}");
  });
});

describe("fillPlaceholders (task 0022)", () => {
  it("fills the placeholders and keeps the language parts as written", () => {
    expect(fillPlaceholders("{a} {tr:elma} und {a:word.f}", "de", { a: 1 })).toBe("1 {tr:elma} und eine");
    expect(fillPlaceholders("{b:dat} kadar", "tr", { b: 4 })).toBe("4'e kadar");
  });

  it("refuses what renderLine refuses", () => {
    expect(() => fillPlaceholders("{zz}", "de", {})).toThrow(LineError);
    expect(() => fillPlaceholders("{cards}", "de", { cards: [] })).toThrow(LineError);
  });
});

describe("German words by gender", () => {
  it("{a:word.m} is ein for one and {a:word.f} is eine", () => {
    expect(text("{a:word.m} Apfel", "de", { a: 1 })).toBe("ein Apfel");
    expect(text("{a:word.m} Buch", "de", { a: 1 })).toBe("ein Buch");
    expect(text("{a:word.f} Birne", "de", { a: 1 })).toBe("eine Birne");
  });

  it("other numbers are the plain word", () => {
    expect(text("{a:word.f} Birnen", "de", { a: 30 })).toBe("dreissig Birnen");
    expect(text("{a:word.m} Äpfel", "de", { a: 21 })).toBe("einundzwanzig Äpfel");
  });
});

describe("Turkish suffix forms", () => {
  it("{a:acc}, {a:dat}, {a:loc} and {a:abl} write the number with its suffix", () => {
    const values = { a: 7, b: 4, c: 6, d: 3 };
    expect(text("{a:acc}", "tr", values)).toBe("7'yi");
    expect(text("{b:dat}", "tr", values)).toBe("4'e");
    expect(text("{c:loc}", "tr", values)).toBe("6'da");
    expect(text("{d:abl}", "tr", values)).toBe("3'ten");
  });

  it("fills a whole card line", () => {
    expect(text("{a:acc} {b:dat} böl.", "tr", { a: 12, b: 4 })).toBe("12'yi 4'e böl.");
  });
});

describe("errors name the placeholder", () => {
  it("a German form in a Turkish line", () => {
    expectError("{a:word.m} elma", "tr", { a: 1 }, "wrong-language", "{a:word.m}");
    expectError("{a:word.f} elma", "tr", { a: 1 }, "wrong-language", "{a:word.f}");
  });

  it.each(["acc", "dat", "loc", "abl"])("a Turkish form in a German line: %s", (form) => {
    expectError(`{a:${form}} Äpfel`, "de", { a: 2 }, "wrong-language", `{a:${form}}`);
  });

  it.each(["word", "gen", "Acc", "word.n", ""])("an unknown form: {a:%s}", (form) => {
    expectError(`x {a:${form}} y`, "de", { a: 2 }, "unknown-form", `{a:${form}}`);
  });

  it("an unknown name", () => {
    expectError("{a} und {b}", "de", { a: 2 }, "unknown-name", "{b}");
    expectError("{b:acc}", "tr", { a: 2 }, "unknown-name", "{b:acc}");
  });

  it("a name inherited from Object is still unknown", () => {
    expectError("{constructor}", "de", {}, "unknown-name", "{constructor}");
    expectError("{toString}", "de", {}, "unknown-name", "{toString}");
  });

  it("a placeholder in a line given no values", () => {
    expectError("Ich habe {a} Äpfel.", "de", {}, "unknown-name", "{a}");
  });

  it.each([
    ["a fraction", 2.5],
    ["a negative number", -1],
    ["a symbol", "plus"],
    ["a truth value", true],
  ] as const)("a value that is %s", (_label, value) => {
    expectError("{a}", "de", { a: value }, "not-a-number", "{a}");
  });

  it("a word or suffix form above 100", () => {
    expectError("{a:word.m}", "de", { a: 101 }, "out-of-range", "{a:word.m}");
    expectError("{a:acc}", "tr", { a: 101 }, "out-of-range", "{a:acc}");
  });

  it("carries the position of the placeholder", () => {
    expect(renderError("Ich {a:acc}", "de", { a: 2 }).position).toBe(4);
  });
});
