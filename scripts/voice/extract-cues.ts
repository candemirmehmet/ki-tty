// Writes the voice script, scripts/voice/voice-cues.json, from the play app's text, and the app's
// index of it, one module per language: src/play/kit/voice-index-de.ts and voice-index-tr.ts (loaded
// by src/play/kit/voice-index.ts when first needed). Run with `npm run voice:cues`. The contract between the
// app and the voice generator is in scripts/voice/README.md.
//
// A line is an object { de, tr } of two strings in src/play/kit/text.ts or src/play/stories/*/text.ts.
// Its cue id is "<kit or story>.<key path>" (lower case, dots and underscores) and names its files.
// Lines made by functions carry changing numbers and are skipped. Emotion (it sets the voice's settings) and
// styleDirection (how the line should sound, for a person reviewing) already in voice-cues.json win over the
// suggestion here; delete one to get it back.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { STALE, takeOf } from "./takes.ts";

export interface VoiceCue {
  cueId: string;
  category: string;
  emotion: string;
  styleDirection: string;
  /** The German line, exactly as the app shows it. */
  primaryText: string;
  /** The Turkish line, exactly as the app shows it. */
  secondaryText: string;
  /**
   * Per language, the signature of the recording made for this line's current text, or `stale:<signature>` when the
   * text changed after that recording (P3). A stale recording stays out of the index, so the device voice reads the
   * new words instead of the old take saying the old ones; a new take (new signature) clears it.
   */
  takes?: { de?: string; tr?: string };
}


/** The recording's signature (first 10 hex of its SHA-1), or null for no file or the placeholder clip. */
function fileSignature(lang: "de" | "tr", id: string): string | null {
  const file = join(ROOT, "public/audio/kitty", lang, `${id}.mp3`);
  if (!existsSync(file)) return null;
  const bytes = readFileSync(file);
  return bytes.equals(PLACEHOLDER()) ? null : createHash("sha1").update(bytes).digest("hex").slice(0, 10);
}
let placeholderBytes: Buffer | undefined;
function PLACEHOLDER(): Buffer {
  placeholderBytes ??= readFileSync(join(ROOT, "scripts/voice/placeholder/todo.mp3"));
  return placeholderBytes;
}


/** Writes only when the content differs, so a build with nothing new leaves the tree and Vite's watcher alone. */
function writeIfChanged(path: string, text: string): void {
  if (existsSync(path) && readFileSync(path, "utf8") === text) return;
  writeFileSync(path, text);
}

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const CUES_PATH = join(ROOT, "scripts/voice/voice-cues.json");
const INDEX_PATHS = { de: join(ROOT, "src/play/kit/voice-index-de.ts"), tr: join(ROOT, "src/play/kit/voice-index-tr.ts") } as const;
const KIT_TEXT = join(ROOT, "src/play/kit/text.ts");
const NUMBERS_FILE = join(ROOT, "src/play/kit/pieces.ts");
const STORIES = join(ROOT, "src/play/stories");

const WHO = "A warm, gentle cat called Kitty talking to an 8-year-old child.";

interface Suggestion {
  emotion: string;
  styleDirection: string;
}

function say(emotion: string, how: string): Suggestion {
  return { emotion, styleDirection: `${WHO} ${how}` };
}

const S = {
  label: say("warm", "A short label or name: plain, friendly, no drama."),
  // A WHY card: one of the cards is right, so the voice must not tell which.
  card: say("warm", "One of several answer cards: read it clearly and evenly, with no hint whether it is right."),
  caught: say("surprised", "Happily caught out: she laughs at her own mistake and is glad the child found it."),
  cheeky: say("playful", "Cheeky and overconfident, a little too sure of herself, so the child wants to check."),
  gentle: say("encouraging", "Soft and reassuring after a miss, never disappointed: a kind nudge to look again."),
  counting: say("warm", "Slow, clear and patient, as if counting together; every number distinct."),
  delighted: say("enthusiastic", "Delighted that it worked: warm joy, bright but not loud."),
  idea: say("warm", "Proud, calm and a little solemn: sharing a big idea worth remembering."),
  question: say("curious", "Curious and inviting: a real question that waits for the child's answer."),
  instruction: say("warm", "A clear, friendly instruction, unhurried, one step at a time."),
  opening: say("warm", "Warm and inviting, opening a little story."),
  plain: say("warm", "Friendly, curious and calm, clear and unhurried, never shouting."),
};

