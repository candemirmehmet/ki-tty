// The Turkish vowel rule and the sorting board (two piles: -ler/-lar, or -de/-da).
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { CountBadge, PickPlace, Piece, Spot, useKitty } from "../../kit/index.ts";
import type { OnPlace } from "../../kit/index.ts";
import { Pic } from "./art.tsx";
import { T } from "./text.ts";
import type { TrWord } from "./text.ts";

/** front: the last vowel is e, i, ö or ü; back: a, ı, o or u. */
export type Side = "front" | "back";
export const PLURAL: Readonly<Record<Side, string>> = { front: "ler", back: "lar" };
export const LOC: Readonly<Record<Side, string>> = { front: "de", back: "da" };

const VOWELS = "aeıioöuü";
export function lastVowelAt(w: string): number {
  for (let i = w.length - 1; i >= 0; i--) if (VOWELS.includes(w.charAt(i))) return i;
  return -1;
}
export const lastVowel = (w: string): string => w.charAt(lastVowelAt(w));
export const sideOf = (w: string): Side => ("eiöü".includes(lastVowel(w)) ? "front" : "back");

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
  /** The show-me hand takes the first card in the tray to its right pile (the default would pick the left one). */
  guide?: boolean;
  children?: ReactNode;
}) {
  const k = useKitty();
  const tray = cards.filter((c) => !placed[c.w]);
  const next = guide && accepting && !trayOff ? tray[0]?.w : undefined;
  const nextSide = next === undefined ? undefined : sideOf(next);
  const order = cards.filter((c) => placed[c.w]).map((c) => c.w);
  const markOf = (w: string): Mark => (marked === undefined || order.indexOf(w) < marked ? mark : null);
  return (
    <PickPlace onPlace={onPlace}>
      <div className="wp-sort">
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
                layoutId={k.calm ? undefined : `wp-${c.w}`}
                className="wp-card"
              >
                {c.pic && <Pic name={c.pic} size={40} />}
                <Word w={c.w} mark={mark} />
                <span className="wp-gloss">{c.de}</span>
              </Piece>
            ))}
          </div>
        )}
        <div className="wp-piles">
          {(["front", "back"] as const).map((side) => (
            <Spot key={side} id={side} label={T.pile(ends[side])} accepts={accepting} guide={side === nextSide} className={`wp-pile wp-pile-${side}`}>
              <b className="wp-end">-{ends[side]}</b>
              <span className="wp-chips">
                {cards
                  .filter((c) => placed[c.w] === side)
                  .map((c) => (
                    <motion.span key={c.w} layoutId={k.calm ? undefined : `wp-${c.w}`} className="wp-chip">
                      {c.pic && <Pic name={c.pic} size={28} />}
                      <Word w={c.w} mark={markOf(c.w)} suffix={ends[side]} />
                    </motion.span>
                  ))}
              </span>
            </Spot>
          ))}
        </div>
        {children}
      </div>
    </PickPlace>
  );
}
