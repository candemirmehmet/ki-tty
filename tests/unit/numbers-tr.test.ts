import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  TURKISH_CASES,
  turkishNumberWithSuffix,
  turkishNumberWord,
  turkishSuffixAfter,
} from "../../src/engine/numbers/index.ts";
import type { TurkishCase } from "../../src/engine/numbers/index.ts";

const tablePath = resolve(import.meta.dirname, "../numbers/tr-reference.tsv");
const tableText = readFileSync(tablePath, "utf8");

interface Row {
  n: number;
  word: string;
  forms: Record<TurkishCase, string>;
}

function rows(): Row[] {
  const lines = tableText.split("\n").filter((line) => line !== "" && !line.startsWith("#"));
  const [header, ...body] = lines;
  expect(header).toBe("n\tword\tacc\tdat\tloc\tabl");
  return body.map((line) => {
    const cells = line.split("\t");
    expect(cells).toHaveLength(6);
    const [n, word, acc, dat, loc, abl] = cells as [string, string, string, string, string, string];
    return { n: Number(n), word, forms: { acc, dat, loc, abl } };
  });
}

const cells = rows().flatMap((row) =>
  TURKISH_CASES.map((grammaticalCase) => ({
    n: row.n,
    word: row.word,
    grammaticalCase,
    expected: row.forms[grammaticalCase],
  })),
);

describe("the Turkish reference table", () => {
  it("starts with a line saying it awaits one native-speaker check, with who and when fields", () => {
    const lines = tableText.split("\n");
    expect(lines[0]).toMatch(/^# AWAITS ONE NATIVE-SPEAKER CHECK/);
    expect(lines).toContain("# checked by:");
    expect(lines).toContain("# checked on:");
  });

  it("lists every number from 0 to 100 once, in order", () => {
    expect(rows().map((row) => row.n)).toEqual(Array.from({ length: 101 }, (_, i) => i));
  });

  it("has 404 suffix forms: 101 numbers times four cases", () => {
    expect(cells).toHaveLength(404);
  });
});

describe("turkishNumberWord", () => {
  it.each(rows())("$n is $word", (row) => {
    expect(turkishNumberWord(row.n)).toBe(row.word);
  });

  it("uses the full Turkish alphabet", () => {
    expect(turkishNumberWord(0)).toBe("sıfır");
    expect(turkishNumberWord(3)).toBe("üç");
    expect(turkishNumberWord(4)).toBe("dört");
    expect(turkishNumberWord(5)).toBe("beş");
    expect(turkishNumberWord(64)).toBe("altmış dört");
  });

  it.each([-1, 101, 2.5, Number.NaN])("refuses %s", (n) => {
    expect(() => turkishNumberWord(n)).toThrow(RangeError);
  });
});

describe("turkishNumberWithSuffix", () => {
  it.each(cells)("$n ($word), $grammaticalCase: $expected", ({ n, grammaticalCase, expected }) => {
    expect(turkishNumberWithSuffix(n, grammaticalCase)).toBe(expected);
  });

  it("matches the examples of the plan: 7'yi, 4'e, 4'ü, 6'ya, 3'ten", () => {
    expect(turkishNumberWithSuffix(7, "acc")).toBe("7'yi");
    expect(turkishNumberWithSuffix(4, "dat")).toBe("4'e");
    expect(turkishNumberWithSuffix(4, "acc")).toBe("4'ü");
    expect(turkishNumberWithSuffix(6, "dat")).toBe("6'ya");
    expect(turkishNumberWithSuffix(3, "abl")).toBe("3'ten");
  });

  it.each([-1, 101, 2.5])("refuses %s", (n) => {
    expect(() => turkishNumberWithSuffix(n, "acc")).toThrow(RangeError);
  });
});

describe("turkishSuffixAfter, the rule by last vowel and last sound", () => {
  it.each([
    ["kırk", "acc", "ı"],
    ["kırk", "loc", "ta"],
    ["yüz", "acc", "ü"],
    ["yüz", "loc", "de"],
    ["dokuz", "acc", "u"],
    ["altı", "acc", "yı"],
    ["elli", "dat", "ye"],
    ["beş", "abl", "ten"],
    ["altmış", "abl", "tan"],
    ["seksen", "abl", "den"],
  ] as const)("after %s, %s is %s", (word, grammaticalCase, suffix) => {
    expect(turkishSuffixAfter(word, grammaticalCase)).toBe(suffix);
  });

  it("uses only the last word of a compound", () => {
    expect(turkishSuffixAfter("kırk dört", "acc")).toBe("ü");
  });
});
