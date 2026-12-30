// Money she can take and lay down: a purse or Kasse (MoneySource) and the bowls and trays it goes into (MoneyTray).
// Both sit inside the story's PickPlace; the story decides everything in onPlace. Piece ids are "<owner>:<pieceKey>"
// (splitPieceId parses them). Each stack is one kit Piece of at least 52 x 52, and its Spot is a sibling behind the
// stacks, never around them: a button inside a button is invalid HTML and confuses screen readers.
import { motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FocusEvent, ReactNode, RefObject } from "react";
import { MoneyStack } from "./art.tsx";
import { Piece, Spot, usePickPlace } from "./drag.tsx";
import { useKitty } from "./kitty.tsx";
import { leavingStacks, pieceCaption, pieceKey, pieceFromKey, pieceName, stackName, stackOrder } from "./money-math.ts";
import type { MoneyPiece, Stacks } from "./money-math.ts";
import { sfx } from "./sound.ts";
import { useWatch } from "./turn.tsx";
import type { Bi, Lang } from "./types.ts";
import { EMPH, FLY_MS } from "./tuning.ts";

const CSS = `
.pl-money { position: relative; display: inline-flex; flex-wrap: wrap; align-items: flex-end; justify-content: center; gap: 10px;
  padding: 10px; min-width: 120px; min-height: 80px; border-radius: 20px; }
.pl-money > .pl-spot.pl-money-back { position: absolute; inset: 0; z-index: 0; display: grid; place-items: center; overflow: hidden;
  border-radius: inherit; }
.pl-money-slot { position: relative; z-index: 1; display: inline-flex; flex-direction: column; align-items: center; gap: 2px;
  pointer-events: none; }
.pl-money-slot .pl-piece, .pl-money-slot [role="img"] { pointer-events: auto; }
.pl-money-face { position: relative; display: grid; place-items: center; min-width: 52px; min-height: 52px; }
.pl-money-face > * { grid-area: 1 / 1; }
.pl-money-face > .pl-piece { position: absolute; inset: 0; min-width: 52px; min-height: 52px; padding: 0; }
.pl-money-cap { font-size: 16px; line-height: 1.15; font-weight: 600; color: var(--ink); white-space: nowrap; }
`;

const both = (f: (l: Lang) => string): Bi => ({ de: f("de"), tr: f("tr") });

function MoneyStyle() {
  return (
    <style href="pl-money" precedence="default">
      {CSS}
    </style>
  );
}

/** One stack: the rest lies still, the top piece is the target, so taking one leaves the others (or, for a Kasse, a copy). */
function StackFace(props: {
  readonly owner: string;
  readonly lang: Lang;
  readonly piece: MoneyPiece;
  readonly n: number;
  readonly endless: boolean;
  readonly size: number;
  readonly label: Bi;
  readonly disabled?: boolean;
  readonly guide?: boolean;
  readonly onTap?: () => void;
}) {
  const { owner, lang, piece, n, endless, size, label, disabled, guide, onTap } = props;
  const shown = endless ? 1 : n;
  return (
    <>
      <div className="pl-money-face">
        <MoneyStack lang={lang} piece={piece} n={shown} size={size} part={endless ? "all" : "rest"} />
        <Piece id={`${owner}:${pieceKey(piece)}`} label={label} disabled={disabled} guide={guide} onTap={onTap}>
          <MoneyStack lang={lang} piece={piece} n={shown} size={size} part="top" />
        </Piece>
      </div>
      {size >= 36 && (
        <span className="pl-money-cap" aria-hidden="true">
          {pieceCaption(lang, piece)}
        </span>
      )}
    </>
  );
}

/** After the focused stack empties, focus goes to the next stack (else the one before, else `fallback`), never to the page. */
function useStackFocus(root: RefObject<HTMLDivElement | null>, keys: readonly string[], fallback: () => HTMLElement | null) {
  const last = useRef<string | null>(null);
  const before = useRef(keys);
  useLayoutEffect(() => {
    const prev = before.current;
    before.current = keys;
    const gone = last.current;
    if (gone === null || keys.includes(gone)) return;
    last.current = null;
    const a = document.activeElement;
    const leaving = root.current?.querySelector(`[data-stack="${gone}"]`);
    if (a && a !== document.body && a.isConnected && !leaving?.contains(a)) return;
    const at = prev.indexOf(gone);
    const next = prev.slice(at + 1).find((k) => keys.includes(k)) ?? prev.slice(0, Math.max(at, 0)).reverse().find((k) => keys.includes(k));
    const el = next ? root.current?.querySelector<HTMLElement>(`[data-stack="${next}"] .pl-piece`) : null;
    (el ?? fallback())?.focus();
  });
  return (e: FocusEvent<HTMLDivElement>) => {
    last.current = (e.target as HTMLElement).closest<HTMLElement>("[data-stack]")?.dataset.stack ?? null;
  };
}