/** Key words that tell what a line is; the first rule with a match wins. */
const RULES: readonly (readonly [readonly string[], Suggestion])[] = [
  [["btn", "label", "title", "name", "unit", "piece", "item", "thing", "menu"], S.label],
  [["fixed", "caught"], S.caught],
  [["claim", "wrong", "doubt", "cheated", "oops", "dizzy"], S.cheeky],
  [["gentle", "retry", "needs", "late", "taken", "missing", "not", "short", "hint", "help"], S.gentle],
  [["count", "counted", "counting"], S.counting],
  [["right", "done", "built", "hit", "full", "opened", "solved", "swapped", "exact"], S.delighted],
  [["idea", "useful", "use", "rule", "same", "million"], S.idea],
  [["question", "q", "ask", "predict", "prompt", "which", "guess", "choose", "compare", "what", "or"], S.question],
  [["intro", "scene", "greeting", "goal", "start", "wake", "home"], S.opening],
  [["do", "turn", "cut", "feed", "open", "pick"], S.instruction],
];

function suggest(path: readonly string[], de: string): Suggestion {
  const last = path[path.length - 1] ?? "";
  if (/^why_[a-z]$/.test(last)) return S.card;
  // A number said alone is a count or a total.
  if (path[0] === "num") return S.counting;
  const text = de.trim();
  // A few words without a full stop are a label or a name, whatever the key says.
  if (text.split(/\s+/).length <= 3 && !/[.!?]$/.test(text)) return S.label;
  const words = new Set(path.slice(1).flatMap((p) => p.split("_")));
  for (const [keys, s] of RULES) if (keys.some((w) => words.has(w))) return s;
  if (text.endsWith("?")) return S.question;
  return S.plain;
}

