// The rules of `npm run text:check` that need no file system: long lines, the step count, the WHY cards and
// buttons named by colour. scripts/text-check.ts reads the files and the allowlists (scripts/text-allow.ts) and prints.
import { MAX_LINE, MAX_STEPS } from "../src/play/kit/limits.ts";
import type { WhyCard } from "../src/play/kit/why-check.ts";

export type RuleId = "long-line" | "steps" | "why-card" | "colour" | "voice";

export interface Finding {
  readonly rule: RuleId;
  /** Relative to src/play. */
  readonly file: string;
  readonly line: number;
  /** What an allowlist entry names to keep this finding on purpose. */
  readonly key: string;
  readonly say: string;
}

export interface Literal {
  readonly line: number;
  readonly lang: "de" | "tr";
  readonly text: string;
}

// A `de:` or `tr:` value written as one string closed on the same line. Matches are taken one after the other,
// so a "de:" inside a string is never read as a key.
const LITERAL = /\b(de|tr):\s*(?:"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\\n]|\\.)*)`)/g;

/** Every one-line `de:` or `tr:` string value in a source, with its 1-based line. Templates with `${` are skipped. */
export function literals(source: string): Literal[] {
  const out: Literal[] = [];
  source.split("\n").forEach((code, i) => {
    for (const m of code.matchAll(LITERAL)) {
      const text = m[2] ?? m[3] ?? m[4] ?? "";
      if (m[4] !== undefined && text.includes("${")) continue;
      out.push({ line: i + 1, lang: m[1] as "de" | "tr", text });
    }
  });
  return out;
}

/** The literals longer than MAX_LINE, keyed `file|lang|first 40 characters`. */
export function longLines(file: string, source: string): Finding[] {
  return literals(source)
    .filter((l) => l.text.length > MAX_LINE)
    .map((l) => ({
      rule: "long-line",
      file,
      line: l.line,
      key: `${file}|${l.lang}|${l.text.slice(0, 40)}`,
      say: `over ${MAX_LINE} characters: split the line (FT7)`,
    }));
}

const STEPS_HEAD = /^(?:export )?const STEPS: readonly StepDef<[^\n]*>\[\] = \[/m;

/** How many `{ id: "` entries a `STEPS` list has, or null when the source has none. */
export function stepCount(source: string): number | null {
  const head = STEPS_HEAD.exec(source);
  if (!head) return null;
  const rest = source.slice(head.index + head[0].length);
  const end = /^\];/m.exec(rest);
  const body = end ? rest.slice(0, end.index) : rest;
  return body.split('{ id: "').length - 1;
}

/** One finding when the story's largest STEPS list has more than MAX_STEPS entries, keyed by the story folder. */
export function stepFindings(story: string, sources: readonly string[]): Finding[] {
  let most = 0;
  let line = 0;
  for (const source of sources) {
    const n = stepCount(source);
    if (n === null || n <= most) continue;
    most = n;
    line = source.slice(0, STEPS_HEAD.exec(source)?.index ?? 0).split("\n").length;
  }
  if (most <= MAX_STEPS) return [];
  return [{ rule: "steps", file: `stories/${story}`, line, key: story, say: `${most} steps, at most ${MAX_STEPS} (design 5.3 F)` }];
}

/** Splits findings into the ones that fail and the ones an allowlist keeps; `stale` are entries nothing matched. */
export function splitAllowed(found: readonly Finding[], allow: readonly string[]): { fail: Finding[]; allowed: Finding[]; stale: string[] } {
  const keep = new Set(allow);
  const seen = new Set(found.map((f) => f.key));
  return {
    fail: found.filter((f) => !keep.has(f.key)),
    allowed: found.filter((f) => keep.has(f.key)),
    stale: allow.filter((k) => !seen.has(k)),
  };
}

type Entries = ReadonlyMap<string, { readonly de?: string; readonly tr?: string }>;

/**
 * The top-level entries of a text.ts (keys at two-space indent) written as `{ de: "...", tr: "..." }`, on one line
 * or with `de:` and `tr:` on their own lines at four-space indent. A function or any other value is absent.
 */
export function textEntries(source: string): Entries {
  const out = new Map<string, { de?: string; tr?: string }>();
  const lines = source.split("\n");
  lines.forEach((code, i) => {
    const m = /^ {2}(\w+):\s*\{(.*)$/.exec(code);
    if (!m) return;
    // Both groups take part in every match; the defaults only satisfy the type.
    const [, key = "", rest = ""] = m;
    const own = rest.trim() === "" ? [] : [code];
    if (own.length === 0) {
      for (const next of lines.slice(i + 1)) {
        if (/^ {2}\}/.test(next)) break;
        if (/^ {4}(de|tr):/.test(next)) own.push(next);
      }
    }
    const entry: { de?: string; tr?: string } = {};
    for (const l of literals(own.join("\n"))) entry[l.lang] ??= l.text;
    out.set(key, entry);
  });
  return out;
}

export interface WhySite {
  readonly line: number;
  /** The `right` prop when it is a string literal, else null. */
  readonly right: string | null;
  /** Each card's id and its `T.<key>`; "" where either is not a plain literal or key. */
  readonly cards: readonly { readonly id: string; readonly key: string }[];
}

/** The index just past the bracket that closes the one at `open`, skipping strings. */
function closeOf(source: string, open: number): number {
  let depth = 0;
  for (let i = open; i < source.length; i += 1) {
    const ch = source.charAt(i);
    if (ch === '"' || ch === "'" || ch === "`") {
      i += 1;
      while (i < source.length && source[i] !== ch) i += source[i] === "\\" ? 2 : 1;
    } else if ("{[(".includes(ch)) depth += 1;
    else if ("}])".includes(ch)) {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return source.length;
}

/** Just past the `>` that ends the JSX opening tag starting at `at`, outside braces and attribute strings. */
function tagEnd(source: string, at: number): number {
  for (let i = at + 1; i < source.length; i += 1) {
    const ch = source.charAt(i);
    if (ch === "{") i = closeOf(source, i) - 1;
    else if (ch === '"' || ch === "'") {
      i = source.indexOf(ch, i + 1);
      if (i < 0) break;
    } else if (ch === ">") return i + 1;
  }
  return source.length;
}

const CARD = /\{\s*id:\s*([^,{}]+?)\s*,\s*text:\s*([^{}]+?)\s*,?\s*\}/g;

function cardsIn(body: string): { id: string; key: string }[] {
  return [...body.matchAll(CARD)].map((m) => ({
    id: /^(["'])([^"']*)\1$/.exec(m[1] ?? "")?.[2] ?? "",
    key: /^T\.(\w+)$/.exec(m[2] ?? "")?.[1] ?? "",
  }));
}

/** Every `<WhyChooser` in a source: its line, its `right` and its cards, inline or from a module constant. */
export function whySites(source: string): WhySite[] {
  const out: WhySite[] = [];
  for (const m of source.matchAll(/<WhyChooser\b/g)) {
    const tag = source.slice(m.index, tagEnd(source, m.index));
    const right = /\sright=(?:"([^"]*)"|\{\s*"([^"]*)"\s*\})/.exec(tag);
    const reasons = /\sreasons=\{/.exec(tag);
    let cards: { id: string; key: string }[] = [];
    if (reasons) {
      const open = reasons.index + reasons[0].length - 1;
      const value = tag.slice(open + 1, closeOf(tag, open) - 1).trim();
      if (value.startsWith("[")) cards = cardsIn(value);
      else if (/^\w+$/.test(value)) {
        const head = new RegExp(`^(?:export )?const ${value}\\b[^=\\n]*=\\s*\\[`, "m").exec(source);
        if (head) {
          const at = head.index + head[0].length - 1;
          cards = cardsIn(source.slice(at, closeOf(source, at)));
        }
      }
    }
    out.push({ line: source.slice(0, m.index).split("\n").length, right: right ? (right[1] ?? right[2] ?? null) : null, cards });
  }
  return out;
}

/** The site's cards in both languages, or null when there are none, a card has no id or a key lacks `de` or `tr`. */
export function siteCards(site: WhySite, entries: Entries): WhyCard[] | null {
  if (site.cards.length === 0) return null;
  const out: WhyCard[] = [];
  for (const c of site.cards) {
    const e = entries.get(c.key);
    if (!c.id || e?.de === undefined || e.tr === undefined) return null;
    out.push({ id: c.id, text: { de: e.de, tr: e.tr } });
  }
  return out;
}

// A colour word, at most one word, then a button word.
const COLOUR: Record<"de" | "tr", RegExp> = {
  de: /(?<!\p{L})(?:grün|gelb|rot|blau|orang|türkis|mint|lila|rosa)\p{L}*(?:\s+\p{L}+)?\s+(?:Knopf|Knöpf|Taste)/iu,
  tr: /(?<!\p{L})(?:yeşil|sarı|kırmızı|mavi|turuncu|pembe|mor|turkuaz)\p{L}*(?:\s+\p{L}+)?\s+(?:düğme|tuş)/iu,
};

/** True when the text names a button by its colour (FT8): "den grünen Knopf", "yeşil düğmeye". */
export function namesColour(text: string, lang: "de" | "tr"): boolean {
  return COLOUR[lang].test(text);
}

/** One story's lines in one language: how many there are, and how many still have only the placeholder clip. */
export interface VoiceShare {
  readonly story: string;
  readonly lang: "de" | "tr";
  readonly lines: number;
  readonly placeholder: number;
}

/**
 * The placeholder share per story and language (audit D1). `cueIds` come from scripts/voice/voice-cues.json; a cue's
 * story is its first segment (`times_board.intro` belongs to `times_board`); `kit` and `num` are left out.
 * `isPlaceholder` says whether a cue's file is missing or still the placeholder clip.
 */
export function voiceShares(cueIds: readonly string[], isPlaceholder: (lang: "de" | "tr", cueId: string) => boolean): VoiceShare[] {
  const out = new Map<string, { story: string; lang: "de" | "tr"; lines: number; placeholder: number }>();
  for (const id of cueIds) {
    const story = id.split(".")[0] ?? id;
    if (story === "kit" || story === "num") continue;
    for (const lang of ["de", "tr"] as const) {
      const key = `${story}|${lang}`;
      const s = out.get(key) ?? { story, lang, lines: 0, placeholder: 0 };
      s.lines += 1;
      if (isPlaceholder(lang, id)) s.placeholder += 1;
      out.set(key, s);
    }
  }
  return [...out.values()].sort((a, b) => a.story.localeCompare(b.story) || a.lang.localeCompare(b.lang));
}

/** A story whose every line in a language is still the placeholder: KI-tty's recorded voice is gone there. */
export function voiceFindings(shares: readonly VoiceShare[]): Finding[] {
  return shares
    .filter((s) => s.lines > 0 && s.placeholder === s.lines)
    .map((s) => ({ rule: "voice", file: `stories/${s.story.replace(/_/g, "-")}/text.ts`, line: 1, key: s.story, say: `${s.lang}: all ${s.lines} lines are the placeholder clip (D1): record them (npm run voice:queue)` }));
}
