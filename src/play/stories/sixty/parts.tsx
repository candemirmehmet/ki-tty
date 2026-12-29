// Shared pieces of the sixty boards: the family colours, a static pie dial, hour and minute tokens that fly from
// the face to their shelf, the minute card, the live drawn value of the kit clock and the page layout.
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { FLY, FLY_MS, GOLD, Hint, Person, TapButton, TurnButton, at, calmMotion, clockDigits, mod, polar, useClock, useKitty, wedgePath } from "../../kit/index.ts";
import type { Bi, ClockInput, ClockLabels } from "../../kit/index.ts";
import { KidSvg, KittyHeadSvg } from "./art.tsx";
import { T } from "./text.ts";
import type { Pid } from "./text.ts";

/** The kit Person shirt colours, then her and KI-tty. None equals a hand ink. */
export const PCOLOR: Readonly<Record<Pid, string>> = {
  papa: "#2EC4B6",
  mama: "#FF7A6B",
  dede: "#6C7BD9",
  babaanne: "#C77DDB",
  du: "#9AD66B",
  kitty: "#F4B942",
};
export const PLAYERS: readonly Pid[] = ["papa", "mama", "dede", "babaanne", "du", "kitty"];

/** The minutes between consecutive cuts: cuts 0, 15, 40 give 15, 25. */
export const gaps = (cuts: readonly number[]): number[] => cuts.slice(1).map((x, i) => x - at(cuts, i, "cut"));
/** The colour of person i of a turn order. */
export const colorAt = (people: readonly Pid[], i: number): string => PCOLOR[at(people, i, "person")];
/** Seconds that pass, and the minute tokens they make. */
export const SEC_COLOR = "#F7A8C4";
export const UP_COLOR = "#9AD66B";
export const DOWN_COLOR = "#4BA3E3";
export const LEFT_COLOR = "#BDB6AC";

/** The clock face used on every turning board: 360 px, 8 px round it, so the box is 376. */
export const FACE = 360;
export const MARGIN = 8;

export function Avatar({ who, size = 64 }: { who: Pid; size?: number }) {
  if (who === "du") return <KidSvg size={size} />;
  if (who === "kitty") return <KittyHeadSvg size={size} />;
  return <Person who={who} size={size} />;
}

/** The players with their colour rings; the one whose turn it is glows (calm: a thicker steady ring). */
export function FamilyPanel({
  people,
  active = null,
  size = 56,
  cols = 2,
  minutes = [],
}: {
  people: readonly Pid[];
  active?: number | null;
  size?: number;
  cols?: number;
  /** Each player's share so far, for a screen reader. */
  minutes?: readonly number[];
}) {
  const k = useKitty();
  return (
    <div className="sixty-family" role="list" aria-label={k.t(T.family)} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {people.map((p, i) => (
        <div
          key={p}
          role="listitem"
          aria-label={minutes[i] !== undefined ? k.t(T.sliceAria(p, minutes[i])) : undefined}
          className="sixty-person" data-active={active === i || undefined} style={{ ["--ring" as string]: PCOLOR[p] }}>
          <span className={`sixty-ring${active === i ? " pl-glow" : ""}`}>
            <Avatar who={p} size={size} />
          </span>
          <span className="sixty-name">{k.t(T.person(p))}</span>
        </div>
      ))}
    </div>
  );
}

export interface Part {
  readonly v: number;
  readonly color: string;
  readonly label?: ReactNode;
  readonly outline?: boolean;
  readonly dashed?: boolean;
}

