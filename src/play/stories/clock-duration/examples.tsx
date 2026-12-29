// Examples: the pieces already lie on the time line; she taps them from left to right and the long hand
// turns each one for her, then she picks the total.
import { motion } from "motion/react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BackArrow, ClockFace, FLY, MoreExamples, NumberChoices, PractiseButton, Scene, at, pick as pickLine, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, ClockSweep } from "../../kit/index.ts";
import { BikeScene, CORAL, LakeScene, SwimScene, TEAL, VIOLET } from "./art.tsx";
import { Board, CLOCK_LABELS, FACE, Feed, HintTap, Readout, SumStrip, TimeChip, TimeLine, useLiveStore } from "./parts.tsx";
import type { TLFlag, TLSeg } from "./parts.tsx";
import { T, digital, durSaid, durShort } from "./text.ts";

type Glow = "first" | "last" | "all";
interface Example {
  readonly line: Bi;
  readonly card: ReactNode;
  readonly s: number;
  readonly e: number;
  /** Piece ends after the start, in order. */
  readonly cuts: readonly number[];
  readonly options: readonly number[];
  readonly misses: Readonly<Record<number, { readonly line: Bi; readonly glow: Glow }>>;
  readonly lastLine: "next" | "last";
}

export const EXAMPLES: readonly Example[] = [
  {
    line: T.exPapa,
    card: <BikeScene />,
    s: 575,
    e: 680,
    cuts: [600, 660, 680],
    options: [80, 85, 105],
    misses: { 80: { line: T.missFirst, glow: "first" }, 85: { line: T.missRest, glow: "last" } },
    lastLine: "next",
  },
  {
    line: T.exMama,
    card: <SwimScene />,
    s: 825,
    e: 965,
    cuts: [840, 960, 965],
    options: [140, 170, 180],
    misses: { 170: { line: T.missStartMin, glow: "first" }, 180: { line: T.missSubtract, glow: "all" } },
    lastLine: "next",
  },
  {
    line: T.exOpa,
    card: <LakeScene />,
    s: 650,
    e: 690,
    cuts: [660, 690],
    options: [30, 40, 60],
    misses: { 30: { line: T.missFirst, glow: "first" }, 60: { line: T.missSubtract, glow: "all" } },
    lastLine: "last",
  },
];

/** The pieces of a duration: to the full hour (coral), whole hours (teal), the rest (violet). */
export function pieceColor(i: number, n: number, from: number, to: number): string {
  if (i === 0 && from % 60 !== 0) return CORAL;
  if (i === n - 1 && to % 60 !== 0) return VIOLET;
  return TEAL;
}

