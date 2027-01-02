// The ruler with things on its edge: the kit's ruler look of NumberLine under a layer where a thing lies still or
// slides (SlidePiece). Both fill the same width, so a thing's ends sit on the ruler's ticks.
import type { ReactNode } from "react";
import { NumberLine, SlidePiece, nlLayoutLoose, useKitty, useMeasuredWidth } from "../../kit/index.ts";
import type { Bi, NlView, NumberLineProps } from "../../kit/index.ts";
import { Stick } from "./art.tsx";
import type { ObjId } from "./draws.ts";
import { OBJ_NAME, T } from "./text.ts";

/** The layer's height; the ruler is pulled up under it so the things lie on its edge. */
const LAYER = 56;
const OVERLAP = 46;

export interface Still {
  readonly id: string;
  readonly obj: ObjId;
  /** Left end and length, in the view's unit (mm). */
  readonly from: number;
  readonly len: number;
  /** A dashed outline of where it lay before. */
  readonly ghost?: boolean;
  readonly label?: Bi;
}

export interface Slide {
  readonly obj: ObjId;
  readonly at: number;
  readonly len: number;
  readonly onMove: (at: number) => void;
  readonly locked?: boolean;
}

export interface Ticks {
  readonly onTick: (v: number) => void;
  readonly live?: (v: number) => boolean;
  readonly landed?: readonly number[];
  readonly guide?: number | null;
  readonly decision?: boolean;
  readonly locked?: boolean;
}

export function RulerBoard({
  view,
  sub = 10,
  still = [],
  slide,
  ticks,
  zoom,
  mm = false,
  data,
  extra,
}: {
  view: NlView;
  sub?: number;
  still?: readonly Still[];
  slide?: Slide | null;
  ticks?: Ticks | null;
  zoom?: NumberLineProps["zoom"];
  /** Ticks named in mm (the zoomed ruler). */
  mm?: boolean;
  data?: Readonly<Record<string, string | number | boolean>>;
  extra?: ReactNode;
}) {
  const { lang } = useKitty();
  const [ref, width] = useMeasuredWidth();
  const lay = width && width > 0 ? nlLayoutLoose(view, width) : null;
  const attrs = Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [`data-${k}`, String(v)]));
  // A moving thing takes the pointer; a still one or a thing during the reading lets taps through to the ticks.
  const live = slide && !slide.locked;
  return (
    <div className="ln-board" ref={ref} {...attrs}>
      <div className={`ln-layer${live ? " is-live" : ""}`} style={{ height: LAYER }}>
        {lay &&
          still.map((s) => {
            const x0 = lay.x(s.from);
            const x1 = lay.x(s.from + s.len);
            const left = Math.max(0, x0);
            return (
              <div
                key={s.id}
                className={`ln-still${s.ghost ? " is-ghost" : ""}`}
                role="img"
                aria-label={(s.label ?? T.lies(OBJ_NAME[s.obj], s.from, s.from + s.len))[lang]}
                style={{ left, width: Math.max(0, x1 - left), borderTopLeftRadius: x0 < 0 ? 0 : undefined }}
              >
                {!s.ghost && <Stick obj={s.obj} />}
              </div>
            );
          })}
        {slide && (
          <SlidePiece
            view={view}
            at={slide.at}
            span={slide.len}
            onMove={slide.onMove}
            onTap={() => undefined}
            locked={slide.locked}
            label={OBJ_NAME[slide.obj]}
            valueText={(v) => T.startAt(v)}
            height={48}
            className="ln-slide"
          >
            <Stick obj={slide.obj} />
          </SlidePiece>
        )}
        {extra}
      </div>
      <div className="ln-ruler" style={{ marginTop: -OVERLAP }}>
        <NumberLine
          look="ruler"
          sub={sub}
          view={view}
          label={T.L.ruler}
          name={(v) => (mm ? T.tickMm(v) : T.tickCm(v))}
          format={(v) => (v % 10 === 0 ? String(v / 10) : "")}
          onTick={ticks?.onTick}
          live={ticks?.live}
          landed={ticks?.landed}
          guide={ticks?.guide ?? null}
          decision={ticks?.decision}
          locked={ticks?.locked}
          zoom={zoom}
        />
      </div>
    </div>
  );
}

export const RULER_CSS = `
.ln-board { position: relative; width: 100%; max-width: 660px; margin: 0 auto; }
.ln-layer { position: relative; z-index: 0; pointer-events: none; overflow: hidden; }
.ln-layer.is-live { z-index: 2; overflow: visible; }
.ln-layer .ln-slide { position: absolute; left: 0; top: 4px; pointer-events: none; }
.ln-layer.is-live .pl-slide-piece { pointer-events: auto; }
.ln-still { position: absolute; top: 8px; height: 48px; }
.ln-still.is-ghost { border: 3px dashed #8a7a66; border-radius: 10px; box-sizing: border-box; top: 14px; height: 36px; }
.ln-ruler { position: relative; z-index: 1; }
`;
