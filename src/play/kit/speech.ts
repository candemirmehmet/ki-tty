// Spoken lines. A line in the voice script (scripts/voice/) plays its MP3 from public/audio/kitty/;
// every other line uses the computer's own voices (ADR-0003), as in prototype/src/speech.ts. Only local
// voices are used, so nothing goes over the network: Chrome's online "Google" voices are skipped. With
// neither a recording nor a local voice KI-tty stays silent; the bubble still shows the line.
import type { Lang } from "./types.ts";
import { VOICE_INDEX } from "./voice-index.ts";

let voices: SpeechSynthesisVoice[] = [];
let enabled = true;
const listeners = new Set<() => void>();
/** Chrome may collect an utterance before it ends and then never fires its end event. */
const live = new Set<SpeechSynthesisUtterance>();

function synth(): SpeechSynthesis | undefined {
  return typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : undefined;
}

function load() {
  const s = synth();
  if (!s) return;
  voices = s.getVoices();
  listeners.forEach((fn) => fn());
}

const first = synth();
if (first) {
  load();
  first.addEventListener("voiceschanged", load);
}

// Recordings follow the voice script alone (scripts/voice/README.md): a line in the index has its file
// at audio/kitty/<lang>/<cueId>.mp3. The file is assumed, not checked; a missing one falls back to the
// browser voice. `env` is absent when Node loads this file (scripts/voice/extract-cues.ts).
const AUDIO_BASE = `${import.meta.env?.BASE_URL ?? "/"}audio/kitty/`;
/** Files that failed to load: their lines go straight to the browser voice. */
const broken = new Set<string>();

function recordingFor(text: string, lang: Lang): string | null {
  const ids = VOICE_INDEX[lang];
  if (!Object.hasOwn(ids, text)) return null;
  const url = `${AUDIO_BASE}${lang}/${ids[text] as string}.mp3`;
  return broken.has(url) ? null : url;
}

export function onVoicesChanged(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  if (voices.length === 0) voices = synth()?.getVoices() ?? [];
  const preferred = lang === "de" ? "Anna" : "Yelda";
  const local = voices.filter((v) => v.localService && v.lang.toLowerCase().startsWith(lang));
  return local.find((v) => v.name.startsWith(preferred)) ?? local[0] ?? null;
}

export function voicesLoaded(): boolean {
  return voices.length > 0;
}

export function hasVoice(lang: Lang): boolean {
  return pickVoice(lang) !== null;
}

// A browser driven by a check script stays silent: the system voice ignores the browser's mute.
const ROBOT = typeof navigator !== "undefined" && navigator.webdriver === true;

export function setSpeechEnabled(on: boolean): void {
  enabled = on && !ROBOT;
  if (!on) stopSpeech();
}

/** The one recording playing now, and how to tell its line it is over. */
let clip: HTMLAudioElement | null = null;
let clipEnd: (() => void) | null = null;
/** Lines queued behind a recording (or a recording behind a browser line), in order. */
let after: { go: () => void; end: () => void; patient?: boolean }[] = [];
/** Browser-voice lines not yet finished, so a recording queued behind one waits for it. */
const talking = new Set<object>();

function stopClip(): void {
  const c = clip;
  const e = clipEnd;
  clip = null;
  clipEnd = null;
  c?.pause();
  e?.();
}

/** Cut off: lines that never started are over too, except patient ones when KI-tty only moves on to her next line. */
function dropQueue(keepPatient: boolean): void {
  const q = after;
  after = keepPatient ? q.filter((job) => job.patient) : [];
  q.forEach((job) => {
    if (!after.includes(job)) job.end();
  });
}

/** Starts the next queued line once nothing is playing. */
function drain(): void {
  if (clip || talking.size > 0) return;
  after.shift()?.go();
}

function cutOff(keepPatient = false): void {
  synth()?.cancel();
  talking.clear();
  stopClip();
  dropQueue(keepPatient);
}

/** True while a line is being said or is waiting its turn. */
export function isSpeaking(): boolean {
  return clip !== null || talking.size > 0 || after.length > 0 || held !== null || synth()?.speaking === true;
}

export function stopSpeech(): void {
  generation += 1;
  waiting = null;
  held = null;
  cutOff();
}

export interface SpeakOptions {
  /** Wait for what is being said instead of cutting it off. */
  readonly queue?: boolean;
  /** With `queue`: also waits out KI-tty's following lines instead of being dropped by them (a hint). */
  readonly patient?: boolean;
  /** Called once when the line is over: spoken, cut off, or (silent) after the time it would take. */
  readonly onEnd?: () => void;
  /**
   * A word in between (replay, help, a hint click): it cuts the line being said, but that line's
   * `onEnd` waits until the aside is over, so the story's chain goes on after it and not under it.
   */
  readonly aside?: boolean;
}

/** Asides being said, and the ends of the lines they cut, kept until the last aside is over. */
let asides = 0;
let parked: (() => void)[] = [];

/** Counts every cut-off, so a line that was waiting to start knows it is no longer wanted. */
let generation = 0;
/** Lines waiting out the short pause after a cut-off, in order. */
let held: (() => void)[] | null = null;
/** The last line asked for before her first click or key press: browsers stay silent until then. */
let waiting: (() => void) | null = null;

