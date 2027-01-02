// The teaching steps of length (1 to 8). Each mounts fresh on every visit; its opening lines are said in the
// story's onEnter, so a step entered by a dot or a resume says them once.
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  Actions,
  Decision,
  EstimateCard,
  Grid,
  GridSpot,
  Hint,
  JudgeButtons,
  KIT,
  MathCard,
  MoreExamples,
  NextButton,
  NumberChoices,
  Person,
  PickPlace,
  Piece,
  PractiseButton,
  SHOW_BEAT,
  Scene,
  Spot,
  StartButton,
  ThingPic,
  TitleCard,
  Txt,
  WhyChooser,
  afterMisses,
  celebrate,
  fitPitch,
  shuffle,
  unitRank,
  unitSymbol,
  unitWord,
  useCounting,
  useFocusRecovery,
  useHelp,
  useKitty,
  useMisses,
} from "../../kit/index.ts";
import type { Bi, NlView } from "../../kit/index.ts";
import { BedPic, LengthIcon, StripSvg } from "./art.tsx";
import { COUNT_FROM, COUNT_LEN, PAW_GUESSES, PAW_MM, RULER, SHORT_RULER, bedOptions, countOptions, ex2Options, ex3Options, ex3UnitOptions, fitsCards, slideVerdict } from "./draws.ts";
import type { FitsCard, ObjId } from "./draws.ts";
import { RulerBoard } from "./Ruler.tsx";
import { CARD_NAME, OBJ_NAME, T } from "./text.ts";

export interface Nav {
  next(): void;
  goPractice(): void;
}

/** The story's Actions row. Its one focus recovery: a button she pressed that leaves the row hands focus on (B14). */
export function Act({ children, compact, at }: { children?: ReactNode; compact?: boolean; at: unknown }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusRecovery(ref, "button", at);
  return (
    <Actions compact={compact}>
      <div ref={ref} className="ln-act">
        {children}
      </div>
    </Actions>
  );
}

export function HintRow({ line, silent }: { line: Bi | null; silent?: boolean }) {
  return <div className="ln-hint-row">{line && <Hint line={line} silent={silent} />}</div>;
}

/**
 * A thing she slides to the 0 (ruler.tsx does the drawing): a drop on the 0 or a tap on the 0 places it, one tick
 * nearer is kept (the keyboard walk), anything else is refused with `refuse`.
 */
export function useToZero(start: number, refuse: Bi, onZero: () => void, step = 10) {
  const k = useKitty();
  const [at, setAt] = useState(start);
  const move = (next: number) => {
    k.cut();
    const v = slideVerdict(at, next, step);
    if (v === "refuse") {
      k.react("wrongPick");
      k.say(refuse, { mood: "thinking" });
      return;
    }
    setAt(next);
    if (v === "zero") onZero();
  };
  return { at, move, tick: (v: number) => move(v) };
}

// ---- Step 1 intro --------------------------------------------------------------------------------------------------

