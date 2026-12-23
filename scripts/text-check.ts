// `npm run text:check`: reads the words of the play app (kit and story text.ts files) and fails on the
// faults a reader cannot see in a diff. It checks wording only, never behaviour, plus the step count of each story.
//
// A line may keep a finding on purpose with a comment on the same line:
//   // neg-ok: <why>      a negation that is a claim to judge, or the fact being taught
//   // num-ok: <why>      a number that can never be 1 here, or a fixed sentence
// The long-line and steps rules (text-rules.ts) keep a finding on purpose through text-allow.ts instead.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ALLOW } from "./text-allow.ts";
import { type Finding, longLines, splitAllowed, stepCount, stepFindings } from "./text-rules.ts";

const ROOT = join(import.meta.dirname, "..", "src", "play");
// A story folder that has no text.ts yet (one being built) is skipped.
const files = [join(ROOT, "kit", "text.ts"), ...readdirSync(join(ROOT, "stories")).map((id) => join(ROOT, "stories", id, "text.ts"))].filter((f) => existsSync(f));

interface Rule {
  readonly name: string;
  /** Which part of the line the pattern is tried on. */
  readonly on: "line" | "de" | "tr";
  readonly pattern: RegExp;
  readonly ok?: "neg-ok" | "num-ok";
  readonly say: string;
}

const RULES: readonly Rule[] = [
  { name: "eszett", on: "line", pattern: /ß/, say: "Swiss spelling has no eszett: write ss" },
  { name: "dash", on: "line", pattern: /[–—]/, say: "no em or en dash: use a comma, a colon or a full stop" },
  { name: "family", on: "line", pattern: /\b(Cousin|Cousine|Grosi|Grossmutter|Grossvater|kuzen)\b/i, say: "the family is Papa, Mama, Opa and Oma (Dede and Babaanne)" },
  { name: "family-de", on: "de", pattern: /\b(Dede|Babaanne)\b/, say: "German says Opa and Oma" },
  { name: "family-tr", on: "tr", pattern: /\b(Opa|Oma)\b/, say: "Turkish says Dede and Babaanne" },
  {
    name: "number-de",
    on: "de",
    pattern: /\b(sind|waren|wohnen|bleiben|fehlen|liegen|stehen|passen|kommen|Noch|noch)\s+\$\{[^}]+\}(?!\s*(Franken|Rappen|%))/,
    ok: "num-ok",
    say: "a verb next to a number breaks at 1: use one(), sein() or count() from kit/numbers.ts",
  },
  { name: "number-tr", on: "tr", pattern: /\$\{[^}]+\}\s+d[ae]\b/, ok: "num-ok", say: "de or da after a number depends on the number: use trToo(n)" },
  { name: "suffix-tr", on: "tr", pattern: /\$\{[^}]+\}'[a-zçğıöşü]+/, ok: "num-ok", say: "a case ending after a number depends on the number: use trCase(n, ...)" },
  {
    name: "negative-de",
    on: "de",
    pattern: /\b(nicht|nichts|nie|niemals|niemand|kein|keine|keinen|keinem|keiner|keines)\b/i,
    ok: "neg-ok",
    say: "say what is and what to do, not what is not",
  },
  // Not negations, though they look like one: "tamam", and a verbal noun with -dır ("taşınmadır").
  {
    name: "negative-tr",
    on: "tr",
    pattern: /(^|[\s"'`«(])(?!tamam)(değil\w*|olmaz|yok|hiç|[a-zçğıöşü]+m[ae]z|[a-zçğıöşü]+m[ae]zs[ae]\w*|[a-zçğıöşü]+m[ıiuü]yor\w*|[a-zçğıöşü]+m[ae]d[ıi](?!r)\w*|[a-zçğıöşü]+[ae]m[ae]m|[a-zçğıöşü]+[ae]m[ae]z\w*)(?=$|[\s"'`».,!?:;)])/i,
    ok: "neg-ok",
    say: "say what is and what to do, not what is not",
  },
];

/** The text of the `de:` or `tr:` value on a line, or "" when the line has none. */
function part(line: string, lang: "de" | "tr"): string {
  const m = new RegExp(`\\b${lang}:\\s*(["'\`])`).exec(line);
  if (!m) return "";
  const rest = line.slice(m.index + m[0].length);
  // Up to the other language's key or the end of the line: good enough for one-line values.
  const other = lang === "de" ? /,\s*tr:\s*["'`]/.exec(rest) : null;
  return other ? rest.slice(0, other.index) : rest;
}

let found = 0;
for (const file of files) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    const comment = line.indexOf("//");
    const code = comment >= 0 ? line.slice(0, comment) : line;
    const note = comment >= 0 ? line.slice(comment) : "";
    for (const rule of RULES) {
      const text = rule.on === "line" ? code : part(code, rule.on);
      if (!text || !rule.pattern.test(text)) continue;
      if (rule.ok && note.includes(`${rule.ok}:`)) continue;
      found += 1;
      console.log(`${file.slice(ROOT.length + 1)}:${i + 1}  [${rule.name}] ${rule.say}\n    ${line.trim().slice(0, 200)}`);
    }
  });
}

const rel = (file: string) => file.slice(ROOT.length + 1);
const stories = readdirSync(join(ROOT, "stories"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const checks: { readonly rule: "long-line" | "steps"; readonly found: Finding[] }[] = [
  { rule: "long-line", found: files.flatMap((file) => longLines(rel(file), readFileSync(file, "utf8"))) },
  {
    rule: "steps",
    found: stories.flatMap((id) => {
      const dir = join(ROOT, "stories", id);
      const paths = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f)).sort().map((f) => join(dir, f));
      const sources = paths.map((f) => readFileSync(f, "utf8"));
      return stepFindings(id, sources).map((f) => {
        // Name the file that holds the longest list.
        const most = Math.max(...sources.map((s) => stepCount(s) ?? 0));
        const at = sources.findIndex((s) => stepCount(s) === most);
        return at >= 0 ? { ...f, file: rel(paths[at]) } : f;
      });
    }),
  },
];
const kept: string[] = [];
for (const { rule, found: all } of checks) {
  const { fail, allowed, stale } = splitAllowed(all, ALLOW[rule]);
  for (const f of fail) console.log(`${f.file}:${f.line}  [${f.rule}] ${f.say}\n    ${f.key}`);
  for (const key of stale) console.log(`stale allowlist entry (remove it): ${key}`);
  found += fail.length;
  kept.push(`${allowed.length} ${rule}`);
}
console.log(`allowed: ${kept.join(", ")}`);

if (found > 0) {
  console.error(`\ntext check: ${found} finding${found === 1 ? "" : "s"}.`);
  process.exit(1);
}
console.log(`text check: ${files.length} files, nothing found.`);
