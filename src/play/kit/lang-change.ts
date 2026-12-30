// A language switch mid-round (B2, rule docs/tasks/0028-playable-m1.md:22): the text follows, her round stays.
import { useEffect, useRef } from "react";
import { useKitty } from "./kitty.tsx";
import type { Lang } from "./types.ts";

/**
 * Runs `fn(to, from)` once per language switch, never on mount. Use it only where a round holds numbers that differ
 * per language (money: Franken and lira): convert them in place and keep everything she did (picks, tray, phase).
 * Text needs nothing: every `Txt`, `k.t` and the bubble re-render, and KI-tty says her line again by herself.
 * `fn` runs a tick after the switch, so a line it says comes after the bubble's re-said line instead of being cut by it.
 * Never remount a round on `lang` (`key={lang}`) and never reset it to its start.
 */
export function useLangChange(fn: (to: Lang, from: Lang) => void): void {
  const { lang } = useKitty();
  const last = useRef(lang);
  const live = useRef(fn);
  live.current = fn;
  useEffect(() => {
    if (last.current === lang) return;
    // `last` moves only when `fn` runs: two quick switches give one call from the language the round is really in.
    const t = window.setTimeout(() => {
      const from = last.current;
      if (from === lang) return;
      last.current = lang;
      live.current(lang, from);
    }, 0);
    return () => window.clearTimeout(t);
  }, [lang]);
}
