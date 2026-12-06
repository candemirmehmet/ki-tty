import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { germanNumberWord } from "../../src/engine/numbers/index.ts";

const tablePath = resolve(import.meta.dirname, "../numbers/de-reference.tsv");
const tableText = readFileSync(tablePath, "utf8");

interface Row {
  n: number;
  alone: string;
  m: string;
  f: string;
}

function rows(): Row[] {
  const lines = tableText.split("\n").filter((line) => line !== "" && !line.startsWith("#"));
  const [header, ...body] = lines;
  expect(header).toBe("n\talone\tm\tf");
  return body.map((line) => {
    const cells = line.split("\t");
    expect(cells).toHaveLength(4);
    const [n, alone, m, f] = cells as [string, string, string, string];
    return { n: Number(n), alone, m, f };
  });
}

describe("the German reference table", () => {
  it("starts with a line saying it awaits one native-speaker check, with who and when fields", () => {
    const lines = tableText.split("\n");
    expect(lines[0]).toMatch(/^# AWAITS ONE NATIVE-SPEAKER CHECK/);
    expect(lines).toContain("# checked by:");
    expect(lines).toContain("# checked on:");
  });

  it("lists every number from 0 to 100 once, in order", () => {
    expect(rows().map((row) => row.n)).toEqual(Array.from({ length: 101 }, (_, i) => i));
  });

  it("uses Swiss spelling: no sharp s anywhere", () => {
    expect(tableText).not.toMatch(/[ßẞ]/);
  });
});

describe("germanNumberWord", () => {
  it.each(rows())("$n is $alone on its own, $m before a masculine or neuter noun, $f before a feminine one", (row) => {
    expect(germanNumberWord(row.n)).toBe(row.alone);
    expect(germanNumberWord(row.n, "m")).toBe(row.m);
    expect(germanNumberWord(row.n, "f")).toBe(row.f);
  });

  it("says eins on its own, ein before a masculine or neuter noun and eine before a feminine one", () => {
    expect(germanNumberWord(1)).toBe("eins");
    expect(germanNumberWord(1, "m")).toBe("ein");
    expect(germanNumberWord(1, "f")).toBe("eine");
  });

  it("keeps ein inside compounds whatever the gender", () => {
    expect(germanNumberWord(21)).toBe("einundzwanzig");
    expect(germanNumberWord(21, "f")).toBe("einundzwanzig");
  });

  it("writes dreissig with ss", () => {
    expect(germanNumberWord(30)).toBe("dreissig");
    expect(germanNumberWord(38)).toBe("achtunddreissig");
  });

  it.each([-1, 101, 2.5, Number.NaN, Number.POSITIVE_INFINITY])("refuses %s", (n) => {
    expect(() => germanNumberWord(n)).toThrow(RangeError);
  });
});
