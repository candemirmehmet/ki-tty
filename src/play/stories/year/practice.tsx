// Practice: five kinds of calendar questions. Normal: the fists (0) and months forward on the ring (1).
// Steep: over New Year (2), the days of a holiday run (3), the next leap year (4).
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BigButton,
  Hint,
  NumberChoices,
  PawSvg,
  Person,
  PickPlace,
  Piece,
  Scene,
  Txt,
  at,
  celebrate,
  mod,
  pick,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi, DialTurn, Draw } from "../../kit/index.ts";
import { FlagSvg, StoneSvg, SuitcaseSvg, UmbrellaSvg } from "./art.tsx";
import { MonthCard, placeLine } from "./fists.tsx";
import { Abs, CenterDisc, DayChip, FAMILY, FistsBoard, MiniFists, PLACE_X, SlotFace, StoneStrip, YearRing, len, mon, stepSlices } from "./parts.tsx";
import { KEY, leapPool, leapYear, poolOptions, ringPool, runPool } from "./draws.ts";
import type { K } from "./draws.ts";
import { T } from "./text.ts";

/** The round's question, said once per round (StrictMode runs mount effects twice). */
function useAsk(lines: readonly Bi[]) {
  const k = useKitty();
  const said = useRef(false);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    lines.forEach((l) => k.say(l, { queue: true }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's question, once per round
}

function usePickRound(answer: number, miss: (n: number) => Bi, right: Bi, onDone: () => void) {
  const k = useKitty();
  const [picked, setPicked] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [missed, setMissed] = useState(false);
  const onPick = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === answer) {
      setSolved(true);
      celebrate(k, "task");
      k.say(right, { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
      onDone();
    } else {
      setMissed(true);
      k.react("wrongPick");
      k.say(miss(n));
    }
  };
  return { picked, solved, missed, onPick };
}

interface RoundProps {
  readonly n: Draw<K>;
  readonly onDone: () => void;
  readonly bar: ReactNode;
}

function Frame({ hint, choices, bar, children }: { hint: Bi; choices?: ReactNode; bar: ReactNode; children: ReactNode }) {
  return (
    <>
      <Scene>
        <div className="year-board" style={{ height: 556 }}>
          {children}
          {choices && (
            <Abs x={0} y={404} w={660}>
              {choices}
            </Abs>
          )}
          <Abs x={0} y={500} w={660}>
            {/* After a right pick KI-tty has just said pNextDo herself: the hint shows it without reading it twice. */}
            <Hint line={hint} silent={hint === T.pNextDo} />
          </Abs>
        </div>
      </Scene>
      <Actions compact>{bar}</Actions>
    </>
  );
}

// ------------------------------------------------------------------------------------------------

function FistsRound({ n, onDone, bar }: RoundProps) {
  const k = useKitty();
  const c = useCounting();
  const m = n.a;
  const who = at(FAMILY, n.d - 1, "asker");
  const [solved, setSolved] = useState(false);
  const [counted, setCounted] = useState(false);
  useAsk([pick(T.pFistsAsk, n.d)]);
  useHelp(solved ? T.pNextDo : T.helpPFists);

  const onPlace = (piece: string, spot: string) => {
    if (piece !== "card" || solved) return false;
    k.cut();
    if (spot === `p${PLACE_X[m]}`) {
      setSolved(true);
      celebrate(k, "task");
      k.say(placeLine(m), { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
      onDone();
      return true;
    }
    setCounted(true);
    k.react("wrongPick");
    k.say(T.pFistsCount, { mood: "curious" });
    c.run("count", m, { say: (i) => pick(T.monthOnly, i)[k.lang] });
    return false;
  };
  const shown = c.shown("count");
  return (
    <Frame hint={solved ? T.pNextDo : T.hintPFists} bar={bar}>
      <PickPlace onPlace={onPlace}>
        <FistsBoard dy={-20} placed={solved ? [1, m] : [1]} next={solved ? null : m} markNext={false} guideNext={counted} lit={Array.from({ length: shown }, (_, i) => i + 1)} />
        {!solved && (
          <Abs x={270} y={340}>
            <Piece id="card" label={T.lblDeck(m)} guide>
              <MonthCard m={m} left={1} extra={<Person who={who} size={30} />} />
            </Piece>
          </Abs>
        )}
        <Abs x={560} y={330}>
          <Person who={who} size={80} />
        </Abs>
      </PickPlace>
    </Frame>
  );
}

// ------------------------------------------------------------------------------------------------

const RING_R = 190;

function RingRound({ n, onDone, bar }: RoundProps) {
  const k = useKitty();
  const a = n.a;
  const m = n.d;
  const bU = a + m;
  const b = mon(bU);
  const [at, setAt] = useState(a);
  const [turn, setTurn] = useState<DialTurn | null>(null);
  const [reached, setReached] = useState(false);
  const keys = useRef(0);
  const [options] = useState(() => poolOptions(m, ringPool(m, b), { key: KEY.ring }));
  const p = usePickRound(
    m,
    // b before 12 - m: where both are the same number, "the month number" is the likelier habit.
    (x) => (x === m + 1 ? T.pMissBoth : x === m - 1 ? T.pMissShort : x === b ? T.pMissNumber : x === 12 - m ? T.pMissOther : T.pMissShort),
    T.pRingRight,
    onDone,
  );
  useAsk([T.pRingAsk]);
  useHelp(p.solved ? T.pNextDo : reached ? T.helpPPick : T.helpPRing);

  const check = (v: number) => {
    if (!reached && Math.round(v) === bU) {
      setReached(true);
      k.cut();
      k.say(T.pRingPick);
    }
  };
  const turnTo = (to: number) => {
    k.cut();
    const key = ++keys.current;
    setTurn({ key, from: at, perStep: 250, watch: false, onDone: () => setTurn((t) => (t?.key === key ? null : t)) });
    setAt(to);
    check(to);
  };

  return (
    <Frame
      hint={p.solved ? T.pNextDo : reached ? T.hintPPick : T.hintPRing}
      bar={bar}
      choices={reached ? <NumberChoices options={options} picked={p.picked} onPick={p.onPick} disabled={p.solved} /> : null}
    >
      <Abs x={8} y={8}>
        <YearRing
          size={2 * RING_R}
          slotR={142}
          slotSize={56}
          turn={turn}
          slices={stepSlices(a, at, [0.22, 0.97])}
          hand={{
            look: "short",
            at,
            length: 80 / (RING_R * 0.955),
            drag: { label: T.lblHand, valueText: (v) => pick(T.monthOnly, mon(Math.round(v))), min: a, max: a + 11, onChange: (v) => setAt(v), onSettle: check },
          }}
          slot={(j) => ({
            kind: "tap",
            guide: j === b && !reached,
            onTap: () => turnTo(a + mod(j - a, 12)),
            children: <SlotFace m={j} size={56} chip={j === b ? <UmbrellaSvg size={28} /> : undefined} />,
          })}
          center={<CenterDisc d={60}>2026</CenterDisc>}
        />
      </Abs>
      <Abs x={470} y={30}>
        <SuitcaseSvg size={110} />
      </Abs>
    </Frame>
  );
}

// ------------------------------------------------------------------------------------------------

function RunRound({ n, onDone, bar }: RoundProps) {
  const k = useKitty();
  const months = Array.from({ length: n.d }, (_, i) => mon(n.a + i));
  const days = months.map(len);
  const total = days.reduce((s, x) => s + x, 0);
  const count = months.length;
  const [flipped, setFlipped] = useState<readonly number[]>([]);
  const all = flipped.length === count;
  const [options] = useState(() => poolOptions(total, runPool(total, count), { key: KEY.run }));
  const all30 = months.includes(2) ? T.pMissAll30Feb : T.pMissAll30;
  const p = usePickRound(total, (x) => (x === 30 * count ? all30 : x === 31 * count ? T.pMissAll31 : T.pMissOne), T.pRunRight, onDone);
  useAsk([T.pRunAsk, T.pRunTap]);
  useHelp(p.solved ? T.pNextDo : all ? T.helpPPick : T.helpPRun);
  const firstOpen = months.find((x) => !flipped.includes(x));

  const flip = (j: number) => {
    if (flipped.includes(j)) return;
    k.cut();
    const next = [...flipped, j];
    setFlipped(next);
    if (next.length === count) k.say(T.pRunPick);
    else k.say(pick(T.days, j));
  };

  return (
    <Frame
      hint={p.solved ? T.pNextDo : all ? T.hintPPick : T.hintPRun}
      bar={bar}
      choices={all ? <NumberChoices options={options} picked={p.picked} onPick={p.onPick} disabled={p.solved} /> : null}
    >
      <Abs x={8} y={8}>
        <YearRing
          size={2 * RING_R}
          slotR={142}
          slotSize={56}
          slot={(j) => {
            const inRun = months.includes(j);
            return {
              kind: "tap",
              disabled: !inRun,
              guide: j === firstOpen,
              onTap: () => flip(j),
              children: inRun ? (
                <span className="year-run">
                  {/* The key changes with the state, so the chip remounts and the flip plays. */}
                  <SlotFace m={j} size={52} chip={<DayChip key={flipped.includes(j) ? "open" : "hidden"} n={len(j)} hidden={!flipped.includes(j)} flip={flipped.includes(j)} size={20} />} />
                </span>
              ) : (
                <SlotFace m={j} size={56} />
              ),
            };
          }}
          center={<CenterDisc d={60}>2026</CenterDisc>}
        />
      </Abs>
      <Abs x={416} y={30}>
        <MiniFists width={220} lit={flipped} />
      </Abs>
    </Frame>
  );
}

// ------------------------------------------------------------------------------------------------

function LeapRound({ n, onDone, bar }: RoundProps) {
  const k = useKitty();
  const c = useCounting();
  const y = 2024 + n.a + 12 * (n.d - 1);
  const L = leapYear(y);
  const years = Array.from({ length: (L + 4 - 2024) / 4 + 1 }, (_, i) => 2024 + 4 * i);
  const [paw, setPaw] = useState(0);
  const passed = at(years, paw, "years") > y;
  const [options] = useState(() => poolOptions(L, leapPool(y), { key: KEY.leap }));
  const p = usePickRound(L, (x) => (x === L - 4 ? T.pMissBefore : x === L + 4 ? T.pMissSkipped : T.pMissHop), T.pLeapRight, onDone);
  useAsk([T.pLeapAsk]);
  useHelp(p.solved ? T.pNextDo : passed ? T.helpPPick : T.helpPLeap);

  const hop = () => {
    if (passed) return;
    k.cut();
    const np = paw + 1;
    setPaw(np);
    const year = at(years, np, "years");
    // The year is said only up to the flag: the hop past it plays its sound only, so the answer stays hers to find.
    if (year > y) c.run("hop", 1, { then: () => k.say(T.pLeapPick) });
    else c.run("hop", 1, { say: () => String(year) });
  };

  const stone = 48;
  const gap = 4;
  const w = years.length * stone + (years.length - 1) * gap;
  return (
    <Frame
      hint={p.solved ? T.pNextDo : passed ? T.hintPPick : T.hintPLeap}
      bar={bar}
      choices={passed ? <NumberChoices options={options} picked={p.picked} onPick={p.onPick} disabled={p.solved} /> : null}
    >
      <Abs x={(660 - w) / 2} y={100}>
        <StoneStrip
          years={years}
          // Passed stones lose their label (the answer would sit under the paw); after a miss they come back to help her count.
          labelled={(yr) => (p.missed ? yr <= at(years, paw, "years") : yr === 2024 || yr === y)}
          paw={paw}
          flagYear={y}
          flag={<FlagSvg size={22} />}
          stone={stone}
          gap={gap}
          pawPic={<PawSvg size={40} />}
          stonePic={<StoneSvg size={stone} />}
        />
      </Abs>
      <Abs x={0} y={260} w={660}>
        <BigButton tone="sun" pop guide={!passed} disabled={passed} onClick={hop}>
          <Txt line={T.btnHop} />
        </BigButton>
      </Abs>
    </Frame>
  );
}

export function Round(props: RoundProps) {
  const kind = props.n.kind;
  return kind === 0 ? <FistsRound {...props} /> : kind === 1 || kind === 2 ? <RingRound {...props} /> : kind === 3 ? <RunRound {...props} /> : <LeapRound {...props} />;
}
