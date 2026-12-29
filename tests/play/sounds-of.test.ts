import { beforeAll, expect, it } from "vitest";
import { joined } from "../../src/play/kit/pieces.ts";
import { soundsOf } from "../../src/play/kit/speech.ts";
import INDEX_DE from "../../src/play/kit/voice-index-de.ts";
import { loadVoiceIndex } from "../../src/play/kit/voice-index.ts";

// Two recorded lines from the index, whatever they are today, and lines no recording has.
const [a, b] = Object.keys(INDEX_DE).filter((t) => t.length > 3);
// The app loads a language's index on first use; a story waits for it before it opens.
beforeAll(() => loadVoiceIndex("de"));
const rec = (de: string) => ({ de, tr: "" });
const unrecorded = "Diese Zeile ist nicht aufgenommen 41.";

it("counts one sound per piece when every piece is recorded", () => {
  expect(soundsOf(joined(rec(a as string), rec(b as string)), "de")).toBe(2);
});

it("counts one sound for a recorded whole line", () => {
  expect(soundsOf(rec(a as string), "de")).toBe(1);
});

it("counts the device voice's sentence groups when a piece is unrecorded", () => {
  const short = joined(rec(a as string), rec(unrecorded));
  expect(soundsOf(short, "de")).toBe(1);
  // Sentence groups stay under 160 characters: ten sentences of 24 make a group of six and one of four.
  expect(soundsOf(rec(Array.from({ length: 10 }, () => "Ein Satz ohne Aufnahme.").join(" ")), "de")).toBe(2);
});
