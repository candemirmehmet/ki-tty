// Check 2, DASH: no em or en dash anywhere. The minus sign U+2212 and the hyphen are not dashes.
import type { ContentCheck, Finding } from "../checks.ts";
import { finding, lineTexts, TEXT_FIELDS } from "./text.ts";

const DASHES = /[\u2013\u2014]/;

function message(text: string, where: string): string | undefined {
  const dash = DASHES.exec(text)?.[0];
  if (dash === undefined) return undefined;
  const name = dash === "\u2013" ? "an en dash (U+2013)" : "an em dash (U+2014)";
  return `${where} holds ${name}; use a comma, colon, full stop or parentheses, or the minus sign U+2212 in a calculation`;
}

const LINE_KEYS: readonly string[] = TEXT_FIELDS.map(([key]) => key);

/** Every string under `value`, leaving out the texts of the lines at `lineFields`, read as lines. */
function strings(
  value: unknown,
  path: readonly (string | number)[],
  lineFields: ReadonlySet<string>,
  visit: (field: string, text: string) => void,
): void {
  if (typeof value === "string") visit(path.join("."), value);
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, [...path, i], lineFields, visit));
  else if (typeof value === "object" && value !== null) {
    const isLine = lineFields.has(path.join("."));
    for (const [key, v] of Object.entries(value)) if (!(isLine && LINE_KEYS.includes(key))) strings(v, [...path, key], lineFields, visit);
  }
}

export const dashCheck: ContentCheck = {
  code: "DASH",
  kind: "error",
  run(input) {
    const found: Finding[] = [];
    // The lines always: the interface path of task 0015 hands its lines over with no entries.
    for (const t of lineTexts(input.lines)) {
      const m = message(t.text, t.field);
      if (m !== undefined) found.push(finding(t, m));
    }
    // A test-drawn item adds only filled lines; every other string was read with its module.
    if (input.item !== undefined) return found;
    for (const entry of input.module.entries) {
      const lineFields = new Set(input.lines.filter((l) => l.entryId === entry.id).map((l) => l.field));
      strings(entry, [], lineFields, (field, text) => {
        const m = message(text, field);
        if (m !== undefined) found.push({ entryId: entry.id, field, message: m });
      });
    }
    return found;
  },
};