interface MoneySourceProps {
  /** Spot id of the source itself: pieces from a tray can be dragged back onto it. */
  readonly id: string;
  readonly lang: Lang;
  /** One stack per kind. `n` set: a purse that runs out (n 0 draws nothing). `n` left out: a Kasse, taking one leaves a copy. */
  readonly items: readonly { readonly piece: MoneyPiece; readonly n?: number }[];
  readonly label: Bi;
  /** A tray piece may come back: a drop here returns it, and while one is held (tap then tap) the source shows its ring
   *  and a tap on it or a stack returns it. Default false. A story that sets it only while a tray piece is held gets the same. */
  readonly accepts?: boolean;
  /** Not yet: the stacks answer with the help and the hand. */
  readonly disabled?: boolean;
  /** pieceKey of the stack the show-me hand starts from, e.g. "c10". */
  readonly guide?: string;
  /** Coin size, default 44; each stack target is at least 52 x 52. Captions show from 36. */
  readonly size?: number;
  readonly className?: string;
}

export function MoneySource({ id, lang, items, label, accepts = false, disabled = false, guide, size = 44, className }: MoneySourceProps) {
  const { held, place } = usePickPlace();
  const root = useRef<HTMLDivElement>(null);
  const open = accepts && !disabled;
  // A drag does not set `held`, so the Spot always listens when open; it is marked (ring, one-click place, the hand) only
  // while a piece from elsewhere is held, else a tap on a purse coin would see two open places.
  const foreign = held !== null && !held.startsWith(`${id}:`);
  const live = items.filter((it) => it.n === undefined || it.n > 0);
  const onFocus = useStackFocus(
    root,
    live.map((it) => pieceKey(it.piece)),
    () => root.current?.querySelector<HTMLElement>(":scope > .pl-spot") ?? root.current,
  );
  // A tap on a stack while a tray piece is held puts that piece back, as a tap on the source's own surface does.
  const back = open && foreign ? () => place(held, id) : undefined;
  return (
    <div ref={root} className={`pl-money pl-money-source${className ? ` ${className}` : ""}`} role="group" aria-label={label[lang]} tabIndex={-1} onFocus={onFocus}>
      <MoneyStyle />
      {open && <Spot id={id} label={label} unmarked={!foreign} className="pl-money-back" />}
      {live.map(({ piece, n }) => {
        const key = pieceKey(piece);
        return (
          <div key={key} className="pl-money-slot" data-stack={key}>
            <StackFace
              owner={id}
              lang={lang}
              piece={piece}
              n={n ?? 1}
              endless={n === undefined}
              size={size}
              label={n === undefined ? both((l) => pieceName(l, piece)) : both((l) => stackName(l, piece, n))}
              disabled={disabled}
              guide={guide === key}
              onTap={back}
            />
          </div>
        );
      })}
    </div>
  );
}

interface MoneyTrayProps {
  /** The Spot id: "franken", "rappen", "tray". */
  readonly id: string;
  readonly lang: Lang;
  /** The story owns what lies here. */
  readonly stacks: Stacks;
  /** The kit appends nothing: the story passes "Rappenschale, 50 Rappen". */
  readonly label: Bi;
  /** Default true, as a Spot. */
  readonly accepts?: boolean;
  /** A refused bowl that still gets its own line (Spot rule). */
  readonly unmarked?: boolean;
  /** A tap or Enter on a stack returns its top piece at once (the kit plays `tap`); a drag still drags it. */
  readonly onReturn?: (pieceKey: string) => void;
  /** Read-only: no targets in it, and no PickPlace needed. */
  readonly still?: boolean;
  /** Stacks that changed since the last key pop in or fade out, under the watch; onDone once. Calm: at once, onDone on the next frame. */
  readonly fly?: { readonly key: number; readonly onDone?: () => void } | null;
  /** When the key changes, focus goes to this stack's target (else the tray's Spot). */
  readonly focus?: { readonly key: number; readonly pieceKey: string } | null;
  readonly size?: number;
  /** The bowl picture behind the stacks. */
  readonly children?: ReactNode;
  readonly className?: string;
}

const BUMP = { scale: [1, EMPH.peak, 1], opacity: 1 };
const REST = { scale: 1, opacity: 1 };
const BORN = { scale: 0.3, opacity: 0 };
const GONE = { scale: 0.3, opacity: 0 };

interface Flight {
  readonly key: number | null;
  /** The stacks at that key: the next key compares with them. */
  readonly base: Stacks;
  readonly changed: ReadonlySet<string>;
  readonly born: ReadonlySet<string>;
}