/** A still dial: parts from the 12 on, in value units of `total`; a picture only, never a target. */
export function Pie({ size, total = 60, parts, ticks = true, glow = [] }: { size: number; total?: number; parts: readonly Part[]; ticks?: boolean; glow?: readonly number[] }) {
  const R = size / 2;
  const c = R;
  const r1 = R * 0.9;
  let at = 0;
  const wedges = parts.map((p, i) => {
    const a = (at * 360) / total;
    at += p.v;
    const b = (at * 360) / total;
    return { p, a, b, i };
  });
  const major = total === 100 ? 10 : 5;
  const fs = Math.max(10, Math.round(size * 0.11));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="sixty-pie">
      <circle cx={c} cy={c} r={R - 1} fill="#5B3A29" />
      <circle cx={c} cy={c} r={R * 0.93} fill="#FFF8EC" />
      {wedges.map(({ p, a, b, i }) =>
        p.v > 0 ? <path key={i} d={wedgePath(c, c, 0, r1, a, b)} fill={p.color} fillOpacity={0.5} stroke={p.color} strokeWidth={1.5} strokeDasharray={p.dashed ? "5 4" : undefined} /> : null,
      )}
      {ticks &&
        Array.from({ length: total }, (_, i) => {
          const big = i % major === 0;
          if (size < 100 && !big) return null;
          const a = polar(c, c, R * (big ? 0.78 : 0.84), (i * 360) / total);
          const b = polar(c, c, R * 0.9, (i * 360) / total);
          return <line key={`t${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={big ? "#4A2E1F" : "#CDBFAE"} strokeWidth={big ? 2 : 1} strokeLinecap="round" />;
        })}
      {glow.map((m) => {
        const a = polar(c, c, R * 0.74, (m * 360) / total);
        const b = polar(c, c, R * 0.92, (m * 360) / total);
        return <line key={`g${m}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={GOLD} strokeWidth={Math.max(3, size * 0.03)} strokeLinecap="round" />;
      })}
      {wedges.map(({ p, a, b, i }) => (p.outline && p.v > 0 ? <path key={`o${i}`} d={wedgePath(c, c, 0, r1, a, b)} fill="none" stroke={GOLD} strokeWidth={3.5} strokeLinejoin="round" /> : null))}
      {wedges.map(({ p, a, b, i }) => {
        if (p.label === undefined || p.v <= 0) return null;
        const q = polar(c, c, R * (b - a > 100 ? 0.45 : 0.55), (a + b) / 2);
        return (
          <text key={`l${i}`} x={q.x} y={q.y} dy="0.36em" textAnchor="middle" fontSize={fs} fontWeight={800} fill="#2B1D12" stroke="#fff" strokeWidth={3} paintOrder="stroke">
            {p.label}
          </text>
        );
      })}
      <circle cx={c} cy={c} r={Math.max(2.5, R * 0.06)} fill="#5B3A29" />
    </svg>
  );
}

/** An hour or minute token: a small disc in the colours of the round it was. */
export function TokenSvg({ parts, size }: { parts: readonly Part[]; size: number }) {
  const R = size / 2;
  let at = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={R} cy={R} r={R - 1} fill="#fff" stroke="#5B3A29" strokeWidth={Math.max(2, size * 0.04)} />
      {parts.map((p, i) => {
        const a = (at * 360) / 60;
        at += p.v;
        const b = (at * 360) / 60;
        return <path key={i} d={wedgePath(R, R, 0, R * 0.86, a, b)} fill={p.color} fillOpacity={0.85} />;
      })}
    </svg>
  );
}

export interface Tok {
  readonly id: string;
  readonly parts: readonly Part[];
}

/** Tokens on a shelf. `add` first shows the full disc on the face, then it flies to the shelf (calm: it just appears there). */
export function useTokens(calm: boolean, initial: readonly Tok[] = []) {
  const [list, setList] = useState<readonly Tok[]>(initial);
  const [flying, setFlyingState] = useState<Tok | null>(null);
  const fly = useRef<Tok | null>(null);
  const n = useRef(0);
  const setFlying = (t: Tok | null) => {
    fly.current = t;
    setFlyingState(t);
  };
  useEffect(() => {
    if (!flying) return;
    // The disc is shown on the face first, then joins the shelf, from where it flies (FLY) to its place.
    const t = window.setTimeout(() => {
      if (fly.current !== flying) return;
      setList((l) => [...l, flying]);
      setFlying(null);
    }, FLY_MS);
    return () => window.clearTimeout(t);
  }, [flying]);
  return {
    list,
    flying,
    add(parts: readonly Part[]) {
      const tok: Tok = { id: `tok${++n.current}`, parts };
      const was = fly.current;
      if (was) setList((l) => [...l, was]);
      if (calm) {
        setList((l) => [...l, tok]);
        setFlying(null);
      } else setFlying(tok);
    },
    remove() {
      if (fly.current) setFlying(null);
      else setList((l) => l.slice(0, -1));
    },
    reset(to: readonly Tok[] = []) {
      setFlying(null);
      setList(to);
    },
  };
}

/** Inside a ClockFace: the full disc of a round that has just ended, on its way to the shelf. */
export function FaceDisc({ tok }: { tok: Tok }) {
  const g = useClock();
  const d = 2 * 0.93 * g.R;
  return (
    <motion.div layoutId={`sixty-${tok.id}`} className="sixty-disc" style={{ left: g.cx - d / 2, top: g.cy - d / 2, width: d, height: d }}>
      <TokenSvg parts={tok.parts} size={d} />
    </motion.div>
  );
}

