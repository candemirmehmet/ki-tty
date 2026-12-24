// What every kit target shares: one tab stop over many buttons, and the rule for a tap.

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { helpNow, showMe } from "./guide.tsx";
import { useKitty } from "./kitty.tsx";
import { rovingNext } from "./roving.ts";
import { sfx } from "./sound.ts";
import { speakLine } from "./speech.ts";
import { nudgeWatch, useWatching } from "./turn.tsx";

/** One tab stop over many buttons: tabIndex 0 on the current one, -1 on the rest; keys through rovingNext; Enter and Space tap
 *  (the button's own click, so the tap gate answers them like a finger); focus(i) moves the stop and focuses it. */
export function useRoving(o: { count: number; cols?: number; initial?: number }): {
  index: number;
  tabIndexOf(i: number): 0 | -1;
  onKeyDown(e: KeyboardEvent): void;
  focus(i: number): void;
  refOf(i: number): (el: HTMLButtonElement | null) => void;
} {
  const [stop, setStop] = useState(o.initial ?? 0);
  const els = useRef<(HTMLButtonElement | null)[]>([]);
  // One ref callback per index for the life of the hook: a new function each render would detach and reattach every button.
  const refs = useRef(new Map<number, (el: HTMLButtonElement | null) => void>());
  // A count that shrinks under the stop keeps one button tabbable.
  const index = Math.min(Math.max(stop, 0), Math.max(o.count - 1, 0));
  const focus = (i: number) => {
    const at = Math.min(Math.max(i, 0), Math.max(o.count - 1, 0));
    setStop(at);
    els.current[at]?.focus();
  };
  return {
    index,
    tabIndexOf: (i) => (i === index ? 0 : -1),
    onKeyDown: (e) => {
      // Alt or Cmd with an arrow belongs to the browser (back, forward).
      if (e.altKey || e.metaKey) return;
      const from = els.current.indexOf(e.currentTarget as HTMLButtonElement);
      const next = rovingNext(from >= 0 ? from : index, e.key, { count: o.count, cols: o.cols });
      if (next === null) return;
      e.preventDefault();
      focus(next);
    },
    focus,
    refOf: (i) => {
      let r = refs.current.get(i);
      if (r === undefined) {
        r = (el) => {
          els.current[i] = el;
        };
        refs.current.set(i, r);
      }
      return r;
    },
  };
}

/** The click rule every kit target shares: during a show, nudge the badge; when not yet, look-again sound, the help (or hint)
 *  as an aside, and the hand; else the tap sound and fn. */
export function useTapGate(): (fn: () => void, o?: { disabled?: boolean }) => void {
  const { lang } = useKitty();
  const watching = useWatching();
  return (fn, o) => {
    if (watching) {
      nudgeWatch();
      return;
    }
    if (o?.disabled) {
      // Not yet: say what comes first, as a locked piece does.
      sfx.lookAgain();
      const { help, hint } = helpNow();
      const line = help ?? hint;
      if (line) speakLine(line, lang, { aside: true });
      showMe();
      return;
    }
    sfx.tap();
    fn();
  };
}