// The kit's components import CSS and pictures, which Node cannot load: they become empty modules here.
registerHooks({
  load(url, context, nextLoad) {
    if (/\.(css|svg|png|jpe?g|gif|webp|mp3|wav)(\?.*)?$/.test(url)) {
      return { format: "module", source: "export default '';", shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

function segment(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function isLine(value: unknown): value is { de: string; tr: string } {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v["de"] === "string" && typeof v["tr"] === "string";
}

interface Found {
  path: string[];
  de: string;
  tr: string;
}

function walk(value: unknown, path: string[], found: Found[], counts: { skipped: number }): void {
  if (typeof value === "function") {
    counts.skipped += 1;
    return;
  }
  if (isLine(value)) {
    if (value.de.trim() || value.tr.trim()) found.push({ path, de: value.de, tr: value.tr });
    return;
  }
  if (typeof value !== "object" || value === null) return;
  for (const [key, child] of Object.entries(value)) walk(child, [...path, segment(key)], found, counts);
}

async function linesOf(file: string, source: string): Promise<{ found: Found[]; skipped: number }> {
  const mod = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
  // Exported helpers (a function at the top level) are not lines and are not counted.
  const objects = Object.entries(mod).filter(([, v]) => typeof v === "object" && v !== null);
  const found: Found[] = [];
  const counts = { skipped: 0 };
  for (const [name, value] of objects) {
    walk(value, objects.length === 1 ? [source] : [source, segment(name)], found, counts);
  }
  return { found, skipped: counts.skipped };
}

function readExisting(): Map<string, Partial<VoiceCue>> {
  if (!existsSync(CUES_PATH)) return new Map();
  const list = JSON.parse(readFileSync(CUES_PATH, "utf8")) as Partial<VoiceCue>[];
  return new Map(list.map((c) => [c.cueId ?? "", c]));
}

function writeIndex(cues: readonly VoiceCue[]): void {
  const index: { de: Record<string, string>; tr: Record<string, string> } = { de: {}, tr: {} };
  // A cue whose file is still the placeholder clip, or whose take is stale (its text changed), stays out of the
  // index, so the app reads that line with the device voice until the next voice run records it. The app asks for
  // <cueId>.mp3?v=<signature>, so a new recording under the same name is a new address (docs/tasks/0021-offline.md).
  for (const c of cues) {
    // The same line under two ids uses the first recorded one's file.
    for (const [lang, text] of [["de", c.primaryText], ["tr", c.secondaryText]] as const) {
      if (!text.trim() || Object.hasOwn(index[lang], text)) continue;
      const take = c.takes?.[lang];
      if (take && !take.startsWith(STALE)) index[lang][text] = `${c.cueId} ${take}`;
    }
  }
  for (const lang of ["de", "tr"] as const) {
    writeIfChanged(
      INDEX_PATHS[lang],
      "// Written by `npm run voice:cues` from scripts/voice/voice-cues.json; do not edit by hand.\n" +
        `// Exact ${lang === "de" ? "German" : "Turkish"} line to "<cueId> <signature>": its recording is public/audio/kitty/${lang}/<cueId>.mp3,\n` +
        "// asked for as <cueId>.mp3?v=<signature> (scripts/voice/README.md). Loaded by voice-index.ts when first needed.\n" +
        `const INDEX: Readonly<Record<string, string>> = ${JSON.stringify(index[lang], null, 2)};\nexport default INDEX;\n`,
    );
  }
}

async function main(): Promise<void> {
  // The kit's loader names both index modules, so they have to exist before the text files are loaded.
  if (!existsSync(INDEX_PATHS.de) || !existsSync(INDEX_PATHS.tr)) writeIndex([]);

  const sources: { source: string; file: string }[] = [
    { source: "kit", file: KIT_TEXT },
    { source: "num", file: NUMBERS_FILE },
  ];
  for (const dir of readdirSync(STORIES, { withFileTypes: true })) {
    const file = join(STORIES, dir.name, "text.ts");
    if (dir.isDirectory() && existsSync(file)) sources.push({ source: segment(dir.name), file });
  }

  const existing = readExisting();
  const cues: VoiceCue[] = [];
  const seen = new Set<string>();
  const moods = new Map<string, number>();
  let edited = 0;
  const stale: string[] = [];
  let totalSkipped = 0;
  console.log("source           lines  skipped (made by functions)");
  for (const { source, file } of sources) {
    const { found, skipped } = await linesOf(file, source);
    totalSkipped += skipped;
    console.log(`${source.padEnd(16)} ${String(found.length).padStart(5)}  ${String(skipped).padStart(5)}`);
    for (const line of found) {
      const cueId = line.path.join(".");
      if (!/^[a-z0-9_]+(\.[a-z0-9_]+)+$/.test(cueId)) throw new Error(`Unsafe cue id: ${cueId}`);
      if (seen.has(cueId)) throw new Error(`Two lines share the cue id ${cueId} (${file})`);
      seen.add(cueId);
      const old = existing.get(cueId);
      const s = suggest(line.path, line.de);
      const cue: VoiceCue = {
        cueId,
        category: source,
        emotion: old?.emotion || s.emotion,
        styleDirection: old?.styleDirection || s.styleDirection,
        primaryText: line.de,
        secondaryText: line.tr,
      };
      const takes: { de?: string; tr?: string } = {};
      for (const [lang, text, oldText] of [["de", line.de, old?.primaryText], ["tr", line.tr, old?.secondaryText]] as const) {
        const take = takeOf(fileSignature(lang, cueId), text, oldText, old?.takes?.[lang]);
        if (take) takes[lang] = take;
        if (take?.startsWith(STALE)) stale.push(`${lang}/${cueId}`);
      }
      if (takes.de || takes.tr) cue.takes = takes;
      if (old && (cue.emotion !== s.emotion || cue.styleDirection !== s.styleDirection)) {
        edited += 1;
      }
      moods.set(cue.emotion, (moods.get(cue.emotion) ?? 0) + 1);
      cues.push(cue);
    }
  }

  const dropped = [...existing.keys()].filter((id) => !seen.has(id)).length;
  writeIfChanged(CUES_PATH, JSON.stringify(cues, null, 2) + "\n");
  writeIndex(cues);
  const chars = cues.reduce((n, c) => n + c.primaryText.length + c.secondaryText.length, 0);
  console.log(`\n${cues.length} cues written to scripts/voice/voice-cues.json (${chars} characters of text).`);
  console.log(`Index written to src/play/kit/voice-index-de.ts and voice-index-tr.ts.`);
  console.log(`Emotions: ${[...moods].map(([m, n]) => `${m} ${n}`).join(", ")}.`);
  console.log(`${totalSkipped} lines made by functions skipped: they keep the browser voice.`);
  console.log(`${edited} cues kept fields a person set; ${dropped} old cues are no longer in the app and were dropped.`);
  // Reworded lines: the device voice reads them until `npm run voice:queue` and a voice run make new takes.
  console.log(`${stale.length} recordings are of an older wording (device voice until re-recorded)${stale.length ? ":" : "."}`);
  for (const s of stale) console.log(`    ${s}`);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
