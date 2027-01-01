// `npm run text:check`: reads the words of the play app (kit and story text.ts files) and fails on the
// faults a reader cannot see in a diff. It checks wording only, never behaviour, plus the step count of each story.
//
// A line may keep a finding on purpose with a comment on the same line:
//   // neg-ok: <why>      a negation that is a claim to judge, or the fact being taught
//   // num-ok: <why>      a number that can never be 1 here, or a fixed sentence
// The long-line, steps, why-card and voice rules (text-rules.ts) keep a finding on purpose through text-allow.ts instead.
// Lines that name a button by its colour are only counted; `npm run text:check -- --colour` lists them.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ALLOW } from "./text-allow.ts";
import { whyGiveaway } from "../src/play/kit/why-check.ts";
import {
  type Finding,
  longLines,
  namesColour,
  siteCards,
  splitAllowed,
  stepCount,
  stepFindings,
  textEntries,
  voiceFindings,
  voiceShares,
  whySites,
} from "./text-rules.ts";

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
const colour: string[] = [];
for (const file of files) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    const comment = line.indexOf("//");
    const code = comment >= 0 ? line.slice(0, comment) : line;
    const note = comment >= 0 ? line.slice(comment) : "";
    if (namesColour(part(code, "de"), "de") || namesColour(part(code, "tr"), "tr")) colour.push(`${file.slice(ROOT.length + 1)}:${i + 1}`);
    for (const rule of RULES) {
      const text = rule.on === "line" ? code : part(code, rule.on);
      if (!text || !rule.pattern.test(text)) continue;
      if (rule.ok && note.includes(`${rule.ok}:`)) continue;
      found += 1;
      console.log(`${file.slice(ROOT.length + 1)}:${i + 1}  [${rule.name}] ${rule.say}\n    ${line.trim().slice(0, 200)}`);
    }
  });
}

const rel = (file: string) => file.slice(ROOT.length + 1).replaceAll("\\", "/");
const stories = readdirSync(join(ROOT, "stories"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const storyPaths = (id: string, ext: RegExp): string[] => {
  const dir = join(ROOT, "stories", id);
  return readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => ext.test(f)).sort().map((f) => join(dir, f));
};

// WHY cards: a site is checked only with a literal `right` and every card's key found in the folder's text.ts.
let unchecked = 0;
const checkedFolders = new Set<string>();
const whyFound = stories.flatMap((id) => {
  const text = join(ROOT, "stories", id, "text.ts");
  const entries = textEntries(existsSync(text) ? readFileSync(text, "utf8") : "");
  return storyPaths(id, /\.tsx$/).flatMap((path) =>
    whySites(readFileSync(path, "utf8")).flatMap((site): Finding[] => {
      const cards = siteCards(site, entries);
      if (site.right === null || !cards?.some((c) => c.id === site.right)) {
        unchecked += 1;
        return [];
      }
      checkedFolders.add(id);
      const how = whyGiveaway(cards, site.right);
      return how ? [{ rule: "why-card", file: rel(path), line: site.line, key: id, say: `the right card "${site.right}" stands out by ${how} (K6)` }] : [];
    }),
  );
});

// Voice (D1): the share of each story's lines that still has only the placeholder clip; a story at 100 % fails.
const REPO = join(ROOT, "..", "..");
const placeholderClip = readFileSync(join(REPO, "scripts/voice/placeholder/todo.mp3"));
const cueIds = (JSON.parse(readFileSync(join(REPO, "scripts/voice/voice-cues.json"), "utf8")) as { cueId: string }[]).map((c) => c.cueId);
const shares = voiceShares(cueIds, (lang, id) => {
  const file = join(REPO, "public/audio/kitty", lang, `${id}.mp3`);
  return !existsSync(file) || readFileSync(file).equals(placeholderClip);
});
const partly = shares.filter((s) => s.placeholder > 0);

const checks: { readonly rule: "long-line" | "steps" | "why-card" | "voice"; readonly found: Finding[]; readonly stale?: (key: string) => boolean }[] = [
  { rule: "long-line", found: files.flatMap((file) => longLines(rel(file), readFileSync(file, "utf8"))) },
  {
    rule: "steps",
    found: stories.flatMap((id) => {
      const paths = storyPaths(id, /\.tsx?$/);
      const sources = paths.map((f) => readFileSync(f, "utf8"));
      return stepFindings(id, sources).map((f) => {
        // Name the file that holds the longest list.
        const most = Math.max(...sources.map((s) => stepCount(s) ?? 0));
        const at = sources.findIndex((s) => stepCount(s) === most);
        const file = paths[at];
        return file !== undefined ? { ...f, file: rel(file) } : f;
      });
    }),
  },
  // An entry is stale only once its folder has a checked site: until then nothing could have matched it.
  { rule: "why-card", found: whyFound, stale: (key) => checkedFolders.has(key) },
  { rule: "voice", found: voiceFindings(shares) },
];
const kept: string[] = [];
for (const { rule, found: all, stale: canBeStale } of checks) {
  const { fail, allowed, stale } = splitAllowed(all, ALLOW[rule]);
  for (const f of fail) console.log(`${f.file}:${f.line}  [${f.rule}] ${f.say}\n    ${f.key}`);
  for (const key of stale.filter((k) => canBeStale?.(k) ?? true)) console.log(`stale allowlist entry (remove it): ${key}`);
  found += fail.length;
  kept.push(`${allowed.length} ${rule}`);
}
console.log(`allowed: ${kept.join(", ")}`);
console.log(`why-card: ${unchecked} WhyChooser not checked`);
console.log(`colour: ${colour.length} lines name a button by colour (report, FT8)`);
console.log(`voice: ${partly.length} story languages with placeholder clips (D1)`);
for (const s of partly) console.log(`    ${s.story} ${s.lang}: ${s.placeholder} of ${s.lines} (${Math.round((100 * s.placeholder) / s.lines)} %)`);
if (process.argv.includes("--colour")) for (const at of colour) console.log(`    ${at}`);

if (found > 0) {
  console.error(`\ntext check: ${found} finding${found === 1 ? "" : "s"}.`);
  process.exit(1);
}
console.log(`text check: ${files.length} files, nothing found.`);
