import { afterEach, beforeEach, expect, it, vi } from "vitest";

// K8: a spoken count holds the story's lines back. A patient hint that a count number cut must not start again in the
// gap between two numbers (where the next number would only cut it once more); it comes back once the count is over.
// speech.ts reads window at load, so the test imports it fresh.
function fakeBrowser() {
  const said: string[] = [];
  const listeners = new Map<string, ((e: Event) => void)[]>();
  const activation = { hasBeenActive: false };
  let live: { onend?: () => void } | null = null;
  const synth = {
    speaking: false,
    pending: false,
    getVoices: () => [{ lang: "de-CH", name: "Anna", localService: true }],
    addEventListener() {},
    cancel() {
      live = null;
    },
    resume() {},
    speak(u: { text: string; onend?: () => void }) {
      said.push(u.text.trim());
      live = u;
      // The hint is long, a number is short.
      setTimeout(() => {
        if (live === u) u.onend?.();
      }, u.text.startsWith("Hinweis") ? 3000 : 40);
    },
  };
  vi.stubGlobal("window", {
    speechSynthesis: synth,
    setTimeout: (fn: () => void, ms?: number) => setTimeout(fn, ms),
    clearTimeout: (id: number) => clearTimeout(id),
    addEventListener(type: string, fn: (e: Event) => void) {
      listeners.set(type, [...(listeners.get(type) ?? []), fn]);
    },
    removeEventListener() {},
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
  const tap = () => {
    activation.hasBeenActive = true;
    (listeners.get("pointerup") ?? []).forEach((fn) => fn({ isTrusted: true } as Event));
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

const HINT = "Hinweis Korb 41.";
const NUMS = ["Zahl eins 41.", "Zahl zwei 41.", "Zahl drei 41."];

it("a hint a count number cut waits for the end of the count, not for the gap between two numbers", async () => {
  const b = fakeBrowser();
  b.tap();
  const speech = await import("../../src/play/kit/speech.ts");
  await (await import("../../src/play/kit/voice-index.ts")).loadVoiceIndexes();
  speech.speak(HINT, "de", { queue: true, patient: true });
  await vi.advanceTimersByTimeAsync(200);
  expect(b.said).toEqual([HINT]);

  // useCounting: one hold, then the numbers one beat (500 ms) apart, each as a queued count line.
  const release = speech.holdLines();
  for (const n of NUMS) {
    speech.speak(n, "de", { queue: true, count: true });
    await vi.advanceTimersByTimeAsync(500);
  }
  const first = b.said.indexOf(NUMS[0] as string);
  expect(b.said.slice(first), "nothing between the numbers").toEqual(NUMS);

  release();
  await vi.advanceTimersByTimeAsync(500);
  expect(b.said.slice(first)).toEqual([...NUMS, HINT]);
});

it("a hint asked for during a count also waits for its end", async () => {
  const b = fakeBrowser();
  b.tap();
  const speech = await import("../../src/play/kit/speech.ts");
  await (await import("../../src/play/kit/voice-index.ts")).loadVoiceIndexes();
  const release = speech.holdLines();
  speech.speak(NUMS[0] as string, "de", { queue: true, count: true });
  speech.speak(HINT, "de", { queue: true, patient: true });
  await vi.advanceTimersByTimeAsync(500);
  speech.speak(NUMS[1] as string, "de", { queue: true, count: true });
  await vi.advanceTimersByTimeAsync(500);
  expect(b.said).toEqual([NUMS[0], NUMS[1]]);
  expect(speech.isSpeaking(), "the hint still waits").toBe(true);
  release();
  await vi.advanceTimersByTimeAsync(500);
  expect(b.said).toEqual([NUMS[0], NUMS[1], HINT]);
});
