// A ring of n positions on the clock's face: the week ring, the year ring, a day circle. Position 0 sits at
// the top and positions run clockwise. The story maps its own meaning (Mo = 0; month m at m mod 12).
import { isValidElement, createContext, useContext, useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { MotionValue } from "motion/react";
import { HTML_LANG } from "../../ui/lang.ts";
import { ClockHand } from "./clock.tsx";
import { notYetHelp, useLiveValue, useTurning } from "./turning.tsx";
import type { Ease } from "./turning.tsx";
import { GOLD, HAND_INK, mod, polar, posAngle, wedgePath } from "./clock-math.ts";
import { Spot } from "./drag.tsx";
import { useKitty } from "./kitty.tsx";
import { sfx } from "./sound.ts";
import { nudgeWatch, useWatching } from "./turn.tsx";
import type { Bi, Lang } from "./types.ts";
import { EMPH } from "./tuning.ts";

const KNOB_HIT = 56;

export interface DialSlice {
  readonly id: string;
  /** Position units, fractions allowed (a season from -0.5 to 2.5). */
  readonly from: number;
  readonly to: number | "hand";
  readonly color: string;
  /** Default 0.45. */
  readonly opacity?: number;
  /** Fractions of R, default [0, 0.93]. */
  readonly band?: readonly [r0: number, r1: number];
  /** SVG in the Dial's px (the box from 0 to size + 2 * margin), clipped to the sector. The story gives its calm variant. */
  readonly pic?: ReactNode;
  readonly look?: "solid" | "dashed";
  readonly outline?: "gold" | "neutral" | null;
}
export interface DialSlot {
  readonly id: string;
  readonly pos: number;
  /** 'spot': a kit Spot (inside the story's PickPlace); 'tap': a button like GridTap. */
  readonly kind: "spot" | "tap";
  readonly label: Bi;
  /** Fraction of R, default 0.78. */
  readonly r?: number;
  /** Px, default 56, at least 48. */
  readonly size?: number;
  readonly accepts?: boolean;
  readonly unmarked?: boolean;
  /** Tap only; start with k.cut(). */
  readonly onTap?: () => void;
  readonly guide?: boolean;
  /** Not yet (a spot then accepts nothing). */
  readonly disabled?: boolean;
  /** The neutral outline of NumberChoices; never a right or wrong colour. */
  readonly mark?: "picked" | "tried" | null;
  /** Tap only: a click on the slice of this position goes to the same button. */
  readonly wedge?: boolean;
  readonly children?: ReactNode;
}
interface DialItem {
  readonly id: string;
  readonly pos: number;
  /** Fraction of R, default 0.6; more than 1 for stickers outside the rim. */
  readonly r?: number;
  /** Px, default 40. */
  readonly size?: number;
  readonly pic: ReactNode;
  /** ghost: dashed, 50 %; ghost to solid flips (calm: a swap). */
  readonly look?: "solid" | "ghost";
  /** One pulse 1 to 1.15 and back, 400 ms; calm: none. */
  readonly pulse?: "once" | null;
}
export interface DialHand {
  readonly look: "short" | "long";
  /** Unwrapped position, drawn mod n. */
  readonly at: number;
  /** Fraction of R; keep the knob's outer edge inside the slots' inner edge. */
  readonly length?: number;
  readonly tip?: ReactNode;
  readonly drag?: {
    readonly label: Bi;
    readonly valueText: (at: number) => Bi;
    /** Default 1 (whole positions). */
    readonly snap?: number;
    /** Forward only: min = the current position. */
    readonly min?: number;
    readonly max?: number;
    readonly onChange?: (at: number) => void;
    readonly onStep?: (at: number, dir: 1 | -1, flushed: boolean) => void;
    readonly onSettle?: (at: number) => void;
    readonly pulse?: boolean;
    readonly guide?: "from" | "tap";
  };
}
export interface DialTurn {
  readonly key: string | number;
  readonly from: number;
  /** Ms per position (default 300), or */
  readonly perStep?: number;
  /** ms per round. */
  readonly perRound?: number;
  readonly ease?: Ease;
  /** Default true. */
  readonly watch?: boolean;
  readonly onDone?: () => void;
}
interface DialProps {
  /** 4, 7, 12, 24 */
  readonly n: number;
  /** Diameter in px. */
  readonly size: number;
  readonly margin?: number;
  readonly label: Bi;
  /** Short text or a picture; a Bi is shown in her language. */
  readonly labels?: (pos: number) => ReactNode | Bi;
  /** Default 0.78. */
  readonly labelR?: number;
  /** Px, default 0.12 R. */
  readonly labelSize?: number;
  /** A tick between positions. */
  readonly ticks?: boolean;
  readonly slices?: readonly DialSlice[];
  readonly slots?: readonly DialSlot[];
  readonly items?: readonly DialItem[];
  readonly hand?: DialHand | null;
  /** KI-tty moves the hand: set hand.at to the end and turn in the same update. */
  readonly turn?: DialTurn | null;
  /** Round marks: thin nested rings round the hub, one colour each. */
  readonly rings?: readonly string[];
  readonly center?: ReactNode;
  /** A 56 px hub button. */
  readonly centerTap?: { readonly label: Bi; readonly onTap: () => void; readonly guide?: boolean; readonly disabled?: boolean };
  /** HTML overlay, placed with useDial(). */
  readonly children?: ReactNode;
}

interface DialGeo {
  readonly R: number;
  readonly cx: number;
  readonly cy: number;
  point(pos: number, r?: number): { x: number; y: number };
}
const DialCtx = createContext<DialGeo | undefined>(undefined);

/** Inside Dial children: geometry for HTML overlays. */
export function useDial(): DialGeo {
  const g = useContext(DialCtx);
  if (g === undefined) throw new Error("useDial needs a Dial around it");
  return g;
}

function isBi(x: unknown): x is Bi {
  return typeof x === "object" && x !== null && !isValidElement(x) && typeof (x as Bi).de === "string" && typeof (x as Bi).tr === "string";
}

function ItemView({ it, p, calm }: { it: DialItem; p: { x: number; y: number }; calm: boolean }) {
  const px = it.size ?? 40;
  const look = it.look ?? "solid";
  const first = useRef(true);
  useEffect(() => {
    first.current = false;
  }, []);
  const flip = !first.current && look === "solid" && !calm;
  return (
    <motion.div
      className="pl-dial-item"
      aria-hidden="true"
      style={{ left: p.x - px / 2, top: p.y - px / 2, width: px, height: px }}
      animate={it.pulse === "once" && !calm ? { scale: [1, EMPH.peak, 1] } : { scale: 1 }}
      transition={{ duration: EMPH.durationS }}
    >
      <motion.div
        key={look}
        className="pl-dial-item-body"
        data-ghost={look === "ghost" || undefined}
        initial={flip ? { rotateY: 180 } : false}
        animate={{ rotateY: 0 }}
        transition={{ duration: 0.25 }}
      >
        {it.pic}
      </motion.div>
    </motion.div>
  );
}

// The parts that move with the hand (P8) follow `live` by themselves: a frame of a sweep or drag re-renders them,
// not the ring, its labels and items.

interface Geo {
  readonly n: number;
  readonly R: number;
  readonly cx: number;
  readonly cy: number;
}

function sliceTo(s: DialSlice, v: number): number {
  return s.to === "hand" ? v : s.to;
}

function sliceD(s: DialSlice, to: number, { n, R, cx, cy }: Geo): string {
  const [r0, r1] = s.band ?? [0, 0.93];
  return wedgePath(cx, cy, r0 * R, r1 * R, posAngle(Math.min(s.from, to), n), posAngle(Math.max(s.from, to), n));
}

function SliceClip({ s, id, live, geo }: { s: DialSlice; id: string; live: MotionValue<number>; geo: Geo }) {
  const v = useLiveValue(s.to === "hand" ? live : null);
  return (
    <clipPath id={id}>
      <path d={sliceD(s, sliceTo(s, v), geo)} />
    </clipPath>
  );
}

function SliceBody({ s, clip, live, geo, calm }: { s: DialSlice; clip: string; live: MotionValue<number>; geo: Geo; calm: boolean }) {
  const v = useLiveValue(s.to === "hand" ? live : null);
  const d = sliceD(s, sliceTo(s, v), geo);
  if (!d) return null;
  const op = s.opacity ?? 0.45;
  const body = (
    <g>
      <path d={d} fill={s.color} fillOpacity={s.look === "dashed" ? op * 0.6 : op} fillRule="evenodd" />
      {s.pic && <g clipPath={`url(#${clip})`}>{s.pic}</g>}
      <path d={d} fill="none" stroke={s.outline === "gold" ? GOLD : s.outline === "neutral" ? "#6c7bd9" : s.color} strokeWidth={s.outline ? 3.5 : 2} strokeDasharray={s.look === "dashed" ? "6 5" : undefined} />
    </g>
  );
  return s.to === "hand" ? (
    <g>{body}</g>
  ) : (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: calm ? 0.15 : 0.25 }}>
      {body}
    </motion.g>
  );
}