export function IntroStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const said = useRef(false);
  useHelp(T.intro.help);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    k.say(T.intro.a, { mood: "curious" });
    k.say(T.intro.b, { queue: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the intro's lines, once per mount
  return (
    <>
      <Scene>
        <TitleCard title={T.title}>
          <LengthIcon size={150} />
          <Person who="papa" size={100} />
        </TitleCard>
      </Scene>
      <Act at="intro">
        <StartButton onClick={nav.next} />
      </Act>
    </>
  );
}

// ---- Step 2 ruler: lay the pencil at the 0, read its tip ----------------------------------------------------------

const PENCIL = 120;

export function RulerStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [phase, setPhase] = useState<"lay" | "read" | "done">("lay");
  const [picked, setPicked] = useState<number | null>(null);
  const m = useMisses("ruler.read");
  const slide = useToZero(40, T.ruler.zero, () => {
    setPhase("read");
    k.say(T.ruler.read);
  });
  useHelp(phase === "lay" ? T.ruler.help : phase === "read" ? T.ruler.readHelp : T.next);
  const read = (v: number) => {
    k.cut();
    setPicked(v);
    if (v === PENCIL) {
      setPhase("done");
      celebrate(k, "task");
      k.say(T.ruler.right, { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    k.say(afterMisses(m.miss(), T.ruler.miss, T.ruler.readHelp));
  };
  return (
    <>
      <Scene>
        <div className="ln-wrap">
          <RulerBoard
            view={RULER}
            slide={{ obj: "pencil", at: slide.at, len: PENCIL, onMove: slide.move, locked: phase !== "lay" }}
            ticks={phase === "lay" ? { onTick: slide.tick, guide: 0 } : phase === "read" ? { onTick: read, landed: picked === null ? [] : [picked], decision: true } : { onTick: () => undefined, locked: true, landed: [PENCIL] }}
            data={{ phase, at: slide.at }}
          />
          <HintRow line={phase === "lay" ? T.ruler.hint : phase === "read" ? T.ruler.readHint : null} />
        </div>
      </Scene>
      <Act compact at={phase}>
        {phase === "done" && <NextButton onClick={nav.next} />}
      </Act>
    </>
  );
}

// ---- Step 3 claim: KI-tty reads the end of a crayon that starts at 2 -----------------------------------------------

const CRAYON = 70;
const CRAYON_AT = 20;

export function ClaimStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [verdict, setVerdict] = useState<"yes" | "no" | null>(null);
  const [done, setDone] = useState(false);
  const slide = useToZero(CRAYON_AT, T.claim.checkHint, () => {
    setDone(true);
    // She said "Nein" to KI-tty's 9: she caught KI-tty's mistake, the tumble (B18).
    if (verdict === "no") k.react("tumble", { item: <ThingPic thing="crayon" size={44} /> });
    else celebrate(k, "step");
    const toWhy = () => k.later(SHOW_BEAT.long, nav.next);
    k.say(T.claim.oops, { mood: "confused", then: () => k.say(verdict === "no" ? T.praise : T.claim.both, { then: toWhy }) });
  });
  useHelp(verdict === null ? T.claim.help : done ? T.next : T.claim.checkHelp);
  const pick = (id: "yes" | "no") => {
    k.cut();
    setVerdict(id);
    k.say(T.claim.check);
  };
  const checking = verdict !== null && !done;
  return (
    <>
      <Scene>
        <div className="ln-wrap">
          <div className="ln-card" role="img" aria-label={k.t(T.L.claimCard)}>
            <Txt line={T.claim.card} />
          </div>
          <RulerBoard
            view={RULER}
            slide={{ obj: "crayon", at: slide.at, len: CRAYON, onMove: slide.move, locked: !checking }}
            ticks={checking ? { onTick: slide.tick, guide: 0 } : null}
            data={{ phase: done ? "done" : checking ? "check" : "claim", at: slide.at }}
          />
          <HintRow line={verdict === null ? T.claim.hint : done ? null : T.claim.checkHint} />
        </div>
      </Scene>
      <Act compact at={`${verdict}-${done}`}>
        {verdict === null && <JudgeButtons size="compact" choices={[{ id: "yes", line: KIT.yes }, { id: "no", line: KIT.no }]} onPick={pick} />}
        {done && <NextButton onClick={nav.next} />}
      </Act>
    </>
  );
}

// ---- Step 4 why ----------------------------------------------------------------------------------------------------

export function WhyStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      celebrate(k, "task");
      k.say(T.why.right, { mood: "happy", then: nav.next });
      return;
    }
    k.react("wrongPick");
    k.say(id === "b" ? T.why.gentleB : T.why.gentleC);
  };
  return (
    <>
      <Scene>
        <div className="ln-wrap">
          <RulerBoard
            view={RULER}
            still={[
              { id: "before", obj: "crayon", from: CRAYON_AT, len: CRAYON, ghost: true, label: T.L.before },
              { id: "now", obj: "crayon", from: 0, len: CRAYON },
            ]}
          />
        </div>
      </Scene>
      <Actions>
        <WhyChooser
          reasons={[
            { id: "a", text: T.whyA },
            { id: "b", text: T.whyB },
            { id: "c", text: T.whyC },
          ]}
          onPick={why}
          prompt={T.why.ask}
          right="a"
        />
        <Hint line={T.why.hint} silent />
      </Actions>
    </>
  );
}

