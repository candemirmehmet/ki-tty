import { lazy } from "react";
import type { StoryDef } from "./types.ts";
import { loadVoiceIndexes } from "./voice-index.ts";

type StoryComponent = StoryDef["Component"];

const loaders = new WeakMap<object, () => Promise<unknown>>();

/**
 * A story's screen, loaded when it first opens: its code is its own chunk, so the home tiles (id, title,
 * icon in index.tsx) appear without waiting for every story. It also waits for the voice index of both
 * languages, so `soundsOf` and her first line already know which lines are recorded.
 */
export function lazyStory(load: () => Promise<StoryComponent>): StoryComponent {
  let started: Promise<{ default: StoryComponent }> | undefined;
  const begin = () =>
    (started ??= Promise.all([load(), loadVoiceIndexes()]).then(
      ([Component]) => ({ default: Component }),
      (err: unknown) => {
        // A failed load (offline, a deploy replaced the chunk) is tried again on the next open.
        started = undefined;
        throw err;
      },
    ));
  const C = lazy(begin);
  loaders.set(C, begin);
  return C;
}

/** Starts loading a story's code while its tile is on screen, so the tap opens it at once. */
export function preloadStory(def: StoryDef): void {
  loaders.get(def.Component)?.().catch(() => {});
}
