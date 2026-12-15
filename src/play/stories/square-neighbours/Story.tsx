import { useMemo, useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Card,
  GridAt,
  GridTap,
  KIT,
  MathCard,
  NumberChoices,
  PickPlace,
  PractiseButton,
  Scene,
  Txt,
  WhyChooser,
  randInt,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { GridCell, GridOutline, StepDef } from "../../kit/index.ts";
import { ExampleCards } from "./examples.tsx";
import {
  CakeBoard,
  Controls,
  HEAD_PLATE_SIZE,
  HeadPlate,
  Legend,
  Leftover,
  PlatePieces,
  PlateSpot,
  ShortHint,
  SquareNeighboursLook,
  Stage,
  TipButton,
  TipPile,
  TipRow,
  TipsOnPlate,
  Top,
  Total,
  cakePitch,
  plateSize,
  useStrips,
  useTips,
} from "./parts.tsx";
import { PracticeStep, SPEC, missLine, productOptions, squareOptions } from "./practice.tsx";
import type { Warm } from "./practice.tsx";
import { T } from "./text.ts";

/**
 * The steps, in story order: Oma's cake and Mama's tray, KI-tty's claim, the slow way (counting rows), the
 * strip tool, the WHY, the prediction on 5 x 5 and 10 x 10, the big ones (20 x 20 watched, 29 x 31 in the
 * head), the idea with its examples, practice.
 */
type Step = "intro" | "claim" | "count" | "strip" | "why" | "predict" | "big" | "idea" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "claim", mood: "proud", help: T.helpClaim }, // onEnter: the claim, then the question
  { id: "count", help: T.helpCountCake }, // onEnter: her verdict, then what to count
  { id: "strip", line: T.stripOffer, help: T.helpStrip },
  { id: "why", help: T.helpWhy }, // the WhyChooser asks whyAsk
  { id: "predict", line: T.predictIntro, help: T.helpGuess },
  { id: "big", line: T.bigIntro },
  { id: "idea", mood: "proud", help: T.helpIdea }, // onEnter: the idea and what it is good for
  { id: "practice" }, // the round says its own line and help
];

export function SquareNeighboursStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  const guess = useRef<"same" | "diff" | null>(null);
  const warm = useRef<Warm>({ pending: false, round: null });
  const s = useSteps(STEPS, {
    onEnter: (id) => {
      if (id === "claim") k.say(T.claim, { mood: "proud", then: () => k.say(T.claimAsk) });
      if (id === "count") {
        const g = guess.current;
        guess.current = null;
        if (g) k.say(g === "same" ? T.countAfterSame : T.countAfterDiff);
        k.say(T.countCake, { queue: g !== null });
      }
      if (id === "idea") {
        k.say(T.idea, { mood: "proud" });
        k.say(T.ideaUse, { queue: true });
      }
      if (id === "practice") {
        warm.current = { pending: true, round: null };
        practice.next();
      }
    },
  });

  const key = s.visit;
  switch (s.step) {
    case "intro":
    case "claim":
      return (
        <ClaimStep
          key={key}
          claim={s.step === "claim"}
          onStart={() => s.next()}
          onPick={(g) => {
            k.cut();
            guess.current = g;
            s.go("count");
          }}
        />
      );
    case "count":
      return <CountStep key={key} onNext={() => s.go("strip")} />;
    case "strip":
      return <StripStep key={key} onNext={() => s.go("why")} />;
    case "why":
      return <WhyStep key={key} onNext={() => s.go("predict")} />;
    case "predict":
      return <PredictStep key={key} onNext={() => s.go("big")} />;
    case "big":
      return <BigStep key={key} onNext={() => s.go("idea")} />;
    case "idea":
      return <IdeaStep key={key} onPractise={() => s.go("practice")} />;
    case "practice":
      return <PracticeStep key={key} practice={practice} warm={warm} onBack={() => s.go("idea")} />;
  }
}

/** The Weiter button of a finished step. */
function NextButton({ onNext }: { onNext: () => void }) {
  return (
    <BigButton tone="go" pop guide onClick={onNext}>
      <Txt line={KIT.next} /> ▶
    </BigButton>
  );
}