// ---- Step 5 mm: into one cm, the eraser ends at 35 mm. In Turkish: count the cm of an eraser from 3 (D3) -----------

const ZOOMED: NlView = { from: 30, to: 40, step: 1 };
const ERASER = 35;

/** The step's kind is chosen by the language it opens in and kept on a switch, as ex3 does. */
export function MmStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [mode] = useState<"mm" | "count">(() => (k.lang === "tr" ? "count" : "mm"));
  return mode === "mm" ? <MmZoom nav={nav} /> : <CmCount nav={nav} />;
}

function MmZoom({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [done, setDone] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const m = useMisses("mm");
  useHelp(done ? T.next : T.mm.help);
  const tap = (v: number) => {
    k.cut();
    setPicked(v);
    if (v === ERASER) {
      setDone(true);
      celebrate(k, "task");
      k.say(T.mm.right, { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    k.say(afterMisses(m.miss(), T.mm.miss, T.mm.help));
  };
  return (
    <>
      <Scene>
        <div className="ln-wrap">
          <RulerBoard
            view={ZOOMED}
            sub={1}
            mm
            still={[{ id: "eraser", obj: "eraser", from: 0, len: ERASER, label: T.liesFrom(OBJ_NAME.eraser, 0) }]}
            zoom={{ key: 1, from: RULER }}
            ticks={done ? { onTick: () => undefined, locked: true, landed: [ERASER] } : { onTick: tap, landed: picked === null ? [] : [picked], decision: true }}
            data={{ phase: done ? "done" : "read", mode: "mm" }}
          />
          <HintRow line={done ? null : T.mm.hint} />
        </div>
      </Scene>
      <Act compact at={done}>
        {done && <NextButton onClick={nav.next} />}
      </Act>
    </>
  );
}

function CmCount({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [done, setDone] = useState(false);
  const [options] = useState(() => countOptions());
  const [picked, setPicked] = useState<number | null>(null);
  const m = useMisses("count");
  useHelp(done ? T.next : T.count.help);
  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === COUNT_LEN / 10) {
      setDone(true);
      celebrate(k, "task");
      k.say(T.count.right, { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    k.say(afterMisses(m.miss(), T.count.miss, T.count.help));
  };
  return (
    <>
      <Scene>
        <div className="ln-wrap">
          <RulerBoard view={RULER} still={[{ id: "eraser", obj: "eraser", from: COUNT_FROM, len: COUNT_LEN, label: T.liesFrom(OBJ_NAME.eraser, COUNT_FROM) }]} data={{ phase: done ? "done" : "read", mode: "count" }} />
          <HintRow line={done ? null : T.count.hint} />
        </div>
      </Scene>
      <Act at={done}>
        <NumberChoices options={options} onPick={pick} picked={picked} disabled={done} text={(n) => `${n} cm`} say={(n) => T.tickCm(n * 10)} label={T.L.choices} />
        {done && <NextButton onClick={nav.next} />}
      </Act>
    </>
  );
}

// ---- Step 6 meter: ten strips of 10 cm, then 1 m 20 cm in cm ------------------------------------------------------

const STRIPS = 10;

export function MeterStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const c = useCounting();
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState<"lay" | "bed" | "done">("lay");
  const [options] = useState(() => bedOptions());
  const [picked, setPicked] = useState<number | null>(null);
  const m = useMisses("meter.bed");
  useHelp(phase === "lay" ? T.meter.help : phase === "bed" ? T.meter.bedHelp : T.next);
  const P = fitPitch({ rows: 1, cols: STRIPS }, { w: 620, h: 70 }, { max: 58 });
  const shown = c.shown("m");

  const place = (piece: string, spot: string): boolean | void => {
    if (spot !== "slot" || !piece.startsWith("p") || phase !== "lay") return;
    k.cut();
    const next = n + 1;
    setN(next);
    if (next === STRIPS) {
      setPhase("bed");
      celebrate(k, "step");
      k.say(T.meter.count);
      c.run("m", STRIPS, { say: (i) => String(i * 10) });
      k.say(T.meter.full, { queue: true });
      k.say(T.meter.dm, { queue: true });
      k.say(T.meter.bed, { queue: true, mood: "thinking" });
    }
    return true;
  };
  const pick = (v: number) => {
    k.cut();
    setPicked(v);
    if (v === 120) {
      setPhase("done");
      celebrate(k, "task");
      k.say(T.meter.bedRight, { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    k.say(afterMisses(m.miss(), T.meter.bedMiss, T.meter.bedHelp));
  };
  const cells = Array.from({ length: n }, (_, i) => ({ id: `s${i}`, r: 0, c: i, pic: <StripSvg w={P - 4} />, badge: shown > i ? (i + 1) * 10 : undefined }));
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="ln-wrap ln-meter" data-strips={n} data-phase={phase}>
            <div className="ln-fold-row">
              <Grid rows={1} cols={STRIPS} pitch={P} cells={cells} label={T.L.meter} ground="lines" scope="ln-meter" outlines={[{ id: "frame", at: { r: 0, c: 0, cols: STRIPS } }]} className="ln-fold">
                {phase === "lay" && n < STRIPS && <GridSpot at={{ r: 0, c: n }} id="slot" label={T.L.slot} guide />}
              </Grid>
              <div className="ln-fold-ends" aria-hidden="true" style={{ width: P * STRIPS }}>
                <span>0</span>
                <span>100 cm</span>
              </div>
            </div>
            <div className="ln-tray">
              {Array.from({ length: STRIPS - n }, (_, i) => (
                <Piece key={`p${n + i}`} id={`p${n + i}`} label={T.L.strip} guide={i === 0}>
                  <StripSvg />
                </Piece>
              ))}
            </div>
            <HintRow line={phase === "lay" ? T.meter.hint : phase === "bed" ? T.meter.bedHint : null} />
          </div>
        </PickPlace>
      </Scene>
      <Act compact={phase !== "bed"} at={phase}>
        {phase === "bed" && <NumberChoices options={options} onPick={pick} picked={picked} text={(v) => `${v} cm`} label={T.L.choices} />}
        {phase === "done" && <NextButton onClick={nav.next} />}
      </Act>
    </>
  );
}

// ---- Step 7 fits: each card into the box of its unit --------------------------------------------------------------

type CardId = FitsCard["id"];

export function FitsStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  // The cards of the language it opens in (Turkish: three, D3), kept on a switch.
  const [cards] = useState(() => fitsCards(k.lang));
  const [order] = useState(() => shuffle(cards));
  const [placed, setPlaced] = useState<readonly CardId[]>([]);
  const m = useMisses("fits");
  const done = placed.length === cards.length;
  const help = cards.length === 4 ? T.fits.help : T.fits.help3;
  useHelp(done ? T.next : help);
  const place = (piece: string, spot: string): boolean | void => {
    const card = cards.find((c) => `c-${c.id}` === piece);
    if (!card || !spot.startsWith("box-") || done) return;
    k.cut();
    if (`box-${card.unit}` !== spot) {
      k.react("wrongPick");
      k.say(afterMisses(m.miss(), T.fits.miss, help), { mood: "thinking" });
      return false;
    }
    const next = [...placed, card.id];
    setPlaced(next);
    if (next.length === cards.length) {
      celebrate(k, "task");
      k.say(T.fits.done, { mood: "happy" });
    }
    return true;
  };
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="ln-wrap" data-placed={placed.length} data-cards={cards.length}>
            <div className="ln-cards" role="group" aria-label={k.t(T.L.cards)}>
              {order.map((c) =>
                placed.includes(c.id) ? (
                  <div key={c.id} className="ln-card-gap" />
                ) : (
                  <Piece key={c.id} id={`c-${c.id}`} label={CARD_NAME[c.id]}>
                    <span className="ln-thing-card">
                      <ThingPic thing={c.id} size={64} />
                      <Txt line={CARD_NAME[c.id]} />
                    </span>
                  </Piece>
                ),
              )}
            </div>
            <div className="ln-boxes-group" role="group" aria-label={k.t(T.L.boxes)} style={{ "--ln-boxes": cards.length } as CSSProperties}>
              <Decision className="ln-boxes">
                {cards.map((c) => (
                  <Spot key={c.unit} id={`box-${c.unit}`} label={T.unitBox(unitWord(c.unit))} accepts={!done} className="ln-box">
                    <span className="ln-box-unit">{unitSymbol(k.lang, c.unit)}</span>
                    {placed.includes(c.id) && <ThingPic thing={c.id} size={48} />}
                  </Spot>
                ))}
              </Decision>
            </div>
            <HintRow line={done ? null : T.fits.hint} />
          </div>
        </PickPlace>
      </Scene>
      <Act compact at={done}>
        {done && <NextButton onClick={nav.next} />}
      </Act>
    </>
  );
}

// ---- Step 8 idea, and the three examples behind "Noch ein Beispiel" -----------------------------------------------

type Ex = 0 | 1 | 2 | 3;

export function IdeaStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [ex, setEx] = useState<Ex>(0);
  const [exDone, setExDone] = useState(false);
  // Chosen when she opens example 3 and kept on a language switch (D3: Turkish asks for the unit).
  const [ex3, setEx3] = useState<"km" | "unit">("km");
  useHelp(ex === 0 ? T.idea.help : exDone ? (ex === 3 ? T.ex.doneLast : T.ex.done) : null);
  const more = () => {
    k.cut();
    const next = (ex + 1) as Ex;
    setEx(next);
    setExDone(false);
    if (next === 1) k.say(T.ex1.guess);
    if (next === 2) k.say(T.ex2.ask);
    if (next === 3) {
      const mode = k.lang === "tr" ? "unit" : "km";
      setEx3(mode);
      k.say(mode === "unit" ? T.ex3.unitAsk : T.ex3.ask);
    }
  };
  const finish = () => {
    setExDone(true);
    k.say(ex === 3 ? T.ex.doneLast : T.ex.done, { queue: true });
  };
  let body: ReactNode;
  if (ex === 0) {
    body = (
      <div className="ln-idea">
        <LengthIcon size={110} />
        <div className="ln-idea-cards">
          {/* Turkish keeps to MEB class 3: no mm on the main path (D3). */}
          {k.lang !== "tr" && <MathCard>10 mm = 1 cm</MathCard>}
          <MathCard delay={0.3}>100 cm = 1 m</MathCard>
          <MathCard delay={0.6}>1000 m = 1 km</MathCard>
        </div>
      </div>
    );
  } else if (ex === 1) body = <PawExample key="ex1" onDone={finish} />;
  else if (ex === 2) body = <NumberExample key="ex2" make={ex2Options} right={30} unit="cm" pic={<div role="img" aria-label={k.t(T.L.bed)}><BedPic width={420} /></div>} help={T.ex2.help} right_={T.ex2.right} onDone={finish} />;
  else if (ex3 === "km") body = <NumberExample key="ex3" make={ex3Options} right={2000} unit="m" pic={<MathCard>2 km = ? m</MathCard>} help={T.ex3.help} right_={T.ex3.right} onDone={finish} />;
  else body = <UnitExample key="ex3u" onDone={finish} />;
  return (
    <>
      <Scene>
        <div className="ln-wrap" data-ex={ex} data-ex3={ex3} data-done={exDone}>
          {body}
          {ex === 0 && <HintRow line={T.idea.hint} silent />}
        </div>
      </Scene>
      <Act at={`${ex}-${exDone}`}>
        {(ex === 0 || (exDone && ex < 3)) && <MoreExamples line={T.idea.more} onClick={more} guide />}
        <PractiseButton onClick={nav.goPractice} guide={ex === 3 && exDone} />
      </Act>
    </>
  );
}

/** Example 1: estimate the paw, then lay it at the 0. The estimate is never judged. */
function PawExample({ onDone }: { onDone: () => void }) {
  const k = useKitty();
  const [guess, setGuess] = useState<number | null>(null);
  const [measured, setMeasured] = useState(false);
  const slide = useToZero(30, T.ex1.measure, () => {
    setMeasured(true);
    celebrate(k, "step");
    k.say(T.ex1.done, { mood: "happy" });
    onDone();
  });
  useHelp(guess === null ? T.ex1.guess : measured ? null : T.p.slideHelp);
  const pick = (n: number) => {
    k.cut();
    setGuess(n);
    k.say(T.ex1.measure);
  };
  const cm = (n: number): Bi => ({ de: `${n} cm`, tr: `${n} cm` });
  return (
    <div className="ln-ex" data-guess={guess ?? ""} data-measured={measured}>
      <EstimateCard estimate={guess === null ? null : { text: cm(guess), name: T.tickCm(guess * 10) }} measured={measured ? { text: cm(PAW_MM / 10), name: T.tickCm(PAW_MM) } : null} />
      <RulerBoard
        view={SHORT_RULER}
        slide={{ obj: "paw" as ObjId, at: slide.at, len: PAW_MM, onMove: slide.move, locked: guess === null || measured }}
        ticks={guess !== null && !measured ? { onTick: slide.tick, guide: 0 } : null}
      />
      {guess === null ? (
        <NumberChoices options={PAW_GUESSES} onPick={pick} text={(n) => `${n} cm`} say={(n) => T.tickCm(n * 10)} label={T.L.guess} />
      ) : (
        <HintRow line={measured ? null : T.p.slideHint} />
      )}
    </div>
  );
}

/** Examples 2 and 3 (German): one number to pick, with a right one. */
function NumberExample({ make, right, unit, pic, help, right_, onDone }: { make: () => number[]; right: number; unit: string; pic: ReactNode; help: Bi; right_: Bi; onDone: () => void }) {
  const k = useKitty();
  const [options] = useState(make);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const m = useMisses(`ex-${right}`);
  useHelp(done ? null : help);
  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === right) {
      setDone(true);
      celebrate(k, "task");
      k.say(right_, { mood: "happy" });
      onDone();
      return;
    }
    k.react("wrongPick");
    k.say(afterMisses(m.miss(), T.ex.look, help));
  };
  return (
    <div className="ln-ex">
      <div className="ln-ex-pic">{pic}</div>
      <NumberChoices options={options} onPick={pick} picked={picked} disabled={done} text={(n) => `${n} ${unit}`} label={T.L.choices} />
    </div>
  );
}

/** Example 3 in Turkish (D3): which unit fits the way to Babaanne. */
function UnitExample({ onDone }: { onDone: () => void }) {
  const k = useKitty();
  const [options] = useState(() => ex3UnitOptions());
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const m = useMisses("ex3u");
  useHelp(done ? null : T.ex3.unitHelp);
  const right = unitRank("km");
  const pick = (r: number) => {
    k.cut();
    setPicked(r);
    if (r === right) {
      setDone(true);
      celebrate(k, "task");
      k.say(T.ex3.unitRight, { mood: "happy" });
      onDone();
      return;
    }
    k.react("wrongPick");
    k.say(afterMisses(m.miss(), T.ex.look, T.ex3.unitHelp));
  };
  return (
    <div className="ln-ex">
      <div className="ln-ex-pic">
        <ThingPic thing="way" size={160} />
        <Person who="babaanne" size={80} />
      </div>
      <NumberChoices options={options} onPick={pick} picked={picked} disabled={done} text={(r) => unitSymbol(k.lang, r)} say={(r) => unitWord(r)} label={T.L.units} />
    </div>
  );
}
