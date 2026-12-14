// Writes the voice script, scripts/voice/voice-cues.json, from the play app's text, and the app's
// index of it, src/play/kit/voice-index.ts. Run with `npm run voice:cues`. The contract between the
// app and the voice-over side is in scripts/voice/README.md.
//
// A line is an object { de, tr } of two strings in src/play/kit/text.ts or src/play/stories/*/text.ts.
// Its cue id is "<kit or story>.<key path>" (lower case, dots and underscores) and names its files.
// Lines made by functions carry changing numbers and are skipped. Emotion, voiceRole, voiceOverride and
// styleDirection already in voice-cues.json win over the suggestion here; delete one to get it back.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export interface VoiceCue {
  cueId: string;
  category: string;
  emotion: string;
  voiceRole: "playful" | "mentor";
  voiceOverride?: string;
  styleDirection: string;
  /** The German line, exactly as the app shows it. */
  primaryText: string;
  /** The Turkish line, exactly as the app shows it. */
  secondaryText: string;
}

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const CUES_PATH = join(ROOT, "scripts/voice/voice-cues.json");
const INDEX_PATH = join(ROOT, "src/play/kit/voice-index.ts");
const KIT_TEXT = join(ROOT, "src/play/kit/text.ts");
const STORIES = join(ROOT, "src/play/stories");

const WHO = "A warm, gentle cat called Kitty talking to an 8-year-old child.";

interface Suggestion {
  emotion: string;
  voiceRole: "playful" | "mentor";
  styleDirection: string;
}

function say(emotion: string, voiceRole: "playful" | "mentor", how: string): Suggestion {
  return { emotion, voiceRole, styleDirection: `${WHO} ${how}` };
}

const S = {
  label: say("warm", "playful", "A short label or name: plain, friendly, no drama."),
  // A WHY card: one of the cards is right, so the voice must not tell which.
  card: say("warm", "mentor", "One of several answer cards: read it clearly and evenly, with no hint whether it is right."),
  caught: say("surprised", "playful", "Happily caught out: she laughs at her own mistake and is glad the child found it."),
  cheeky: say("playful", "playful", "Cheeky and overconfident, a little too sure of herself, so the child wants to check."),
  gentle: say("encouraging", "mentor", "Soft and reassuring after a miss, never disappointed: a kind nudge to look again."),
  counting: say("warm", "mentor", "Slow, clear and patient, as if counting together; every number distinct."),
  delighted: say("enthusiastic", "playful", "Delighted that it worked: warm joy, bright but not loud."),
  idea: say("warm", "mentor", "Proud, calm and a little solemn: sharing a big idea worth remembering."),
  question: say("curious", "playful", "Curious and inviting: a real question that waits for the child's answer."),
  instruction: say("warm", "mentor", "A clear, friendly instruction, unhurried, one step at a time."),
  opening: say("warm", "playful", "Warm and inviting, opening a little story."),
  plain: say("warm", "playful", "Friendly, curious and calm, clear and unhurried, never shouting."),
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

const MADE_PATH = join(ROOT, "scripts/voice/.local-cache/made.json");

function writeIndex(cues: readonly VoiceCue[]): void {
  const index: { de: Record<string, string>; tr: Record<string, string> } = { de: {}, tr: {} };
  // A cue whose file is still the placeholder clip stays out of the index, so the app reads that
  // line with the device voice until the next voice run records it.
  const made: Record<string, string> = existsSync(MADE_PATH) ? (JSON.parse(readFileSync(MADE_PATH, "utf8")) as Record<string, string>) : {};
  const recorded = (lang: "de" | "tr", id: string): boolean => made[`${lang}/${id}`] !== "placeholder";
  for (const c of cues) {
    // The same line under two ids uses the first recorded one's file.
    if (c.primaryText.trim() && recorded("de", c.cueId)) index.de[c.primaryText] ??= c.cueId;
    if (c.secondaryText.trim() && recorded("tr", c.cueId)) index.tr[c.secondaryText] ??= c.cueId;
  }
  writeFileSync(
    INDEX_PATH,
    "// Written by `npm run voice:cues` from scripts/voice/voice-cues.json; do not edit by hand.\n" +
      "// Exact line to cue id; its recording is public/audio/kitty/<lang>/<cueId>.mp3 (scripts/voice/README.md).\n" +
      `export const VOICE_INDEX: { readonly de: Readonly<Record<string, string>>; readonly tr: Readonly<Record<string, string>> } = ${JSON.stringify(index, null, 2)};\n`,
  );
}

async function main(): Promise<void> {
  // The kit imports the index, so it has to exist before the text files are loaded.
  if (!existsSync(INDEX_PATH)) writeIndex([]);

  const sources: { source: string; file: string }[] = [{ source: "kit", file: KIT_TEXT }];
  for (const dir of readdirSync(STORIES, { withFileTypes: true })) {
    const file = join(STORIES, dir.name, "text.ts");
    if (dir.isDirectory() && existsSync(file)) sources.push({ source: segment(dir.name), file });
  }

  const existing = readExisting();
  const cues: VoiceCue[] = [];
  const seen = new Set<string>();
  const moods = new Map<string, number>();
  let edited = 0;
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
        voiceRole: old?.voiceRole || s.voiceRole,
        ...(old?.voiceOverride ? { voiceOverride: old.voiceOverride } : {}),
        styleDirection: old?.styleDirection || s.styleDirection,
        primaryText: line.de,
        secondaryText: line.tr,
      };
      if (old && (cue.emotion !== s.emotion || cue.voiceRole !== s.voiceRole || cue.styleDirection !== s.styleDirection || cue.voiceOverride)) {
        edited += 1;
      }
      moods.set(cue.emotion, (moods.get(cue.emotion) ?? 0) + 1);
      cues.push(cue);
    }
  }

  const dropped = [...existing.keys()].filter((id) => !seen.has(id)).length;
  writeFileSync(CUES_PATH, JSON.stringify(cues, null, 2) + "\n");
  writeIndex(cues);
  const chars = cues.reduce((n, c) => n + c.primaryText.length + c.secondaryText.length, 0);
  console.log(`\n${cues.length} cues written to scripts/voice/voice-cues.json (${chars} characters of text).`);
  console.log(`Index written to src/play/kit/voice-index.ts.`);
  console.log(`Emotions: ${[...moods].map(([m, n]) => `${m} ${n}`).join(", ")}.`);
  console.log(`${totalSkipped} lines made by functions skipped: they keep the browser voice.`);
  console.log(`${edited} cues kept fields a person set; ${dropped} old cues are no longer in the app and were dropped.`);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
