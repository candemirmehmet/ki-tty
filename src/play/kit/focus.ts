// Focus never falls to the page (B14): one hook for every story whose button or part leaves the screen.
import { useLayoutEffect } from "react";
import type { RefObject } from "react";

/** True when keyboard focus has nowhere to be: on the page itself, or on an element that has left the document. */
export function focusLost(doc: Document = document): boolean {
  const a = doc.activeElement;
  return a === null || a === doc.body || a === doc.documentElement || !a.isConnected;
}

/** How long a part waits for its next button to appear after focus fell to the page. */
const FOCUS_WATCH_MS = 1000;

/**
 * When `key` changes and focus fell to the page (the button under it went), focus moves to the first `selector`
 * inside `ref`, before the browser paints. Focus she placed somewhere that is still there stays. Pass what makes
 * the part change as `key` (a step, a phase, `done`), and as `selector` the next thing to press
 * (`".pl-big"`, `"button:not(:disabled)"`). It also looks once on mount, so a part that mounts while focus is on the
 * page takes it; focus that the stage already placed stays, as above.
 */
export function useFocusRecovery(ref: RefObject<HTMLElement | null>, selector: string, key: unknown): void {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || !focusLost()) return;
    const take = (): boolean => {
      const to = root.querySelector<HTMLElement>(selector);
      to?.focus();
      return !!to;
    };
    if (take()) return;
    // The button may come one render later (a board that draws once it has measured its width): watch the part
    // for a short while, and stop as soon as focus is somewhere again.
    const watch = new MutationObserver(() => {
      if (!focusLost() || take()) stop();
    });
    const timer = setTimeout(() => stop(), FOCUS_WATCH_MS);
    const stop = () => {
      watch.disconnect();
      clearTimeout(timer);
    };
    watch.observe(root, { childList: true, subtree: true, attributes: true });
    return stop;
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps -- only `key` decides when to look; ref and selector are read fresh
}
