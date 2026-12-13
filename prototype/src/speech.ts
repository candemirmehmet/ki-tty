import type { Lang } from "./text";

// Narration with the operating system's own voices (ADR-0003). Only local voices are used,
// so nothing is sent over the network: Chrome's "Google" voices are online and are skipped.
let voices: SpeechSynthesisVoice[] = [];
let enabled = true;
const listeners: (() => void)[] = [];

function load() {
  voices = window.speechSynthesis.getVoices();
  listeners.forEach((fn) => fn());
}
if ("speechSynthesis" in window) {
  load();
  window.speechSynthesis.onvoiceschanged = load;
}

export function onVoicesChanged(fn: () => void) {
  listeners.push(fn);
}

function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  const preferred = lang === "de" ? "Anna" : "Yelda";
  const local = voices.filter((v) => v.localService && v.lang.toLowerCase().startsWith(lang));
  return local.find((v) => v.name.startsWith(preferred)) ?? local[0] ?? null;
}

export function voicesLoaded() {
  return voices.length > 0;
}

export function hasVoice(lang: Lang) {
  return pickVoice(lang) !== null;
}

export function setSpeechEnabled(v: boolean) {
  enabled = v;
  if (!v) window.speechSynthesis?.cancel();
}

export function speak(text: string, lang: Lang, opts: { queue?: boolean } = {}) {
  if (!enabled || !("speechSynthesis" in window)) return;
  if (!opts.queue) window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/KI-tty/g, "Kitty"));
  const v = pickVoice(lang);
  if (v) u.voice = v;
  u.lang = v?.lang ?? (lang === "de" ? "de-DE" : "tr-TR");
  u.rate = 0.92;
  u.pitch = 1.15;
  window.speechSynthesis.speak(u);
}

// D1 design page: speak one line and report progress and the end. Only a local voice is used;
// without one it returns false and the caller shows the playing state silently.
export function speakTracked(
  text: string,
  lang: Lang,
  on: { boundary?: (charIndex: number) => void; end: () => void },
): boolean {
  if (!enabled || !("speechSynthesis" in window)) return false;
  const v = pickVoice(lang);
  if (!v) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = v;
  u.lang = v.lang;
  u.rate = 0.92;
  u.pitch = 1.15;
  u.onboundary = (e) => on.boundary?.(e.charIndex);
  u.onend = () => on.end();
  u.onerror = () => on.end();
  window.speechSynthesis.speak(u);
  return true;
}

export function stopSpeech() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}