/** Intro and claim: the 8 x 8 cake in the dashed 7 x 9 tray, nothing to take. */
function ClaimStep({ claim, onStart, onPick }: { claim: boolean; onStart: () => void; onPick: (g: "same" | "diff") => void }) {
  return (
    <>
      <Scene>
        <Stage>
          <Legend n={8} d={1} />
          <CakeBoard n={8} d={1} moved={0} />
          {claim && (
            <Controls>
              {/* Her own opinion: the hand rests on the Hint, never on a button (the pair's middle lies inside one). */}
              <div className="square-neighbours-claim">
                <BigButton tone="plain" pop onClick={() => onPick("same")}>
                  <Txt line={T.btnSame} />
                </BigButton>
                <BigButton tone="plain" pop onClick={() => onPick("diff")}>
                  <Txt line={T.btnDiff} />
                </BigButton>
              </div>
            </Controls>
          )}
        </Stage>
      </Scene>
      <Actions compact>
        {claim ? (
          <ShortHint line={T.hintClaim} guide />
        ) : (
          <BigButton tone="go" pop guide onClick={onStart}>
            <Txt line={KIT.start} /> ▶
          </BigButton>
        )}
      </Actions>
      <SquareNeighboursLook />
    </>
  );
}

/** The slow way: one click per row, first Oma's cake (8 to 64), then Mama's tray (7 to 63). */
function CountStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [phase, setPhase] = useState<"cake" | "tray" | "done">("cake");
  const [cake, setCake] = useState(0);
  const [tray, setTray] = useState(0);
  useHelp(phase === "tray" ? T.helpCountTray : phase === "done" ? T.helpNext : null);

  // A click anywhere on the board counts the next row of the current phase: there is no wrong row.
  const tap = () => {
    k.cut();
    if (phase === "cake") {
      const next = cake + 1;
      setCake(next);
      if (next === 8) {
        sfx.group();
        setPhase("tray");
        k.say(T.cakeDone);
      } else c.run(`cake${cake}`, 1, { say: () => String(next * 8) });
    } else if (phase === "tray") {
      const next = tray + 1;
      setTray(next);
      if (next === 9) {
        sfx.group();
        setPhase("done");
        k.say(T.trayDone, { mood: "thinking" });
      } else c.run(`tray${tray}`, 1, { say: () => String(next * 7) });
    }
  };

  const at = phase === "cake" ? cake : tray;
  const counted: GridOutline[] = Array.from({ length: phase === "cake" ? cake : phase === "tray" ? tray : 0 }, (_, r) => ({
    id: `band-${r}`,
    at: { r, c: 0, cols: phase === "cake" ? 8 : 7 },
    color: "#6c7bd966",
    width: 2,
    fill: "#6c7bd91f",
  }));
  // The tray's bottom row is empty: its slots glow instead of cells.
  const glowEmpty: GridOutline[] = phase === "tray" && tray === 8 ? [{ id: "glow-8", at: { r: 8, c: 0, cols: 7 }, color: "#ffd23f", width: 4, glow: true }] : [];
  const mod = (cell: GridCell) => (phase !== "done" && cell.r === at && cell.c < (phase === "cake" ? 8 : 7) ? { glow: true } : undefined);

  return (
    <>
      <Scene>
        <Stage>
          <Legend n={8} d={1} cake={phase === "cake" ? undefined : 64} tray={phase === "done" ? 63 : undefined} />
          <CakeBoard n={8} d={1} moved={0} mod={mod} extraOutlines={[...counted, ...glowEmpty]}>
            {Array.from({ length: cake }, (_, r) => (
              <GridAt key={`ct-${r}`} at={{ r, c: 8 }}>
                <Total n={(r + 1) * 8} />
              </GridAt>
            ))}
            {Array.from({ length: tray }, (_, r) => (
              <GridAt key={`tt-${r}`} at={{ r, c: -1 }}>
                <Total n={(r + 1) * 7} />
              </GridAt>
            ))}
            {phase !== "done" && (
              <>
                <GridTap at={{ r: 0, c: 0, rows: 9, cols: 8 }} label={T.rowTapAria} onTap={tap} />
                <GridTap key={`${phase}-${at}`} at={{ r: at, c: 0, cols: phase === "cake" ? 8 : 7 }} label={T.rowTapAria} onTap={tap} guide />
              </>
            )}
          </CakeBoard>
        </Stage>
      </Scene>
      <Actions compact>
        {phase === "done" ? <NextButton onNext={onNext} /> : <ShortHint line={phase === "cake" ? T.hintCountCake : T.hintCountTray} />}
      </Actions>
      <SquareNeighboursLook />
    </>
  );
}

