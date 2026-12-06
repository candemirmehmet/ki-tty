// Renders a line into parts `{ lang, text }`: placeholders filled from a draw, language parts kept
// apart so the UI can set `lang` per part and the voice manifest can split the line.

import type { Lang } from "../../schemas/story.ts";
import { germanNumberWord } from "../numbers/de.ts";
import { MAX_WORD_NUMBER } from "../numbers/range.ts";
import { turkishNumberWithSuffix } from "../numbers/tr.ts";
import { LineError } from "./error.ts";
import { tokenizeLine } from "./tokenize.ts";
import type { LineToken } from "./tokenize.ts";

export interface LinePart {
  lang: Lang;
  text: string;
}

/**
 * A draw's values by name. Derived values may be truth values or symbols; only numbers fill text,
 * and a list from a verified set fills `{name}` as its digits.
 */
export type PlaceholderValues = Readonly<Record<string, number | string | boolean | readonly number[]>>;

type Placeholder = Extract<LineToken, { kind: "placeholder" }>;

function isWholeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function fill(line: string, token: Placeholder, values: PlaceholderValues): string {
  const { source, name, form, position } = token;
  if (!Object.hasOwn(values, name)) {
    throw new LineError("unknown-name", line, position, `unknown name in ${source}`, source);
  }
  const value = values[name];
  if (Array.isArray(value)) {
    if (value.length === 0) {
      throw new LineError("empty-list", line, position, `${source} is an empty list, which would show as nothing`, source);
    }
    if (form !== "digits" || !value.every(isWholeNumber)) {
      throw new LineError("not-a-number", line, position, `${source}: a list shows only as {name}, of whole numbers 0 or above`, source);
    }
    return value.join(", ");
  }
  if (!isWholeNumber(value)) {
    throw new LineError("not-a-number", line, position, `${source} is not a whole number 0 or above`, source);
  }
  if (form === "digits") return String(value);
  if (value > MAX_WORD_NUMBER) {
    throw new LineError("out-of-range", line, position, `${source} is above ${MAX_WORD_NUMBER}`, source);
  }
  switch (form) {
    case "word.m":
      return germanNumberWord(value, "m");
    case "word.f":
      return germanNumberWord(value, "f");
    default:
      return turkishNumberWithSuffix(value, form);
  }
}

/**
 * The parts of a line written in `lang`, in order, with neighbouring text of one language joined and
 * no empty part. A line with a placeholder needs `values`; scenario lines have none.
 */
export function renderLine(line: string, lang: Lang, values: PlaceholderValues = {}): LinePart[] {
  const parts: LinePart[] = [];
  const push = (partLang: Lang, text: string): void => {
    const last = parts.at(-1);
    if (last && last.lang === partLang) last.text += text;
    else parts.push({ lang: partLang, text });
  };
  for (const token of tokenizeLine(line, lang)) {
    if (token.kind === "part") push(token.lang, token.text);
    else if (token.kind === "text") push(lang, token.text);
    else push(lang, fill(line, token, values));
  }
  return parts;
}

/**
 * `line` with its placeholders filled and its language parts kept as written: for a text filled once
 * from values the runner never sees, such as a MULTI practice card (task 0022).
 */
export function fillPlaceholders(line: string, lang: Lang, values: PlaceholderValues): string {
  return tokenizeLine(line, lang)
    .map((token) => {
      if (token.kind === "placeholder") return fill(line, token, values);
      return token.kind === "part" ? `{${token.lang}:${token.text}}` : token.text;
    })
    .join("");
}
