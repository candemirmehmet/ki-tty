// The thread on the kit's PatternBoard: 12 places from the clasp to the sewing basket, core frames as dashed outlines,
// the tag with the far place on the basket. The pitch follows the width the story gives it, so 1024 x 768 and
// 1280 x 800 show the same thread, only bigger.
import { PatternBoard } from "../../kit/index.ts";
import type { Bi, GridFly, PatternBoardProps } from "../../kit/index.ts";
import { BasketSvg, BeadSvg, MagnifierSvg } from "./art.tsx";
import type { Bead } from "./draws.ts";

export const PLACES = 12;
export const FRAME_COLOR = "#7b4fd6";

export interface ThreadProps {
  /** The first place on screen (1 until the thread is pulled out). */
  readonly from: number;
  readonly places?: number;
  /** The bead at place n, or null for an empty place. */
  readonly bead: (n: number) => Bead | null;
  /** Core length: frame k covers places (k - 1) L + 1 to k L. */
  readonly len: number;
  readonly frames: number;
  readonly tag?: number | null;
  readonly basket?: boolean;
  readonly rings?: ReadonlyMap<number, "on" | "strong">;
  /** The next empty place, glowing (threading). */
  readonly glow?: number | null;
  readonly lupe?: number | null;
  readonly label: Bi;
  readonly scope: string;
  readonly fly?: GridFly | null;
  readonly maxPitch?: number;
  readonly className?: string;
  readonly taps?: PatternBoardProps["taps"];
}

export function Thread(p: ThreadProps) {
  const frames = Array.from({ length: p.frames }, (_, k) => ({ from: k * p.len + 1, len: p.len }));
  return (
    <PatternBoard
      window={{ from: p.from, count: p.places ?? PLACES }}
      fit={{ max: p.maxPitch ?? 64, min: 12 }}
      renderItem={(n, pitch) => {
        const b = p.bead(n);
        return b ? <BeadSvg bead={b} size={Math.max(10, pitch - 8)} /> : null;
      }}
      cover={
        (p.basket ?? true)
          ? {
              width: (w) => (w < 800 ? 64 : 80),
              className: "bc-basket",
              art: (w) => <BasketSvg size={w} />,
              far: p.tag ?? undefined,
              farClassName: "bc-tag",
            }
          : undefined
      }
      glow={p.glow}
      rings={p.rings}
      frames={frames}
      frameColor={FRAME_COLOR}
      line={{ y: 0.5, color: "#8a5a2b", width: 2 }}
      marks={p.lupe != null ? { at: [p.lupe], render: (pitch) => <MagnifierSvg size={Math.round(pitch * 1.15)} /> } : undefined}
      taps={p.taps}
      label={p.label}
      scope={p.scope}
      fly={p.fly}
      boxClassName={p.className}
      gridClassName="bc-grid"
    />
  );
}

/** Story CSS, one string for every part. */
export const LOOK = `
.bc-stage { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.bc-top { display: flex; align-items: flex-end; gap: 12px; width: 100%; min-height: 48px; }
.bc-sign { display: flex; align-items: center; gap: 4px; font-size: 20px; font-weight: 700; padding: 4px 10px; border-radius: 12px; background: #ffffffcc; }
.bc-grid { flex: none; }
.bc-basket { display: flex; justify-content: center; }
.bc-tag { position: absolute; top: -18px; left: 50%; transform: translateX(-50%); min-width: 34px; padding: 1px 6px; border: 2px solid #2b1d12; border-radius: 8px; background: #fff; font-size: 18px; font-weight: 700; text-align: center; z-index: 2; }
.bc-mini { border-radius: 50%; }
.bc-mini[data-ring] { outline: 3px solid ${FRAME_COLOR}; outline-offset: 1px; }
.bc-long { display: flex; align-items: center; gap: 6px; font-size: 14px; color: #5d5249; }
.bc-long-bar { height: 20px; border: 2px dashed ${FRAME_COLOR}; border-radius: 8px; background: repeating-linear-gradient(90deg, #3a7bd533 0 6px, #ffd23f55 6px 12px, #e5484d33 12px 18px); }
.bc-stage .bc-choices { display: flex; justify-content: center; min-height: 64px; gap: 8px; }
.bc-stage .bc-choices .pl-decision { flex-wrap: nowrap; gap: 8px; }
.bc-stage .bc-choices .pl-big { flex: none; white-space: nowrap; }
/* Her pick stays marked while the choices are locked for the show, as NumberChoices' picked. */
.bc-choices[data-picked="0"] .pl-big:nth-child(1), .bc-choices[data-picked="1"] .pl-big:nth-child(2), .bc-choices[data-picked="2"] .pl-big:nth-child(3) { outline: 4px solid var(--violet, #6c7bd9); outline-offset: 2px; opacity: 1; }
.bc-picked { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 64px; }
.bc-card { padding: 8px 16px; border-radius: 14px; background: #fff; border: 2px solid ${FRAME_COLOR}; font-size: 20px; font-weight: 700; text-align: center; max-width: 560px; }
.bc-both { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; }
.bc-both-label { font-size: 15px; font-weight: 700; color: #5d5249; align-self: flex-start; }
.pl-story:has(.bc-stage) .pl-actions[data-compact] { padding-bottom: 8px; }
`;