export function ExampleScene({
  idx,
  onBack,
  onMore,
  onPractise,
}: {
  idx: number;
  onBack: () => void;
  onMore: (() => void) | null;
  onPractise: () => void;
}) {
  const k = useKitty();
  const ex = at(EXAMPLES, idx, "clock-duration example");
  const live = useLiveStore(ex.s);
  const [v, setV] = useState(ex.s);
  const [filled, setFilled] = useState(0);
  const [orderGlow, setOrderGlow] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [glow, setGlow] = useState<Glow | null>(null);
  const [right, setRight] = useState(false);
  const [sw, setSw] = useState<ClockSweep | null>(null);
  const sweeps = useRef(0);
  const n = ex.cuts.length;
  const total = ex.e - ex.s;
  const pieces = ex.cuts.map((to, i) => {
    const from = i === 0 ? ex.s : at(ex.cuts, i - 1, "cut");
    return { i, from, to, color: pieceColor(i, n, from, to) };
  });
  const asking = filled === n && !right;

  useHelp(filled < n ? T.helpExTap : right ? T.helpExDone : T.helpExPick);

  const tapPiece = (i: number) => {
    k.cut();
    if (i !== filled) {
      k.react("wrongPick");
      setOrderGlow(true);
      k.say(T.exOrder, { mood: "thinking" });
      return;
    }
    setOrderGlow(false);
    const to = at(pieces, i, "piece").to;
    const key = ++sweeps.current;
    setSw({
      key,
      from: v,
      onDone: () => {
        setSw((s) => (s?.key === key ? null : s));
        setFilled(i + 1);
        sfx.group();
        if (i + 1 === n) k.say(T.exAsk);
        else if (idx === 2 && i === 0) k.say(T.exOpaNoHour);
      },
    });
    setV(to);
  };

  const pick = (x: number) => {
    k.cut();
    setPicked(x);
    if (x === total) {
      sfx.group();
      setGlow(null);
      setRight(true);
      k.say(pickLine(T.exRight, total), { mood: "happy" });
      k.say(ex.lastLine === "last" ? T.exLast : T.exNextHint, { queue: true });
      return;
    }
    const miss = ex.misses[x];
    if (miss) {
      setGlow(miss.glow);
      k.react("wrongPick");
      k.say(miss.line);
    }
  };

  const running = sw !== null ? pieces[filled] : null;
  const fly = (i: number) => (k.calm ? undefined : `cd-fly-ex${idx}-${i}`);
  const clock = (
    <ClockFace size={FACE.size} margin={FACE.margin} value={v} labels={CLOCK_LABELS} sweep={sw}
      slices={
        running
          ? [{ id: `x${running.i}`, from: running.from, to: "hand", color: running.color, opacity: 0.6, badge: <motion.span layoutId={fly(running.i)} transition={FLY} className="cd-dotchip" style={{ background: running.color }} /> }]
          : []
      }
    >
      <Feed live={live} />
    </ClockFace>
  );

  const lineEnd = Math.ceil(ex.e / 60) * 60 + (ex.e % 60 === 0 ? 60 : 0);
  const flags: TLFlag[] = [{ id: "s", at: ex.s, label: digital(ex.s) }];
  for (let h = Math.ceil(ex.s / 60) * 60; h < ex.e; h += 60) if (h > ex.s) flags.push({ id: `h${h}`, at: h, label: digital(h), tall: true });
  flags.push({ id: "e", at: ex.e, label: digital(ex.e) });
  const segs: TLSeg[] = pieces.map((p) => {
    const done = p.i < filled;
    const g = glow === "all" ? p.i : glow === "first" && p.i === 0 ? 0 : glow === "last" && p.i === n - 1 ? 0 : orderGlow && p.i === filled ? 0 : null;
    const hours: number[] = [];
    for (let h = p.from + 60; h < p.to; h += 60) if (h % 60 === 0) hours.push(h);
    return {
      id: `p${p.i}`,
      from: p.from,
      to: p.to,
      color: p.color,
      look: done ? "solid" : "dashed",
      label: done ? durShort(p.to - p.from) : undefined,
      fly: fly(p.i),
      glow: g,
      dividers: done ? hours : undefined,
      tap: done ? undefined : { label: T.ariaPiece(p.i + 1), onTap: () => tapPiece(p.i), guide: p.i === filled },
    };
  });

  return (
    <>
      <Scene>
        <Board
          clock={clock}
          card={ex.card}
          chips={
            <>
              <TimeChip label={T.chipFrom} time={ex.s} />
              <TimeChip label={T.chipTo} time={ex.e} />
            </>
          }
          readout={<Readout live={live} />}
          line={<TimeLine from={ex.s} to={lineEnd} marks={[...ex.cuts, ...flags.map((f) => f.at)]} look="plain" flags={flags} segs={segs} minW={64} />}
          bottom={
            asking ? (
              <NumberChoices options={ex.options} onPick={pick} picked={picked} text={durShort} say={durSaid} label={T.ariaChoices} size={52} />
            ) : right ? (
              <SumStrip parts={pieces.map((p) => ({ id: `p${p.i}`, min: p.to - p.from, color: p.color }))} total={total} />
            ) : null
          }
        />
      </Scene>
      <Actions compact>
        <div className="cd-row">
          <BackArrow label={idx === 0 ? T.toIdea : T.exPrev} onClick={onBack} />
          {right ? (
            <>
              {onMore && (
                <MoreExamples
                  line={T.exMore}
                  quiet
                  guide
                  onClick={() => {
                    k.cut();
                    sfx.page();
                    onMore();
                  }}
                />
              )}
              <PractiseButton guide={!onMore} onClick={onPractise} />
            </>
          ) : (
            <HintTap line={filled < n ? T.hintExTap : T.hintSum} guide={asking} />
          )}
        </div>
      </Actions>
    </>
  );
}
