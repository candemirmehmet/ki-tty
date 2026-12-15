// Practice: fill the beads (weeks and a rest), KI-tty turns the weeks, she taps the day. Steiler: the jump
// crosses the end of a month, and after the weekday she picks the date in the next month.
//
// Normal: s (start weekday, 0 Montag .. 6 Sonntag) 0..6, j 8..27, so w = floor(j / 7) is 1..3 and r = j mod 7
// is 0..6 (0 only for 14 and 21); bead bar and wheel only, no dates.
// Steep: j 7..24 (so w is at least 1), m indexes the months with 30 or 31 days (Februar left out), b 0..9 days
// left after today, so today d0 = L - b is 21..31; j > b and the date in the next month t = j - b is 1..14.
// s is not drawn in steep: it is the real weekday of d0 in 2026, like the December sheet. The strip shows
// today's row to the target's row: at most floor((6 + 24) / 7) + 1 = 5 rows.
// The right weekday (s + j) mod 7 moves with s; the date options rotate smallest, middle, largest.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  Grid,
  GridAt,
  GridTap,
  Hint,
  MONTHS,
  NumberChoices,
  Person,
  PracticeBar,
  Scene,
  WEEKDAYS,
  dayAt,
  daysIn,
  sfx,
  shuffle,
  useCounting,
  useHelp,
  useKitty,
  useWatch,
} from "../../kit/index.ts";
import type { Band, Bi, Draw, GridCell, GridLine, Practice, PracticeSpec, Who } from "../../kit/index.ts";
import { PawSvg, SunSvg } from "./art.tsx";
import { useFill } from "./boards.tsx";
import { splitSegs, useDayPick } from "./examples.tsx";
import { BeadBar, Chip, FillButtons, WeekWheel, YEAR, mod7, useWheel } from "./parts.tsx";
import type { Seg } from "./parts.tsx";
import { T } from "./text.ts";

export type K = "s" | "j" | "m" | "b";
export const SPEC: PracticeSpec<K> = {
  normal: { s: [0, 6], j: [8, 27], m: [0, 0], b: [0, 0] },
  steep: { s: [0, 0], j: [7, 24], m: [0, 10], b: [0, 9] },
  where: (d, band) => band === "normal" || (d.j > d.b && d.j - d.b <= 14),
};
/** The months with 30 or 31 days. */
const MONTHS_3031 = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const WHO: readonly Who[] = ["babaanne", "dede", "mama", "papa"];

/**
 * Three dates with the right one smallest (slot 0), middle (1) or largest (2): the near misses t - 1, t - 2,
 * t + 1 and the date without the month end, d0 + j. Null when the slot cannot be built.
 */
function dateOptions(t: number, noWrap: number, L: number, slot: number): number[] | null {
  if (slot === 0) return [t, t + 1, noWrap];
  if (slot === 1) return t >= 2 ? [t - 1, t, L === 31 ? t + 1 : noWrap] : null;
  return t >= 3 ? [t - 2, t - 1, t] : null;
}

export function PracticeStep({ practice, onBack }: { practice: Practice<K>; onBack: () => void }) {
  const [doneRound, setDoneRound] = useState(-1);
  const [cycle] = useState(() => shuffle([0, 1, 2]));
  const p = practice;
  const bar = <PracticeBar practice={p} back={{ label: T.toIdea, onClick: onBack }} guide={doneRound === p.round} />;
  if (!p.nums) {
    return (
      <>
        <Scene>{null}</Scene>
        <Actions compact>{bar}</Actions>
      </>
    );
  }
  const round = p.round;
  return <Round key={round} draw={p.nums} band={p.band} cycle={cycle} round={round} onDone={() => setDoneRound(round)} bar={bar} />;
}

type Phase = "split" | "wheel" | "travel" | "date" | "done";

