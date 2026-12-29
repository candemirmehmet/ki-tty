// The Turkish vowel rule and the sorting board (two piles: -ler/-lar, or -de/-da).
import { motion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import { CountBadge, Decision, FLY, PickPlace, Piece, Spot, calmMotion, useKitty } from "../../kit/index.ts";
import type { OnPlace } from "../../kit/index.ts";
import { Pic } from "./art.tsx";
import { lastVowelAt } from "./draws.ts";
import type { Side } from "./draws.ts";
import { T } from "./text.ts";
import type { TrWord } from "./text.ts";

export { LOC, PLURAL, lastVowel, lastVowelAt, sideOf } from "./draws.ts";
export type { Side } from "./draws.ts";

export type Mark = "last" | "first" | null;

/** A word letter by letter; `mark` lights up its last vowel or its first letter. */
export function Word({ w, mark = null, suffix }: { w: string; mark?: Mark; suffix?: string }) {
  const at = mark === "last" ? lastVowelAt(w) : mark === "first" ? 0 : -1;
  return (
    <span className="wp-word">
      {[...w].map((ch, i) => (
        <span key={i} className={i === at ? "wp-mark" : undefined}>
          {ch}
        </span>
      ))}
      {suffix && <span className="wp-suf">{suffix}</span>}
    </span>
  );
}

/** Letter tiles with count badges, for counting the letters of a word. */
export function LetterTiles({ w, shown }: { w: string; shown: number }) {
  return (
    <span className="wp-letters">
      {[...w].map((ch, i) => (
        <span key={i} className="wp-letter">
          {ch}
          {shown > i && <CountBadge n={i + 1} />}
        </span>
      ))}
    </span>
  );
}

/**
 * Cards not yet placed lie in the tray; the two piles show the placed ones with their ending.
 * `marked`: how many placed cards (in card order) show the mark, for a step by step replay; all by default.
 */
export function SortBoard({
  cards,
  placed,
  ends,
  onPlace,
  accepting,
  trayOff = false,
  mark = null,
  marked,
  guide = false,
  children,
}: {
  cards: readonly TrWord[];
  placed: Readonly<Record<string, Side>>;
  ends: Readonly<Record<Side, string>>;
  onPlace: OnPlace;
  accepting: boolean;
  trayOff?: boolean;
  mark?: Mark;
  marked?: number;
  /** Marks the first card in the tray for the show-me hand; the piles are a Decision, so the hand rings them whole. */
  guide?: boolean;
  children?: ReactNode;
}) {
  const k = useKitty();
  const tray = cards.filter((c) => !placed[c.w]);
  const next = guide && accepting && !trayOff ? tray[0]?.w : undefined;
  const order = cards.filter((c) => placed[c.w]).map((c) => c.w);
  const markOf = (w: string): Mark => (marked === undefined || order.indexOf(w) < marked ? mark : null);
  // The piles are a Decision only while they take a card: a pile that takes nothing would get the hand's ring
  // away from the judge buttons, the WHY cards or the way on. The switch remounts the piles, so a pile she
  // dropped on by keyboard gets its focus back.
  const sortRef = useRef<HTMLDivElement>(null);
  const hadFocus = useRef<Side | null>(null);
  useLayoutEffect(() => {
    const side = hadFocus.current;
    hadFocus.current = null;
    const el = side && sortRef.current?.querySelector<HTMLElement>(`.wp-pile-${side}`);
    if (el && document.activeElement !== el) el.focus();
  });
  const place: OnPlace = (piece, spot) => {
    const at = document.activeElement;
    hadFocus.current = at?.classList.contains("wp-pile-front") ? "front" : at?.classList.contains("wp-pile-back") ? "back" : null;
    return onPlace(piece, spot);
  };
  const piles = (["front", "back"] as const).map((side) => (
    <Spot key={side} id={side} label={T.pile(ends[side])} accepts={accepting} className={`wp-pile wp-pile-${side}`}>
      <b className="wp-end">-{ends[side]}</b>
      <span className="wp-chips">
        {cards
          .filter((c) => placed[c.w] === side)
          .map((c) => (
            <motion.span key={c.w} layoutId={`wp-${c.w}`} transition={calmMotion(k.calm, FLY)} className="wp-chip">
              {c.pic && <Pic name={c.pic} size={28} />}
              <Word w={c.w} mark={markOf(c.w)} suffix={ends[side]} />
            </motion.span>
          ))}
      </span>
    </Spot>
  ));
  return (
    <PickPlace onPlace={place}>
      <div className="wp-sort" ref={sortRef}>
        {tray.length > 0 && (
          <div className="wp-tray">
            {tray.map((c, i) => (
              <Piece
                key={c.w}
                id={c.w}
                label={T.cardLabel(c.w, c.de)}
                disabled={trayOff}
                wiggle={i === 0 && !trayOff}
                guide={c.w === next}
                layoutId={`wp-${c.w}`}
                className="wp-card"
              >
                {c.pic && <Pic name={c.pic} size={40} />}
                <Word w={c.w} mark={mark} />
                <span className="wp-gloss">{c.de}</span>
              </Piece>
            ))}
          </div>
        )}
        {accepting ? <Decision className="wp-piles">{piles}</Decision> : <div className="wp-piles">{piles}</div>}
        {children}
      </div>
    </PickPlace>
  );
}
