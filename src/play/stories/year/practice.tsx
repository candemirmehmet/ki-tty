// Practice: five kinds of calendar questions. Normal: the fists (0) and months forward on the ring (1).
// Steep: over New Year (2), the days of a holiday run (3), the next leap year (4).
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BigButton,
  Hint,
  NumberChoices,
  Person,
  PickPlace,
  Piece,
  Scene,
  Txt,
  WHO_NAME,
  mod,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi, DialTurn, Draw, PracticeSpec } from "../../kit/index.ts";
import { FlagSvg, PawSvg, StoneSvg, SuitcaseSvg, UmbrellaSvg } from "./art.tsx";
import { MonthCard, placeLine } from "./fists.tsx";
import { Abs, CenterDisc, DayChip, FAMILY, FistsBoard, MiniFists, PLACE_X, SlotFace, StoneStrip, YearRing, len, mon, stepSlices } from "./parts.tsx";
import { T, de, tr } from "./text.ts";

export type K = "kind" | "a" | "d";

/**
 * normal kind 0: month a 2..12 on the fists, asker d 1..4 (Papa, Mama, Opa, Oma).
 * normal kind 1: today a 1..11, d = m 1..6 months forward, a + d <= 12 (no wrap).
 * steep kind 2: a 9..11, m = d 5..11, the trip month a + d - 12 lands in 2..10 of the next year. a 12 is
 *   left out: there the trip month's number equals the answer, and "the month number" would win.
 * steep kind 3: d = 2 or 3 whole months from a (wrap allowed), 2026; total 59..92 days.
 * steep kind 4: year y = 2024 + a + 12 (d - 1), d 1..3, a not a multiple of 4: y 2025..2060, next leap year 2028..2064.
 */
export const SPEC: PracticeSpec<K> = {
  normal: { kind: [0, 1], a: [1, 12], d: [1, 6] },
  steep: { kind: [2, 4], a: [1, 12], d: [1, 11] },
  where: (n, band) =>
    band === "normal"
      ? n.kind === 0
        ? n.a >= 2 && n.d <= 4
        : n.a + n.d <= 12
      : n.kind === 2
        ? n.a >= 9 && n.a <= 11 && n.d >= 5
        : n.kind === 3
          ? n.d >= 2 && n.d <= 3
          : n.d <= 3 && n.a % 4 !== 0,
};

/**
 * Three options with the answer at `slot` (0 smallest, 1 middle, 2 largest): smallest takes two candidates
 * above, middle one below and one above, largest two below; a slot that cannot be built passes to the next.
 */
export function buildOptions(answer: number, candidates: readonly number[], slot: number): number[] {
  const c = [...new Set(candidates)].filter((x) => x !== answer);
  const lo = c.filter((x) => x < answer);
  const hi = c.filter((x) => x > answer);
  for (let t = 0; t < 3; t++) {
    const s = (slot + t) % 3;
    if (s === 0 && hi.length >= 2) return [answer, hi[0], hi[1]];
    if (s === 1 && lo.length >= 1 && hi.length >= 1) return [lo[0], answer, hi[0]];
    if (s === 2 && lo.length >= 2) return [lo[0], lo[1], answer];
  }
  return [answer, ...c.slice(0, 2)];
}