function LiveDialHand({ live, geo, look, length, tip }: { live: MotionValue<number>; geo: Geo; look: "short" | "long"; length: number; tip?: DialHand["tip"] }) {
  const deg = mod(posAngle(useLiveValue(live), geo.n), 360);
  return <ClockHand kind={look} R={geo.R} cx={geo.cx} cy={geo.cy} deg={deg} length={length} tip={tip} />;
}

function LiveDialKnob({ live, geo, length, r, ink, pulse }: { live: MotionValue<number>; geo: Geo; length: number; r: number; ink: string; pulse: boolean }) {
  const knob = polar(geo.cx, geo.cy, length * geo.R * 0.955, mod(posAngle(useLiveValue(live), geo.n), 360));
  return (
    <g>
      {pulse && <circle cx={knob.x} cy={knob.y} r={r + 7} fill="none" stroke={GOLD} strokeWidth={4} className="pl-glow" />}
      <circle cx={knob.x} cy={knob.y + 2} r={r} fill="#00000026" />
      <circle cx={knob.x} cy={knob.y} r={r} fill={ink} stroke={HAND_INK.halo} strokeWidth={3} />
      <circle cx={knob.x} cy={knob.y} r={r * 0.45} fill="#fff" fillOpacity={0.35} />
    </g>
  );
}