function Round({ draw, band, cycle, round, onDone, bar }: { draw: Draw<K>; band: Band; cycle: readonly number[]; round: number; onDone: () => void; bar: ReactNode }) {
  const k = useKitty();
  const c = useCounting();
  const steep = band === "steep";
  const { j } = draw;
  const w = Math.floor(j / 7);
  const r = j % 7;
  const month = MONTHS_3031[draw.m];
  const L = daysIn(month, YEAR);
  const next = (month % 12) + 1;
  const d0 = L - draw.b;
  const t = j - draw.b;
  // Steep dates are real: today's weekday is the column of d0 on the 2026 sheet (Monday first).
  const s = steep ? dayAt(YEAR, month, d0).c : draw.s;
  const answer = mod7(s + j);

  const [phase, setPhase] = useState<Phase>("split");
  const [datePicked, setDatePicked] = useState<number | null>(null);
  const [seamCount, setSeamCount] = useState(false);
  const [seamShown, setSeamShown] = useState(false);
  const [options] = useState(() => {
    for (let i = 0; i < 3; i++) {
      const o = dateOptions(t, d0 + j, L, cycle[(round + i) % 3]);
      if (o) return o;
    }
    return [t, t + 1, d0 + j];
  });

  const scene: Bi = steep ? T.pSeam(month, d0, s, j, L) : T.pScene(s, j);
  useEffect(() => k.say(scene, { mood: "curious" }), []); // eslint-disable-line react-hooks/exhaustive-deps

  const wheel = useWheel(s);
  const finish = () => {
    setPhase("done");
    onDone();
    k.react("cheer");
  };
  // The end of a round: KI-tty's line, then the Hint names Nochmal (pNext), said once.
  const pick = useDayPick(
    s,
    j,
    wheel,
    (day) => {
      k.say(T.exRight(day), { mood: "happy" });
      if (!steep) {
        finish();
        return;
      }
      setPhase("travel");
      c.run("travel", w + r, { step: 500, then: () => k.say(T.pDateAsk(next), { mood: "curious" }) });
    },
    { self: true },
  );
  const f = useFill(j, null, (segs) => {
    sfx.group();
    setPhase("wheel");
    // The slow way (1 Tag only) leaves too few week blocks: regroup the beads into 7-blocks, so beads and
    // wheel show the same split.
    const regroup = segs.filter((x) => x === "week").length < w;
    if (regroup) f.setSegs(splitSegs(j));
    wheel.play(Array<Seg>(w).fill("week"));
    if (regroup) k.say(T.pRegroup);
    const rounds = r > 0 ? T.pRounds(w, r) : T.pRoundsZero(w);
    k.say(rounds, { queue: regroup });
    if (r > 0) k.say(T.pTap, { queue: true });
  });

  // Counting shows end on the board even when a later cut clears the counting.
  const travelled = c.shown("travel");
  const seam = c.shown("seam");
  useEffect(() => {
    if (phase === "travel" && travelled >= w + r) setPhase("date");
  }, [phase, travelled, w, r]);
  useEffect(() => {
    if (seamCount && seam >= t) setSeamShown(true);
  }, [seamCount, seam, t]);
  useWatch((phase === "travel" && travelled < w + r) || (seamCount && !seamShown && seam < t));

  const stepping = phase === "wheel" && pick.stepping;
  const help = phase === "split" ? T.helpFillBeads : stepping ? T.helpStep : phase === "wheel" ? T.helpEx : phase === "date" ? T.helpPDate : phase === "done" ? T.pNext : null;
  useHelp(help);
  const hint = phase === "split" ? T.hintFill : stepping ? T.hintHop : phase === "date" ? T.hintPDate : phase === "done" ? T.pNext : T.hintEx;

  const pickDate = (x: number) => {
    k.cut();
    setSeamCount(false);
    if (phase !== "date") return;
    setDatePicked(x);
    if (x === t) {
      sfx.done();
      setSeamShown(true);
      finish();
      k.say(T.pDateRight(next, t, answer), { mood: "happy" });
      return;
    }
    sfx.lookAgain();
    if (x === d0 + j) {
      k.say(T.pDateNoWrap(month, L, next), { mood: "thinking" });
      return;
    }
    k.say(T.pDateCount, { mood: "thinking" });
    setSeamShown(false);
    setSeamCount(true);
    c.run("seam", t);
  };

  // The paw on the strip: still during split and wheel, then w drops and r hops.
  const hops = phase === "travel" ? travelled : phase === "date" || phase === "done" ? w + r : 0;
  const pawIdx = s + (hops <= w ? 7 * hops : 7 * w + (hops - w));
  const known = phase === "done" || seamShown ? t : seamCount ? seam : 0;

  const wheelBox = (
    <WeekWheel
      wheel={wheel}
      size={steep ? 220 : 260}
      at={pick.at}
      extra={pick.extra}
      taps={{ onTap: pick.tap, tried: pick.tried, picked: pick.picked, disabled: phase !== "wheel", guide: phase === "wheel" ? pick.nextStep : null }}
      hub={{
        label: T.wheelName,
        guide: phase === "wheel" && !pick.stepping,
        onTap: () => {
          k.cut();
          k.say(phase === "wheel" ? (r > 0 ? T.pRounds(w, r) : T.pRoundsZero(w)) : scene);
        },
      }}
    />
  );

  return (
    <>
      <Scene>
        <div className="cj-col">
          <div className="cj-card" data-small="">
            <Person who={WHO[round % 4]} size={40} />
            <Chip pic={<SunSvg size={26} />} text={steep ? T.chipDay(WEEKDAYS[s].short, d0) : T.today(WEEKDAYS[s].short)} />
            <Chip text={`+${j}`} />
          </div>
          <BeadBar total={j} segs={f.segs} size={steep ? 16 : 18} />
          <div className="cj-buttons">
            {phase === "split" && <FillButtons left={f.left} onWeek={f.week} onDay={f.day} />}
            {phase === "date" && <NumberChoices options={options} onPick={pickDate} picked={datePicked} label={T.datePick} />}
          </div>
          {steep ? (
            <div className="cj-row">
              <MonthStrip
                s={s}
                j={j}
                d0={d0}
                L={L}
                month={month}
                next={next}
                paw={pawIdx}
                known={known}
                scope={`cj-strip-${round}`}
                flagGuide={phase === "date"}
                onFlag={() => {
                  k.cut();
                  k.say(phase === "date" ? T.pDateAsk(next) : scene);
                }}
              />
              {wheelBox}
            </div>
          ) : (
            wheelBox
          )}
          <Hint line={hint} />
        </div>
      </Scene>
      <Actions compact>{bar}</Actions>
    </>
  );
}