/** The round's question, said once per round (StrictMode runs mount effects twice). */
function useAsk(lines: readonly Bi[]) {
  const k = useKitty();
  const said = useRef(false);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    lines.forEach((l) => k.say(l, { queue: true }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

function usePickRound(answer: number, miss: (n: number) => Bi, right: Bi, onDone: () => void) {
  const k = useKitty();
  const [picked, setPicked] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const onPick = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === answer) {
      setSolved(true);
      sfx.done();
      k.react("cheer");
      k.say(right, { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
      onDone();
    } else k.say(miss(n), { mood: "thinking" });
  };
  return { picked, solved, onPick };
}

interface RoundProps {
  readonly n: Draw<K>;
  readonly slot: number;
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
  const who = FAMILY[n.d - 1];
  const [solved, setSolved] = useState(false);
  const [counted, setCounted] = useState(false);
  useAsk([T.pFistsAsk(WHO_NAME[who], m)]);
  useHelp(solved ? T.pNextDo : T.helpPFists);

  const onPlace = (piece: string, spot: string) => {
    if (piece !== "card" || solved) return false;
    k.cut();
    if (spot === `p${PLACE_X[m]}`) {
      setSolved(true);
      sfx.done();
      k.say(placeLine(m), { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
      onDone();
      return true;
    }
    setCounted(true);
    k.say(T.pFistsCount, { mood: "curious" });
    c.run("count", m, { say: (i) => (k.lang === "de" ? de(i) : tr(i)) });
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

function RingRound({ n, slot, onDone, bar }: RoundProps) {
  const k = useKitty();
  const a = n.a;
  const m = n.d;
  const bU = a + m;
  const b = mon(bU);
  const [at, setAt] = useState(a);
  const [turn, setTurn] = useState<DialTurn | null>(null);
  const [reached, setReached] = useState(false);
  const keys = useRef(0);
  const [options] = useState(() => buildOptions(m, [m + 1, m - 1, 12 - m, b, m + 2, m - 2].filter((x) => x >= 1 && x <= 12), slot));
  const p = usePickRound(
    m,
    // b before 12 - m: where both are the same number, "the month number" is the likelier habit.
    (x) => (x === m + 1 ? T.pMissBoth(a) : x === m - 1 ? T.pMissShort : x === b ? T.pMissNumber(b, b, a) : x === 12 - m ? T.pMissOther : T.pMissShort),
    T.pRingRight(m),
    onDone,
  );
  useAsk([T.pRingAsk(a, b)]);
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
      choices={reached ? <NumberChoices options={options} picked={p.picked} onPick={p.onPick} guide={!p.solved} disabled={p.solved} /> : null}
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
            drag: { label: T.lblHand, valueText: (v) => T.monthOnly(Math.round(v)), min: a, max: a + 11, onChange: (v) => setAt(v), onSettle: check },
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

function RunRound({ n, slot, onDone, bar }: RoundProps) {
  const k = useKitty();
  const months = Array.from({ length: n.d }, (_, i) => mon(n.a + i));
  const days = months.map(len);
  const total = days.reduce((s, x) => s + x, 0);
  const count = months.length;
  const [flipped, setFlipped] = useState<readonly number[]>([]);
  const all = flipped.length === count;
  const [options] = useState(() => buildOptions(total, [30 * count, 31 * count, total - 1, total + 1, total - 2, total + 2], slot));
  const all30 = months.includes(2) ? T.pMissAll30Feb : T.pMissAll30;
  const p = usePickRound(total, (x) => (x === 30 * count ? all30 : x === 31 * count ? T.pMissAll31 : T.pMissOne), T.pRunRight(total, days.join(" + ")), onDone);
  useAsk([T.pRunAsk(months[0], months[count - 1]), T.pRunTap]);
  useHelp(p.solved ? T.pNextDo : all ? T.helpPPick : T.helpPRun);
  const firstOpen = months.find((x) => !flipped.includes(x));

  const flip = (j: number) => {
    if (flipped.includes(j)) return;
    k.cut();
    const next = [...flipped, j];
    setFlipped(next);
    if (next.length === count) k.say(T.pRunPick);
    else k.say(T.days(j, len(j)));
  };

  return (
    <Frame
      hint={p.solved ? T.pNextDo : all ? T.hintPPick : T.hintPRun}
      bar={bar}
      choices={all ? <NumberChoices options={options} picked={p.picked} onPick={p.onPick} guide={!p.solved} disabled={p.solved} /> : null}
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

function LeapRound({ n, slot, onDone, bar }: RoundProps) {
  const k = useKitty();
  const c = useCounting();
  const y = 2024 + n.a + 12 * (n.d - 1);
  const L = y + (4 - (y % 4));
  const years = Array.from({ length: (L + 4 - 2024) / 4 + 1 }, (_, i) => 2024 + 4 * i);
  const [paw, setPaw] = useState(0);
  const passed = years[paw] > y;
  const cands = [L - 4, L + 4, ...(y + 4 > L && y + 4 < L + 4 ? [y + 4] : []), ...(y + 1 < L ? [y + 1] : []), L + 1, ...(L - 1 > y ? [L - 1] : [])];
  const [options] = useState(() => buildOptions(L, cands, slot));
  const p = usePickRound(L, (x) => (x === L - 4 ? T.pMissBefore(x, y) : x === L + 4 ? T.pMissSkipped(x) : T.pMissHop), T.pLeapRight(L), onDone);
  useAsk([T.pLeapAsk(y)]);
  useHelp(p.solved ? T.pNextDo : passed ? T.helpPPick : T.helpPLeap);

  const hop = () => {
    if (passed) return;
    k.cut();
    const np = paw + 1;
    setPaw(np);
    const year = years[np];
    c.run("hop", 1, { say: () => String(year), then: year > y ? () => k.say(T.pLeapPick(y)) : undefined });
  };

  const stone = 48;
  const gap = 4;
  const w = years.length * stone + (years.length - 1) * gap;
  return (
    <Frame
      hint={p.solved ? T.pNextDo : passed ? T.hintPPick : T.hintPLeap}
      bar={bar}
      choices={passed ? <NumberChoices options={options} picked={p.picked} onPick={p.onPick} guide={!p.solved} disabled={p.solved} /> : null}
    >
      <Abs x={(660 - w) / 2} y={100}>
        <StoneStrip
          years={years}
          labelled={(yr) => yr <= years[paw]}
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
