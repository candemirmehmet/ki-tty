// Check 2, DASH: no em or en dash anywhere. The minus sign U+2212 and the hyphen are not dashes.
import type { ContentCheck, Finding } from "../checks.ts";
import { finding, lineTexts } from "./text.ts";

const DASHES = /[\u2013\u2014]/;

function message(text: string, where: string): string | undefined {
  const dash = DASHES.exec(text)?.[0];
  if (dash === undefined) return undefined;
  const name = dash === "\u2013" ? "an en dash (U+2013)" : "an em dash (U+2014)";
  return `${where} holds ${name}; use a comma, colon, full stop or parentheses, or the minus sign U+2212 in a calculation`;
}

function strings(value: unknown, path: readonly (string | number)[], visit: (field: string, text: string) => void): void {
  if (typeof value === "string") visit(path.join("."), value);
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, [...path, i], visit));
  else if (typeof value === "object" && value !== null) for (const [key, v] of Object.entries(value)) strings(v, [...path, key], visit);
}

export const dashCheck: ContentCheck = {
  code: "DASH",
  kind: "error",
  run(input) {
    const found: Finding[] = [];
    // A test-drawn item adds only filled lines; every other string was read with its module.
    if (input.item !== undefined) {
      for (const t of lineTexts(input.lines)) {
        const m = message(t.text, t.field);
        if (m !== undefined) found.push(finding(t, m));
      }
      return found;
    }
    for (const entry of input.module.entries) {
      strings(entry, [], (field, text) => {
        const m = message(text, field);
        if (m !== undefined) found.push({ entryId: entry.id, field, message: m });
      });
    }
    return found;
  },
};
