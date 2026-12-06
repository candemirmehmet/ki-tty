// Text form checks from the task 0011 review (owner, gate 3): nothing in child-facing text may
// point outside the app, hide characters or carry stray spaces.
import type { ContentCheck } from "../checks.ts";
import { finding, perText } from "./text.ts";

const LINKS = [/[a-z][a-z0-9+.-]*:\/\//i, /\bwww\./i, /\bmailto:/i, /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+\.[\p{L}\p{N}.-]+/u];
// Zero-width and direction marks (U+200B to U+200F, U+202A to U+202E, U+2066 to U+2069), plus the
// word joiner, invisible operators and the byte order mark.
const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/;

const codePoint = (char: string) => `U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`;

export const textFormChecks: readonly ContentCheck[] = [
  {
    code: "LINK",
    kind: "error",
    run: perText((t) => (LINKS.some((p) => p.test(t.text)) ? finding(t, `${t.field} holds a web address or an e-mail address`) : undefined)),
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
    run: perText((t) => (/[  ]{2,}/.test(t.text) ? finding(t, `${t.field} has two or more spaces in a row`) : undefined)),
  },
];
