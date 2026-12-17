// Step 8: the idea card, and three family examples as its sub-screens.
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BackArrow,
  BigButton,
  Card,
  ClockFace,
  ClockHand,
  Hint,
  MONTHS,
  MonthSheet,
  MountainIcon,
  NumberChoices,
  Person,
  PractiseButton,
  Scene,
  Txt,
  mod,
  pick,
  sfx,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi, ClockSweep, DialTurn, Who } from "../../kit/index.ts";
import { CakeSvg, StoneSvg, YearRingIcon } from "./art.tsx";
import { Abs, AtPos, CenterDisc, MONTHS_1_12, MiniFists, SlotFace, StoneStrip, YEAR, YearRing, isHill, len, mon, stepSlices } from "./parts.tsx";
import { BdStickers, allBirthdays } from "./rings.tsx";
import { T } from "./text.ts";

function HandIcon({ kind }: { kind: "short" | "long" }) {
  return (
    <svg width={30} height={30} viewBox="0 0 30 30" aria-hidden="true">
      <ClockHand kind={kind} R={15} cx={15} cy={15} deg={45} length={kind === "short" ? 0.7 : 0.95} />
    </svg>
  );
}

function WeekIcon() {
  return (
    <svg width={34} height={34} viewBox="0 0 34 34" aria-hidden="true">
      <circle cx={17} cy={17} r={15} fill="#FFFDF6" stroke="#6A4430" strokeWidth={2.5} />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i * 2 * Math.PI) / 7;
        return <circle key={i} cx={17 + 10 * Math.sin(a)} cy={17 - 10 * Math.cos(a)} r={2.6} fill={i >= 5 ? "#FF9F7A" : "#7FB2E8"} />;
      })}
    </svg>
  );
}

function LeapIcon() {
  return (
    <span style={{ position: "relative", display: "inline-grid" }}>
      <YearRingIcon size={34} />
      <svg width={14} height={14} viewBox="0 0 24 24" style={{ position: "absolute", right: -4, top: 0 }} aria-hidden="true">
        <path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill="#F5C542" stroke="#B8860B" strokeWidth={1.2} />
      </svg>
    </span>
  );
}

export function IdeaBoard({ you, sweep, onMore, onPractise }: { you: number | null; sweep: boolean; onMore: () => void; onPractise: () => void }) {
  const k = useKitty();
  const { lang, calm } = k;
  // Once on entering the step (`sweep`, false on a return from an example): the clock's short hand turns one
  // round in 6 s, then the Jahreszeiger one round in 6 s.
  const [turn, setTurn] = useState<DialTurn | null>(null);
  const [csw, setCsw] = useState<ClockSweep | null>(() =>
    calm || !sweep
      ? null
      : {
          key: 1,
          from: 0,
          ms: 6000,
          ease: "linear",
          watch: false,
          onDone: () => {
            setCsw(null);
            setTurn({ key: 2, from: 1, perRound: 6000, ease: "linear", watch: false, onDone: () => setTurn(null) });
          },
        },
  );
  const R = 130;
  return (
    <>
      <Scene>
        <Card className="year-idea">
          <div className="year-board" style={{ width: 616, height: 420 }}>
            <Abs x={4} y={4}>
              <YearRing size={2 * R} slotR={100} slotSize={48} turn={turn} hand={{ look: "short", at: 13, length: 0.5 }}>
                {MONTHS_1_12.map((m) => (
                  <AtPos key={m} pos={m} r={100} w={36} h={22}>
                    <span className="year-idea-month" data-long={isHill(m) || undefined}>
                      {MONTHS[m - 1].short[lang]}
                    </span>
                  </AtPos>
                ))}
                <BdStickers placed={allBirthdays(you)} r={120} size={22} />
              </YearRing>
            </Abs>
            <Abs x={4} y={268} w={260} className="year-label">
              <Txt line={T.twelveMonths} />
            </Abs>
            <Abs x={296} y={4}>
              {/* The long hand waits while the short one turns: geared, it would whirl 12 rounds in 6 s. */}
              <ClockFace size={160} value={720} sweep={csw} hands={csw ? { short: true, long: false } : undefined} labels={{ face: T.lblClock }} />
            </Abs>
            <Abs x={466} y={60} w={146} className="year-label">
              <Txt line={T.twelveHours} />
            </Abs>
            <Abs x={300} y={172} w={316} h={52} className="year-hand-names">
              <span>
                <HandIcon kind="short" />
                <Txt line={T.shortName} />
              </span>
              <span>
                <HandIcon kind="long" />
                <Txt line={T.longName} />
              </span>
            </Abs>
            <Abs x={346} y={226}>
              <MiniFists width={240} />
            </Abs>
            {(
              [
                [T.chipWeek, <WeekIcon key="w" />],
                [T.chipYear, <YearRingIcon key="y" size={34} />],
                [T.chipLeap, <LeapIcon key="l" />],
              ] as [Bi, ReactNode][]
            ).map(([line, pic], i) => (
              <Abs key={i} x={4 + i * 206} y={364} w={196}>
                <span className="year-idea-chip">
                  {pic}
                  <Txt line={line} />
                </span>
              </Abs>
            ))}
          </div>
        </Card>
      </Scene>
      <Actions>
        <Hint line={T.hintIdea} />
        <BigButton tone="sun" quiet guide onClick={onMore}>
          <Txt line={T.exMore} /> ▶
        </BigButton>
        <PractiseButton onClick={onPractise} />
      </Actions>
    </>
  );
}

// ------------------------------------------------------------------------------------------------

