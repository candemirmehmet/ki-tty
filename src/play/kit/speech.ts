// Spoken lines with the computer's own voices (ADR-0003), as in prototype/src/speech.ts. Only local
// voices are used, so nothing goes over the network: Chrome's online "Google" voices are skipped. With
// no local voice for the language KI-tty stays silent; the bubble still shows the line.
import type { Lang } from "./types.ts";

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

export function setSpeechEnabled(on: boolean): void {
  enabled = on;
  if (!on) stopSpeech();
}

export function stopSpeech(): void {
  generation += 1;
  waiting = null;
  held = null;
  synth()?.cancel();
}

export interface SpeakOptions {
  /** Wait for what is being said instead of cutting it off. */
  readonly queue?: boolean;
  /** Called once when the line is over: spoken, cut off, or (silent) after the time it would take. */
  readonly onEnd?: () => void;
}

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

export function speak(text: string, lang: Lang, opts: SpeakOptions = {}): void {
  let fired = false;
  const end = () => {
    if (fired) return;
    fired = true;
    opts.onEnd?.();
  };
  const estimate = 700 + text.length * 65;
  const s = synth();
  const voice = enabled && s ? pickVoice(lang) : null;
  if (!s || !voice) {
    if (opts.onEnd) window.setTimeout(end, estimate);
    return;
  }
  // Safety net for a lost end event.
  if (opts.onEnd) window.setTimeout(end, estimate * 2 + 4000);

  const start = () => {
    const parts = sentences(text.replace(/KI-tty/g, "Kitty"));
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.92;
      u.pitch = 1.15;
      const over = () => {
        live.delete(u);
        if (i === parts.length - 1) end();
      };
      u.onend = over;
      u.onerror = over;
      live.add(u);
      s.speak(u);
    });
    // A paused or stuck engine would swallow the line.
    s.resume();
  };

  if (!activated()) {
    // Only the newest line is kept; it is said on her first click or key press.
    waiting = start;
    return;
  }
  if (opts.queue) {
    // A line queued behind one that has not started yet keeps its place behind it.
    if (held) held.push(start);
    else start();
    return;
  }
  s.cancel();
  generation += 1;
  const mine = generation;
  const lines = [start];
  held = lines;
  // Chrome loses a line spoken in the same moment as a cut-off, so it starts a moment later.
  window.setTimeout(() => {
    if (held === lines) held = null;
    if (mine === generation && enabled) lines.forEach((run) => run());
  }, 70);
}
