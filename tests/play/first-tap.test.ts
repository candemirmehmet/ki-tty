import { afterEach, beforeEach, expect, it, vi } from "vitest";

// A browser before her first tap: lines asked for now are kept, in order, until a trusted tap allows sound.
// speech.ts reads window at load, so each test imports it fresh.
function fakeBrowser() {
  const said: string[] = [];
  const listeners = new Map<string, ((e: Event) => void)[]>();
  const activation = { hasBeenActive: false };
  const synth = {
    speaking: false,
    pending: false,
    getVoices: () => [{ lang: "de-CH", name: "Anna", localService: true }],
    addEventListener() {},
    cancel() {},
    resume() {},
    speak(u: { text: string; onend?: () => void }) {
      said.push(u.text);
      setTimeout(() => u.onend?.(), 10);
    },
  };
  vi.stubGlobal("window", {
    speechSynthesis: synth,
    setTimeout: (fn: () => void, ms?: number) => setTimeout(fn, ms),
    clearTimeout: (id: number) => clearTimeout(id),
    addEventListener(type: string, fn: (e: Event) => void) {
      listeners.set(type, [...(listeners.get(type) ?? []), fn]);
    },
    removeEventListener(type: string, fn: (e: Event) => void) {
      listeners.set(
        type,
        (listeners.get(type) ?? []).filter((f) => f !== fn),
      );
    },
  });
  vi.stubGlobal("navigator", { userActivation: activation, webdriver: false });
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      readonly text: string;
      constructor(text: string) {
        this.text = text;
      }
    },
  );
  const tap = (type = "pointerup") => {
    activation.hasBeenActive = true;
    (listeners.get(type) ?? []).forEach((fn) => fn({ isTrusted: true } as Event));
  };
  return { said, tap };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("keeps every line before her first tap in order, ends none early, and says them all after the tap", async () => {
  const b = fakeBrowser();
  const speech = await import("../../src/play/kit/speech.ts");
  await (await import("../../src/play/kit/voice-index.ts")).loadVoiceIndexes();
  const ended: string[] = [];
  const woke = vi.fn();
  speech.onActivation(woke);
  speech.speak("Testzeile eins 41.", "de", { onEnd: () => ended.push("eins") });
  speech.speak("Testzeile zwei 41.", "de", { queue: true, onEnd: () => ended.push("zwei") });
  speech.speak("Testzeile drei 41.", "de", { queue: true, patient: true, onEnd: () => ended.push("drei") });
  await vi.advanceTimersByTimeAsync(20_000);
  expect(ended).toEqual([]);
  expect(b.said).toEqual([]);
  expect(speech.isSpeaking()).toBe(true);
  expect(speech.isActivated()).toBe(false);
  expect(woke).not.toHaveBeenCalled();

  b.tap();
  expect(speech.isActivated()).toBe(true);
  expect(woke).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(5000);
  expect(b.said).toEqual(["Testzeile eins 41.", "Testzeile zwei 41.", "Testzeile drei 41."]);
  expect(ended).toEqual(["eins", "zwei", "drei"]);

  b.tap("click");
  expect(woke).toHaveBeenCalledTimes(1);
});

it("tells the activation listeners once even with no line waiting", async () => {
  const b = fakeBrowser();
  const speech = await import("../../src/play/kit/speech.ts");
  await (await import("../../src/play/kit/voice-index.ts")).loadVoiceIndexes();
  const woke = vi.fn();
  const off = speech.onActivation(woke);
  b.tap("keydown");
  b.tap("touchend");
  expect(woke).toHaveBeenCalledTimes(1);
  off();
});

it("stopSpeech ends the waiting lines at once", async () => {
  fakeBrowser();
  const speech = await import("../../src/play/kit/speech.ts");
  await (await import("../../src/play/kit/voice-index.ts")).loadVoiceIndexes();
  const ended: string[] = [];
  speech.speak("Testzeile eins 41.", "de", { onEnd: () => ended.push("eins") });
  speech.speak("Testzeile zwei 41.", "de", { onEnd: () => ended.push("zwei") });
  speech.stopSpeech();
  expect(ended).toEqual(["eins", "zwei"]);
  expect(speech.isSpeaking()).toBe(false);
});

it("dropOwned ends an owner's waiting lines; dropQueued parks the rest until the next new line", async () => {
  const b = fakeBrowser();
  const speech = await import("../../src/play/kit/speech.ts");
  await (await import("../../src/play/kit/voice-index.ts")).loadVoiceIndexes();
  const owner = {};
  const ended: string[] = [];
  speech.speak("Testzeile eins 41.", "de", { onEnd: () => ended.push("eins") });
  speech.speak("Testzeile zwei 41.", "de", { queue: true, patient: true, owner, onEnd: () => ended.push("zwei") });
  speech.dropOwned(owner);
  expect(ended).toEqual(["zwei"]);
  speech.dropQueued();
  expect(ended).toEqual(["zwei"]);
  expect(speech.isSpeaking()).toBe(false);
  b.tap();
  await vi.advanceTimersByTimeAsync(5000);
  expect(b.said).toEqual([]);
  speech.speak("Testzeile drei 41.", "de", { onEnd: () => ended.push("drei") });
  expect(ended).toEqual(["zwei", "eins"]);
  await vi.advanceTimersByTimeAsync(5000);
  expect(b.said).toEqual(["Testzeile drei 41."]);
  expect(ended).toEqual(["zwei", "eins", "drei"]);
});

// A touch sends its click after touchend, where the tap woke the page; the start screen stays until that click, so
// the click lands on the start screen and never on the story under it.
it("onActivationSettled waits for the click that follows the waking tap", async () => {
  const b = fakeBrowser();
  const speech = await import("../../src/play/kit/speech.ts");
  await (await import("../../src/play/kit/voice-index.ts")).loadVoiceIndexes();
  const settled = vi.fn();
  speech.onActivationSettled(settled);
  b.tap("pointerup");
  b.tap("touchend");
  await vi.advanceTimersByTimeAsync(0);
  expect(speech.isActivated()).toBe(true);
  expect(settled).not.toHaveBeenCalled();
  b.tap("click");
  expect(settled).toHaveBeenCalledTimes(1);
  b.tap("click");
  await vi.advanceTimersByTimeAsync(20_000);
  expect(settled).toHaveBeenCalledTimes(1);
});

it("onActivationSettled ends on its own when no click follows, and its cancel tells nothing", async () => {
  const b = fakeBrowser();
  const speech = await import("../../src/play/kit/speech.ts");
  await (await import("../../src/play/kit/voice-index.ts")).loadVoiceIndexes();
  const settled = vi.fn();
  const cancelled = vi.fn();
  speech.onActivationSettled(settled);
  const cancel = speech.onActivationSettled(cancelled);
  cancel();
  b.tap("keydown");
  expect(settled).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(5000);
  expect(settled).toHaveBeenCalledTimes(1);
  // Asked once the page is already awake: no click is waited for that has passed already.
  const late = vi.fn();
  speech.onActivationSettled(late);
  await vi.advanceTimersByTimeAsync(5000);
  expect(late).toHaveBeenCalledTimes(1);
  b.tap("click");
  expect(cancelled).not.toHaveBeenCalled();
  expect(late).toHaveBeenCalledTimes(1);
});
