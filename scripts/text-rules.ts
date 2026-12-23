// The rules of `npm run text:check` that need no file system: long lines and the step count.
// scripts/text-check.ts reads the files and the allowlists (scripts/text-allow.ts) and prints.
import { MAX_LINE, MAX_STEPS } from "../src/play/kit/limits.ts";

export type RuleId = "long-line" | "steps" | "why-card" | "colour";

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
