// Practice: a start and an end (how long?), or in the steep band also a start and a duration (when
// does it end?). She may pick at once; turning the long hand piece by piece is the help.
//
// Normal: start 8:05 to 17:55 (never on the full hour), 25 to 150 minutes, crossing at least one full
//   hour, ending 8:30 to 19:55 off the full hour; 0 to 2 whole hours between.
// Steep: start 6:05 to 15:55, 125 to 295 minutes (2 Std. 5 Min. to 4 Std. 55 Min.), ending by 20:55
//   off the full hour; 1 to 4 whole hours. ask 0 = how long, ask 1 = when does it end.
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ClockFace, NumberChoices, Scene, shuffle, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Bi, ClockSweep, Draw, HandKind, PracticeSpec } from "../../kit/index.ts";
import { BikeScene, CORAL, HikeScene, SwimScene, TEAL, TEAL_DARK, TrainTicket, VIOLET } from "./art.tsx";
import { Board, CLOCK_LABELS, FACE, Feed, HintTap, HourButton, Readout, SumStrip, TimeChip, DurChip, TimeLine, goalAround, useLiveStore } from "./parts.tsx";
import type { TLFlag, TLSeg } from "./parts.tsx";
import { T, digital, durSaid, durShort, timeSaid } from "./text.ts";

export type K = "h" | "m5" | "d5" | "ask";
export const SPEC: PracticeSpec<K> = {
  normal: { h: [8, 17], m5: [1, 11], d5: [5, 30], ask: [0, 0] },
  steep: { h: [6, 15], m5: [1, 11], d5: [25, 59], ask: [0, 1] },
  where: (n, band) => {
    const s = 60 * n.h + 5 * n.m5;
    const d = 5 * n.d5;
    const e = s + d;
    const first = 60 - 5 * n.m5;
    return e % 60 !== 0 && (band === "normal" ? d > first && e <= 19 * 60 + 55 : e <= 20 * 60 + 55);
  },
};

export type Slot = "smallest" | "middle" | "largest";
export type Setting = "train" | "bike" | "swim" | "hike";
const SETTING_LINE: Readonly<Record<Setting, Bi>> = { train: T.setTrain, bike: T.setBike, swim: T.setSwim, hike: T.setHike };
const SETTING_CARD: Readonly<Record<Setting, ReactNode>> = { train: <TrainTicket />, bike: <BikeScene />, swim: <SwimScene />, hike: <HikeScene /> };
export const SETTINGS: Readonly<Record<Band, readonly Setting[]>> = { normal: ["train", "bike", "swim", "hike"], steep: ["train", "bike", "hike"] };
export const newSlotCycle = (): Slot[] => shuffle(["smallest", "middle", "largest"] as Slot[]);

/** What the round component needs, decided when the round is started (Story.tsx). */
export interface RoundMeta {
  readonly setting: Setting;
  readonly slot: Slot;
  readonly cycle: readonly Slot[];
  readonly forceAsk0: boolean;
}

type Kind = "first" | "rest" | "subtract" | "subtractShort" | "hour" | "hour0" | "startMin" | "restSide" | "recount" | "endRest" | "endHour" | "endFirst";
interface Cand {
  readonly v: number;
  readonly kind: Kind;
}
interface Piece {
  readonly id: string;
  readonly from: number;
  readonly to: number;
  readonly color: string;
  readonly kind: "first" | "hour" | "rest";
}

export interface RoundData {
  readonly ask: 0 | 1;
  readonly s: number;
  readonly d: number;
  readonly e: number;
  readonly first: number;
  readonly rest: number;
  readonly hours: number;
  readonly firstHour: number;
  readonly lastHour: number;
  readonly pieces: readonly Piece[];
  readonly right: number;
  readonly options: readonly number[];
  readonly kinds: Readonly<Record<number, Kind>>;
}

function pickOptions(right: number, small: readonly Cand[], large: readonly Cand[], cycle: readonly Slot[], slot: Slot): Cand[] {
  const seen = new Set<number>([right]);
  const uniq = (list: readonly Cand[]) =>
    list.filter((c) => {
      if (c.v <= 0 || seen.has(c.v)) return false;
      seen.add(c.v);
      return true;
    });
  const S = uniq(small);
  const L = uniq(large);
  const build = (sl: Slot): Cand[] | null => {
    if (sl === "smallest") return L.length >= 2 ? L.slice(0, 2) : null;
    if (sl === "largest") return S.length >= 2 ? S.slice(0, 2) : null;
    return S.length >= 1 && L.length >= 1 ? [S[0], L[0]] : null;
  };
  const start = Math.max(0, cycle.indexOf(slot));
  for (let i = 0; i < cycle.length; i++) {
    const got = build(cycle[(start + i) % cycle.length]);
    if (got) return got;
  }
  return [...S, ...L].slice(0, 2);
}

