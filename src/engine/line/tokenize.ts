// One tokenizer for everything in braces: language parts ({tr:elma} in a German line) and number
// placeholders ({a}, {a:word.m}, {a:acc}). They cannot collide because the schema refuses `de` and
// `tr` as parameter names (task 0002).

import type { Lang } from "../../schemas/story.ts";
import { LineError } from "./error.ts";

export const GERMAN_FORMS = ["word.m", "word.f"] as const;
export const TURKISH_FORMS = ["acc", "dat", "loc", "abl"] as const;
/** Each text of a Line, with the language it is written in. */
export const LINE_TEXTS = [["de", "de"], ["tr", "tr"], ["sayDe", "de"], ["sayTr", "tr"]] as const;

export type PlaceholderForm = "digits" | (typeof GERMAN_FORMS)[number] | (typeof TURKISH_FORMS)[number];

export type LineToken =
  | { kind: "text"; text: string; position: number }
  | { kind: "part"; lang: Lang; text: string; position: number }
  | { kind: "placeholder"; source: string; name: string; form: PlaceholderForm; position: number };

const PART = /^(de|tr):([\s\S]*)$/;
// A form never holds a colon, so `{a:b:c}` is not a placeholder at all.
const PLACEHOLDER = /^([A-Za-z_][A-Za-z0-9_]*)(?::([^:]*))?$/;

function formOf(form: string | undefined, lang: Lang): PlaceholderForm | "unknown" | "wrong-language" {
  if (form === undefined) return "digits";
  const german = (GERMAN_FORMS as readonly string[]).includes(form);
  const turkish = (TURKISH_FORMS as readonly string[]).includes(form);
  if (!german && !turkish) return "unknown";
  if ((german && lang !== "de") || (turkish && lang !== "tr")) return "wrong-language";
  return form as PlaceholderForm;
}

function classify(line: string, lang: Lang, position: number, source: string): LineToken {
  const inner = source.slice(1, -1);

  const part = PART.exec(inner);
  if (part) {
    const partLang = part[1] as Lang;
    const text = part[2]!;
    if (partLang === lang) {
      throw new LineError("same-language-part", line, position, `${source} is a part in the line's own language`);
    }
    if (text.trim() === "") throw new LineError("empty-part", line, position, `${source} is an empty part`);
    return { kind: "part", lang: partLang, text, position };
  }

  const placeholder = PLACEHOLDER.exec(inner);
  if (!placeholder || placeholder[1] === "de" || placeholder[1] === "tr") {
    throw new LineError(
      "bad-placeholder",
      line,
      position,
      `${source} is neither a placeholder ({name} or {name:form}) nor a part ({de:...} or {tr:...})`,
      source,
    );
  }
  const name = placeholder[1]!;
  const form = formOf(placeholder[2], lang);
  if (form === "unknown") {
    throw new LineError("unknown-form", line, position, `unknown form in ${source}`, source);
  }
  if (form === "wrong-language") {
    const other = lang === "de" ? "Turkish" : "German";
    throw new LineError("wrong-language", line, position, `${source} is a ${other} form`, source);
  }
  return { kind: "placeholder", source, name, form, position };
}

/** Splits a line written in `lang` into text, language parts and placeholders. Throws a LineError. */
export function tokenizeLine(line: string, lang: Lang): LineToken[] {
  const tokens: LineToken[] = [];
  let textStart = 0;
  let i = 0;
  while (i < line.length) {
    const char = line[i];
    if (char === "}") throw new LineError("unmatched-brace", line, i, "closing brace without an opening one");
    if (char !== "{") {
      i += 1;
      continue;
    }
    if (i > textStart) tokens.push({ kind: "text", text: line.slice(textStart, i), position: textStart });
    let close = i + 1;
    while (close < line.length && line[close] !== "}") {
      if (line[close] === "{") throw new LineError("nested-brace", line, close, "brace inside braces");
      close += 1;
    }
    if (close === line.length) throw new LineError("unclosed-brace", line, i, "unclosed brace");
    tokens.push(classify(line, lang, i, line.slice(i, close + 1)));
    i = close + 1;
    textStart = i;
  }
  if (line.length > textStart) tokens.push({ kind: "text", text: line.slice(textStart), position: textStart });
  return tokens;
}
