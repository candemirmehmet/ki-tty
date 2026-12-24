// The counter (Theke): the purse or Kasse on top, the tag, the two bowls, the bowl numbers, in this order on screen and
// in the DOM, so Tab goes from a coin forward to the bowls (UX B01-1). useCounter owns what lies where and the swap.
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { MoneySource, MoneyTray, PickPlace, addPiece, money, pieceKey, splitPieceId, takePiece, useKitty, useWatch } from "../../kit/index.ts";
import type { Bi, Lang, MoneyPiece, Stacks } from "../../kit/index.ts";
import { BowlSvg } from "./art.tsx";
import { EMPTY_BOWLS, bowlNumbers, bowlOf, swapOnce } from "./counter.ts";
import type { BowlId, Bowls } from "./counter.ts";
import { T } from "./text.ts";

export const BOWLS: readonly BowlId[] = ["franken", "rappen"];
const isBowl = (id: string): id is BowlId => id === "franken" || id === "rappen";

type Fly = { readonly key: number; readonly onDone?: () => void } | null;

export interface CounterOptions {
  readonly lang: Lang;
  /** The Spot id of the purse or Kasse. */
  readonly source: string;
  /** A purse that runs out (counts per kind), or null for a Kasse. */
  readonly purse?: Stacks | null;
  readonly start?: Bowls;
  /** The seller swaps 100 Rappen for a Franken (off in step 2, teacher B01-M3). */
  readonly swap: boolean;
  /** After every change she made, once any swap is over; `swapped` says a swap line is still being said. */
  readonly onSettle?: (b: Bowls, swapped: boolean) => void;
}

export interface Counter {
  readonly bowls: Bowls;
  readonly purse: Stacks | null;
  readonly fly: Fly;
  readonly focus: { readonly key: number; readonly pieceKey: string } | null;
  readonly showing: boolean;
  place(pieceId: string, spotId: string): boolean | void;
  giveBack(bowl: BowlId, key: string): void;
  /** Lays money into the bowls as the seller does (a pour, a heap): pops it under the watch, swaps, then settles. */
  lay(bowls: Bowls, then?: (b: Bowls) => void): void;
  /** Shows `bowls` under the watch (a swap or a tidy the story runs itself), then `then`. */
  show(bowls: Bowls, then?: () => void, focusKey?: string): void;
  /** Ends any show without its end and lays `bowls` at once. */
  reset(bowls?: Bowls, purse?: Stacks | null): void;
}