export function buildRound(n: Draw<K>, meta: RoundMeta): RoundData {
  const ask: 0 | 1 = meta.forceAsk0 || n.ask === 0 ? 0 : 1;
  const s = 60 * n.h + 5 * n.m5;
  const d = 5 * n.d5;
  const e = s + d;
  const sm = 5 * n.m5;
  const first = 60 - sm;
  const rest = e % 60;
  const firstHour = s + first;
  const lastHour = e - rest;
  const hours = (lastHour - firstHour) / 60;
  const pieces: Piece[] = [{ id: "first", from: s, to: firstHour, color: CORAL, kind: "first" }];
  for (let i = 0; i < hours; i++) pieces.push({ id: `h${i}`, from: firstHour + 60 * i, to: firstHour + 60 * (i + 1), color: i % 2 ? TEAL_DARK : TEAL, kind: "hour" });
  pieces.push({ id: "rest", from: lastHour, to: e, color: VIOLET, kind: "rest" });

  let right: number;
  let small: Cand[];
  let large: Cand[];
  if (ask === 0) {
    right = d;
    const e1 = 60 * (Math.floor(e / 60) - Math.floor(s / 60));
    const hk: Kind = hours > 0 ? "hour" : "hour0";
    small = [{ v: d - first, kind: "first" }, { v: d - rest, kind: "rest" }, ...(e1 < d ? [{ v: e1, kind: "subtractShort" as const }] : []), { v: d - 60, kind: hk }];
    large = [
      ...(e1 > d ? [{ v: e1, kind: "subtract" as const }] : []),
      ...(d - first + sm > d ? [{ v: d - first + sm, kind: "startMin" as const }] : []),
      { v: d + 60, kind: hk },
      ...(d + 60 - 2 * rest > d ? [{ v: d + 60 - 2 * rest, kind: "restSide" as const }] : []),
      { v: d + 30, kind: "recount" },
    ];
  } else {
    right = e;
    small = [
      { v: e - rest, kind: "endRest" },
      { v: e - 60, kind: "endHour" },
    ];
    large = [
      { v: e + first, kind: "endFirst" },
      { v: e + 60, kind: "endHour" },
    ];
  }
  const wrong = pickOptions(right, small, large, meta.cycle, meta.slot);
  const kinds: Record<number, Kind> = {};
  for (const c of wrong) kinds[c.v] = c.kind;
  return { ask, s, d, e, first, rest, hours, firstHour, lastHour, pieces, right, options: [right, ...wrong.map((c) => c.v)], kinds };
}

/** The number a minute points the long hand at: 15 gives 3, 0 gives 12. */
const dialNum = (min: number) => (min % 60) / 5 || 12;

