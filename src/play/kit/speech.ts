// Spoken lines. A line in the voice script (scripts/voice/) plays its MP3 from public/audio/kitty/;
// every other line uses the computer's own voices (ADR-0003), as in prototype/src/speech.ts. Only local
// voices are used, so nothing goes over the network: Chrome's online "Google" voices are skipped. With
// neither a recording nor a local voice KI-tty stays silent; the bubble still shows the line.
import type { Bi, Lang } from "./types.ts";
import { cueOf, loadVoiceIndex, voiceIndex } from "./voice-index.ts";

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
// at audio/kitty/<lang>/<cueId>.mp3, asked for with its signature (?v=), so a new recording is a new address.
// The file is assumed, not checked; a missing one falls back to the browser voice. `env` is absent when
// Node loads this file (scripts/voice/extract-cues.ts).
const AUDIO_BASE = `${import.meta.env?.BASE_URL ?? "/"}audio/kitty/`;

/**
 * Files that failed to load, with when and how often. A failed file rests (its lines take the device voice)
 * and is tried again on its next use after the rest: 10 s, doubling per failure, at most 5 min. One dropped
 * request on patchy Wi-Fi then costs one line, not the rest of the session.
 */
const failed = new Map<string, { at: number; times: number }>();
const RETRY_MS = 10_000;
const RETRY_MAX_MS = 300_000;

function resting(url: string): boolean {
  const f = failed.get(url);
  return f !== undefined && Date.now() - f.at < Math.min(RETRY_MS * 2 ** (f.times - 1), RETRY_MAX_MS);
}

/** The address of the recording of `text`, without the rest check (`warmLines`, `storyClips`). */
function clipUrl(entry: string, lang: Lang): string {
  const { cueId, signature } = cueOf(entry);
  return `${AUDIO_BASE}${lang}/${cueId}.mp3${signature ? `?v=${signature}` : ""}`;
}

function recordingFor(text: string, lang: Lang): string | null {
  const ids = voiceIndex(lang);
  if (!ids || !Object.hasOwn(ids, text)) return null;
  const url = clipUrl(ids[text] as string, lang);
  return resting(url) ? null : url;
}

/** How long a line waits for its language's index before it takes the device voice. */
const INDEX_WAIT_MS = 4000;

/** The story's own clips first (its folder name as cue prefix), then the kit's, then the numbers 0 to 100. */
export async function storyClips(storyId: string, lang: Lang): Promise<string[]> {
  const ids = await loadVoiceIndex(lang);
  if (!ids) return [];
  const prefix = `${storyId.toLowerCase().replace(/[^a-z0-9_]+/g, "_")}.`;
  const rank = (cueId: string): number => {
    if (cueId.startsWith(prefix)) return 0;
    if (cueId.startsWith("kit.")) return 1;
    const n = /^num\.n(\d+)$/.exec(cueId);
    return n && Number(n[1]) <= 100 ? 2 : -1;
  };
  const out: string[][] = [[], [], []];
  const seen = new Set<string>();
  for (const entry of Object.values(ids)) {
    const r = rank(cueOf(entry).cueId);
    const url = clipUrl(entry, lang);
    if (r >= 0 && !seen.has(url)) {
      seen.add(url);
      out[r]?.push(url);
    }
  }
  return out.flat();
}

const warmed = new Set<string>();
/**
 * Fetches the recordings of `texts` ahead of their turn (a count's next numbers), so they come from the
 * cache when said. Lines without a loaded index or recording are skipped; nothing is fetched twice.
 */
export function warmLines(texts: readonly string[], lang: Lang): void {
  if (!enabled || typeof fetch === "undefined") return;
  for (const text of texts) {
    const url = recordingFor(text, lang);
    if (!url || warmed.has(url)) continue;
    warmed.add(url);
    fetch(url).catch(() => warmed.delete(url));
  }
}

