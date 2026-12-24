// Shared parts of the steps: the Weiter button of a finished step, the change tray she fills from the Kasse, and focus
// helpers, so focus never falls to the page when the part under it goes.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { BigButton, KIT, Txt, addPiece, pieceFromKey, splitPieceId, stacksTotal, takePiece, useKitty } from "../../kit/index.ts";
import type { MoneyPiece, Stacks } from "../../kit/index.ts";
import { T } from "./text.ts";

/** The Weiter button of a finished step. */
export function NextButton({ onNext }: { onNext: () => void }) {
  return (
    <BigButton tone="go" pop guide onClick={onNext}>
      <Txt line={KIT.next} /> ▶
    </BigButton>
  );
}

/** Pieces from their keys ("c100", "n1000"). */
export const pieces = (keys: readonly string[]): { piece: MoneyPiece }[] => keys.map((k) => ({ piece: pieceFromKey(k) as MoneyPiece }));

/** Focus the first element matching `selector` inside `ref`. */
export function focusIn(ref: RefObject<HTMLElement | null>, selector: string): void {
  ref.current?.querySelector<HTMLElement>(selector)?.focus();
}

/** While `on` turns true, focus moves to the first `selector` inside `ref` (the Weiter button, the options), before
 *  the browser paints: the part that held focus may just have left the screen. */
export function useFocusWhen(on: boolean, ref: RefObject<HTMLElement | null>, selector: string): void {
  const was = useRef(on);
  useLayoutEffect(() => {
    if (on && !was.current) focusIn(ref, selector);
    was.current = on;
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** A step part's live part on mount: the tick at `v` on its number line, through the line's `focus` (which acts only
 *  when its key changes after mount). A step remount (Weiter, the claim verdict, a step dot) never leaves focus on the page. */
export function useLineFocusOnMount(v: number) {
  const [focus, setFocus] = useState<{ key: number; v: number } | null>(null);
  useEffect(() => setFocus({ key: -1, v }), []); // eslint-disable-line react-hooks/exhaustive-deps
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

  return { tray, fly, onPlace, onReturn, sum: stacksTotal(tray) };
}