export function PracticeRound({ r, roundKey, setting, band, onDone, actions }: { r: RoundData; roundKey: number; setting: Setting; band: Band; onDone: () => void; actions: ReactNode }) {
  const k = useKitty();
  const c = useCounting();
  const live = useLiveStore(r.s);
  const [v, setV] = useState(r.s);
  /** How far the laid pieces reach: the floor of the hand. */
  const [reached, setReached] = useState(r.s);
  const reachedRef = useRef(r.s);
  const [picked, setPicked] = useState<number | null>(null);
  const [glow, setGlow] = useState<Kind | null>(null);
  const [done, setDone] = useState(false);
  const [sw, setSw] = useState<ClockSweep | null>(null);
  const sweeps = useRef(0);
  const [wiggle, setWiggle] = useState(0);
  const set = SETTING_LINE[setting];
  const normal = band === "normal";
  const ceiling = r.ask === 0 ? r.e : r.e + 55;
  const stops = r.ask === 0 ? [...new Set([r.firstHour, r.lastHour, r.e])] : [r.firstHour];

  useEffect(() => {
    k.say(r.ask === 0 ? T.pAsk(set, r.s, r.e) : T.pAskEnd(set, r.s, r.d), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useHelp(r.ask === 0 ? T.helpPractice : T.helpPracticeEnd);

  const laidUpTo = done ? r.e : reached;
  const laid = r.pieces.filter((p) => p.to <= laidUpTo);
  const next = r.pieces.find((p) => p.to > laidUpTo) ?? null;

  const arrive = (x: number) => {
    if (done) return;
    const before = reachedRef.current;
    if (r.ask === 1 && x > r.e) {
      k.cut();
      sfx.lookAgain();
      k.say(T.pPast(x - r.e), { mood: "thinking" });
    }
    const limit = r.ask === 1 && x !== r.e ? Math.min(x, r.lastHour) : x;
    const now = r.pieces.filter((p) => p.to > before && p.to <= limit);
    if (now.length === 0) return;
    const to = now[now.length - 1].to;
    reachedRef.current = to;
    setReached(to);
    if (r.ask === 1 && x > r.e) return;
    k.cut();
    sfx.group();
    const lines: Bi[] = [];
    let countFirst = 0;
    for (const p of now) {
      if (p.kind === "first") {
        lines.push(T.pPart1(r.first, r.firstHour / 60));
        if (r.hours === 0) lines.push(T.pNoHour);
        if (normal) countFirst = r.first / 5;
      } else if (p.kind === "hour") {
        if (!lines.includes(T.pHour)) lines.push(T.pHour);
      } else {
        lines.push(T.pRest(r.rest), r.ask === 0 ? T.pAll : T.pAllEnd);
      }
    }
    const sayAll = () => lines.forEach((l, i) => k.say(l, { mood: "happy", queue: i > 0 }));
    const restNow = now[now.length - 1].kind === "rest";
    if (countFirst > 0) c.run("first", countFirst, { say: (i) => String(5 * i), then: sayAll });
    else if (restNow && normal) c.run("rest", r.rest / 5, { say: (i) => String(5 * i), then: sayAll });
    else sayAll();
  };

  const oneRound = () => {
    k.cut();
    const nextStop = stops.filter((st) => st > v).sort((a, b) => a - b)[0] ?? ceiling;
    const to = Math.min(v + 60, nextStop, ceiling);
    if (to <= v) return;
    if (to < v + 60) setWiggle((w) => w + 1);
    const key = ++sweeps.current;
    setSw({
      key,
      from: v,
      onDone: () => {
        setSw((s) => (s?.key === key ? null : s));
        arrive(to);
      },
    });
    setV(to);
  };

  const pick = (x: number) => {
    k.cut();
    setPicked(x);
    if (x === r.right) {
      sfx.group();
      setGlow(null);
      setDone(true);
      onDone();
      k.say(r.ask === 0 ? T.pRight(r.d) : T.pRightEnd(r.e), { mood: "happy" });
      return;
    }
    const kind = r.kinds[x];
    setGlow(kind ?? null);
    const line: Bi =
      kind === "first"
        ? T.missFirst(r.first)
        : kind === "rest"
          ? T.missRest(r.rest)
          : kind === "subtract"
            ? T.missSubtract(Math.floor(r.e / 60), Math.floor(r.s / 60))
            : kind === "subtractShort"
              ? T.missSubtractShort(Math.floor(r.e / 60), Math.floor(r.s / 60))
            : kind === "hour"
              ? T.missHour(r.hours)
              : kind === "hour0"
                ? T.missHour0
                : kind === "startMin"
                  ? T.missStartMin(60 - r.first, r.first)
                  : kind === "restSide"
                    ? T.missRestSide(r.rest)
                    : kind === "endRest"
                      ? T.pEndMissRest(Math.floor(r.e / 60), r.rest)
                      : kind === "endHour"
                        ? T.pEndMissHour
                        : kind === "endFirst"
                          ? T.pEndMissFirst(r.first)
                          : T.missRecount;
    k.say(line, { mood: "thinking" });
  };

  const handTap = (h: HandKind) => {
    k.cut();
    k.say(h === "short" ? T.akrepTap : r.ask === 0 ? T.hintPractice : T.hintPracticeEnd, { mood: "curious" });
  };

  // Which segments a wrong pick lights.
  const glowOf = (p: Piece, i: number): number | null => {
    if (!glow) return null;
    if (glow === "first" || glow === "startMin" || glow === "endFirst") return p.kind === "first" ? 0 : null;
    if (glow === "rest" || glow === "restSide" || glow === "endRest" || glow === "subtractShort") return p.kind === "rest" ? 0 : null;
    if (glow === "hour" || glow === "endHour") return p.kind === "hour" ? i : null;
    return i;
  };

  const turning = !done;
  const flyId = (p: Piece) => (k.calm ? undefined : `cd-fly-pr-${roundKey}-${p.id}`);
  const slice = turning && next && !(r.ask === 1 && next.kind === "rest" && v > r.e) ? next : null;
  const litFirst = Array.from({ length: c.shown("first") }, (_, i) => dialNum(r.s + 5 * (i + 1)));
  const litRest = Array.from({ length: c.shown("rest") }, (_, i) => dialNum(r.lastHour + 5 * (i + 1)));

  // The show-me hand: knob and the next stop for a minute piece, the round button for an hour, else the Hint.
  const atEnd = next === null;
  const minuteNext = !done && next && next.kind !== "hour" && !(r.ask === 1 && next.kind === "rest");
  const hourNext = !done && next && next.kind === "hour";
  const guide = minuteNext && next ? { knob: "from" as const, number: { n: dialNum(next.to), kind: "to" as const } } : undefined;
  // The goal flag at the stop the hand will halt at next (ask 1: only the first full hour).
  const goalAt = done ? undefined : r.ask === 0 ? stops.filter((st) => st > reached).sort((a, b) => a - b)[0] : reached < r.firstHour ? r.firstHour : undefined;

  const clock = (
    <ClockFace
      size={FACE.size}
      margin={FACE.margin}
      value={v}
      drive={turning ? "long" : "none"}
      snap={5}
      min={reached}
      max={ceiling}
      stops={stops}
      numberTap={turning ? "forward" : "off"}
      labels={CLOCK_LABELS}
      onChange={(x) => setV(x)}
      onSettle={(x) => arrive(x)}
      onBlocked={(_, dir, why) => {
        if (dir > 0 && (why === "stop" || why === "max")) setWiggle((w) => w + 1);
      }}
      onHandTap={handTap}
      sweep={sw}
      slices={
        slice
          ? [{ id: slice.id, from: slice.from, to: "hand", color: slice.color, opacity: 0.6, badge: <motion.span layoutId={flyId(slice)} className="cd-dotchip" style={{ background: slice.color }} /> }]
          : []
      }
      litNumbers={[...litFirst, ...litRest]}
      around={goalAt !== undefined ? [goalAround(goalAt, wiggle, k.calm)] : []}
      guide={guide}
    >
      <Feed live={live} />
    </ClockFace>
  );

  const lineTo = r.ask === 0 ? r.e + 20 : (Math.floor(r.e / 60) + 2) * 60;
  const endShown = r.ask === 0 || done || reached >= r.e;
  const flags: TLFlag[] = [{ id: "s", at: r.s, label: digital(r.s) }];
  for (let h = r.firstHour; h <= lineTo; h += 60) flags.push({ id: `h${h}`, at: h, label: digital(h), tall: true });
  if (endShown) flags.push({ id: "e", at: r.e, label: digital(r.e), pop: r.ask === 1 });
  // ask 0: every piece lies on the line from the start as an empty dashed piece, so a miss line always has
  // a piece to light. ask 1 keeps only the turned pieces: the empty ones would show where the end is.
  const segs: TLSeg[] = (r.ask === 0 ? r.pieces : laid).map((p, i) => {
    const filled = p.to <= laidUpTo;
    return {
      id: p.id,
      from: p.from,
      to: p.to,
      color: p.color,
      look: filled ? "solid" : "dashed",
      label: filled ? durShort(p.to - p.from) : undefined,
      fly: flyId(p),
      glow: glowOf(p, i),
    };
  });
  const marks = [...r.pieces.map((p) => p.to), ...flags.map((f) => f.at)];
  const sumParts = [
    { id: "first", min: r.first, color: CORAL },
    { id: "rest", min: r.rest, color: VIOLET },
    ...(r.hours > 0 ? [{ id: "hours", min: 60 * r.hours, color: TEAL }] : []),
  ];

  return (
    <>
      <Scene>
        <Board
          practice
          clock={clock}
          card={SETTING_CARD[setting]}
          chips={
            r.ask === 0 ? (
              <>
                <TimeChip label={T.chipFrom} time={r.s} />
                <TimeChip label={T.chipTo} time={r.e} />
              </>
            ) : (
              <>
                <TimeChip label={T.chipFrom} time={r.s} />
                <DurChip d={r.d} end={r.e} live={live} />
              </>
            )
          }
          readout={<Readout live={live} hidden={r.ask === 1 && !done} fixed={done && r.ask === 1 ? r.e : undefined} />}
          round={<HourButton onPress={oneRound} guide={!!hourNext} disabled={!turning} />}
          line={<TimeLine from={r.s} to={lineTo} marks={marks} look="plain" flags={flags} segs={segs} compact />}
          hint={<HintTap line={r.ask === 0 ? T.hintPractice : T.hintPracticeEnd} guide={!done && (atEnd || !(minuteNext || hourNext))} />}
          bottom={
            done && r.ask === 0 ? (
              <SumStrip parts={sumParts} total={r.d} />
            ) : (
              <NumberChoices
                options={r.options}
                onPick={pick}
                picked={picked}
                disabled={done}
                text={r.ask === 0 ? durShort : digital}
                say={r.ask === 0 ? durSaid : timeSaid}
                label={r.ask === 0 ? T.ariaChoices : T.ariaChoicesEnd}
                size={52}
              />
            )
          }
        />
      </Scene>
      {actions}
    </>
  );
}
