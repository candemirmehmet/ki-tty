// The board's screen and the shared tap logic of steps 2 to 5. Landscape: board left, a 164 px column right (sign, Hint,
// strip, Oma, card). Upright: sign above, column below, a bigger pitch. One DOM for both, so turning the tablet keeps
// the board mounted (its cells, colours and roving stop stay; Review Focus 5).
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { BigButton, KIT, Txt, sfx, useKitty } from "../../kit/index.ts";
import type { Bi, Counting } from "../../kit/index.ts";
import { T } from "./text.ts";

const SIDE_W = 164;
const GAP = 12;
/** What the upright layout keeps above (sign) and below (column) the board. */
const SIGN_H = 40;
const COL_H = 104;

export type Shape = "board" | "small" | "thumbs";

/** The pitch of one board (thumbs: one of the four) and where the column goes, for the box the stage has. */
export function stageFit(w: number, h: number, shape: Shape, col: boolean): { pitch: number; layout: "side" | "stack" } {
  const cells = shape === "thumbs" ? 20 : 10;
  // A thumbnail carries its name under it (about 28 px), two rows of them.
  const label = shape === "thumbs" ? 2 * 28 + GAP : 0;
  const maxSide = shape === "board" ? 48 : shape === "small" ? 30 : 20;
  const maxStack = shape === "board" ? 64 : shape === "small" ? 30 : 24;
  const side = Math.floor(Math.min((w - SIDE_W - GAP - (shape === "thumbs" ? GAP : 0)) / cells, (h - label) / cells, maxSide));
  const below = (shape === "board" ? SIGN_H + GAP : 0) + (col ? COL_H + GAP : 0);
  const stack = Math.floor(Math.min(w / cells, (h - label - below) / cells, maxStack));
  return stack > side ? { pitch: Math.max(1, stack), layout: "stack" } : { pitch: Math.max(1, side), layout: "side" };
}

export function Stage({
  shape = "board",
  sign,
  col,
  className,
  children,
}: {
  shape?: Shape;
  sign?: ReactNode;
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
  const fit = box ? stageFit(box.w, box.h, shape, col !== undefined && col !== null && col !== false) : { pitch: shape === "board" ? 48 : 20, layout: "side" as const };
  return (
    <div ref={ref} className={`tb-stage${className ? ` ${className}` : ""}`} data-layout={fit.layout} data-shape={shape}>
      <TbStyle />
      <div className="tb-sign-slot">{sign}</div>
      <div className="tb-board">{children(fit.pitch)}</div>
      <div className="tb-col">{col}</div>
    </div>
  );
}

const CSS = `
.tb-stage { flex: 1 1 0; min-height: 0; min-width: 0; display: grid; gap: ${GAP}px; justify-content: center; align-content: center; align-items: start; }
.tb-stage[data-layout="side"] { grid-template-columns: auto ${SIDE_W}px; grid-template-rows: auto 1fr; grid-template-areas: "board sign" "board col"; }
.tb-stage[data-layout="stack"] { grid-template-columns: auto; grid-template-areas: "sign" "board" "col"; justify-items: center; }
.tb-board { grid-area: board; position: relative; }
.tb-sign-slot { grid-area: sign; }
.tb-col { grid-area: col; display: flex; flex-direction: column; gap: 10px; align-items: stretch; min-width: 0; }
.tb-stage[data-layout="stack"] .tb-col { flex-direction: row; flex-wrap: wrap; justify-content: center; align-items: center; }
.tb-col .pl-hint { font-size: 18px; padding: 8px 12px; text-align: left; line-height: 1.25; }
.tb-sign { display: flex; flex-direction: column; gap: 2px; padding: 6px 10px; border-radius: 12px; background: #fff; font-size: 18px; font-weight: 700; color: #2B1D12; line-height: 1.2; }
.tb-sign:not([data-two]) { display: block; }
.tb-oma { display: flex; align-items: flex-end; justify-content: center; gap: 2px; max-height: 120px; }
.tb-strip { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.tb-stage[data-layout="stack"] .tb-strip { grid-template-columns: repeat(10, auto); }
.tb-strip-n { display: inline-flex; justify-content: center; padding: 4px 8px; border-radius: 10px; background: #fff; font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; }
.tb-tens { color: #5b3fc4; }
.tb-ones { color: #0b6e63; border-radius: 6px; }
.tb-ones[data-ring] { outline: 3px solid #6c7bd9; outline-offset: 1px; }
.tb-strip:not([data-calm]) .tb-ones[data-ring] { animation: tb-ring 0.5s ease-out both; }
@keyframes tb-ring { from { outline-color: transparent; transform: scale(1); } 50% { transform: scale(1.35); } to { outline-color: #6c7bd9; transform: scale(1); } }
.tb-card { padding: 10px 12px; border-radius: 14px; background: #fff7d6; border: 3px solid #ffd23f; font-size: 18px; font-weight: 700; color: #2B1D12; }
.tb-thumbs { display: grid; grid-template-columns: auto auto; gap: ${GAP}px; }
.tb-thumb { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 16px; font-weight: 600; color: #2B1D12; text-align: center; max-width: 100%; }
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
      sfx.lookAgain();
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

/** "Fertig malen": hers to press once the row or her verdict is in. */
export function FillButton({ onClick }: { onClick: () => void }) {
  return (
    <BigButton tone="go" pop guide onClick={onClick}>
      <Txt line={T.any.fillBtn} />
    </BigButton>
  );
}

export function NextButton({ onClick }: { onClick: () => void }) {
  return (
    <BigButton tone="go" guide onClick={onClick}>
      <Txt line={KIT.next} /> ▶
    </BigButton>
  );
}
