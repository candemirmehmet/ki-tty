import { afterEach, beforeEach, expect, it, vi } from "vitest";

// P1: a recording that fails to load is read by the device voice, and tried again on a later use.
// speech.ts reads window at load, so the test imports it fresh.
function fakeBrowser(clipFails: () => boolean) {
  const heard: string[] = [];
  const synth = {
    speaking: false,
    pending: false,
    getVoices: () => [{ lang: "de-CH", name: "Anna", localService: true }],
    addEventListener() {},
    cancel() {},
    resume() {},
    speak(u: { text: string; onend?: () => void }) {
      heard.push(`tts:${u.text}`);
      setTimeout(() => u.onend?.(), 10);
    },
  };
  vi.stubGlobal("window", {
    speechSynthesis: synth,
    setTimeout: (fn: () => void, ms?: number) => setTimeout(fn, ms),
    clearTimeout: (id: number) => clearTimeout(id),
    addEventListener() {},
  });
  vi.stubGlobal("navigator", { userActivation: { hasBeenActive: true }, webdriver: false });
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      readonly text: string;
      constructor(text: string) {
        this.text = text;
      }
    },
  );
  vi.stubGlobal(
    "Audio",
    class {
      paused = true;
      private on = new Map<string, () => void>();
      readonly src: string;
      constructor(src: string) {
        this.src = src;
      }
      addEventListener(type: string, fn: () => void) {
        this.on.set(type, fn);
      }
      pause() {
        this.paused = true;
      }
      play() {
        heard.push(`clip:${this.src}`);
        const fails = clipFails();
        this.paused = fails;
        setTimeout(() => {
          if (fails) this.on.get("error")?.();
          else {
            this.on.get("playing")?.();
            this.on.get("ended")?.();
          }
        }, 10);
        return Promise.resolve();
      }
    },
  );
  return heard;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("reads a line by the device voice after its clip failed, and tries the clip again later", async () => {
  let fail = true;
  const heard = fakeBrowser(() => fail);
  const speech = await import("../../src/play/kit/speech.ts");
  const index = await import("../../src/play/kit/voice-index.ts");
  await index.loadVoiceIndexes();
  const line = Object.keys(index.voiceIndex("de") ?? {}).find((t) => t.length > 3) as string;
  const clips = () => heard.filter((h) => h.startsWith("clip:")).length;

  speech.speak(line, "de");
  await vi.advanceTimersByTimeAsync(500);
  expect(clips()).toBe(1);
  expect(heard).toContain(`tts:${line}`);

  // Right after the failure the device voice reads it without asking for the clip.
  fail = false;
  speech.speak(line, "de");
  await vi.advanceTimersByTimeAsync(500);
  expect(clips()).toBe(1);

  // After a short rest the clip is asked for again and plays.
  await vi.advanceTimersByTimeAsync(15_000);
  speech.speak(line, "de");
  await vi.advanceTimersByTimeAsync(500);
  expect(clips()).toBe(2);
  expect(heard.at(-1)?.startsWith("clip:")).toBe(true);
  expect(heard.at(-1)).toMatch(/\.mp3\?v=\w+$/);
});