export function useCounter(o: CounterOptions): Counter {
  const k = useKitty();
  const live = useRef(o);
  live.current = o;
  const [st, setSt] = useState<{ bowls: Bowls; purse: Stacks | null }>(() => ({ bowls: o.start ?? EMPTY_BOWLS, purse: o.purse ?? null }));
  const cur = useRef(st);
  const [fly, setFly] = useState<Fly>(null);
  const [focus, setFocus] = useState<Counter["focus"]>(null);
  const [showing, setShowing] = useState(false);
  useWatch(showing);
  const flyKey = useRef(0);

  const commit = (next: { bowls: Bowls; purse: Stacks | null }) => {
    cur.current = next;
    setSt(next);
  };
  const show = (bowls: Bowls, then?: () => void, focusKey?: string) => {
    const key = ++flyKey.current;
    commit({ ...cur.current, bowls });
    setShowing(true);
    // Both trays get this key and each calls onDone once: the beat ends when the slower one is done, so a beat where
    // only the Rappen bowl changed lasts its whole pop (the Franken tray, unchanged, ends on the next frame).
    let left = BOWLS.length;
    setFly({
      key,
      onDone: () => {
        left -= 1;
        if (left !== 0) return;
        setShowing(false);
        then?.();
      },
    });
    if (focusKey) setFocus({ key, pieceKey: focusKey });
  };
  /** Swaps while the Rappen bowl holds 100 or more (after a swap, focus goes to the Franken bowl's new stack, UX C3). */
  const settle = (bowls: Bowls, swapped: boolean, then?: (b: Bowls) => void) => {
    const l = live.current;
    const next = l.swap ? swapOnce(bowls, l.lang) : null;
    if (next) {
      // Two beats under the watch: the hundred lies in the bowl, then the seller swaps it.
      k.say(T.practice.swap);
      show(bowls, () => show(next, () => settle(next, true, then), "c100"));
      return;
    }
    (then ?? ((b: Bowls) => live.current.onSettle?.(b, swapped)))(bowls);
  };

  return {
    ...st,
    fly,
    focus,
    showing,
    place(pieceId, spotId) {
      const p = splitPieceId(pieceId);
      if (!p) return false;
      if (p.owner === spotId) return undefined;
      const l = live.current;
      const s = cur.current;
      const from = p.owner;
      if (spotId === l.source) {
        if (!isBowl(from)) return undefined;
        k.cut();
        const bowls = { ...s.bowls, [from]: takePiece(s.bowls[from], p.key) };
        commit({ bowls, purse: s.purse ? addPiece(s.purse, p.key) : null });
        l.onSettle?.(bowls, false);
        return true;
      }
      if (!isBowl(spotId)) return false;
      const right = bowlOf(p.key);
      if (spotId !== right) {
        k.cut();
        k.say(right === "rappen" ? (p.key === "c50" ? T.pay.half : T.pay.toRappen) : T.pay.toFranken);
        return false;
      }
      let purse = s.purse;
      let bowls = s.bowls;
      if (from === l.source) {
        if (purse) {
          if ((purse[p.key] ?? 0) <= 0) return false;
          purse = takePiece(purse, p.key);
        }
      } else if (isBowl(from)) bowls = { ...bowls, [from]: takePiece(bowls[from], p.key) };
      else return false;
      k.cut();
      bowls = { ...bowls, [spotId]: addPiece(bowls[spotId], p.key) };
      commit({ bowls, purse });
      settle(bowls, false);
      return true;
    },
    giveBack(bowl, key) {
      const s = cur.current;
      if ((s.bowls[bowl][key] ?? 0) <= 0) return;
      k.cut();
      const bowls = { ...s.bowls, [bowl]: takePiece(s.bowls[bowl], key) };
      commit({ bowls, purse: s.purse ? addPiece(s.purse, key) : null });
      live.current.onSettle?.(bowls, false);
    },
    lay(bowls, then) {
      show(bowls, () => settle(bowls, false, then));
    },
    show,
    reset(bowls = EMPTY_BOWLS, purse) {
      setFly(null);
      setShowing(false);
      commit({ bowls, purse: purse === undefined ? cur.current.purse : purse });
    },
  };
}

/** Adds each piece to the bowl it belongs in. */
export function addToBowls(b: Bowls, pieces: readonly MoneyPiece[]): Bowls {
  return pieces.reduce<Bowls>((acc, p) => {
    const key = pieceKey(p);
    const id = bowlOf(key);
    return { ...acc, [id]: addPiece(acc[id], key) };
  }, b);
}

/** A shown amount in its parts: the Franken half ("Fr. 3", "13"), the Rappen half (".50", ",50") and a unit that
 *  follows the number ("TL"), so the kuruş half never carries the lira unit. */
export function tagParts(lang: Lang, amount: number): { readonly major: string; readonly minor: string; readonly unit: string } {
  const shown = money(lang, amount);
  const bare = money(lang, amount, { unit: false });
  const at = shown.indexOf(bare);
  const sep = bare.lastIndexOf(lang === "de" ? "." : ",");
  return { major: shown.slice(0, at) + bare.slice(0, sep), minor: bare.slice(sep), unit: shown.slice(at + bare.length).trim() };
}

