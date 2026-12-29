// The board's screen and the shared tap logic of steps 2 to 5. Landscape: board left, a 164 px column right (sign, Hint,
// strip, Oma, card). Upright: sign above, column below, a bigger pitch. One DOM for both, so turning the tablet keeps
// the board mounted (its cells, colours and roving stop stay; Review Focus 5).
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { BigButton, Txt, sfx, showMe, useKitty } from "../../kit/index.ts";
import type { Bi, Counting } from "../../kit/index.ts";
import { T } from "./text.ts";

const SIDE_W = 164;
const GAP = 12;
/** What the upright layout keeps above (sign) and below (column) the board. A one-line sign: 18 px x 1.2 + 12 px padding
 *  is about 34 px; steep B's two-line sign: 2 x 21.6 + 2 px gap + 12 px padding is about 57 px. */
const SIGN_H = 40;
const SIGN_H2 = 58;
const COL_H = 104;

export type Shape = "board" | "small" | "thumbs";

/** The pitch of one board (thumbs: one of the four) and where the column goes, for the box the stage has. */
export function stageFit(w: number, h: number, shape: Shape, col: boolean, signLines: 1 | 2 = 1): { pitch: number; layout: "side" | "stack" } {
  const cells = shape === "thumbs" ? 20 : 10;
  // A thumbnail carries its name under it (about 28 px), two rows of them.
  const label = shape === "thumbs" ? 2 * 28 + GAP : 0;
  const maxSide = shape === "board" ? 48 : shape === "small" ? 30 : 20;
  const maxStack = shape === "board" ? 64 : shape === "small" ? 30 : 24;
  const side = Math.floor(Math.min((w - SIDE_W - GAP - (shape === "thumbs" ? GAP : 0)) / cells, (h - label) / cells, maxSide));
  const below = (shape === "board" ? (signLines === 2 ? SIGN_H2 : SIGN_H) + GAP : 0) + (col ? COL_H + GAP : 0);
  const stack = Math.floor(Math.min(w / cells, (h - label - below) / cells, maxStack));
  return stack > side ? { pitch: Math.max(1, stack), layout: "stack" } : { pitch: Math.max(1, side), layout: "side" };
}