/** Inside a ClockFace: the whole face as one tap target with the show-me hand on it; a tap calls `onTap`. */
export function FaceTap({ label, onTap }: { label: Bi; onTap: () => void }) {
  const k = useKitty();
  const g = useClock();
  return (
    <TapButton
      quiet
      className="sixty-face-tap"
      data-guide="tap"
      aria-label={k.t(label)}
      style={{ left: g.cx - g.R, top: g.cy - g.R, width: 2 * g.R, height: 2 * g.R }}
      onClick={onTap}
    />
  );
}

/** The shelf of tokens with a word under each. `lit` counts tokens with a gold ring (counting help). */
export function Shelf({ tokens, label, lit = 0 }: { tokens: readonly Tok[]; label: Bi; lit?: number }) {
  const k = useKitty();
  return (
    <div className="sixty-shelf" role="img" aria-label={`${k.t(T.shelf)}: ${tokens.length}`}>
      {tokens.map((t, i) => (
        <div key={t.id} className="sixty-shelf-item" data-lit={i < lit || undefined}>
          <motion.div
            layoutId={k.calm ? undefined : `sixty-${t.id}`}
            className="sixty-token"
            initial={k.calm ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={calmMotion(k.calm, { duration: 0.45, layout: FLY })}
          >
            <TokenSvg parts={t.parts} size={52} />
          </motion.div>
          <span>{k.t(label)}</span>
        </div>
      ))}
    </div>
  );
}

/** The live minutes beside a mini dial that mirrors the slice. */
export function MinuteCard({ m, color }: { m: number; color: string }) {
  const k = useKitty();
  const v = Math.max(0, Math.min(60, m));
  return (
    <div className="sixty-mcard" role="img" aria-label={k.t(T.minuteCard(v))}>
      <Pie size={84} parts={[{ v, color }]} />
      <div className="sixty-mcard-num">
        <b>{v}</b>
        <span>{k.t(T.minuteCard(v))}</span>
      </div>
    </div>
  );
}

/** The value the kit face draws right now: number walks and glides report through onStep, drags through onChange. */
export function useLive(init: number) {
  const [live, setLive] = useState(init);
  return {
    live,
    setLive,
    onStep: (v: number, dir: 1 | -1) => setLive(dir > 0 ? v : v - 1),
    onChange: (v: number, how: ClockInput) => {
      if (how !== "tap") setLive(v);
    },
  };
}

/** The words of a 60 face: the grip, the numbers, the hands, and the time it shows for a screen reader. */
export const LABELS60: ClockLabels = {
  face: T.face,
  knob: T.gripLabel,
  valueText: (x) => T.clockAria(clockDigits(x)),
  number: T.numberLabel,
  short: T.flagHour,
  long: T.flagMinute,
  second: T.flagSecond,
};

/** A number a little ahead of the hand, for the show-me hand's direction (never under the knob). */
export function nextNum(v: number, ring: 60 | 100 = 60): number {
  if (ring === 100) return (mod(Math.floor((mod(v, 100) + 6) / 10), 10) + 1) * 10;
  return mod(Math.floor((mod(v, 60) + 3) / 5), 12) + 1;
}

/** One minute (or mark) back and on, round whatever sits between them. */
export function Nudges({ back, on, onBack, onOn, disabled = false, children }: { back: Bi; on: Bi; onBack: () => void; onOn: () => void; disabled?: boolean; children?: ReactNode }) {
  return (
    <div className="sixty-under">
      <TurnButton label={back} icon="minus" size={52} disabled={disabled} onPress={onBack} />
      <div className="sixty-under-mid">{children}</div>
      <TurnButton label={on} icon="plus" size={52} disabled={disabled} onPress={onOn} />
    </div>
  );
}

/** The kit Hint; `guide` makes it the show-me hand's tap target (a tap reads it again). */
export function HintBox({ line, guide = false }: { line: Bi; guide?: boolean }) {
  return (
    <div className="sixty-hint" data-guide={guide ? "tap" : undefined}>
      <Hint line={line} />
    </div>
  );
}

/** Clock left (with what sits under it), the panel right. */
export function Board({ clock, under, answer, right }: { clock: ReactNode; under?: ReactNode; answer?: ReactNode; right: ReactNode }) {
  return (
    <div className="sixty-board">
      <div className="sixty-left">
        {clock}
        {under}
        {answer !== undefined && <div className="sixty-answer">{answer}</div>}
      </div>
      <div className="sixty-right">{right}</div>
    </div>
  );
}

export function PicCard({ children, label }: { children: ReactNode; label?: Bi }) {
  const k = useKitty();
  return (
    <div className="sixty-pic" role={label ? "img" : undefined} aria-label={label ? k.t(label) : undefined}>
      {children}
    </div>
  );
}

export function SixtyLook() {
  return (
    <style href="ki-tty-sixty" precedence="default">{`
.sixty-board { display: flex; gap: 12px; align-items: flex-start; justify-content: center; width: 100%; }
.sixty-left { display: flex; flex-direction: column; align-items: center; gap: 8px; flex: none; }
.sixty-right { display: flex; flex-direction: column; align-items: stretch; gap: 10px; width: 260px; flex: none; }
.sixty-under { display: flex; align-items: center; justify-content: center; gap: 16px; min-height: 56px; }
.sixty-under .pl-clock-turn-cap { display: none; }
.sixty-under-mid { display: flex; align-items: center; justify-content: center; min-width: 128px; }
.sixty-answer { display: flex; justify-content: center; align-items: center; min-height: 68px; }
.sixty-hint .pl-hint { font-size: 19px; padding: 8px 16px; border-radius: 22px; text-align: left; line-height: 1.25; }
.sixty-hint { display: flex; justify-content: center; }
.sixty-family { display: grid; gap: 6px 8px; justify-items: center; }
.sixty-person { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.sixty-ring { display: grid; place-items: center; border-radius: 50%; border: 5px solid var(--ring); background: #fff; overflow: hidden; padding: 2px 4px 0; }
.sixty-person[data-active] .sixty-ring { box-shadow: 0 0 0 4px #F5C542; }
.sixty-name { font-size: 15px; font-weight: 700; }
.sixty-shelf { display: grid; grid-template-columns: repeat(3, 76px); gap: 6px; justify-content: center; min-height: 82px; padding: 6px; background: #ffffffb3; border-radius: 16px; border-bottom: 6px solid #C9A27A; }
.sixty-shelf-item { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 13px; font-weight: 700; }
.sixty-shelf-item[data-lit] .sixty-token { box-shadow: 0 0 0 4px #F5C542; border-radius: 50%; }
.sixty-token { width: 52px; height: 52px; }
.sixty-disc { position: absolute; pointer-events: none; z-index: 2; }
.sixty-mcard { display: flex; align-items: center; gap: 12px; padding: 8px 12px; background: #fff; border-radius: 18px; box-shadow: 0 3px 0 #0000001a; }
.sixty-mcard-num { display: flex; flex-direction: column; }
.sixty-mcard-num b { font-size: 40px; line-height: 1; }
.sixty-mcard-num span { font-size: 17px; }
.sixty-pic { display: grid; place-items: center; gap: 6px; padding: 6px; background: #fff; border-radius: 18px; box-shadow: 0 3px 0 #0000001a; }
.sixty-badge { font-size: 20px; font-weight: 800; }
.sixty-tag { white-space: nowrap; padding: 2px 10px; font-size: 15px; font-weight: 800; background: #fff; border: 3px solid #F5C542; border-radius: 999px; }
.sixty-tag[data-wrap] { white-space: normal; text-align: center; border-radius: 14px; }
.sixty-face-tap { position: absolute; padding: 0; border: 0; border-radius: 50%; background: transparent; cursor: pointer; z-index: 3; }
.sixty-mini { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 16px; font-weight: 700; text-align: center; }
.sixty-minis { display: flex; justify-content: center; gap: 8px; }
.sixty-words { display: flex; justify-content: center; gap: 8px; }
.sixty-word { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 4px; width: 156px; min-width: 0; padding: 6px 4px; background: #fff; border-radius: 16px; box-shadow: 0 3px 0 #0000001a; font-size: 14px; font-weight: 700; line-height: 1.15; text-align: center; overflow-wrap: anywhere; }
.sixty-word b { font-size: 20px; }
.sixty-row { display: flex; justify-content: center; align-items: center; gap: 20px; }
.sixty-speech { display: flex; align-items: center; gap: 10px; padding: 8px 10px; background: #fff; border-radius: 18px; box-shadow: 0 3px 0 #0000001a; }
.sixty-speech[data-gold] { box-shadow: 0 0 0 5px #F5C542; }
.sixty-bubble { position: relative; padding: 8px 12px; font-size: 18px; font-weight: 800; background: #FFF4D6; border-radius: 14px; }
.sixty-ex { display: flex; gap: 16px; align-items: center; justify-content: center; }
.sixty-ex-left { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.sixty-legend { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; max-width: 240px; }
.sixty-why { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.sixty-act { display: flex; gap: 12px; align-items: center; justify-content: center; }
.sixty-act .pl-big, .sixty-answer .pl-big { font-size: 21px; padding: 12px 22px; min-height: 60px; }
.sixty-col { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; }
`}</style>
  );
}