interface Example {
  readonly who: Who;
  readonly line: Bi;
  readonly options: readonly number[];
  readonly right: number;
  readonly miss: Readonly<Record<number, Bi>>;
  readonly done: Bi;
}

/** Right answers sit largest, smallest, middle. */
export const EXAMPLES: readonly Example[] = [
  { who: "dede", line: T.exOpa, options: [60, 61, 62], right: 62, miss: { 60: T.exMiss60, 61: T.exMiss61 }, done: T.exRightOpa },
  { who: "papa", line: T.exPapa, options: [5, 6, 7], right: 5, miss: { 6: T.exMiss6, 7: T.exMiss7 }, done: T.exRightPapa },
  { who: "babaanne", line: T.exOma, options: [2029, 2032, 2036], right: 2032, miss: { 2029: T.exMiss2029, 2036: T.exMiss2036 }, done: T.exRightOma },
];

function OpaPicture() {
  return (
    <>
      <Abs x={12} y={128}>
        <MountainIcon size={48} />
      </Abs>
      {[7, 8].map((m, i) => (
        <Abs key={m} x={140 + i * 180} y={16}>
          <MonthSheet year={YEAR} month={m} pitch={22} label={T.lblSheet(m, YEAR)} look={(d) => (d === len(m) ? { mark: "circled" } : undefined)} />
        </Abs>
      ))}
      <Abs x={180} y={200}>
        <MiniFists width={240} months={[6, 7, 8, 9]} lit={[7, 8]} />
      </Abs>
    </>
  );
}

function PapaPicture() {
  const k = useKitty();
  const [at, setAt] = useState(10);
  const [turn, setTurn] = useState<DialTurn | null>(null);
  const keys = useRef(0);
  const R = 160;
  const go = (to: number) => {
    k.cut();
    const key = ++keys.current;
    setTurn({ key, from: at, perStep: 250, watch: false, onDone: () => setTurn((t) => (t?.key === key ? null : t)) });
    setAt(to);
  };
  return (
    <Abs x={170} y={4}>
      <YearRing
        size={2 * R}
        slotR={125}
        slotSize={48}
        turn={turn}
        slices={stepSlices(10, at, [0.2, 0.95])}
        hand={{
          look: "short",
          at,
          length: 65 / (R * 0.955),
          drag: { label: T.lblHand, valueText: (v) => pick(T.monthOnly, mon(Math.round(v))), min: 10, max: 21, onChange: (v) => setAt(v) },
        }}
        slot={(j) => ({ kind: "tap", onTap: () => go(10 + mod(j - 10, 12)), children: <SlotFace m={j} size={48} /> })}
        center={<CenterDisc d={44}>{""}</CenterDisc>}
      >
        <BdStickers placed={{ papa: 3 }} r={148} size={24} />
      </YearRing>
    </Abs>
  );
}

function OmaPicture() {
  const k = useKitty();
  const { calm } = k;
  const [hops, setHops] = useState(0);
  return (
    <>
      <Abs x={150} y={150}>
        <StoneStrip
          years={[2024, 2028, 2032, 2036]}
          labelled={(y) => y <= 2028 + 4 * hops}
          paw={null}
          cakeYear={2028}
          cake={<CakeSvg size={34} calm={calm} />}
          stone={72}
          gap={24}
          stonePic={<StoneSvg size={72} />}
        />
      </Abs>
      {hops < 2 && (
        <Abs x={0} y={290} w={616}>
          <BigButton
            tone="plain"
            pop
            onClick={() => {
              k.cut();
              setHops(hops + 1);
            }}
          >
            <Txt line={T.btnHop} />
          </BigButton>
        </Abs>
      )}
    </>
  );
}

export function ExampleScene({ idx, onBack, onMore, onPractise }: { idx: number; onBack: () => void; onMore?: () => void; onPractise: () => void }) {
  const k = useKitty();
  const ex = EXAMPLES[idx];
  const last = idx === EXAMPLES.length - 1;
  const [picked, setPicked] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const doneLine = last ? T.helpExDoneLast : T.helpExDoneMore;
  useHelp(solved ? doneLine : T.helpEx);

  const onPick = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === ex.right) {
      sfx.group();
      setSolved(true);
      k.say(ex.done, { mood: "happy" });
      k.say(doneLine, { queue: true });
    } else k.say(ex.miss[n] ?? T.helpEx, { mood: "thinking" });
  };

  return (
    <>
      <Scene>
        <Card className="year-ex">
          <div className="year-board" style={{ width: 616, height: 510 }}>
            <Abs x={12} y={12}>
              <Person who={ex.who} size={96} />
            </Abs>
            {idx === 0 ? <OpaPicture /> : idx === 1 ? <PapaPicture /> : <OmaPicture />}
            <Abs x={0} y={384} w={616}>
              <NumberChoices options={ex.options} picked={picked} onPick={onPick} guide={!solved} disabled={solved} />
            </Abs>
            <Abs x={0} y={458} w={616}>
              <Hint line={solved ? doneLine : T.hintEx} silent={solved} />
            </Abs>
          </div>
        </Card>
      </Scene>
      <Actions compact>
        <BackArrow label={idx === 0 ? T.toIdea : T.exPrev} onClick={onBack} />
        {onMore && (
          <BigButton tone="sun" quiet guide={solved} onClick={onMore}>
            <Txt line={T.exMore} /> ▶
          </BigButton>
        )}
        <PractiseButton onClick={onPractise} guide={last && solved} />
      </Actions>
    </>
  );
}
