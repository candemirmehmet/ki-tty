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
  if (!on) synth()?.cancel();
}

export function stopSpeech(): void {
  synth()?.cancel();
}

export interface SpeakOptions {
  /** Wait for what is being said instead of cutting it off. */
  readonly queue?: boolean;
  /** Called once when the line is over: spoken, cut off, or (silent) after the time it would take. */
  readonly onEnd?: () => void;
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
  if (!opts.queue) s.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/KI-tty/g, "Kitty"));
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.92;
  u.pitch = 1.15;
  u.onend = () => {
    live.delete(u);
    end();
  };
  u.onerror = () => {
    live.delete(u);
    end();
  };
  live.add(u);
  s.speak(u);
  // Safety net for a lost end event.
  if (opts.onEnd) window.setTimeout(end, estimate * 2 + 4000);
}