function onVoicesChanged(fn: () => void): () => void {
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

function hasVoice(lang: Lang): boolean {
  return pickVoice(lang) !== null;
}

/** Languages in which a line needed the device voice and found none, so she did not hear it. */
const gapped = new Set<Lang>();
const gapListeners = new Set<() => void>();

/** Told when a language first goes unheard, and when the voices change (one may arrive late). */
export function onVoiceGap(fn: () => void): () => void {
  gapListeners.add(fn);
  const off = onVoicesChanged(fn);
  return () => {
    gapListeners.delete(fn);
    off();
  };
}

/** True once a line in `lang` needed the device voice and the device still has none for `lang`. */
export function voiceGapped(lang: Lang): boolean {
  return gapped.has(lang) && !hasVoice(lang);
}

// A browser driven by a check script stays silent: the system voice ignores the browser's mute.
const ROBOT = typeof navigator !== "undefined" && navigator.webdriver === true;

export function setSpeechEnabled(on: boolean): void {
  enabled = on && !ROBOT;
  if (!on) stopSpeech();
}

// ---------------------------------------------------------------------------------------------------
// One voice at a time. Every line, recorded or device voice, is a job in one queue, and exactly one
// job sounds at any moment: the next one starts only after the current one has ended and every
// recording is paused and the device voice is quiet. Nothing else in the app starts a voice.
// ---------------------------------------------------------------------------------------------------

interface SpeakOptions {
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
  /** The line's recorded pieces (`joined`); said back to back, or the whole text by the device voice. */
  readonly parts?: readonly string[];
  /** Who asked for the line (a `Hint`): `dropOwned(owner)` drops it when what it talks about is gone. */
  readonly owner?: object;
  /** A number of a spoken count (`useCounting`): it goes on while `holdLines` holds the story's lines back. */
  readonly count?: boolean;
}

interface Job {
  readonly text: string;
  readonly lang: Lang;
  readonly parts?: readonly string[];
  readonly patient: boolean;
  readonly aside: boolean;
  readonly owner?: object;
  /** Tells the caller the line is over. Safe to call more than once. */
  readonly end: () => void;
}

/** Lines waiting, in order. Patient lines (hints) stay behind the story's own lines. */
let queue: Job[] = [];
/** The line sounding now, or about to (waiting for silence). */
let current: Job | null = null;
/** Stops whatever `current` is doing; set while it sounds. */
let stopCurrent: (() => void) | null = null;
/** Bumped on every start and cut, so late events of an old line change nothing. */
let token = 0;
/** No line starts before this moment: browsers lose a line spoken right after a cut. */
let notBefore = 0;
let pumpTimer = 0;
/** Ends of lines an aside cut; they are told once the aside is over. */
let parked: (() => void)[] = [];
/** Lines asked for before her first tap, in order: browsers stay silent until then, so none ends early. */
let waiting: { job: Job; opts: SpeakOptions }[] = [];
/** Open holds (`holdLines`); one token per hold, so a release after `stopSpeech` cleared them changes nothing. */
const holds = new Set<symbol>();
/** Lines that came while a hold was open, in arrival order with their options; added when the last hold ends. */
let held: { job: Job; opts: SpeakOptions }[] = [];

/** Every recording made, so none can keep playing unseen. */
const clips = new Set<HTMLAudioElement>();

const DEV = import.meta.env?.DEV === true;
const voiceLog: { t: number; what: string; text: string }[] = [];
if (DEV && typeof window !== "undefined") (window as unknown as { __voiceLog: typeof voiceLog }).__voiceLog = voiceLog;
/** Development only: a timeline of every start and end (window.__voiceLog). */
function trace(what: string, text: string): void {
  if (!DEV) return;
  voiceLog.push({ t: Math.round(performance.now()), what, text });
  if (voiceLog.length > 500) voiceLog.shift();
}

function estimate(text: string): number {
  return 700 + text.length * 65;
}

/** Set on her first trusted tap or key press; older Safari has no navigator.userActivation. */
let tapped = false;
function activated(): boolean {
  const a = typeof navigator !== "undefined" ? navigator.userActivation : undefined;
  return a !== undefined ? a.hasBeenActive : tapped;
}

/** True once the page may sound: her first tap or key press has happened. */
export function isActivated(): boolean {
  return activated();
}

const activationListeners = new Set<() => void>();
/** Set once the waiting lines went to the queue and the listeners were told; once per page. */
let woken = false;

/** Told once, on her first tap or key press that allows sound; returns the unsubscribe. */
export function onActivation(fn: () => void): () => void {
  activationListeners.add(fn);
  return () => {
    activationListeners.delete(fn);
  };
}

/** How long the start screen waits for the click a touch sends after the touchend that woke the page. */
const SETTLE_WAIT_MS = 600;

/**
 * Told once, after her first tap is over: on the click that follows the waking event (a touch wakes the page on
 * touchend and sends its click after it), or SETTLE_WAIT_MS later if no click comes (a key, a long press).
 * Returns the cancel.
 */
export function onActivationSettled(fn: () => void): () => void {
  let over = false;
  let timer: number | undefined;
  let off = () => {};
  const stop = () => {
    over = true;
    off();
    window.removeEventListener("click", settle, { capture: true });
    if (timer !== undefined) window.clearTimeout(timer);
  };
  function settle() {
    if (over) return;
    stop();
    fn();
  }
  const wait = () => {
    if (over) return;
    window.addEventListener("click", settle, { capture: true });
    timer = window.setTimeout(settle, SETTLE_WAIT_MS);
  };
  if (woken) wait();
  else off = onActivation(wait);
  return stop;
}

/** Pauses every recording and silences the device voice; true if the device voice had to be cancelled. */
function silenceAll(): boolean {
  clips.forEach((c) => c.pause());
  clips.clear();
  const s = synth();
  const busy = s !== undefined && (s.speaking || s.pending || live.size > 0);
  if (busy) s.cancel();
  live.clear();
  return busy;
}

function schedule(ms: number): void {
  if (pumpTimer) window.clearTimeout(pumpTimer);
  pumpTimer = window.setTimeout(() => {
    pumpTimer = 0;
    pump();
  }, Math.max(0, ms));
}

/** Starts the next line if nothing sounds. */
function pump(): void {
  if (current || queue.length === 0) return;
  // During a count a hint waits for its end: started in the gap between two numbers, the next number cuts it again.
  const at = holds.size > 0 ? queue.findIndex((j) => !j.patient) : 0;
  if (at < 0) return;
  const wait = notBefore - Date.now();
  if (wait > 0) {
    schedule(wait);
    return;
  }
  const job = queue.splice(at, 1)[0] as Job;
  current = job;
  token += 1;
  start(job, token);
}

/** The current line is over: tell its caller, then go on with the next. */
function finish(job: Job, mine: number): void {
  if (mine !== token || current !== job) return;
  token += 1;
  stopCurrent = null;
  current = null;
  trace("end", job.text);
  job.end();
  if (job.aside && !queue.some((j) => j.aside)) {
    const ends = parked;
    parked = [];
    ends.forEach((fn) => fn());
  }
  pump();
}

/**
 * Waits until the device voice is quiet before a line starts. Browsers do not always stop it at once
 * after cancel() (Safari), and Chrome can leave its flag stuck, so the wait ends after 600 ms.
 */
function whenQuiet(mine: number, go: () => void): void {
  const s = synth();
  const t0 = Date.now();
  const tick = () => {
    if (mine !== token) return;
    if (!s || !(s.speaking || s.pending)) go();
    else if (Date.now() - t0 > 600) {
      s.cancel();
      window.setTimeout(() => {
        if (mine === token) go();
      }, 120);
    } else window.setTimeout(tick, 30);
  };
  tick();
}

function start(job: Job, mine: number, indexed = false): void {
  // The index of a language loads on first use: the line waits for it (at most INDEX_WAIT_MS), once.
  if (!indexed && enabled && !voiceIndex(job.lang)) {
    stopCurrent = null;
    void Promise.race([loadVoiceIndex(job.lang), new Promise((ok) => window.setTimeout(ok, INDEX_WAIT_MS))]).then(() => {
      if (mine === token) start(job, mine, true);
    });
    return;
  }
  const cancelled = silenceAll();
  const limit = estimate(job.text) * 2 + 4000;
  // A lost end event never blocks the queue: the line is over after twice its expected time.
  const guard = window.setTimeout(() => {
    if (mine !== token) return;
    stopCurrent?.();
    finish(job, mine);
  }, limit);
  const done = () => {
    window.clearTimeout(guard);
    finish(job, mine);
  };
  // A line of pieces plays only if every piece is recorded; one voice per line, never mixed.
  const pieceUrls = enabled && job.parts ? job.parts.map((p) => recordingFor(p, job.lang)) : null;
  const urls: string[] | null =
    pieceUrls && pieceUrls.every((u) => u !== null)
      ? (pieceUrls as string[])
      : !job.parts && enabled
        ? [recordingFor(job.text, job.lang)].filter((u): u is string => u !== null)
        : null;
  if (DEV && enabled && (!urls || urls.length === 0)) console.warn("[voice] no recording, device voice reads:", job.text);
  const begin = () =>
    whenQuiet(mine, () => {
      if (urls && urls.length > 0) playClips(urls, job, mine, done);
      else deviceVoice(job, mine, done);
    });
  if (cancelled) {
    window.setTimeout(() => {
      if (mine === token) begin();
    }, 70);
  } else begin();
}

/** Plays recordings one after the other as one line; a failed one hands the whole line to the device voice. */
function playClips(urls: readonly string[], job: Job, mine: number, done: () => void): void {
  const [url, ...rest] = urls;
  if (!url) {
    done();
    return;
  }
  playClip(url, job, mine, rest.length === 0 ? done : () => {
    if (mine === token) playClips(rest, job, mine, done);
  });
}

function playClip(url: string, job: Job, mine: number, done: () => void): void {
  const a = new Audio(url);
  clips.add(a);
  stopCurrent = () => a.pause();
  let over = false;
  const end = () => {
    if (over) return;
    over = true;
    clips.delete(a);
    done();
  };
  a.addEventListener("ended", end);
  a.addEventListener("playing", () => {
    if (mine !== token) {
      a.pause();
      return;
    }
    failed.delete(url);
    if (DEV && (clips.size > 1 || synth()?.speaking)) console.warn("[voice] overlap at", job.text);
    trace("start clip", job.text);
  });
  const fallBack = () => {
    if (over || mine !== token) return;
    over = true;
    clips.delete(a);
    a.pause();
    deviceVoice(job, mine, done);
  };
  a.addEventListener("error", () => {
    failed.set(url, { at: Date.now(), times: (failed.get(url)?.times ?? 0) + 1 });
    fallBack();
  });
  a.play().catch(() => {
    // Refused (not yet allowed) or interrupted: the device voice gets its chance, alone.
    if (!a.paused) return;
    fallBack();
  });
}

function deviceVoice(job: Job, mine: number, done: () => void): void {
  const s = synth();
  const voice = enabled && s ? pickVoice(job.lang) : null;
  if (!s || !voice) {
    // Neither a recording nor a voice: silent for the time the line would take, so the order holds.
    // With the sound off nothing is missing, so only a line that should have sounded opens the gap.
    if (enabled && !gapped.has(job.lang)) {
      gapped.add(job.lang);
      gapListeners.forEach((fn) => fn());
    }
    stopCurrent = null;
    window.setTimeout(() => {
      if (mine === token) done();
    }, enabled ? estimate(job.text) : 0);
    return;
  }
  const parts = sentences(job.text.replace(/KI-tty/g, "Kitty"));
  stopCurrent = () => s.cancel();
  trace("start device", job.text);
  parts.forEach((part, i) => {
    const u = new SpeechSynthesisUtterance(part);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.92;
    u.pitch = 1.15;
    const over = () => {
      live.delete(u);
      if (i === parts.length - 1 && mine === token) done();
    };
    u.onend = over;
    u.onerror = over;
    live.add(u);
    s.speak(u);
  });
  // A paused or stuck engine would swallow the line.
  s.resume();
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

/**
 * Stops the line sounding now. With `park`, its end waits for the aside that cut it; with `keepHint`,
 * a hint that was sounding goes back to the end of the queue and is said again from the start.
 */
function cutCurrent(park: boolean, keepHint = true): (() => void)[] {
  const job = current;
  if (!job) return [];
  token += 1;
  stopCurrent?.();
  stopCurrent = null;
  current = null;
  silenceAll();
  notBefore = Date.now() + 70;
  if (keepHint && job.patient) {
    queue.push(job);
    return [];
  }
  if (park && !job.aside) {
    parked.push(job.end);
    return [];
  }
  return [job.end];
}

/** True while a line is being said or is waiting its turn. */
export function isSpeaking(): boolean {
  return current !== null || queue.length > 0 || waiting.length > 0 || held.length > 0;
}

export function stopSpeech(): void {
  const before = waiting;
  waiting = [];
  holds.clear();
  const ends = [
    ...cutCurrent(false, false),
    ...queue.map((j) => j.end),
    ...held.map((h) => h.job.end),
    ...parked,
    ...before.map((w) => w.job.end),
  ];
  queue = [];
  held = [];
  parked = [];
  silenceAll();
  ends.forEach((fn) => fn());
}

/**
 * Drops every line waiting in the queue or held back by a count (a language switch: they are in the
 * old language). Their ends wait for the next aside, like a line an aside cuts, so the story's chain
 * goes on after it. A hint that sounds now is cut and not said again.
 */
export function dropQueued(): void {
  const hint = current?.patient ? cutCurrent(true, false) : [];
  parked.push(...hint, ...queue.map((j) => j.end), ...held.map((h) => h.job.end), ...waiting.map((w) => w.job.end));
  queue = [];
  held = [];
  waiting = [];
}

/** Drops the lines of one `owner`, waiting or sounding, and tells their callers at once. */
export function dropOwned(owner: object): void {
  const mine = [...queue, ...held.map((h) => h.job), ...waiting.map((w) => w.job)].filter((j) => j.owner === owner);
  queue = queue.filter((j) => j.owner !== owner);
  held = held.filter((h) => h.job.owner !== owner);
  waiting = waiting.filter((w) => w.job.owner !== owner);
  const ends = [...(current?.owner === owner ? cutCurrent(false, false) : []), ...mine.map((j) => j.end)];
  ends.forEach((fn) => fn());
  pump();
}

/**
 * Holds back KI-tty's new lines while a count speaks its numbers (`useCounting`), so a story line
 * neither cuts the numbers nor slips in between them. Asides and count numbers still go through; patient
 * hints wait in the queue until the count is over. Returns the release; it is safe to call more than once.
 * When the last hold ends, the held lines are added in the order they came, as if they came now.
 */
export function holdLines(): () => void {
  const mine = Symbol("hold");
  holds.add(mine);
  return () => {
    if (!holds.delete(mine) || holds.size > 0) return;
    const list = held;
    held = [];
    list.forEach((h) => add(h.job, h.opts));
    pump();
  };
}

function add(job: Job, opts: SpeakOptions): void {
  if (holds.size > 0 && !job.aside && !job.patient && opts.count !== true) {
    held.push({ job, opts });
    return;
  }
  let ends: (() => void)[] = [];
  if (job.aside) {
    // An aside cuts what sounds; queued lines stay and follow it. Of two asides only the newer is said.
    const older = queue.filter((j) => j.aside);
    queue = [job, ...queue.filter((j) => !j.aside)];
    ends = [...cutCurrent(true), ...older.map((j) => j.end)];
  } else if (opts.queue && opts.patient) {
    queue.push(job);
  } else if (opts.queue) {
    // Behind the story's own lines, ahead of patient hints; a hint sounding now steps back for it.
    const firstPatient = queue.findIndex((j) => j.patient);
    if (firstPatient < 0) queue.push(job);
    else queue.splice(firstPatient, 0, job);
    if (current?.patient) {
      const hint = current;
      cutCurrent(false);
      // cutCurrent put the hint last; it belongs at the head of the hints, behind this line.
      queue = queue.filter((j) => j !== hint);
      const at = queue.findIndex((j) => j.patient);
      if (at < 0) queue.push(hint);
      else queue.splice(at, 0, hint);
    }
  } else {
    // A new story line: what sounds and what waits is dropped, except patient hints.
    const dropped = queue.filter((j) => !j.patient);
    queue = [job, ...queue.filter((j) => j.patient)];
    ends = [...cutCurrent(false), ...dropped.map((j) => j.end)];
    if (!queue.some((j) => j.aside)) {
      ends.push(...parked);
      parked = [];
    }
    notBefore = Math.max(notBefore, Date.now() + 70);
  }
  // Tell callers after the queue is settled, so a line they ask for in return lands behind this one.
  ends.forEach((fn) => fn());
  pump();
}

/** Once sound is allowed: the waiting lines go to the queue in order, then the listeners are told. */
function wakeUp(): void {
  if (woken) return;
  woken = true;
  const list = waiting;
  waiting = [];
  list.forEach((w) => add(w.job, w.opts));
  activationListeners.forEach((fn) => fn());
}

if (typeof window !== "undefined") {
  const wake = (e: Event) => {
    if (e.isTrusted) tapped = true;
    // A touch's pointerdown does not yet allow sound; wait for the event that does.
    if (activated()) wakeUp();
  };
  for (const ev of ["pointerup", "touchend", "click", "keydown"]) window.addEventListener(ev, wake, { capture: true });
}

export function speak(text: string, lang: Lang, opts: SpeakOptions = {}): void {
  let fired = false;
  const end = () => {
    if (fired) return;
    fired = true;
    opts.onEnd?.();
  };
  if (!enabled) {
    if (opts.onEnd) window.setTimeout(end, estimate(text));
    return;
  }
  const job: Job = { text, lang, parts: opts.parts, patient: opts.patient === true, aside: opts.aside === true, owner: opts.owner, end };
  if (!activated()) {
    // Kept with its options and said on her first tap or key press, in the order the lines came.
    waiting.push({ job, opts });
    return;
  }
  // Sound became allowed before the wake listener saw it: the waiting lines still go first.
  wakeUp();
  add(job, opts);
}

/** How many sounds `speakLine` makes for a line with the sound on: one per piece when every piece is recorded,
 *  one for a recorded whole line, otherwise one per sentence group of the device voice. The walk counts these. */
export function soundsOf(line: Bi, lang: Lang): number {
  const pieces = line.parts?.[lang];
  const recorded = pieces ? pieces.every((p) => recordingFor(p, lang) !== null) : recordingFor(line[lang], lang) !== null;
  if (recorded) return pieces ? pieces.length : 1;
  return sentences(line[lang].replace(/KI-tty/g, "Kitty")).length;
}

/** Speaks a line in the chosen language, with its recorded pieces if it has any (`joined`). */
export function speakLine(line: Bi, lang: Lang, opts: SpeakOptions = {}): void {
  speak(line[lang], lang, { ...opts, parts: line.parts?.[lang] });
}