/** A ring of n positions with the wave's face and hands. */
export function Dial({ n, size, margin = 0, label, labels, labelR = 0.78, labelSize, ticks = false, slices, slots, items, hand = null, turn = null, rings, center, centerTap, children }: DialProps) {
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const uid = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const R = size / 2;
  const box = size + 2 * margin;
  const cx = box / 2;
  const cy = box / 2;
  const drag = hand?.drag;

  const t = useTurning({
    value: hand?.at ?? 0,
    sweep: turn ? { key: turn.key, from: turn.from, perStep: turn.perRound === undefined ? (turn.perStep ?? 300) : undefined, perRound: turn.perRound, ease: turn.ease, watch: turn.watch, onDone: turn.onDone } : null,
    round: n,
    perRound: 300 * n,
    snap: drag?.snap ?? 1,
    hour: null,
    min: drag?.min,
    max: drag?.max,
    calm,
    onChange: drag?.onChange ? (v) => drag.onChange?.(v) : undefined,
    onSettle: drag?.onSettle ? (v) => drag.onSettle?.(v) : undefined,
    onStep: drag?.onStep,
  });
  const shown = t.shown;
  const point = (pos: number, r = 1) => polar(cx, cy, r * R, posAngle(pos, n));
  const handDeg = mod(posAngle(shown, n), 360);
  const handLen = hand ? (hand.length ?? (hand.look === "short" ? 0.55 : 0.9)) : 0;
  const knob = polar(cx, cy, handLen * R * 0.955, handDeg);
  const knobR = Math.max(13, 0.075 * R);
  const locked = watching;
  const hubR = Math.max(4, 0.07 * R);
  const geo: Geo = { n, R, cx, cy };

  const slotTap = (s: DialSlot) => {
    if (locked) {
      nudgeWatch();
      return;
    }
    if (s.disabled) {
      notYetHelp(lang);
      return;
    }
    sfx.tap();
    s.onTap?.();
  };
  const underKnob = (s: DialSlot) => {
    if (!drag) return false;
    const p = point(s.pos, s.r ?? 0.78);
    return Math.hypot(p.x - knob.x, p.y - knob.y) < Math.max(48, s.size ?? 56) / 2 + KNOB_HIT / 2;
  };
  const step = 360 / n;
  const lsz = labelSize ?? 0.12 * R;

  return (
    <DialCtx value={{ R, cx, cy, point }}>
      <div ref={root} className="pl-dial" data-calm={calm || undefined} data-turning={t.moving || undefined} role="group" aria-label={label[lang]} lang={HTML_LANG[lang]} style={{ width: box, height: box }}>
        <svg className="pl-dial-svg" width={box} height={box} viewBox={`0 0 ${box} ${box}`} aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-face`} cx="42%" cy="36%" r="70%">
              <stop offset="0%" stopColor="#FFFEF8" />
              <stop offset="70%" stopColor="#FFF8EC" />
              <stop offset="100%" stopColor="#F6E7CC" />
            </radialGradient>
            {slices?.map((s, i) => (s.pic ? <SliceClip key={s.id} s={s} id={`${uid}-clip-${i}`} live={t.live} geo={geo} /> : null))}
          </defs>
          <circle cx={cx} cy={cy + Math.max(2, 0.02 * R)} r={R} fill="#0000001f" />
          <circle cx={cx} cy={cy} r={R} fill="#6A4430" />
          <circle cx={cx} cy={cy} r={R * 0.965} fill={`url(#${uid}-face)`} />
          {slices?.map((s, i) => (
            <SliceBody key={s.id} s={s} clip={`${uid}-clip-${i}`} live={t.live} geo={geo} calm={calm} />
          ))}
          {ticks &&
            Array.from({ length: n }, (_, i) => {
              const a = polar(cx, cy, 0.88 * R, (i + 0.5) * step);
              const b = polar(cx, cy, 0.96 * R, (i + 0.5) * step);
              return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#4A2E1F" strokeOpacity={0.55} strokeWidth={2.5} strokeLinecap="round" />;
            })}
          {rings?.map((c, i) => (
            <motion.circle key={`${i}-${c}`} cx={cx} cy={cy} r={hubR + 7 + i * 6} fill="none" stroke={c} strokeWidth={4} initial={calm ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} />
          ))}
          {hand && <LiveDialHand live={t.live} geo={geo} look={hand.look} length={handLen} tip={hand.tip} />}
          {hand && !centerTap && (
            <>
              <circle cx={cx} cy={cy} r={hubR} fill="#5B3A29" />
              <circle cx={cx} cy={cy} r={Math.max(1.5, 0.028 * R)} fill={GOLD} />
            </>
          )}
          {hand && drag && <LiveDialKnob live={t.live} geo={geo} length={handLen} r={knobR} ink={HAND_INK[hand.look]} pulse={!!drag.pulse && !t.touched} />}
        </svg>

        {slots?.some((s) => s.kind === "tap" && s.wedge) && (
          <svg className="pl-dial-wedges" width={box} height={box} viewBox={`0 0 ${box} ${box}`} aria-hidden="true">
            {slots.map((s) =>
              s.kind === "tap" && s.wedge && !underKnob(s) ? (
                <path key={s.id} d={wedgePath(cx, cy, 0.16 * R, 0.96 * R, (s.pos - 0.5) * step, (s.pos + 0.5) * step)} fill="transparent" onClick={() => slotTap(s)} />
              ) : null,
            )}
          </svg>
        )}

        <div className="pl-dial-over">
          {labels &&
            Array.from({ length: n }, (_, pos) => {
              const l = labels(pos);
              const p = point(pos, labelR);
              return (
                <span key={`l${pos}`} className="pl-dial-label" aria-hidden="true" style={{ left: p.x, top: p.y, fontSize: lsz }}>
                  {isBi(l) ? (l as Bi)[lang as Lang] : l}
                </span>
              );
            })}

          {items?.map((it) => (
            <ItemView key={it.id} it={it} p={point(it.pos, it.r ?? 0.6)} calm={calm} />
          ))}

          {center !== undefined && (
            <div className="pl-dial-center" style={{ left: cx, top: cy }}>
              {center}
            </div>
          )}

          {slots?.map((s) => {
            const px = Math.max(48, s.size ?? 56);
            const p = point(s.pos, s.r ?? 0.78);
            const style = { position: "absolute", left: p.x - px / 2, top: p.y - px / 2, width: px, height: px } as const;
            // The overlap rule: a slot under the knob is inert while it lies there (a spot accepts nothing, a tap
            // button and its wedge do nothing) and the knob takes the tap. The element stays, so focus stays.
            const covered = underKnob(s);
            if (s.kind === "spot") {
              return (
                <Spot
                  key={s.id}
                  id={s.id}
                  label={s.label}
                  accepts={(s.accepts ?? true) && !s.disabled && !covered}
                  unmarked={s.unmarked}
                  guide={s.guide && !covered}
                  className="pl-dial-spot"
                  style={style}
                >
                  {s.children}
                </Spot>
              );
            }
            return (
              <button
                key={s.id}
                type="button"
                className="pl-dial-tap"
                aria-label={s.label[lang]}
                aria-pressed={s.mark === "picked" ? true : s.mark === "tried" ? false : undefined}
                aria-disabled={locked || s.disabled || covered}
                data-mark={s.mark ?? undefined}
                data-covered={covered || undefined}
                data-guide={s.guide && !s.disabled && !covered ? "tap" : undefined}
                style={style}
                onClick={() => {
                  if (!covered) slotTap(s);
                  else if (locked) nudgeWatch();
                }}
              >
                {s.children}
              </button>
            );
          })}

          {centerTap && (
            <button
              type="button"
              className="pl-dial-hub"
              aria-label={centerTap.label[lang]}
              aria-disabled={locked || centerTap.disabled}
              data-guide={centerTap.guide && !centerTap.disabled ? "tap" : undefined}
              style={{ left: cx - 28, top: cy - 28 }}
              onClick={() => {
                if (locked) {
                  nudgeWatch();
                  return;
                }
                if (centerTap.disabled) {
                  notYetHelp(lang);
                  return;
                }
                sfx.tap();
                centerTap.onTap();
              }}
            />
          )}

          {hand && drag && (
            <button
              type="button"
              role="slider"
              className="pl-clock-knob"
              aria-label={drag.label[lang]}
              aria-valuenow={Math.round(hand.at)}
              aria-valuemin={drag.min}
              aria-valuemax={drag.max}
              aria-valuetext={drag.valueText(hand.at)[lang]}
              aria-disabled={locked}
              data-pop=""
              data-guide={drag.guide}
              data-guide-dir={drag.guide === "from" ? "cw" : undefined}
              style={{ left: knob.x - KNOB_HIT / 2, top: knob.y - KNOB_HIT / 2, width: KNOB_HIT, height: KNOB_HIT, touchAction: "none" }}
              onPointerDown={(e) => {
                if (locked || e.button > 0) return;
                const el = root.current;
                if (!el) return;
                const r = el.getBoundingClientRect();
                t.begin(e, { x: r.left + cx, y: r.top + cy }, 0.15 * R);
              }}
              onPointerMove={t.move}
              onPointerUp={(e) => {
                if (t.end(e)) {
                  sfx.tap();
                  t.nudge(Math.round(hand.at) + (drag.snap ?? 1), "tap", 200);
                }
              }}
              onPointerCancel={(e) => void t.end(e)}
              onClick={(e) => {
                if (e.detail > 0 && !locked) return;
                if (locked) {
                  nudgeWatch();
                  return;
                }
                sfx.tap();
                t.nudge(Math.round(hand.at) + (drag.snap ?? 1), "tap", 200);
              }}
              onKeyDown={(e) => {
                if (!["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown", "PageUp", "PageDown", "Home"].includes(e.key)) return;
                if (locked) {
                  e.preventDefault();
                  nudgeWatch();
                  return;
                }
                t.keyDown(e);
              }}
            />
          )}

          {children}
        </div>
      </div>
    </DialCtx>
  );
}
