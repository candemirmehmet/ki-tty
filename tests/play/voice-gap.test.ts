import { afterEach, beforeEach, expect, it, vi } from "vitest";

// A browser with a local German voice only. speech.ts reads window at load, so each test imports it fresh.
function fakeBrowser(voices: { lang: string; name: string }[]) {
  const synth = {
    speaking: false,
    pending: false,
    getVoices: () => voices.map((v) => ({ ...v, localService: true })),
    addEventListener() {},
    cancel() {},
    resume() {},
    speak(u: { onend?: () => void }) {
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
  vi.stubGlobal("SpeechSynthesisUtterance", class {});
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("reports a gap once a line in a language without a voice goes unheard", async () => {
  fakeBrowser([{ lang: "de-CH", name: "Anna" }]);
  const speech = await import("../../src/play/kit/speech.ts");
  await (await import("../../src/play/kit/voice-index.ts")).loadVoiceIndexes();
  const told = vi.fn();
  speech.onVoiceGap(told);
  expect(speech.voiceGapped("tr")).toBe(false);
  speech.speak("Bu satır kayıtlı değil 41.", "tr");
  await vi.advanceTimersByTimeAsync(200);
  expect(speech.voiceGapped("tr")).toBe(true);
  expect(speech.voiceGapped("de")).toBe(false);
  expect(told).toHaveBeenCalled();
});

it("reports no gap for a language with a voice, nor while the sound is off", async () => {
  fakeBrowser([{ lang: "de-CH", name: "Anna" }]);
  const speech = await import("../../src/play/kit/speech.ts");
  await (await import("../../src/play/kit/voice-index.ts")).loadVoiceIndexes();
  speech.speak("Diese Zeile ist nicht aufgenommen 41.", "de");
  speech.setSpeechEnabled(false);
  speech.speak("Bu satır kayıtlı değil 41.", "tr");
  await vi.advanceTimersByTimeAsync(5000);
  expect(speech.voiceGapped("de")).toBe(false);
  expect(speech.voiceGapped("tr")).toBe(false);
});
