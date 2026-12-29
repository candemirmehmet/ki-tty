// Every sound is made in the browser, as in prototype/src/sound.ts: no files, works offline. Off in calm
// mode and when the sound switch is off (the stage sets that).
import { WRONG_PICK } from "./tuning.ts";

let ctx: AudioContext | null = null;
let enabled = true;

/**
 * One moment, one sound (B7, B17): a second `page`, or a second rising chord (`done`, `tada`), within `ONCE_MS` of
 * the first is dropped. So "Jetzt üben" plus the step change turns one page, and `done` plus `k.react("cheer")`
 * plays one chord.
 */
const ONCE_MS = 250;
const lastAt = new Map<string, number>();
function once(group: "page" | "chord", play: () => void): () => void {
  return () => {
    const now = Date.now();
    const at = lastAt.get(group);
    if (at !== undefined && now - at >= 0 && now - at < ONCE_MS) return;
    lastAt.set(group, now);
    play();
  };
}

export function setSoundEnabled(on: boolean): void {
  // Silent in a browser driven by a check script.
  enabled = on && !(typeof navigator !== "undefined" && navigator.webdriver === true);
}

function ac(): AudioContext | null {
  if (!enabled || typeof AudioContext === "undefined") return null;
  if (!ctx) ctx = new AudioContext();
  // Safari may refuse a resume before her first tap; uncaught, the shell's window listener would send her Home.
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

// A sound is decoration: a browser that refuses one (no AudioContext, a closed context, a bad ramp) must not
// throw inside her click, where the shell would take it for a crash and send her Home.
function quiet(play: () => void): void {
  try {
    play();
  } catch {
    // stay silent
  }
}

function envelope(g: GainNode, t0: number, attack: number, peak: number, decay: number) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
}

function tone(type: OscillatorType, f0: number, f1: number, dur: number, peak = 0.25, delay = 0) {
  quiet(() => toneNow(type, f0, f1, dur, peak, delay));
}

function toneNow(type: OscillatorType, f0: number, f1: number, dur: number, peak: number, delay: number) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t0);
  o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  envelope(g, t0, 0.01, peak, dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function noise(dur: number, type: BiquadFilterType, freq: number, peak = 0.3, delay = 0, q = 1) {
  quiet(() => noiseNow(dur, type, freq, peak, delay, q));
}

function noiseNow(dur: number, type: BiquadFilterType, freq: number, peak: number, delay: number, q: number) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  envelope(g, t0, 0.01, peak, dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t0);
  src.stop(t0 + dur + 0.05);
}

