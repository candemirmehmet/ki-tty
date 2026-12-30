import { createElement, lazy } from "react";
import type { ComponentProps } from "react";
import type { StoryDef } from "./types.ts";
import { loadVoiceIndexes } from "./voice-index.ts";

type StoryComponent = StoryDef["Component"];

const loaders = new WeakMap<object, () => Promise<unknown>>();

/** sessionStorage key: set before the one reload a failed story chunk may cause, cleared when a story loads. */
const RELOADED = "kitty-story-reload";

/**
 * A failed story chunk usually means a deploy replaced this page's build, so the page reloads once (the address
 * reopens the story). The flag stops a loop when offline; production only, so `npm run dev` shows the real error.
 */
function reloadOnce(): boolean {
  if (import.meta.env?.PROD !== true || typeof window === "undefined") return false;
  try {
    if (window.sessionStorage.getItem(RELOADED)) return false;
    window.sessionStorage.setItem(RELOADED, "1");
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

function loadedFine(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(RELOADED);
  } catch {
    // Storage unavailable: nothing was set.
  }
}

/**
 * A story's screen, loaded when it first opens: its code is its own chunk, so the home tiles (id, title,
 * icon in index.tsx) appear without waiting for every story. It also waits for the voice index of both
 * languages, so `soundsOf` and her first line already know which lines are recorded.
 * React.lazy keeps a rejection for good: after a failure (and the one reload) a fresh lazy component replaces it,
 * so her next tap on the tile loads again.
 */
export function lazyStory(load: () => Promise<StoryComponent>): StoryComponent {
  let started: Promise<{ default: StoryComponent }> | undefined;
  const begin = () =>
    (started ??= Promise.all([load(), loadVoiceIndexes()]).then(
      ([Component]) => {
        loadedFine();
        return { default: Component };
      },
      (err: unknown) => {
        started = undefined;
        // The page is going away: never settle, so the boundary does not send her home first.
        if (reloadOnce()) return new Promise<never>(() => {});
        throw err;
      },
    ));
  const fresh = () =>
    lazy(() =>
      begin().catch((err: unknown) => {
        current = fresh();
        throw err;
      }),
    );
  let current = fresh();
  const Story = (props: ComponentProps<StoryComponent>) => createElement(current, props);
  loaders.set(Story, begin);
  return Story;
}

/** Starts loading a story's code while its tile is on screen, so the tap opens it at once. */
export function preloadStory(def: StoryDef): void {
  loaders.get(def.Component)?.().catch(() => {});
}
