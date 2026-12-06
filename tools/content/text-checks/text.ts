// Shared by the text checks (schema.md section 6): the texts of a line, split by language, and
// whole-word matching. Content is data: words are compared as strings and kept in arrays and Sets,
// never used as object keys.
import { LineError, tokenizeLine } from "../../../src/engine/line/index.ts";
import type { Lang, Line } from "../../../src/schemas/story.ts";
import type { CheckInput, Finding, SourceLine } from "../checks.ts";

export const TEXT_FIELDS = [["de", "de"], ["sayDe", "de"], ["tr", "tr"], ["sayTr", "tr"]] as const;
export const SAY = { de: "sayDe", tr: "sayTr" } as const;
const LOCALE = { de: "de-CH", tr: "tr-TR" } as const;

export interface LineText {
  readonly source: SourceLine;
  readonly key: keyof Line;
  readonly lang: Lang;
  readonly text: string;
  /** The finding's field: the line's field plus the key, as the compiler names it. */
  readonly field: string;
}

export function lineTexts(lines: readonly SourceLine[]): LineText[] {
  return lines.flatMap((source) =>
    TEXT_FIELDS.flatMap(([key, lang]) => {
      const text = source.line[key];
      return text === undefined ? [] : [{ source, key, lang, text, field: `${source.field}.${key}` }];
    }),
  );
}

/**
 * A function remembered by its key. The 1,000 test-drawn items of a band repeat most of their
 * texts, so a check reads each text once; the store is emptied when it grows large.
 */
export function memo<V>(compute: (key: string) => V, limit = 50_000): (key: string) => V {
  const store = new Map<string, V>();
  return (key) => {
    if (store.has(key)) return store.get(key)!;
    if (store.size >= limit) store.clear();
    const value = compute(key);
    store.set(key, value);
    return value;
  };
}

/** A memo key for a text: its language, a NUL, the text. */
export const textKey = (t: { readonly lang: Lang; readonly text: string }) => `${t.lang}\u0000${t.text}`;

/** The words of each language part of the text of a `textKey`, lower-cased by that part's rules. */
export const partWords = memo((key) => {
  const lang = key.slice(0, 2) as Lang;
  return segments(key.slice(3), lang).map((s) => ({ lang: s.lang, words: wordsOf(s.text, s.lang) }));
});

export function finding(t: LineText, message: string, kind?: Finding["kind"]): Finding {
  return { entryId: t.source.entryId, field: t.field, message, ...(kind === undefined ? {} : { kind }) };
}

/** A check over each text of each line, at most one finding per text. */
export function perText(scan: (t: LineText, input: CheckInput) => Finding | undefined): (input: CheckInput) => Finding[] {
  return (input) => lineTexts(input.lines).flatMap((t) => scan(t, input) ?? []);
}

export interface Segment {
  readonly lang: Lang;
  readonly text: string;
}

/**
 * A text split into its language parts ({tr:...} in a German line). A placeholder becomes "#", a
 * boundary that reads as a number. A line the tokenizer refuses is already an error; it is then
 * read whole, in its own language.
 */
export function segments(text: string, lang: Lang): Segment[] {
  try {
    return tokenizeLine(text, lang).map((token) =>
      token.kind === "part" ? { lang: token.lang, text: token.text } : { lang, text: token.kind === "text" ? token.text : "#" },
    );
  } catch (error) {
    if (!(error instanceof LineError)) throw error;
    return [{ lang, text }];
  }
}

export function wordsOf(text: string, lang: Lang): string[] {
  return text.toLocaleLowerCase(LOCALE[lang]).match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
}

/**
 * exact: the whole word. de-inflected: the word with a German ending (Tanten, Omas). stem: the word
 * with any Turkish suffix (ablası, teyzem).
 */
export type Match = "exact" | "de-inflected" | "stem";
const DE_ENDINGS = ["", "s", "n", "e", "en", "es"];

export interface Term {
  readonly lang: Lang;
  /** As written, for messages. */
  readonly text: string;
  readonly words: readonly string[];
}

export function term(lang: Lang, text: string): Term {
  return { lang, text, words: wordsOf(text, lang) };
}

function wordMatches(word: string, want: string, match: Match): boolean {
  if (match === "stem") return word.startsWith(want);
  if (match === "de-inflected") return DE_ENDINGS.some((ending) => word === want + ending);
  return word === want;
}

/** The start index of every place the term's words follow each other in `words`. */
export function findTerm(words: readonly string[], t: Term, match: Match): number[] {
  const starts: number[] = [];
  if (t.words.length === 0) return starts;
  for (let i = 0; i + t.words.length <= words.length; i++) {
    if (t.words.every((want, j) => wordMatches(words[i + j]!, want, match))) starts.push(i);
  }
  return starts;
}

/**
 * The terms found in one segment's words, leaving out any place covered by an allowed phrase
 * (an exception of schema.md section 6.1).
 */
export function termsIn<T extends Term>(words: readonly string[], terms: readonly T[], allowed: readonly Term[], match: Match): T[] {
  if (match === "exact") {
    const present = new Set(words);
    terms = terms.filter((t) => t.words.every((w) => present.has(w)));
    if (terms.length === 0) return [];
  }
  const covered = new Set<number>();
  for (const a of allowed) for (const i of findTerm(words, a, match)) a.words.forEach((_, j) => covered.add(i + j));
  return terms.filter((t) => findTerm(words, t, match).some((i) => t.words.some((_, j) => !covered.has(i + j))));
}

/** The last path segment of a line's field: `rightReaction` for `steps.0.rightReaction`. */
export function lastKey(field: string): string {
  return field.slice(field.lastIndexOf(".") + 1);
}

export const quoteList = (terms: readonly Term[]) => terms.map((t) => `"${t.text}"`).join(", ");
