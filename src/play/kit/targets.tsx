// What every kit target shares: one tab stop over many buttons, and the rule for a tap.

import { motion } from "motion/react";
import type { HTMLMotionProps } from "motion/react";
import { useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent } from "react";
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
export function useTapGate(): (fn: () => void, o?: { disabled?: boolean; quiet?: boolean }) => void {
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
    if (!o?.quiet) sfx.tap();
    fn();
  };
}

type TapButtonProps = Omit<ComponentProps<"button">, "onClick" | "disabled" | "type"> & {
  onClick: () => void;
  /** Not yet: stays tappable; a tap reads the help (or the hint) as an aside and shows the hand. */
  notYet?: boolean;
  /** Answered or gone for good: the native `disabled`, no tap at all. */
  disabled?: boolean;
  /** No tap sound (the handler plays its own). */
  quiet?: boolean;
};

/**
 * A story's own button that follows the kit's tap rule (B6): during KI-tty's show it is `aria-disabled` and a tap
 * nudges the badge; `notYet` answers with the help and the hand; else the tap sound and `onClick`. Use it for every
 * raw `<button>` she presses in a story (segments, slider steps, cells); the kit's own targets already do this.
 */
export function TapButton({ onClick, notYet = false, disabled = false, quiet = false, children, ...rest }: TapButtonProps) {
  const tap = useTapGate();
  const watching = useWatching();
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled}
      aria-disabled={watching || notYet || rest["aria-disabled"] || undefined}
      onClick={() => tap(onClick, { disabled: notYet, quiet })}
    >
      {children}
    </button>
  );
}

type MotionTapButtonProps = Omit<HTMLMotionProps<"button">, "onClick" | "disabled" | "type"> & {
  onClick: () => void;
  notYet?: boolean;
  disabled?: boolean;
  quiet?: boolean;
};

/** TapButton as a `motion.button`, for a story button that animates itself (pops in, flies). Same tap rule. */
export function MotionTapButton({ onClick, notYet = false, disabled = false, quiet = false, children, ...rest }: MotionTapButtonProps) {
  const tap = useTapGate();
  const watching = useWatching();
  return (
    <motion.button
      type="button"
      {...rest}
      disabled={disabled}
      aria-disabled={watching || notYet || rest["aria-disabled"] || undefined}
      onClick={() => tap(onClick, { disabled: notYet, quiet })}
    >
      {children}
    </motion.button>
  );
}