function activated(): boolean {
  const a = typeof navigator !== "undefined" ? navigator.userActivation : undefined;
  return a === undefined || a.hasBeenActive;
}

if (typeof window !== "undefined") {
  const wake = () => {
    const run = waiting;
    waiting = null;
    run?.();
  };
  window.addEventListener("pointerdown", wake, { capture: true });
  window.addEventListener("keydown", wake, { capture: true });
}

/** Chrome drops the rest of a long utterance, so a line is spoken sentence by sentence. */
function sentences(text: string): string[] {
  const parts = text.match(/[^.!?…]+[.!?…]*\s*/g) ?? [text];
  const out: string[] = [];
  for (const part of parts) {
    const last = out.length - 1;
    if (last >= 0 && (out[last] as string).length + part.length < 160) out[last] += part;
    else out.push(part);
  }
  return out.map((t) => t.trim()).filter((t) => t.length > 0);
}

/** Plays a recording; if the file fails, the line goes to `fallback` (the browser voice). */
function play(url: string, end: () => void, fallback: () => void, limit: number): void {
  const a = new Audio(url);
  clip = a;
  clipEnd = end;
  const release = () => {
    if (clip !== a) return false;
    clip = null;
    clipEnd = null;
    return true;
  };
  const finish = () => {
    if (!release()) return;
    end();
    drain();
  };
  a.addEventListener("ended", finish);
  a.addEventListener("error", () => {
    if (!release()) return;
    broken.add(url);
    fallback();
  });
  a.play().catch(() => {
    // Also refused before her first click; the browser voice gets its chance.
    if (release()) fallback();
  });
  // Safety net for a stalled file, so queued lines are not stuck behind it.
  window.setTimeout(() => {
    if (clip !== a) return;
    a.pause();
    finish();
  }, limit);
}

export function speak(text: string, lang: Lang, opts: SpeakOptions = {}): void {
  let fired = false;
  // True once this aside has cut in, so only then does its end give the parked lines back.
  let cutIn = false;
  const end = () => {
    if (fired) return;
    if (opts.aside) {
      fired = true;
      if (cutIn) asides -= 1;
      if (cutIn && asides === 0) {
        const waitingEnds = parked;
        parked = [];
        waitingEnds.forEach((fn) => fn());
      }
      opts.onEnd?.();
      return;
    }
    if (asides > 0) {
      if (!parked.includes(end)) parked.push(end);
      return;
    }
    fired = true;
    opts.onEnd?.();
  };
  const estimate = 700 + text.length * 65;
  const s = synth();
  const voice = enabled && s ? pickVoice(lang) : null;
  const url = enabled ? recordingFor(text, lang) : null;
  if (!url && (!s || !voice)) {
    if (opts.onEnd) window.setTimeout(end, estimate);
    return;
  }
  // Safety net for a lost end event.
  if (opts.onEnd || opts.aside) window.setTimeout(end, estimate * 2 + 4000);

  const browser = () => {
    if (!s || !voice) {
      // A recording failed and there is no local voice: silent, as without both.
      window.setTimeout(end, estimate);
      drain();
      return;
    }
    const parts = sentences(text.replace(/KI-tty/g, "Kitty"));
    const me = {};
    talking.add(me);
    const done = () => {
      if (talking.delete(me)) drain();
    };
    window.setTimeout(done, estimate * 2 + 4000);
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.92;
      u.pitch = 1.15;
      const over = () => {
        live.delete(u);
        if (i === parts.length - 1) {
          end();
          done();
        }
      };
      u.onend = over;
      u.onerror = over;
      live.add(u);
      s.speak(u);
    });
    // A paused or stuck engine would swallow the line.
    s.resume();
  };
  const go = url ? () => play(url, end, browser, estimate * 2 + 4000) : browser;

  if (!activated()) {
    // Only the newest line is kept; it is said on her first click or key press.
    waiting = go;
    return;
  }
  if (opts.aside) {
    const start = () => {
      asides += 1;
      cutIn = true;
      const mine = generation;
      // The cut line's end parks itself (see `end`); queued lines stay and follow the aside.
      synth()?.cancel();
      talking.clear();
      stopClip();
      window.setTimeout(() => {
        // A story line or a stop in this moment wins over the aside.
        if (enabled && mine === generation) go();
        else end();
      }, 70);
    };
    if (held) held.push(start);
    else start();
    return;
  }
  if (opts.queue && opts.patient) {
    if (held || clip || after.length > 0 || talking.size > 0) after.push({ go, end, patient: true });
    else go();
    return;
  }
  if (opts.queue) {
    // Browser lines queue in the browser itself; anything behind or in front of a recording waits here.
    const enqueue = () => {
      if (clip || after.length > 0 || (url && talking.size > 0)) after.push({ go, end });
      else go();
    };
    // A line queued behind one that has not started yet keeps its place behind it.
    if (held) held.push(enqueue);
    else enqueue();
    return;
  }
  cutOff(true);
  generation += 1;
  const mine = generation;
  const lines = [go];
  held = lines;
  // Chrome loses a line spoken in the same moment as a cut-off, so it starts a moment later.
  window.setTimeout(() => {
    if (held === lines) held = null;
    if (mine === generation && enabled) lines.forEach((run) => run());
  }, 70);
}