function kindsChanged(from: Stacks, to: Stacks): { changed: Set<string>; born: Set<string> } {
  const changed = new Set<string>();
  const born = new Set<string>();
  for (const k of new Set([...Object.keys(from), ...Object.keys(to)])) {
    const a = from[k] ?? 0;
    const b = to[k] ?? 0;
    if (a !== b) changed.add(k);
    if (a <= 0 && b > 0) born.add(k);
  }
  return { changed, born };
}

/**
 * The kinds that left the tray in a flight, kept FLY_MS for their shrink. Not AnimatePresence: its exit sometimes never
 * ended (motion 14), and the leaving stack then stayed for good as an invisible, focusable button that kept its place in
 * the tray (the 50 Rappen after a swap). A kind that leaves outside a flight (a coin given back, a new round) goes at once.
 */
function useLeaving(stacks: Stacks, popping: boolean): Stacks {
  const committed = useRef(stacks);
  const [kept, setKept] = useState<Stacks>({});
  const timers = useRef(new Map<string, number>());
  // From the committed stacks, so a render React throws away leaves nothing behind.
  const now = popping ? leavingStacks(committed.current, stacks) : {};
  // Runs after every render on purpose: `committed` must follow each commit, and `now` reads it, so a memo of `now`
  // would keep a flight's leaving kinds past FLY_MS. setKept only runs while a flight takes kinds away.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- runs after every render, see above
  useLayoutEffect(() => {
    committed.current = stacks;
    const keys = Object.keys(now);
    if (keys.length === 0) return;
    setKept((k) => ({ ...k, ...now }));
    for (const key of keys) {
      window.clearTimeout(timers.current.get(key));
      timers.current.set(
        key,
        window.setTimeout(() => {
          timers.current.delete(key);
          setKept(({ [key]: _gone, ...rest }) => rest);
        }, FLY_MS),
      );
    }
  });
  useEffect(() => {
    const t = timers.current;
    return () => t.forEach((id) => window.clearTimeout(id));
  }, []);
  const out: Record<string, number> = {};
  for (const [key, n] of Object.entries({ ...kept, ...now })) if (!((stacks[key] ?? 0) > 0)) out[key] = n;
  return out;
}

/** The tray's flight: a new fly key compares the stacks with the last key's, pops the changed ones under the watch and
 *  calls onDone once. A new key fires the old onDone at once first; fly null ends a running flight without its onDone,
 *  and unmount drops it (the old round is gone). */
function useTrayFlight(fly: MoneyTrayProps["fly"], stacks: Stacks, calm: boolean): { readonly popping: boolean; readonly flight: Flight } {
  const [flight, setFlight] = useState<Flight>({ key: null, base: stacks, changed: new Set(), born: new Set() });
  const [settled, setSettled] = useState<number | null>(null);
  if (fly && fly.key !== flight.key) setFlight({ key: fly.key, base: stacks, ...kindsChanged(flight.base, stacks) });
  const pending = useRef<{ id: number; quick: boolean; done?: () => void } | null>(null);
  const [flying, setFlying] = useState(false);
  useWatch(flying);
  const quick = calm || flight.changed.size === 0;
  useEffect(() => {
    if (flight.key === null) return;
    const prev = pending.current;
    if (prev) {
      if (prev.quick) cancelAnimationFrame(prev.id);
      else window.clearTimeout(prev.id);
      pending.current = null;
      prev.done?.();
    }
    const key = flight.key;
    const entry: { id: number; quick: boolean; done?: () => void } = { id: 0, quick, done: fly?.onDone };
    const finish = () => {
      if (pending.current === entry) pending.current = null;
      setFlying(false);
      setSettled(key);
      entry.done?.();
    };
    entry.id = quick ? requestAnimationFrame(finish) : window.setTimeout(finish, FLY_MS);
    pending.current = entry;
    setFlying(!quick);
  }, [flight.key]); // eslint-disable-line react-hooks/exhaustive-deps -- a flight starts only on a new flight key
  const flyKey = fly?.key ?? null;
  useEffect(() => {
    // Cleared for a new round or a step left: the old flight stops here, and its onDone never comes.
    const p = pending.current;
    if (flyKey !== null || !p) return;
    if (p.quick) cancelAnimationFrame(p.id);
    else window.clearTimeout(p.id);
    pending.current = null;
    setFlying(false);
    setSettled(flight.key);
  }, [flyKey]); // eslint-disable-line react-hooks/exhaustive-deps -- runs only when the flight is cleared
  useEffect(
    () => () => {
      const p = pending.current;
      if (p) {
        if (p.quick) cancelAnimationFrame(p.id);
        else window.clearTimeout(p.id);
      }
      pending.current = null;
    },
    [],
  );
  return { popping: !quick && flight.key !== null && flight.key !== settled, flight };
}

