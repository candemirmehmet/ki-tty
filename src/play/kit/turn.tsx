// Whose turn is it? One answer for every story, shown the same way everywhere.
// - Yours: a Piece can be taken. KI-tty talking never changes that.
// - Schau zu: KI-tty moves things herself. A story says so with `useWatch(true)`; the kit locks every Piece,
//   dims the board and shows the badge. When it ends: a chime, the pieces pop, the badge says "Du bist dran".
// - Not yet: a Piece with `disabled`. It lies flat; a tap on it reads the step's help and shows the hand.
// A tap on a Piece while she watches gets a soft sound and "Gleich bist du dran" in the badge.
import { motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { HTML_LANG } from "../../ui/lang.ts";
import { sfx } from "./sound.ts";
import { KIT } from "./text.ts";
import type { Lang } from "./types.ts";

let watchers = 0;
let nudges = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};

export function isWatching(): boolean {
  return watchers > 0;
}

/** For the kit: true while KI-tty shows something herself. */
export function useWatching(): boolean {
  return useSyncExternalStore(subscribe, isWatching);
}

/** For the kit: she tapped a Piece while watching. */
export function nudgeWatch(): void {
  nudges += 1;
  sfx.tap();
  emit();
}

/**
 * A story's one call for "KI-tty is moving things herself now": pass true for as long as her show runs.
 * Never pass true only because she talks.
 */
export function useWatch(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    watchers += 1;
    emit();
    return () => {
      watchers -= 1;
      emit();
    };
  }, [active]);
}

const YOU_MS = 2600;
const SOON_MS = 2200;

/** Drawn once by the stage. It also marks the page, so play.css can dim the board and pop the pieces. */
export function TurnBadge({ lang, calm }: { lang: Lang; calm: boolean }) {
  const watching = useWatching();
  const nudge = useSyncExternalStore(subscribe, () => nudges);
  const was = useRef(false);
  const [you, setYou] = useState(false);
  const [soon, setSoon] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (watching) {
      was.current = true;
      setYou(false);
      root.dataset.plTurn = "watch";
      return;
    }
    if (!was.current) {
      delete root.dataset.plTurn;
      return;
    }
    was.current = false;
    sfx.turn();
    setYou(true);
    root.dataset.plTurn = calm ? "you-calm" : "you";
    const t = window.setTimeout(() => {
      setYou(false);
      delete root.dataset.plTurn;
    }, YOU_MS);
    return () => window.clearTimeout(t);
  }, [watching, calm]);

  useEffect(() => () => void delete document.documentElement.dataset.plTurn, []);

  useEffect(() => {
    if (nudge === 0) return;
    setSoon(true);
    const t = window.setTimeout(() => setSoon(false), SOON_MS);
    return () => window.clearTimeout(t);
  }, [nudge]);

  if (!watching && !you) return null;
  const line = watching ? (soon ? KIT.soon : KIT.watch) : KIT.yourTurn;
  return (
    <motion.div
      key={watching ? `watch${soon ? nudge : ""}` : "you"}
      className="pl-turn"
      data-turn={watching ? "watch" : "you"}
      role="status"
      lang={HTML_LANG[lang]}
      initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
      animate={calm ? { opacity: 1 } : watching && soon ? { opacity: 1, scale: 1, rotate: [0, -4, 4, -2, 0] } : { opacity: 1, scale: 1 }}
    >
      <span aria-hidden="true">{watching ? "👀" : "👉"}</span> {line[lang]}
    </motion.div>
  );
}