export function Stage({
  shape = "board",
  sign,
  signLines = 1,
  col,
  className,
  children,
}: {
  shape?: Shape;
  sign?: ReactNode;
  /** 2 for steep B's two-line sign, so the upright layout keeps room for it. */
  signLines?: 1 | 2;
  col?: ReactNode;
  className?: string;
  children: (pitch: number) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setBox((b) => (b && b.w === el.clientWidth && b.h === el.clientHeight ? b : { w: el.clientWidth, h: el.clientHeight }));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const fit = box ? stageFit(box.w, box.h, shape, col !== undefined && col !== null && col !== false, signLines) : { pitch: shape === "board" ? 48 : 20, layout: "side" as const };
  return (
    <div ref={ref} className={`tb-stage${className ? ` ${className}` : ""}`} data-layout={fit.layout} data-shape={shape}>
      <TbStyle />
      <div className="tb-sign-slot">{sign}</div>
      <div className="tb-board">{children(fit.pitch)}</div>
      <div className="tb-col">{col}</div>
    </div>
  );
}

// The kit's your-turn pop scales a choice by 1.22 for 1.2 s: a 72 px path picture reaches 88 px, a 64 px number choice
// 78 px, centred in compact Actions' 72 px row, so it hangs up to 8 px below the story and the story scrolls meanwhile.
// 8 px under the row holds it; the board keeps its pitch (the stage has room to spare on every walked screen).
const CSS = `
.pl-story:has(.tb-stage) .pl-actions[data-compact] { padding-bottom: 8px; }
.tb-stage { flex: 1 1 0; min-height: 0; min-width: 0; display: grid; gap: ${GAP}px; justify-content: center; align-content: center; align-items: start; }
.tb-stage[data-layout="side"] { grid-template-columns: auto ${SIDE_W}px; grid-template-rows: auto 1fr; grid-template-areas: "board sign" "board col"; }
.tb-stage[data-layout="stack"] { grid-template-columns: auto; grid-template-areas: "sign" "board" "col"; justify-items: center; }
.tb-board { grid-area: board; position: relative; }
.tb-sign-slot { grid-area: sign; }
.tb-col { grid-area: col; display: flex; flex-direction: column; gap: 10px; align-items: stretch; min-width: 0; }
.tb-stage[data-layout="stack"] .tb-col { flex-direction: row; flex-wrap: wrap; justify-content: center; align-items: center; }
.tb-col .pl-hint { font-size: 18px; padding: 8px 12px; text-align: left; line-height: 1.25; }
.tb-sign { display: flex; flex-direction: column; gap: 2px; padding: 6px 10px; border-radius: 12px; background: #fff; font-size: 18px; font-weight: 700; color: var(--ink); line-height: 1.2; }
.tb-sign:not([data-two]) { display: block; }
.tb-oma { display: flex; align-items: flex-end; justify-content: center; gap: 2px; max-height: 120px; }
.tb-strip { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.tb-stage[data-layout="stack"] .tb-strip { grid-template-columns: repeat(10, auto); }
.tb-strip-n { display: inline-flex; justify-content: center; padding: 4px 8px; border-radius: 10px; background: #fff; font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; }
.tb-tens { color: #5b3fc4; }
.tb-ones { color: #0b6e63; border-radius: 6px; }
.tb-ones[data-ring] { outline: 3px solid var(--violet); outline-offset: 1px; }
.pl-frame:not([data-calm="true"]) .tb-ones[data-ring] { animation: tb-ring var(--pl-emph-s) ease-out both; }
@keyframes tb-ring { from { outline-color: transparent; transform: scale(1); } 50% { transform: scale(var(--pl-emph)); } to { outline-color: var(--violet); transform: scale(1); } }
.tb-card { padding: 10px 12px; border-radius: 14px; background: #fff7d6; border: 3px solid var(--sun); font-size: 18px; font-weight: 700; color: var(--ink); }
.tb-thumbs { display: grid; grid-template-columns: auto auto; gap: ${GAP}px; }
.tb-thumb { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 16px; font-weight: 600; color: var(--ink); text-align: center; max-width: 100%; }
.tb-way { display: block; }
.tb-act { display: contents; }
.tb-dotted { position: absolute; inset: 0; pointer-events: none; overflow: visible; }
`;

function TbStyle() {
  return (
    <style href="ki-tty-times-board" precedence="default">
      {CSS}
    </style>
  );
}

/** Counter keys for the board's shows: a key never repeats within a mount. */
export function useKeys(): () => number {
  const n = useRef(0);
  return () => ++n.current;
}

export interface Landing {
  /** Her tap while she paints the row: right cells colour, a wrong one gets the gentle line and the counted cells. */
  tap(n: number): void;
  /** The counted cells, glowing one by one. */
  readonly glow: readonly number[];
}

/**
 * She paints the row's numbers up to `upTo`, in any order. A wrong tap counts r cells on from the last coloured cell before
 * the first gap (spoken only where the line itself does not say the numbers). `done` gets the full list.
 */
export function useLanding(o: {
  readonly r: number;
  readonly upTo: number;
  readonly painted: readonly number[];
  readonly setPainted: (p: readonly number[]) => void;
  readonly gentle: Bi;
  readonly gentleStart?: Bi;
  readonly speakCount?: boolean;
  readonly count: Counting;
  readonly done: (painted: readonly number[]) => void;
}): Landing {
  const k = useKitty();
  const targets: number[] = [];
  for (let n = o.r; n <= o.upTo; n += o.r) targets.push(n);
  const missing = targets.find((n) => !o.painted.includes(n)) ?? o.upTo;
  const from = missing - o.r;
  const shown = o.count.shown("land");
  const glow = Array.from({ length: shown }, (_, i) => from + i + 1).filter((n) => n >= 1 && n <= 100);
  return {
    glow,
    tap(n) {
      if (o.painted.includes(n)) return;
      k.cut();
      if (n % o.r === 0 && n <= o.upTo) {
        sfx.place();
        const next = [...o.painted, n];
        o.setPainted(next);
        if (targets.every((t) => next.includes(t))) o.done(next);
        return;
      }
      k.react("wrongPick");
      if (o.painted.length === 0 && o.gentleStart) {
        k.say(o.gentleStart);
        return;
      }
      k.say(o.gentle);
      o.count.run("land", o.r, o.speakCount ? { speak: true } : { step: 700 });
    },
  };
}

/**
 * Focus never falls to the page: on mount and whenever `group` changes, if focus fell to the page, it goes to the
 * PracticeBar's "Nochmal" when it is there (not its back arrow), else to the first button in `ref` that is not a back arrow.
 */
export function useActionsFocus(ref: RefObject<HTMLDivElement | null>, group: string): void {
  useLayoutEffect(() => {
    const a = document.activeElement;
    if (a && a !== document.body && a.isConnected) return;
    const el = ref.current;
    (el?.querySelector<HTMLButtonElement>(".pl-practice .pl-big") ?? el?.querySelector<HTMLButtonElement>("button:not(.pl-back)"))?.focus();
  }, [group]); // eslint-disable-line react-hooks/exhaustive-deps -- only `group` decides when to look; the ref is read fresh
}

/**
 * A board tap where no tap counts now (the picture is done): answered as a closed cell is, with the look-again sound,
 * the part's help line and the hand. The line is queued, so a pending `then` of KI-tty's lines is kept.
 */
export function useIdleTap(): (help: Bi | null) => void {
  const k = useKitty();
  return (help) => {
    sfx.lookAgain();
    if (help) k.say(help, { queue: true });
    showMe();
  };
}

/** "Fertig malen": hers to press once the row or her verdict is in. */
export function FillButton({ onClick }: { onClick: () => void }) {
  return (
    <BigButton tone="go" pop guide onClick={onClick}>
      <Txt line={T.any.fillBtn} />
    </BigButton>
  );
}

/** Weiter: the kit's (B3), locked during KI-tty's show. */
export { NextButton } from "../../kit/index.ts";
