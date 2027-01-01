// A quiet browser for the walk, installed with page.addInitScript before any app script runs. The app stays
// silent in a browser driven by a script (speech.ts and sound.ts read navigator.webdriver), so the walk
// would never reach the voice path. Here the browser says it is not driven, and every sound is stubbed or
// muted instead: the speech queue, the recordings and the tones run for real, and nobody hears them.
// Everything is inside the one function: Playwright sends its source text to the page.

declare global {
  interface Window {
    /** What the app tried to say: each recording's src, and `tts:<text>` for each device-voice utterance. */
    __walkHeard?: string[];
  }
}

export function quietBrowser(): void {
  const heard: string[] = [];
  window.__walkHeard = heard;

  // R-36: a different seed on every load of the page, the same sequence in every fresh test. The order
  // check then sees several draws of a decision without depending on luck in one run.
  let n = 1;
  try {
    n = Number(sessionStorage.getItem("__walkSeed") ?? "0") + 1;
    sessionStorage.setItem("__walkSeed", String(n));
  } catch {
    // about:blank and opaque origins have no storage; the seed stays 1.
  }
  let seed = (0x9e3779b9 ^ Math.imul(n, 0x85ebca6b)) >>> 0;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false, configurable: true });

  // Playwright's injected hit-target check (expectHitTarget) calls elementsFromPoint with the event's point; WebKit
  // sometimes delivers a non-finite one, and the throw would reach the app's error listener and send the story Home.
  // Registered before any app script, so stopping it here keeps it from the app; the click itself goes on.
  window.addEventListener(
    "error",
    (e) => {
      if (!String((e.error as Error | null)?.stack ?? "").includes("expectHitTarget")) return;
      e.stopImmediatePropagation();
      console.log("walk: driver hit-target error");
    },
    true,
  );

  // speech.ts sets voice, lang, rate and pitch, so a real utterance would refuse the fake voice below.
  class FakeUtterance extends EventTarget {
    text: string;
    voice: unknown = null;
    lang = "";
    rate = 1;
    pitch = 1;
    volume = 1;
    onstart: ((e: Event) => void) | null = null;
    onend: ((e: Event) => void) | null = null;
    onerror: ((e: Event) => void) | null = null;
    constructor(text = "") {
      super();
      this.text = text;
    }
  }
  const voice = (name: string, lang: string) => ({ name, lang, localService: true, default: false, voiceURI: name });
  const voices = [voice("Anna", "de-DE"), voice("Yelda", "tr-TR")];
  const live = new Set<FakeUtterance>();
  const fire = (u: FakeUtterance, type: "start" | "end") => {
    const e = new Event(type);
    if (type === "start") u.onstart?.(e);
    else u.onend?.(e);
    u.dispatchEvent(e);
  };
  const end = (u: FakeUtterance) => {
    if (!live.delete(u)) return;
    fire(u, "end");
  };
  class FakeSynth extends EventTarget {
    paused = false;
    get speaking() {
      return live.size > 0;
    }
    get pending() {
      return false;
    }
    getVoices() {
      return voices;
    }
    speak(u: FakeUtterance) {
      heard.push(`tts:${u.text}`);
      live.add(u);
      window.setTimeout(() => {
        if (!live.has(u)) return;
        fire(u, "start");
        window.setTimeout(() => end(u), 40);
      }, 0);
    }
    cancel() {
      [...live].forEach(end);
    }
    pause() {}
    resume() {}
  }
  const synth = new FakeSynth();
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
  Object.defineProperty(window, "SpeechSynthesisUtterance", { value: FakeUtterance, configurable: true, writable: true });
  window.setTimeout(() => synth.dispatchEvent(new Event("voiceschanged")), 0);

  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
    this.muted = true;
    // The recordings are real speech (about 3 s a line). At full length the walk took hours and a check that waits a
    // few seconds for a round's opening lines gave up; four times faster keeps the order and every end event.
    this.playbackRate = 4;
    heard.push(this.currentSrc || this.src);
    return play.call(this);
  };

  const Base = window.AudioContext;
  if (Base) {
    class QuietContext extends Base {
      constructor(opts?: AudioContextOptions) {
        super(opts);
        void super.suspend().catch(() => {});
      }
      override resume(): Promise<void> {
        return Promise.resolve();
      }
    }
    Object.defineProperty(window, "AudioContext", { value: QuietContext, configurable: true, writable: true });
  }
}
