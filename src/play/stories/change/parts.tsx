// Shared parts of the steps: the change tray she fills from the Kasse, and focus helpers, so focus moves to the new live
// part when the old one is locked or goes.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { addPiece, pieceFromKey, pieceKey, splitPieceId, stacksTotal, takePiece, useKitty } from "../../kit/index.ts";
import type { Lang, MoneyPiece, Stacks } from "../../kit/index.ts";
import { changePieces } from "./jumps.ts";
import { T } from "./text.ts";

/** Pieces from their keys ("c100", "n1000"). */
export const pieces = (keys: readonly string[]): { piece: MoneyPiece }[] => keys.map((k) => ({ piece: pieceFromKey(k) as MoneyPiece }));

/** Focus the first element matching `selector` inside `ref`. */
export function focusIn(ref: RefObject<HTMLElement | null>, selector: string): void {
  ref.current?.querySelector<HTMLElement>(selector)?.focus();
}

/** While `on` turns true, focus moves to the first `selector` inside `ref` (the options), before the browser paints,
 *  even when focus is still on the part before it: there it stays on a locked tick or Kasse piece, which the kit's
 *  `useFocusRecovery` leaves alone (it moves focus only when it fell to the page). Where the part before it leaves the
 *  screen, use `useFocusRecovery`. */
export function useFocusWhen(on: boolean, ref: RefObject<HTMLElement | null>, selector: string): void {
  const was = useRef(on);
  useLayoutEffect(() => {
    if (on && !was.current) focusIn(ref, selector);
    was.current = on;
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps -- only `on` turning true moves focus; ref and selector are read then
}

/** A step part's live part on mount: the tick at `v` on its number line, through the line's `focus` (which acts only
 *  when its key changes after mount). A step remount (Weiter, the claim verdict, a step dot) never leaves focus on the page. */
export function useLineFocusOnMount(v: number) {
  const [focus, setFocus] = useState<{ key: number; v: number } | null>(null);
  useEffect(() => setFocus({ key: -1, v }), []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the part's first focus
  return [focus, setFocus] as const;
}

/**
 * The change tray she fills from the Kasse. `open` is what the current jump still needs in all (null: not her turn to
 * lay money), `base` what lay in the tray before this jump. A piece bigger than what is open is refused with
 * `tooMuch`; at exactly `open` the jump is done (`onExact`). A tap on a tray stack gives back a piece of this jump.
 */
export function useTray(open: number | null, base: number, onExact: () => void) {
  const k = useKitty();
  const [tray, setTray] = useState<Stacks>({});
  const [fly, setFly] = useState<{ readonly key: number } | null>(null);
  const flies = useRef(0);
  const laid = stacksTotal(tray) - base;

  const onPlace = (pieceId: string, spotId: string): boolean | void => {
    const p = splitPieceId(pieceId);
    // A tray piece dropped on its own tray, or anything dropped elsewhere: nothing happens.
    if (!p || p.owner !== "kasse" || spotId !== "tray") return;
    if (open === null) return false;
    k.cut();
    const value = (pieceFromKey(p.key) as MoneyPiece).value;
    if (laid + value > open) {
      k.say(T.shared.tooMuch, { mood: "thinking" });
      return false;
    }
    setTray(addPiece(tray, p.key));
    setFly({ key: ++flies.current });
    if (laid + value === open) onExact();
    return true;
  };

  const onReturn = (key: string) => {
    const value = pieceFromKey(key)?.value ?? Infinity;
    if (open === null || value > laid) return;
    k.cut();
    setTray(takePiece(tray, key));
    setFly({ key: ++flies.current });
  };

  /** A language switch (B2): the same amount, times `f`, in the other language's pieces, so what she laid stays laid. */
  const relang = (to: Lang, f: (v: number) => number = (v) => v) =>
    setTray((t) => changePieces(f(stacksTotal(t)), to).reduce<Stacks>((s, p) => addPiece(s, pieceKey(p)), {}));

  return { tray, fly, onPlace, onReturn, relang, sum: stacksTotal(tray) };
}