/** The tool: the sticking-out strip into the empty row; one piece is left on the plate, for KI-tty. */
function StripStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [phase, setPhase] = useState<"move" | "feed" | "done">("move");
  const strips = useStrips(8, 1, 40, () => {
    sfx.group();
    setPhase("feed");
    k.say(T.stripMoved);
    k.say(T.feedAsk, { queue: true });
  });
  useHelp(phase === "feed" ? T.helpFeed : phase === "done" ? T.helpNext : null);

  const onPlace = (piece: string, spot: string): boolean | void => {
    if (!piece.startsWith("strip-")) return;
    k.cut();
    if (spot === "row") return strips.place(Number(piece.slice(6)));
    if (spot === "plate") {
      k.say(T.stripToPlate);
      return false;
    }
  };
  const fed = () => {
    k.cut();
    sfx.chomp();
    k.react("hop");
    setPhase("done");
    k.say(T.yum, { mood: "happy" });
  };

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <Stage>
            <Legend n={8} d={1} />
            <CakeBoard
              n={8}
              d={1}
              moved={strips.moved}
              live={phase === "move" ? "on" : null}
              row={phase === "move"}
              fly={strips.fly}
              corner={phase === "move"}
              plateLayer={phase === "move" ? <PlateSpot unmarked /> : phase === "feed" ? <Leftover size={38} onArrive={fed} /> : null}
            />
          </Stage>
        </PickPlace>
      </Scene>
      <Actions compact>
        {phase === "done" ? <NextButton onNext={onNext} /> : <ShortHint line={phase === "move" ? T.hintStrip : T.hintFeed} />}
      </Actions>
      <SquareNeighboursLook />
    </>
  );
}

/** WHY: the tray full, a ghost column where the strip was, three reasons. */
function WhyStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [done, setDone] = useState(false);
  useHelp(done ? T.helpNext : null);

  // The counting help: the ghost strip 1 to 8, then the new row 1 to 7.
  const countBoth = (then?: () => void) => c.run("ghost", 8, { speak: true, then: () => c.run("row", 7, { speak: true, then }) });
  const pick = (id: string) => {
    k.cut();
    if (id === "strip") {
      sfx.done();
      k.react("cheer");
      setDone(true);
      k.say(T.whyRight, { mood: "proud" });
      k.say(T.whyClaimWrong, { queue: true });
      return;
    }
    k.say(id === "ate" ? T.whyAte : T.whyLonger, { mood: "thinking", then: () => countBoth(() => k.say(T.whyAgain)) });
  };

  const ghost = c.shown("ghost");
  const row = c.shown("row");
  const extra: GridCell[] = Array.from({ length: 8 }, (_, r) => (ghost > r ? { id: `g${r}`, r, c: 7, ghost: true, badge: r + 1 } : { id: `g${r}`, r, c: 7, ghost: true }));
  const mod = (cell: GridCell) => (cell.r === 8 && row > cell.c ? { badge: cell.c + 1 } : undefined);

  return (
    <>
      <Scene>
        <Stage>
          <Legend n={8} d={1} />
          <CakeBoard n={8} d={1} p={32} moved={1} corner={false} plate={false} extra={extra} mod={mod}>
            {!done && (
              <GridTap
                at={{ r: 0, c: 7, rows: 8 }}
                label={T.ghostAria}
                guide
                onTap={() => {
                  k.cut();
                  countBoth();
                }}
              />
            )}
          </CakeBoard>
          <div className="square-neighbours-why">
            {done ? (
              <Card>
                <Txt line={T.reasonStrip} />
              </Card>
            ) : (
              <WhyChooser
                prompt={T.whyAsk}
                onPick={pick}
                reasons={[
                  { id: "strip", text: T.reasonStrip },
                  { id: "ate", text: T.reasonAte },
                  { id: "longer", text: T.reasonLonger },
                ]}
              />
            )}
          </div>
        </Stage>
      </Scene>
      <Actions compact>{done ? <NextButton onNext={onNext} /> : <ShortHint line={T.hintWhy} />}</Actions>
      <SquareNeighboursLook />
    </>
  );
}

/** The prediction: 5 x 5 into 4 x 6, then 10 x 10 into 9 x 11. She lays her tip on the plate first. */
function PredictStep({ onNext }: { onNext: () => void }) {
  const [round, setRound] = useState(1);
  return <PredictRound key={round} n={round === 1 ? 5 : 10} last={round === 2} onNextRound={() => setRound(2)} onNext={onNext} />;
}

