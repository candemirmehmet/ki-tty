// Text form checks from the task 0011 review (owner, gate 3): nothing in child-facing text may
// point outside the app, hide characters or carry stray spaces.
import type { ContentCheck } from "../checks.ts";
import { finding, perText } from "./text.ts";

const SCHEME = /[a-z0-9+.-]/;
const EMAIL_LOCAL = /[\p{L}\p{N}._%+-]/u;
const EMAIL_DOMAIN = /[\p{L}\p{N}-]/u;
const EMAIL_END = /[\p{L}\p{N}.-]/u;

/** Every index of `needle` in `text`, in order. */
function* indexesOf(text: string, needle: string): Generator<number> {
  for (let i = text.indexOf(needle); i >= 0; i = text.indexOf(needle, i + 1)) yield i;
}

/**
 * A web or e-mail address: `scheme://` (the scheme starts with a letter), `www.`, `mailto:`, or
 * `local@domain.end`. Linear in the text: each test runs only where its marker stands, and a scan
 * back or forward stops at the first character that cannot belong, so a long run of letters is
 * read once (a backtracking pattern took 7.7 s on 80,000 letters).
 */
function hasLink(text: string): boolean {
  const lower = text.toLowerCase();
  if (lower.includes("://")) {
    for (const at of indexesOf(lower, "://")) {
      let start = at;
      while (start > 0 && SCHEME.test(lower[start - 1]!)) start -= 1;
      // The scheme starts at its first letter: skip digits and signs before it.
      while (start < at && !/[a-z]/.test(lower[start]!)) start += 1;
      if (start < at) return true;
    }
  }
  if (lower.includes("www.") && /\bwww\./.test(lower)) return true;
  if (lower.includes("mailto:") && /\bmailto:/.test(lower)) return true;
  if (text.includes("@")) {
    for (const at of indexesOf(text, "@")) {
      if (at === 0 || !EMAIL_LOCAL.test(text[at - 1]!)) continue;
      let end = at + 1;
      while (end < text.length && EMAIL_DOMAIN.test(text[end]!)) end += 1;
      if (end > at + 1 && text[end] === "." && end + 1 < text.length && EMAIL_END.test(text[end + 1]!)) return true;
    }
  }
  return false;
}
// Zero-width and direction marks (U+200B to U+200F, U+202A to U+202E, U+2066 to U+2069), plus the
// word joiner, invisible operators and the byte order mark.
const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/;

const codePoint = (char: string) => `U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`;

export const textFormChecks: readonly ContentCheck[] = [
  {
    code: "LINK",
    kind: "error",
    run: perText((t) => (hasLink(t.text) ? finding(t, `${t.field} holds a web address or an e-mail address`) : undefined)),
  },
  {
    code: "INVISIBLE_CHAR",
    kind: "error",
    run: perText((t) => {
      const char = INVISIBLE.exec(t.text)?.[0];
      return char === undefined ? undefined : finding(t, `${t.field} holds the invisible character ${codePoint(char)}`);
    }),
  },
  {
    code: "BLANK_TEXT",
    kind: "error",
    run: perText((t) => (t.text.trim() === "" ? finding(t, `${t.field} is only spaces`) : undefined)),
  },
  {
    code: "DOUBLE_SPACE",
    kind: "error",
    // A space or the no-break space U+00A0.
    run: perText((t) => (/[ \u00A0]{2,}/.test(t.text) ? finding(t, `${t.field} has two or more spaces in a row`) : undefined)),
  },
];