// ------------------------------------------------------------------------------------------------

// 46 px rows keep the steep Scene under 556 px (60 + 16 + 72 + 6 x 46 + 48 + 4 gaps of 16 = 536); taps pad to 48.
const PITCH = { x: 48, y: 46 };
/** The gutter left of the strip for the month flag, off the weekday row and the numbers: 84 + 336 + 16 + 220 = 656 px wide. */
const FLAG_W = 84;

/**
 * The end of this month and the start of the next on one 7 column strip, from today's row to the target's
 * row. A stepped line marks the month end; the next month's days show '?' until `known` of them are told.
 */
function MonthStrip({
  s,
  j,
  d0,
  L,
  month,
  next,
  paw,
  known,
  scope,
  flagGuide,
  onFlag,
}: {
  s: number;
  j: number;
  d0: number;
  L: number;
  month: number;
  next: number;
  paw: number;
  known: number;
  scope: string;
  flagGuide: boolean;
  onFlag: () => void;
}) {
  const { lang } = useKitty();
  const weeks = Math.floor((s + j) / 7) + 1;
  const rows = 1 + weeks;
  const first = s + (L - d0) + 1; // index of the 1st of the next month
  const cells: GridCell[] = [];
  for (let i = 0; i < weeks * 7; i++) {
    const old = i < first;
    const d = old ? d0 - s + i : i - first + 1;
    const pic = (
      <div className="pl-sheet-day" style={{ background: old ? "#fff" : "#F3F1FA", borderRadius: 7 }}>
        {i === s && (
          <span className="cj-sunmark">
            <SunSvg size={15} />
          </span>
        )}
        <span className="pl-sheet-num" style={{ fontSize: 20, opacity: old || d <= known ? 1 : 0.45 }}>
          {old || d <= known ? d : "?"}
        </span>
      </div>
    );
    cells.push({ id: `c${i}`, r: 1 + Math.floor(i / 7), c: i % 7, pic });
  }
  cells.push({ id: "paw", r: 1 + Math.floor(paw / 7), c: paw % 7, pic: <span className="cj-pawcell"><PawSvg size={30} /></span> });
  const r1 = 1 + Math.floor(first / 7);
  const c1 = first % 7;
  const ink = { look: "solid" as const, color: "#3b2f2f", width: 4 };
  const lines: GridLine[] =
    c1 === 0
      ? [{ id: "s0", x1: 0, y1: r1, x2: 7, y2: r1, ...ink }]
      : [
          { id: "s0", x1: c1, y1: r1, x2: 7, y2: r1, ...ink },
          { id: "s1", x1: c1, y1: r1, x2: c1, y2: r1 + 1, ...ink },
          ...(r1 + 1 < rows ? [{ id: "s2", x1: 0, y1: r1 + 1, x2: c1, y2: r1 + 1, ...ink }] : []),
        ];
  return (
    <Grid
      rows={rows}
      cols={7}
      pitch={PITCH}
      cells={cells}
      scope={scope}
      label={T.strip(month, next)}
      lines={lines}
      reserve={{ left: FLAG_W }}
      outlines={[5, 6].map((c) => ({ id: `we${c}`, at: { r: 0, c, rows }, color: "transparent", width: 0, fill: "#FFB38A30", radius: 8 }))}
    >
      {WEEKDAYS.map((wd, c) => (
        <GridAt key={c} at={{ r: 0, c }}>
          <span className="pl-sheet-wd" data-weekend={c >= 5 || undefined} style={{ fontSize: 17 }}>
            {wd.short[lang]}
          </span>
        </GridAt>
      ))}
      <GridAt at={{ r: r1, c: -FLAG_W / PITCH.x, cols: FLAG_W / PITCH.x }}>
        <span className="cj-flag">
          <span>{MONTHS[next - 1].long[lang]}</span>
        </span>
      </GridAt>
      <GridTap at={{ r: r1, c: c1 }} label={T.flag(next)} guide={flagGuide} onTap={onFlag} />
    </Grid>
  );
}