function PredictRound({ n, last, onNextRound, onNext }: { n: number; last: boolean; onNextRound: () => void; onNext: () => void }) {
  const k = useKitty();
  const tips = useTips(4);
  const p = cakePitch(n, 1);
  const [phase, setPhase] = useState<"guess" | "move" | "feed" | "done">("guess");
  const g = tips.set ?? 0;
  const strips = useStrips(n, 1, p, () => {
    sfx.group();
    setPhase("feed");
    k.say(g === 1 ? T.resultHit(1, n, n - 1) : T.resultMiss(g, 1, n, n - 1));
    k.say(T.feedAgain, { queue: true });
  });
  useHelp(phase === "move" ? T.helpStrip : phase === "feed" ? T.helpFeed : phase === "done" ? T.helpNext : null);

  const setTip = () => {
    k.cut();
    const v = tips.commit();
    setPhase("move");
    k.say(T.guessSet(v));
  };
  const onPlace = (piece: string, spot: string): boolean | void => {
    const tip = tips.place(piece, spot);
    if (tip !== undefined) return tip;
    if (!piece.startsWith("strip-")) return;
    k.cut();
    if (spot === "row") return strips.place(Number(piece.slice(6)));
    if (spot === "plate") {
      k.say(T.stripToPlate);
      return false;
    }
  };
  const fed = () => {
    k.cut();
    sfx.chomp();
    if (!last) {
      // The 10 x 10 board replaces this one at once, with a full pile and an empty plate.
      onNextRound();
      k.say(T.predictBig);
      return;
    }
    setPhase("done");
    k.say(T.predictDone, { mood: "proud" });
  };

  const plateLayer =
    phase === "guess" ? (
      <>
        <PlateSpot onClick={tips.back} />
        <TipsOnPlate tips={tips} size={plateSize(1, p)} />
      </>
    ) : phase === "move" ? (
      <PlateSpot unmarked />
    ) : phase === "feed" ? (
      <Leftover size={p - 2} onArrive={fed} />
    ) : null;

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <Stage>
            <Legend n={n} d={1} />
            <CakeBoard
              n={n}
              d={1}
              moved={strips.moved}
              live={phase === "guess" ? "off" : phase === "move" ? "on" : null}
              row={phase === "move"}
              fly={strips.fly}
              corner={phase === "move"}
              plateLayer={plateLayer}
            />
            <TipPile tips={tips} />
            <TipRow tips={tips} />
            {phase === "guess" && (
              <Controls>
                <TipButton onSet={setTip} />
              </Controls>
            )}
          </Stage>
        </PickPlace>
      </Scene>
      <Actions compact>
        {phase === "done" ? (
          <NextButton onNext={onNext} />
        ) : (
          <ShortHint line={phase === "guess" ? T.hintGuess : phase === "move" ? T.hintStrip : T.hintFeed} guide={phase === "guess"} />
        )}
      </Actions>
      <SquareNeighboursLook />
    </>
  );
}

type BigPhase = "ready" | "watch" | "product" | "square" | "guess" | "ready2" | "reveal" | "done";

/**
 * The big ones: KI-tty moves the strip of 20 x 20; then 29 x 31 with her own square and leftover, and the
 * 30 x 30 move. Each move starts from her click on Los geht's, with the board already on screen: a Grid that
 * mounts with a flight fades its cells in instead of flying them.
 */
function BigStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [phase, setPhase] = useState<BigPhase>("ready");
  const [pick, setPick] = useState<number | null>(null);
  // The right answer's slot is drawn once per visit.
  const prodOpts = useMemo(() => productOptions(400, 1, randInt(0, 2)), []);
  const sqOpts = useMemo(() => squareOptions(30, 10, randInt(0, 2)), []);
  const tips = useTips(4);
  const g = tips.set ?? 0;
  const p20 = cakePitch(20, 1);
  const p30 = cakePitch(30, 1);
  const s20 = useStrips(20, 1, p20, () => {
    sfx.group();
    setPhase("product");
    k.say(T.bigWatched, { queue: true });
  });
  const s30 = useStrips(30, 1, p30, () => {
    sfx.group();
    setPhase("done");
    k.say(g === 1 ? T.big2Hit : T.big2Miss(g), { mood: "proud" });
  });
  const help =
    phase === "ready" || phase === "ready2"
      ? T.helpGo
      : phase === "product"
        ? HELP_PRODUCT
        : phase === "square"
          ? HELP_SQUARE
          : phase === "guess"
            ? T.helpGuess
            : phase === "done"
              ? T.helpNext
              : null;
  useHelp(help);

  // The Grid's flight runs KI-tty's watch (board locked, "Schau zu") until the last piece has landed.
  const show20 = () => {
    k.cut();
    setPhase("watch");
    s20.place(0);
  };
  const show30 = () => {
    k.cut();
    setPhase("reveal");
    s30.place(0);
  };

  const pickProduct = (v: number) => {
    k.cut();
    if (v !== 399) {
      setPick(v);
      k.say(missLine(v, { sq: 400, left: 1 }), { mood: "thinking" });
      return;
    }
    sfx.group();
    setPick(null);
    setPhase("square");
    k.say(T.bigProdRight, { mood: "happy" });
    k.say(T.big2Intro, { queue: true });
  };
  const pickSquare = (v: number) => {
    k.cut();
    if (v !== 30) {
      setPick(v);
      k.say(T.squareMid(29, 31), { mood: "thinking" });
      return;
    }
    setPick(null);
    setPhase("guess");
    k.say(T.big2Guess);
  };
  const setTip = () => {
    k.cut();
    tips.commit();
    setPhase("ready2");
    k.say(T.big2Show);
  };

  const first = phase === "ready" || phase === "watch";
  const big = phase === "ready2" || phase === "reveal" || phase === "done";
  const card = phase === "done" ? "29 × 31 = 900 − 1 = 899" : "29 × 31";
  return (
    <>
      <Scene>
        <PickPlace onPlace={(piece, spot) => tips.place(piece, spot)}>
          <Stage>
            {first ? (
              <Legend n={20} d={1} />
            ) : phase === "product" ? (
              <Top>
                {/* The square is given, as everywhere else: the subtraction stays hers. */}
                <MathCard key="sq20">20 × 20 = 400</MathCard>
                <MathCard key="prod20">19 × 21 = ?</MathCard>
              </Top>
            ) : (
              <Top>
                <MathCard key={card}>{card}</MathCard>
              </Top>
            )}
            {(first || phase === "product") && <CakeBoard n={20} d={1} p={p20} moved={s20.moved} fly={s20.fly} />}
            {phase === "guess" && (
              <HeadPlate>
                <PlateSpot onClick={tips.back} />
                <TipsOnPlate tips={tips} size={HEAD_PLATE_SIZE} />
              </HeadPlate>
            )}
            {big && (
              <CakeBoard
                n={30}
                d={1}
                p={p30}
                moved={s30.moved}
                fly={s30.fly}
                bars
                plateLayer={phase === "done" ? <PlatePieces d={1} size={plateSize(1, p30)} /> : null}
              />
            )}
            {(phase === "guess" || big) && <TipPile tips={tips} />}
            <TipRow tips={tips} />
            <Controls>
              {phase === "product" && <NumberChoices key="prod" options={prodOpts} onPick={pickProduct} picked={pick} label={T.lblProduct} />}
              {phase === "square" && <NumberChoices key="sq" options={sqOpts} onPick={pickSquare} picked={pick} text={T.sqText} label={T.lblSquare} size={48} />}
              {phase === "guess" && <TipButton onSet={setTip} />}
            </Controls>
          </Stage>
        </PickPlace>
      </Scene>
      <Actions compact>
        {phase === "done" ? (
          <NextButton onNext={onNext} />
        ) : phase === "ready" || phase === "ready2" ? (
          <>
            <BigButton tone="go" pop guide onClick={phase === "ready" ? show20 : show30}>
              <Txt line={KIT.start} /> ▶
            </BigButton>
            <ShortHint line={T.hintGo} />
          </>
        ) : phase === "product" ? (
          <ShortHint line={T.hintProduct} guide />
        ) : phase === "square" ? (
          <ShortHint line={T.hintSquare} guide />
        ) : phase === "guess" ? (
          <ShortHint line={T.hintGuess} guide />
        ) : null}
      </Actions>
      <SquareNeighboursLook />
    </>
  );
}
const HELP_PRODUCT = T.helpProduct(400, 20, 1);
const HELP_SQUARE = T.helpSquare(29, 31);

/** The idea and what it is good for: three sums, three examples from the family. */
function IdeaStep({ onPractise }: { onPractise: () => void }) {
  return (
    <>
      <Scene>
        <Stage>
          <div className="square-neighbours-idea">
            <MathCard delay={0}>4 × 6 = 5 × 5 − 1 = 24</MathCard>
            <MathCard delay={0.4}>7 × 9 = 8 × 8 − 1 = 63</MathCard>
            <MathCard delay={0.8}>19 × 21 = 20 × 20 − 1 = 399</MathCard>
          </div>
          <ExampleCards />
        </Stage>
      </Scene>
      <Actions compact>
        <PractiseButton guide onClick={onPractise} />
        <ShortHint line={T.hintIdea} />
      </Actions>
      <SquareNeighboursLook />
    </>
  );
}
