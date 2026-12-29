// The recordings' index, one module per language: voice-index-de.ts and voice-index-tr.ts, written by
// `npm run voice:cues` (scripts/voice/README.md). Each maps an exact line to "<cueId> <signature>". They are
// not part of the app's first load: a language's index is loaded when a line, a story or a count first needs
// it, and a story waits for both before it opens (`lazyStory`), so its lines and `soundsOf` see the index.
import type { Lang } from "./types.ts";

export type VoiceIndex = Readonly<Record<string, string>>;

const loaders: Record<Lang, () => Promise<{ default: VoiceIndex }>> = {
  de: () => import("./voice-index-de.ts"),
  tr: () => import("./voice-index-tr.ts"),
};

const loaded: Partial<Record<Lang, VoiceIndex>> = {};
const pending: Partial<Record<Lang, Promise<VoiceIndex | undefined>>> = {};

/** The index of `lang` once it is loaded, else undefined (its lines then use the device voice). */
export function voiceIndex(lang: Lang): VoiceIndex | undefined {
  return loaded[lang];
}

/**
 * Loads the index of `lang` once. Never rejects: a failed load resolves undefined (her lines use the device voice).
 * The next call asks again, but a browser may keep the failed import in its module map, so it may fail until reload.
 */
export function loadVoiceIndex(lang: Lang): Promise<VoiceIndex | undefined> {
  const have = loaded[lang];
  if (have) return Promise.resolve(have);
  pending[lang] ??= loaders[lang]().then(
    (m) => (loaded[lang] = m.default),
    (err: unknown) => {
      delete pending[lang];
      if (import.meta.env?.DEV) console.warn(`[voice] index for ${lang} did not load:`, err);
      return undefined;
    },
  );
  return pending[lang];
}

/** Both languages: a story may switch language while it is open. */
export function loadVoiceIndexes(): Promise<void> {
  return Promise.all([loadVoiceIndex("de"), loadVoiceIndex("tr")]).then(() => undefined);
}

/** The cue id and signature behind an index entry. */
export function cueOf(entry: string): { cueId: string; signature: string } {
  const at = entry.indexOf(" ");
  return at < 0 ? { cueId: entry, signature: "" } : { cueId: entry.slice(0, at), signature: entry.slice(at + 1) };
}
