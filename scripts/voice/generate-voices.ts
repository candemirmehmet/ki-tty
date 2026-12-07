// KI-tty's recorded voice: reads scripts/voice/voice-cues.json, asks Gemini TTS for each line and writes
// public/audio/kitty/<lang>/<cueId>.mp3, the names the script promises the app. The manifest beside them
// is this tool's own record (what was made, from which text, how long); the app never reads it. Adapted
// from the owner's Gemini Studio bundle; model, voices and request shape are his, unchanged. Every
// line's text is sent to Google's Gemini API. See scripts/voice/README.md.
//
//   GEMINI_API_KEY=... npm run voice:make                 missing or changed files only
//   npm run voice:make -- --dry-run                       what would be made, nothing sent
//   npm run voice:make -- --only rows. [--force]          cue ids starting with "rows."
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { GoogleGenAI } from "@google/genai";
import { Mp3Encoder } from "@breezystack/lamejs";

interface ScriptCue {
  cueId: string;
  category: string;
  emotion: string;
  voiceRole: "playful" | "mentor";
  voiceOverride?: string;
  styleDirection: string;
  primaryText: string;
  secondaryText: string;
}

interface Track {
  file: string;
  durationSec: number;
  bytes: number;
  voice: string;
  /** The line the file was made from, as the app shows it. */
  text: string;
}

interface CueEntry {
  cueId: string;
  category: string;
  emotion: string;
  tracks: Partial<Record<Lang, Track>>;
}

interface Manifest {
  mascot: string;
  generatedAt: string | null;
  format: "mp3";
  bitrateKbps: number;
  languages: Lang[];
  cues: Record<string, CueEntry>;
}

type Lang = "de" | "tr";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));

const CONFIG = {
  mascotName: "KI-tty",
  primaryLang: "de" as Lang,
  secondaryLang: "tr" as Lang,
  playfulVoice: "Puck",
  mentorVoice: "Zephyr",
  ttsModel: "gemini-3.8-flash-tts",
  bitrateKbps: 64,
  cuesPath: join(ROOT, "scripts/voice/voice-cues.json"),
  outputDir: join(ROOT, "public/audio/kitty"),
  manifestPath: join(ROOT, "public/audio/kitty/voice-manifest.json"),
};

/** The voices say "KI-tty" letter by letter otherwise. */
function spoken(text: string): string {
  return text.replace(/KI-tty/g, "Kitty");
}

function pcmToMp3(pcm: Buffer, sampleRate: number, bitrateKbps: number) {
  const slice = Buffer.from(pcm);
  const samples = new Int16Array(slice.buffer, slice.byteOffset, Math.floor(slice.byteLength / 2));
  const encoder = new Mp3Encoder(1, sampleRate, bitrateKbps);
  const chunks: Buffer[] = [];
  for (let i = 0; i < samples.length; i += 1152) {
    const buf = encoder.encodeBuffer(samples.subarray(i, i + 1152));
    if (buf.length > 0) chunks.push(Buffer.from(buf));
  }
  const end = encoder.flush();
  if (end.length > 0) chunks.push(Buffer.from(end));
  return {
    mp3Buffer: Buffer.concat(chunks),
    durationSec: Number((samples.length / sampleRate).toFixed(2)),
  };
}

// The bundle expected a WAV file. Gemini TTS usually answers with bare 16-bit PCM and a mime type like
// "audio/L16;codec=pcm;rate=24000"; reading that as WAV would take audio bytes for the sample rate.
function toMp3(audio: Buffer, mimeType: string | undefined, bitrateKbps: number) {
  if (audio.toString("ascii", 0, 4) !== "RIFF") {
    const rate = Number(/rate=(\d+)/.exec(mimeType ?? "")?.[1] ?? 24000);
    return pcmToMp3(audio, rate, bitrateKbps);
  }
  const sampleRate = audio.readUInt32LE(24) || 24000;
  let offset = 12;
  let dataStart = 44;
  let dataLength = audio.length - 44;
  while (offset + 8 <= audio.length) {
    const id = audio.toString("ascii", offset, offset + 4);
    const size = audio.readUInt32LE(offset + 4);
    if (id === "data") {
      dataStart = offset + 8;
      dataLength = Math.min(size, audio.length - dataStart);
      break;
    }
    offset += 8 + size + (size % 2);
  }
  return pcmToMp3(audio.subarray(dataStart, dataStart + dataLength), sampleRate, bitrateKbps);
}

async function synthesizeLine(ttsAi: GoogleGenAI, text: string, style: string, voiceName: string) {
  const res = await ttsAi.models.generateContent({
    model: CONFIG.ttsModel,
    contents: [
      {
        role: "user",
        parts: [{ text, speechMetadata: { style } }],
      },
    ],
    config: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName } },
      },
    },
  });
  const inline = res.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!inline?.data) throw new Error("Empty audio response from Gemini TTS");
  return toMp3(Buffer.from(inline.data, "base64"), inline.mimeType, CONFIG.bitrateKbps);
}

function readPrevious(): Manifest | null {
  if (!existsSync(CONFIG.manifestPath)) return null;
  try {
    return JSON.parse(readFileSync(CONFIG.manifestPath, "utf8")) as Manifest;
  } catch {
    console.warn("The old manifest could not be read; every existing file counts as unknown.");
    return null;
  }
}