export function MoneyTray(props: MoneyTrayProps) {
  const { id, lang, stacks, label, accepts = true, unmarked = false, onReturn, still = false, fly = null, focus = null, size = 44, children, className } = props;
  const { calm } = useKitty();
  const root = useRef<HTMLDivElement>(null);
  const keys = stackOrder(stacks);
  const { popping, flight } = useTrayFlight(fly, stacks, calm);
  const leaving = useLeaving(stacks, popping);
  const spotEl = () => root.current?.querySelector<HTMLElement>(":scope > .pl-spot") ?? null;
  const onFocus = useStackFocus(root, keys, spotEl);

  const focusKey = focus?.key;
  const seen = useRef(focusKey);
  useLayoutEffect(() => {
    if (!focus || focus.key === seen.current) return;
    seen.current = focus.key;
    const el = root.current?.querySelector<HTMLElement>(`[data-stack="${focus.pieceKey}"] .pl-piece`);
    (el ?? spotEl())?.focus();
  }, [focusKey]); // eslint-disable-line react-hooks/exhaustive-deps -- only a new focus key moves focus

  const slots = (
    <>
      {stackOrder({ ...stacks, ...leaving }).map((key) => {
        const piece = pieceFromKey(key);
        if (!piece) return null;
        const gone = leaving[key];
        if (gone !== undefined) {
          // A kind leaving in a flight: a picture that shrinks and fades, no target, gone after FLY_MS.
          return (
            <motion.div key={key} className="pl-money-slot" data-stack={key} data-leaving="" aria-hidden="true" animate={GONE} transition={{ duration: FLY_MS / 1000 }}>
              <span className="pl-money-face">
                <MoneyStack lang={lang} piece={piece} n={gone} size={size} />
              </span>
              {size >= 36 && <span className="pl-money-cap">{pieceCaption(lang, piece)}</span>}
            </motion.div>
          );
        }
        const n = stacks[key] ?? 0;
        const name = both((l) => stackName(l, piece, n));
        const pops = popping && flight.changed.has(key);
        return (
          <motion.div
            key={key}
            className="pl-money-slot"
            data-stack={key}
            initial={pops && flight.born.has(key) ? BORN : false}
            animate={pops && !flight.born.has(key) ? BUMP : REST}
            transition={{ duration: FLY_MS / 1000 }}
          >
            {still ? (
              <>
                <span className="pl-money-face" role="img" aria-label={name[lang]}>
                  <MoneyStack lang={lang} piece={piece} n={n} size={size} />
                </span>
                {size >= 36 && (
                  <span className="pl-money-cap" aria-hidden="true">
                    {pieceCaption(lang, piece)}
                  </span>
                )}
              </>
            ) : (
              <TrayStack trayId={id} lang={lang} piece={piece} n={n} size={size} label={name} accepts={accepts} onReturn={onReturn} />
            )}
          </motion.div>
        );
      })}
    </>
  );

  const cls = `pl-money pl-money-tray${className ? ` ${className}` : ""}`;
  if (still) {
    return (
      <div ref={root} className={cls} role="group" aria-label={label[lang]} onFocus={onFocus}>
        <MoneyStyle />
        {children !== undefined && (
          <div className="pl-money-back" aria-hidden="true" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
            {children}
          </div>
        )}
        {slots}
      </div>
    );
  }
  return (
    <div ref={root} className={cls} onFocus={onFocus}>
      <MoneyStyle />
      <Spot id={id} label={label} accepts={accepts} unmarked={unmarked} className="pl-money-back">
        {children}
      </Spot>
      {slots}
    </div>
  );
}

/** A stack in a live tray. With a piece held, a tap puts that piece into this tray (the stack covers part of the bowl);
 *  else it returns this stack's top piece through onReturn, or without onReturn picks it up as any Piece. */
function TrayStack(props: {
  readonly trayId: string;
  readonly lang: Lang;
  readonly piece: MoneyPiece;
  readonly n: number;
  readonly size: number;
  readonly label: Bi;
  readonly accepts: boolean;
  readonly onReturn?: (pieceKey: string) => void;
}) {
  const { trayId, lang, piece, n, size, label, accepts, onReturn } = props;
  const { held, place } = usePickPlace();
  const key = pieceKey(piece);
  const self = `${trayId}:${key}`;
  const onTap =
    held !== null
      ? held !== self && accepts
        ? () => place(held, trayId)
        : undefined
      : onReturn
        ? () => {
            sfx.tap();
            onReturn(key);
          }
        : undefined;
  return <StackFace owner={trayId} lang={lang} piece={piece} n={n} endless={false} size={size} label={label} onTap={onTap} />;
}