export const sfx = {
  /** A small pop: something picked up or put down. */
  pop: () => tone("sine", 480, 1100, 0.09, 0.3),
  /** A counting ding; `n` raises the note (it wraps after 8). */
  ding: (n: number) => {
    const step = ((Math.max(1, n) - 1) % 8) + 1;
    const f = 523.25 * Math.pow(2, (step * 2) / 12);
    tone("sine", f, f, 0.25, 0.22);
  },
  /** Not that way: a soft spring. */
  boing: () =>
    quiet(() => {
      const c = ac();
      if (!c) return;
      const t0 = c.currentTime;
      const o = c.createOscillator();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      const g = c.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(170, t0);
      o.frequency.exponentialRampToValueAtTime(320, t0 + 0.55);
      lfo.frequency.value = 14;
      lfoGain.gain.setValueAtTime(70, t0);
      lfoGain.gain.exponentialRampToValueAtTime(1, t0 + 0.6);
      lfo.connect(lfoGain).connect(o.frequency);
      envelope(g, t0, 0.01, 0.35, 0.6);
      o.connect(g).connect(c.destination);
      o.start(t0);
      lfo.start(t0);
      o.stop(t0 + 0.7);
      lfo.stop(t0 + 0.7);
    }),
  meow: () =>
    quiet(() => {
      const c = ac();
      if (!c) return;
      const t0 = c.currentTime;
      const o = c.createOscillator();
      const f = c.createBiquadFilter();
      const g = c.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(430, t0);
      o.frequency.linearRampToValueAtTime(800, t0 + 0.18);
      o.frequency.linearRampToValueAtTime(540, t0 + 0.55);
      f.type = "bandpass";
      f.frequency.setValueAtTime(900, t0);
      f.frequency.linearRampToValueAtTime(1600, t0 + 0.2);
      f.frequency.linearRampToValueAtTime(1000, t0 + 0.55);
      f.Q.value = 3;
      envelope(g, t0, 0.06, 0.25, 0.5);
      o.connect(f).connect(g).connect(c.destination);
      o.start(t0);
      o.stop(t0 + 0.65);
    }),
  purr: () =>
    quiet(() => {
      const c = ac();
      if (!c) return;
      const t0 = c.currentTime;
      const dur = 1.3;
      const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource();
      src.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 280;
      const am = c.createGain();
      am.gain.value = 0.5;
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      lfo.frequency.value = 24;
      lfoGain.gain.value = 0.5;
      lfo.connect(lfoGain).connect(am.gain);
      const out = c.createGain();
      envelope(out, t0, 0.15, 0.9, dur - 0.15);
      src.connect(f).connect(am).connect(out).connect(c.destination);
      src.start(t0);
      lfo.start(t0);
      src.stop(t0 + dur);
      lfo.stop(t0 + dur);
    }),
  chomp: () => {
    noise(0.06, "bandpass", 1800, 0.4, 0, 2);
    noise(0.06, "bandpass", 1300, 0.35, 0.14, 2);
  },
  sneeze: () => {
    noise(0.22, "bandpass", 800, 0.12, 0, 1);
    noise(0.2, "highpass", 3200, 0.5, 0.3, 1);
  },
  whoosh: () => noise(0.35, "bandpass", 1100, 0.18, 0, 0.8),
  /** A snip, for cutting. */
  snip: () => {
    noise(0.05, "highpass", 4200, 0.35, 0, 1);
    noise(0.05, "highpass", 3600, 0.3, 0.09, 1);
  },
  /** A wooden click, for blocks and building. */
  clack: () => tone("square", 900, 600, 0.05, 0.12),
  tumble: () => {
    [0, 0.12, 0.24, 0.36].forEach((d, i) => tone("sine", 700 - i * 110, 300 - i * 45, 0.08, 0.25, 0.35 + d));
    tone("sine", 130, 45, 0.35, 0.5, 0.82);
  },
  tada: once("chord", () =>
    [0, 4, 7, 12].forEach((s, i) => {
      const f = 523.25 * Math.pow(2, s / 12);
      tone("triangle", f, f, 0.2, 0.18, i * 0.09);
    }),
  ),
  /** Picked up: a small rising pop. Automatic in PickPlace (click to hold, or start of a drag). */
  pickUp: () => tone("sine", 520, 980, 0.08, 0.24),
  /** Put down where it belongs: a soft falling pop with a little thud. Automatic when `onPlace` returns true. */
  place: () => {
    tone("sine", 820, 420, 0.1, 0.26);
    noise(0.07, "lowpass", 380, 0.25, 0.02, 0.7);
  },
  /** A row or a group is complete: two bright notes. The story calls it. */
  group: () => {
    tone("triangle", 659.25, 659.25, 0.16, 0.18);
    tone("triangle", 987.77, 987.77, 0.26, 0.18, 0.12);
  },
  /** The whole task is done: a rising chord with a sparkle. The story calls it (`k.react("cheer")` plays tada and purr). */
  done: once("chord", () => {
    [0, 4, 7, 12].forEach((s, i) => {
      const f = 523.25 * Math.pow(2, s / 12);
      tone("triangle", f, f, 0.22, 0.18, i * 0.09);
    });
    [0, 1, 2].forEach((i) => tone("sine", 2093 * Math.pow(2, (i * 4) / 12), 2093 * Math.pow(2, (i * 4) / 12), 0.12, 0.07, 0.45 + i * 0.08));
  }),
  /** Look again: a soft "hm hm", never a buzzer. A tap on a not-yet target; on her wrong pick only when `WRONG_PICK.sound`. */
  lookAgain: () => {
    tone("sine", 392, 370, 0.16, 0.14);
    tone("sine", 349.23, 330, 0.22, 0.14, 0.2);
  },
  /** A page turns: a new step, a new round, another screen. Automatic in StepNav, PracticeBar, home tiles and the home button. */
  page: once("page", () => {
    noise(0.18, "bandpass", 2600, 0.12, 0, 0.6);
    noise(0.12, "highpass", 4200, 0.06, 0.1, 0.8);
  }),
  /** A button press: a tiny tick. Automatic in BigButton, the why cards and the top bar. */
  tap: () => tone("sine", 660, 560, 0.05, 0.12),
  /** "Du bist dran": her turn begins. */
  turn: () => {
    tone("triangle", 587.33, 587.33, 0.14, 0.18);
    tone("triangle", 880, 880, 0.26, 0.18, 0.13);
  },
};

export type SoundName = keyof typeof sfx;

/** Her wrong pick's sound: `lookAgain` only when `WRONG_PICK.sound` (D23; O1: none). `k.react("wrongPick")` and a
 *  refused drop call it; a story never plays `lookAgain` for a wrong pick itself. */
export function wrongPickSound(): void {
  if (WRONG_PICK.sound) sfx.lookAgain();
}