function writeManifest(cues: Record<string, CueEntry>): void {
  const manifest: Manifest = {
    mascot: CONFIG.mascotName,
    generatedAt: new Date().toISOString(),
    format: "mp3",
    bitrateKbps: CONFIG.bitrateKbps,
    languages: [CONFIG.primaryLang, CONFIG.secondaryLang],
    cues,
  };
  mkdirSync(dirname(CONFIG.manifestPath), { recursive: true });
  writeFileSync(CONFIG.manifestPath, JSON.stringify(manifest, null, 2) + "\n");
}

interface Job {
  cue: ScriptCue;
  lang: Lang;
  text: string;
  voiceName: string;
  outPath: string;
  file: string;
  reason: string;
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      force: { type: "boolean", default: false },
      "dry-run": { type: "boolean", default: false },
      only: { type: "string" },
    },
  });
  const dryRun = values["dry-run"];
  const only = values.only;

  const cues = JSON.parse(readFileSync(CONFIG.cuesPath, "utf8")) as ScriptCue[];
  const previous = readPrevious();
  const out: Record<string, CueEntry> = {};
  const jobs: Job[] = [];

  for (const cue of cues) {
    if (!/^[a-z0-9_]+(\.[a-z0-9_]+)*$/.test(cue.cueId)) throw new Error(`Unsafe cue id: ${cue.cueId}`);
    const voiceName = cue.voiceOverride || (cue.voiceRole === "playful" ? CONFIG.playfulVoice : CONFIG.mentorVoice);
    const entry: CueEntry = { cueId: cue.cueId, category: cue.category, emotion: cue.emotion, tracks: {} };
    out[cue.cueId] = entry;
    const selected = only === undefined || cue.cueId.startsWith(only);

    for (const [lang, text] of [
      [CONFIG.primaryLang, cue.primaryText],
      [CONFIG.secondaryLang, cue.secondaryText],
    ] as const) {
      if (!text?.trim()) continue;
      const file = `${lang}/${cue.cueId}.mp3`;
      const outPath = join(CONFIG.outputDir, file);
      const before = previous?.cues?.[cue.cueId]?.tracks?.[lang];
      const exists = existsSync(outPath);
      if (exists) {
        // Kept until a new file replaces it; with no record of its text, the current line is assumed.
        entry.tracks[lang] = {
          file,
          durationSec: before?.durationSec ?? 0,
          bytes: statSync(outPath).size,
          voice: before?.voice ?? voiceName,
          text: before?.text ?? text,
        };
      }
      const reason = !exists
        ? "missing"
        : values.force
          ? "forced"
          : before === undefined
            ? "no record of its text"
            : before.text !== text
              ? "text changed"
              : null;
      if (selected && reason) jobs.push({ cue, lang, text, voiceName, outPath, file, reason });
    }
  }

  const textChars = jobs.reduce((n, j) => n + spoken(j.text).length, 0);
  const styleChars = jobs.reduce((n, j) => n + j.cue.styleDirection.length, 0);
  const plan = `${jobs.length} files, ${textChars} characters of text (plus ${styleChars} of style direction)`;

  if (dryRun) {
    for (const j of jobs) console.log(`[${j.lang}] ${j.cue.cueId} (${j.reason}, ${j.voiceName}): ${spoken(j.text)}`);
    console.log(`\nDry run: would make ${plan}. Nothing was sent.`);
    return;
  }
  if (jobs.length === 0) {
    writeManifest(out);
    console.log("Nothing to make. Manifest refreshed.");
    return;
  }
  const apiKey = process.env["GEMINI_API_KEY"];
  if (!apiKey) throw new Error("Missing GEMINI_API_KEY in the environment (see scripts/voice/README.md).");
  console.log(`Making ${plan}.`);

  const ttsAi = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });
  const failed: string[] = [];
  for (const j of jobs) {
    console.log(`Synthesizing [${j.lang}] ${j.cue.cueId} with ${j.voiceName} (${j.reason})...`);
    try {
      const { mp3Buffer, durationSec } = await synthesizeLine(ttsAi, spoken(j.text), j.cue.styleDirection, j.voiceName);
      mkdirSync(dirname(j.outPath), { recursive: true });
      writeFileSync(j.outPath, mp3Buffer);
      (out[j.cue.cueId] as CueEntry).tracks[j.lang] = {
        file: j.file,
        durationSec,
        bytes: mp3Buffer.length,
        voice: j.voiceName,
        text: j.text,
      };
      // Written after every file, so a stopped run does not make the next one start over.
      writeManifest(out);
    } catch (err) {
      failed.push(`[${j.lang}] ${j.cue.cueId}`);
      console.error(`  failed, skipped: ${err instanceof Error ? err.message : String(err)}`);
    }
    // Gentle spacing for free-tier rate limits
    await new Promise((r) => setTimeout(r, 1200));
  }

  writeManifest(out);
  console.log(`Done! Manifest written to ${CONFIG.manifestPath}`);
  if (failed.length > 0) {
    console.log(`${failed.length} lines failed and keep the browser voice (or their old file):`);
    for (const f of failed) console.log(`  ${f}`);
    process.exitCode = 1;
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