/** A price tag whose Franken sit over the left bowl and whose digits after the point sit over the right one. */
export function PriceTag({ lang, amount, lit = false, small = false }: { lang: Lang; amount: number; lit?: boolean; small?: boolean }) {
  const t = tagParts(lang, amount);
  return (
    <div className="mp-tag" data-lit={lit || undefined} data-small={small || undefined} role="img" aria-label={T.label.tag(amount, amount)[lang]}>
      <span className="mp-tag-l">{t.major}</span>
      <span className="mp-tag-r">{t.minor}</span>
      {t.unit && <span className="mp-tag-u">{t.unit}</span>}
    </div>
  );
}

export interface CounterViewProps {
  readonly c: Counter;
  readonly lang: Lang;
  readonly onPlace: (pieceId: string, spotId: string) => boolean | void;
  /** The purse, the Kässeli or the Kasse; leave out for a counter fed by plates or a heap. */
  readonly source?: { readonly id: string; readonly label: Bi; readonly items: readonly { readonly piece: MoneyPiece; readonly n?: number }[]; readonly guide?: string; readonly disabled?: boolean } | null;
  /** What sits above the bowls in place of a source (plates to pour). */
  readonly top?: ReactNode;
  readonly tag?: ReactNode;
  readonly accepts?: Readonly<Record<BowlId, boolean>>;
  /** Read only, no targets: a frozen counter. */
  readonly still?: boolean;
  /** Done or watching: the stacks keep their targets (focus can land on them) but nothing moves. */
  readonly locked?: boolean;
  /** The bowl numbers light (after a pour or a swap, never a tag, UX B01-8). */
  readonly lit?: boolean;
  /** Below the bowls (the Theke strip for a pour). */
  readonly below?: ReactNode;
}

const NOTHING = () => undefined;

export function CounterView(props: CounterViewProps) {
  const { c, lang, onPlace, source, top, tag, still = false, locked = false, lit = false, below } = props;
  const accepts = locked ? { franken: false, rappen: false } : (props.accepts ?? { franken: true, rappen: true });
  const nums = bowlNumbers(c.bowls);
  // The show-me hand: from a coin that is there to take, to the bowl that coin belongs in (never a bowl that refuses it).
  const live = source && !still && !locked && !source.disabled ? source.items.filter((it) => it.n === undefined || it.n > 0).map((it) => pieceKey(it.piece)) : [];
  const guide = source?.guide !== undefined && live.includes(source.guide) ? source.guide : live[0];
  const guideTo = guide !== undefined && accepts[bowlOf(guide)] ? bowlOf(guide) : null;
  const body = (
    <div className="mp-counter">
      {source && (
        <MoneySource
          id={source.id}
          lang={lang}
          label={source.label}
          items={source.items}
          guide={guide}
          disabled={source.disabled || locked}
          accepts={!still && !locked}
          size={40}
          className="mp-source"
        />
      )}
      {top}
      {tag}
      <div className="mp-bowls">
        {BOWLS.map((id) => (
          <div className="mp-bowl" key={id} data-guide={guideTo === id ? "to" : undefined}>
            <MoneyTray
              id={id}
              lang={lang}
              stacks={c.bowls[id]}
              label={id === "franken" ? T.label.frankenBowl(nums.major * 100) : T.label.rappenBowl(nums.minor)}
              accepts={accepts[id]}
              onReturn={locked ? NOTHING : (key) => c.giveBack(id, key)}
              still={still}
              fly={c.fly}
              focus={id === "franken" ? c.focus : null}
              size={36}
              className="mp-tray"
            >
              <BowlSvg tone={id} />
            </MoneyTray>
            <span className="mp-num" data-lit={lit || undefined} aria-hidden="true">
              {id === "franken" ? nums.major : String(nums.minor).padStart(2, "0")}
            </span>
          </div>
        ))}
      </div>
      {below}
    </div>
  );
  return <PickPlace onPlace={still || locked ? NOTHING : onPlace}>{body}</PickPlace>;
}
