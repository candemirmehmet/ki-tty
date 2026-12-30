// The teaching steps of kitchen-scale (2 to 8). Each mounts fresh on every visit; its opening lines are said in the
// story's onEnter, so a step entered by a dot or a resume says them once.
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  Hint,
  JudgeButtons,
  MathCard,
  MoreExamples,
  NextButton,
  NumberChoices,
  Person,
  Piece,
  PractiseButton,
  SHOW_BEAT,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  celebrate,
  must,
  tiltOf,
  useCalmMotion,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { ButterSvg, CheeseSvg, CottonSackSvg, FlourHeapSvg, FlourSvg, ThingSvg, WeightSvg } from "./art.tsx";
import { THINGS, face, kiloOptions } from "./draws.ts";
import type { WeightId } from "./draws.ts";
import { usePour, useMoment } from "./shows.ts";
import { Still, Table } from "./Table.tsx";
import { THING_NAME, T } from "./text.ts";
import { Weigh } from "./Weigh.tsx";

export interface Nav {
  next(): void;
  goWhy(): void;
  goIdea(): void;
  goExamples(): void;
  goPractice(): void;
}

const FULL: readonly WeightId[] = ["w1000", "w500", "w200a", "w200b", "w100", "w50", "w20a", "w20b", "w10"];
const NO_KILO: readonly WeightId[] = FULL.filter((id) => id !== "w1000");
const KILO_LAY: readonly WeightId[] = ["w500", "w200a", "w200b", "w100", "w50", "w20a"];

function HintRow({ line, silent }: { line: Bi | null; silent?: boolean }) {
  return <div className="ks-hint-row">{line && <Hint line={line} silent={silent} />}</div>;
}

// ---- Step 2 heavy: the big popcorn bag and the small honey jar -------------------------------------------------

type HeavyId = "popcorn" | "honey";

export function HeavyStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [verdict, setVerdict] = useState<HeavyId | null>(null);
  const [placed, setPlaced] = useState<Partial<Record<HeavyId, "L" | "R">>>({});
  const done = placed.popcorn !== undefined && placed.honey !== undefined;
  useHelp(verdict === null ? T.heavy.help : done ? T.next : T.heavy.checkHelp);

  const grams = (side: "L" | "R") => (["popcorn", "honey"] as const).reduce((s, t) => s + (placed[t] === side ? THINGS[t].g : 0), 0);
  const tilt = tiltOf(grams("L"), grams("R"));

  const pick = (id: HeavyId) => {
    k.cut();
    setVerdict(id);
    k.say(T.heavy.check);
  };
  const place = (piece: string, spot: string): boolean | void => {
    if (verdict === null || done) return;
    const thing = piece.slice(2) as HeavyId;
    const side = spot === "pan-L" ? "L" : spot === "pan-R" ? "R" : null;
    if (!side || placed[thing]) return;
    k.cut();
    const other: HeavyId = thing === "popcorn" ? "honey" : "popcorn";
    if (placed[other] === side) {
      k.say(T.heavy.other, { mood: "thinking" });
      return false;
    }
    const next = { ...placed, [thing]: side };
    setPlaced(next);
    if (next.popcorn && next.honey) {
      // She said the honey against KI-tty's "the popcorn": she caught KI-tty's mistake, the tumble (B18).
      if (verdict === "honey") k.react("tumble", { item: <WeightSvg g={100} size={44} /> });
      else celebrate(k, "step");
      k.say(T.heavy.down, { mood: "confused" });
      k.say(T.heavy.learn, { queue: true });
      k.say(verdict === "honey" ? T.praise : T.heavy.both, { queue: true });
    }
    return true;
  };
  const inPan = (side: "L" | "R") =>
    (["popcorn", "honey"] as const)
      .filter((t) => placed[t] === side)
      .map((t) => (
        <Still key={t} label={THING_NAME[t]}>
          <ThingSvg thing={t} />
        </Still>
      ));
  const open = verdict !== null && !done;
  return (
    <>
      <Scene>
        <div className="ks-wrap">
          <Table
            onPlace={place}
            tilt={tilt}
            left={inPan("L")}
            right={inPan("R")}
            leftSpot={open ? { accepts: placed.popcorn !== "L" && placed.honey !== "L" } : null}
            rightSpot={open ? { accepts: placed.popcorn !== "R" && placed.honey !== "R" } : null}
            side={
              <div className="ks-shelf">
                {(["popcorn", "honey"] as const).map((t) =>
                  placed[t] ? null : (
                    <Piece key={t} id={`t-${t}`} label={THING_NAME[t]} disabled={verdict === null} guide={t === "popcorn"}>
                      <ThingSvg thing={t} />
                    </Piece>
                  ),
                )}
              </div>
            }
          />
          <HintRow line={verdict === null ? T.heavy.hint : done ? null : T.heavy.checkHint} />
        </div>
      </Scene>
      <Actions compact>
        {verdict === null && (
          <JudgeButtons
            size="compact"
            choices={[
              { id: "popcorn", line: T.heavy.popcorn },
              { id: "honey", line: T.heavy.honey },
            ]}
            onPick={pick}
          />
        )}
        {done && <NextButton onClick={nav.next} />}
      </Actions>
    </>
  );
}

// ---- Steps 3 and 4: grams, and the kilo ---------------------------------------------------------------------

export function GramStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [pan, setPan] = useState<readonly WeightId[]>([]);
  const [done, setDone] = useState(false);
  useHelp(done ? T.next : T.common.help);
  const onDone = (p: readonly WeightId[]) => {
    setDone(true);
    celebrate(k, "step");
    const g = p.map((id) => id).sort().join(",");
    k.say(T.gram.level, { mood: "happy" });
    k.say(g === "w200a,w50" || g === "w200b,w50" ? T.gram.waysA : T.gram.waysB, { queue: true });
  };
  return (
    <>
      <Scene>
        <div className="ks-wrap">
          <Weigh
            set={NO_KILO}
            pan={pan}
            setPan={setPan}
            leftGrams={250}
            mode="level"
            left={
              <Still label={T.L.butter}>
                <ButterSvg />
              </Still>
            }
            zettel="show"
            zettelLit={done}
            zettelLine
            done={done}
            onDone={onDone}
            guide="w200a"
            layout="ks-gram"
          />
          <HintRow line={done ? null : T.common.hint} />
        </div>
      </Scene>
      <Actions compact>{done && <NextButton onClick={nav.next} />}</Actions>
    </>
  );
}

const KILO_WRONG: Readonly<Record<number, Bi>> = { 100: T.kilo.g100, 200: T.kilo.g200, 500: T.kilo.g500, 2000: T.kilo.g2000, 5000: T.kilo.g5000 };

export function KiloStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [pan, setPan] = useState<readonly WeightId[]>([]);
  const [phase, setPhase] = useState<"lay" | "ask" | "right">("lay");
  const [options] = useState(() => kiloOptions());
  // Her last wrong pick keeps a neutral mark until her next pick (B11).
  const [picked, setPicked] = useState<number | null>(null);
  const probe = useMoment<number>();
  useHelp(phase === "lay" ? T.common.help : phase === "ask" ? T.kilo.askHelp : T.next);

  const onDone = () => {
    setPhase("ask");
    k.say(T.kilo.level, { mood: "happy" });
    k.say(T.kilo.ask, { queue: true, mood: "thinking" });
  };
  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === 1000) {
      setPhase("right");
      setPan(["w1000"]);
      celebrate(k, "task");
      k.say(T.kilo.right, { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    probe.show(n);
    k.say(must(KILO_WRONG[n], "kilo wrong line"));
    k.say(T.again, { queue: true });
  };
  return (
    <>
      <Scene>
        <div className="ks-wrap">
          <Weigh
            set={phase === "right" ? [...KILO_LAY, "w1000"] : KILO_LAY}
            pan={pan}
            setPan={setPan}
            leftGrams={1000}
            mode="level"
            left={
              <Still label={T.L.flour}>
                <FlourSvg />
              </Still>
            }
            zettel="show"
            zettelLit={phase !== "lay"}
            zettelExtra={phase === "right" ? "= 1 kg" : undefined}
            zettelLine
            done={phase !== "lay"}
            onDone={onDone}
            guide="w500"
            show={probe.value !== null ? { right: <WeightSvg g={probe.value} />, tilt: tiltOf(1000, probe.value), grams: probe.value } : null}
            layout="ks-kilo"
          />
          <HintRow line={phase === "lay" ? T.common.hint : phase === "ask" ? T.kilo.askHint : null} />
        </div>
      </Scene>
      <Actions>
        {phase === "ask" && (
          <NumberChoices options={options} onPick={pick} picked={picked} text={face} label={T.L.choices} pic={(n) => <WeightSvg g={n} size={40} bare />} />
        )}
        {phase === "right" && <NextButton onClick={nav.next} />}
      </Actions>
    </>
  );
}

// ---- Step 5 claim: a kilo of iron, a kilo of cotton wool --------------------------------------------------------

type ClaimId = "iron" | "cotton" | "same";

const iron = (
  <Still label={T.L.kiloWeight}>
    <WeightSvg g={1000} />
  </Still>
);

export function ClaimStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [verdict, setVerdict] = useState<ClaimId | null>(null);
  const [placed, setPlaced] = useState(false);
  useHelp(verdict === null ? T.claim.help : placed ? null : T.claim.checkHint);

  const pick = (id: ClaimId) => {
    k.cut();
    setVerdict(id);
    k.say(T.claim.check);
  };
  const place = (piece: string, spot: string): boolean | void => {
    if (verdict === null || placed || piece !== "sack") return;
    k.cut();
    if (spot === "pan-L") {
      k.say(T.claim.toRight, { mood: "thinking" });
      return false;
    }
    if (spot !== "pan-R") return;
    setPlaced(true);
    // "Gleich schwer" against KI-tty's "the iron": she caught KI-tty's mistake, the tumble (B18).
    if (verdict === "same") k.react("tumble", { item: <WeightSvg g={1000} size={44} /> });
    else celebrate(k, "step");
    const toWhy = () => k.later(SHOW_BEAT.long, nav.goWhy);
    k.say(T.claim.level, { mood: "confused", then: verdict === "same" ? () => k.say(T.praise, { then: toWhy }) : toWhy });
    return true;
  };
  return (
    <>
      <Scene>
        <div className="ks-wrap">
          <Table
            onPlace={place}
            tilt={placed ? 0 : 1}
            left={iron}
            right={
              placed ? (
                <Still label={T.L.sack}>
                  <CottonSackSvg />
                </Still>
              ) : null
            }
            leftSpot={verdict !== null && !placed ? { accepts: true, unmarked: true } : null}
            rightSpot={verdict !== null && !placed ? { accepts: true } : null}
            side={
              <div className="ks-shelf">
                <div className="ks-card">
                  <Txt line={T.claim.card} />
                </div>
                {!placed && (
                  <Piece id="sack" label={T.L.sack} disabled={verdict === null}>
                    <CottonSackSvg />
                  </Piece>
                )}
              </div>
            }
          />
          <HintRow line={verdict === null ? T.claim.hint : placed ? null : T.claim.checkHint} />
        </div>
      </Scene>
      <Actions compact>
        {verdict === null && (
          <div className="ks-claim">
            <JudgeButtons
              size="compact"
              choices={[
                { id: "iron", line: T.claim.iron },
                { id: "cotton", line: T.claim.cotton },
                { id: "same", line: T.claim.same },
              ]}
              onPick={pick}
            />
          </div>
        )}
        {placed && <NextButton onClick={nav.goWhy} />}
      </Actions>
    </>
  );
}

// ---- Step 6 why --------------------------------------------------------------------------------------------------

export function WhyStep({ nav }: { nav: Nav }) {
  const k = useKitty();
  const dip = useMoment<true>(700);
  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      celebrate(k, "task");
      k.say(T.why.right, { mood: "happy", then: nav.goIdea });
      return;
    }
    k.react("wrongPick");
    dip.show(true);
    k.say(id === "b" ? T.why.gentleB : T.why.gentleC);
  };
  return (
    <>
      <Scene>
        <div className="ks-wrap">
          <Table
            onPlace={() => undefined}
            tilt={dip.value && !k.calm ? 1 : 0}
            load={120}
            left={iron}
            right={
              <Still label={T.L.sack}>
                <CottonSackSvg />
              </Still>
            }
            sign={
              // Calm mode: the beam stays still, the sign lights with the kit's still glow instead (A5).
              <div className={`ks-sign${dip.value && k.calm ? " pl-glow" : ""}`} data-pulse={(dip.value && k.calm) || undefined}>
                <Txt line={T.why.sign} />
              </div>
            }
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

// ---- Step 7 idea -------------------------------------------------------------------------------------------------

export function IdeaStep({ nav }: { nav: Nav }) {
  return (
    <>
      <Scene>
        <div className="ks-wrap">
          <div className="ks-idea">
            <Person who="babaanne" size={90} />
            <div className="ks-cards">
              <MathCard>1 kg = 1000 g</MathCard>
              <MathCard delay={0.3}>500 g + 500 g = 1 kg</MathCard>
              <MathCard delay={0.6}>250 g + 250 g + 250 g + 250 g = 1 kg</MathCard>
              <div className="ks-idea-pic" aria-hidden="true">
                <ThingSvg thing="popcorn" small />
                <ThingSvg thing="honey" small />
              </div>
            </div>
          </div>
          <HintRow line={T.idea.hint} silent />
        </div>
      </Scene>
      <Actions>
        <MoreExamples line={T.idea.more} onClick={nav.goExamples} guide />
        <PractiseButton onClick={nav.goPractice} />
      </Actions>
    </>
  );
}

// ---- Step 8 examples ----------------------------------------------------------------------------------------------

export function ExampleOne({ nav, onMore }: { nav: Nav; onMore: () => void }) {
  const k = useKitty();
  const [pan, setPan] = useState<readonly WeightId[]>([]);
  const [done, setDone] = useState(false);
  useHelp(done ? T.ex.done : T.common.help);
  const onDone = () => {
    setDone(true);
    celebrate(k, "step");
    k.say(T.ex.ex1Right, { mood: "happy" });
    k.say(T.ex.done, { queue: true });
  };
  return (
    <>
      <Scene>
        <div className="ks-wrap">
          <Weigh
            set={FULL}
            pan={pan}
            setPan={setPan}
            leftGrams={500}
            mode="level"
            left={
              <Still label={T.L.cheese}>
                <CheeseSvg />
              </Still>
            }
            zettel="show"
            zettelLit={done}
            done={done}
            onDone={onDone}
            round="ex1"
            layout="ks-ex1"
          />
          <HintRow line={done ? null : T.common.hint} />
        </div>
      </Scene>
      <Actions>
        {done && <MoreExamples line={T.idea.more} onClick={onMore} guide />}
        <PractiseButton onClick={nav.goPractice} />
      </Actions>
    </>
  );
}

/** The recipe card at the top of the side column. */
export function RecipeCard({ grams: g, text }: { grams: number; text: string }) {
  const { t } = useKitty();
  return (
    <div className="ks-card" role="img" aria-label={t(T.recipe(g))}>
      <Txt line={T.recipeCard(text)} />
    </div>
  );
}

/** Lay `target` grams with the fewest weights, then Oma pours flour until level. Example 2 and the steep round. */
export function FewestBoard({
  target,
  label,
  pan,
  setPan,
  onDone,
  round,
  layout,
  data,
}: {
  data?: Readonly<Record<string, string | number>>;
  target: number;
  label: string;
  pan: readonly WeightId[];
  setPan: (p: readonly WeightId[]) => void;
  onDone: () => void;
  round?: string;
  layout: string;
}) {
  const pour = usePour();
  const calmed = useCalmMotion();
  const [done, setDone] = useState(false);
  const heap = pour.state !== "idle";
  return (
    <Weigh
      set={FULL}
      pan={pan}
      setPan={setPan}
      leftGrams={pour.state === "poured" ? target : 0}
      target={target}
      mode="fewest"
      left={
        heap ? (
          <motion.span className="ks-still" aria-hidden="true" style={{ transformOrigin: "bottom center" }} initial={{ scaleY: 0.1 }} animate={{ scaleY: 1 }} transition={calmed({ duration: 2.4 })}>
            <FlourHeapSvg />
          </motion.span>
        ) : null
      }
      sideTop={<RecipeCard grams={target} text={label} />}
      sideBottom={
        <Still label={T.L.flourBag}>
          <FlourSvg label="" />
        </Still>
      }
      zettel="show"
      zettelLit={done}
      done={done}
      onDone={() => {
        setDone(true);
        pour.start();
        onDone();
      }}
      round={round}
      data={{ ...data, target, pour: pour.state }}
      layout={layout}
    />
  );
}

export function ExampleTwo({ nav }: { nav: Nav }) {
  const k = useKitty();
  const [pan, setPan] = useState<readonly WeightId[]>([]);
  const [done, setDone] = useState(false);
  useHelp(done ? T.ex.doneLast : T.common.help);
  return (
    <>
      <Scene>
        <div className="ks-wrap">
          <FewestBoard
            target={750}
            label="750 g"
            pan={pan}
            setPan={setPan}
            round="ex2"
            layout="ks-ex2"
            onDone={() => {
              setDone(true);
              celebrate(k, "step");
              k.say(T.ex.ex2Right, { mood: "happy" });
              k.say(T.ex.pour, { queue: true });
              k.say(T.ex.doneLast, { queue: true });
            }}
          />
          <HintRow line={done ? null : T.ex.ex2Hint} />
        </div>
      </Scene>
      <Actions>
        <PractiseButton onClick={nav.goPractice} guide={done} />
      </Actions>
    </>
  );
}

/** The intro: title card with the scale and the open box of weights. Its lines are said here, once per mount. */
export function IntroStep({ nav, pics }: { nav: Nav; pics: ReactNode }) {
  const k = useKitty();
  const said = useRef(false);
  useHelp(T.intro.help);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    k.say(T.intro.intro, { mood: "curious" });
    k.say(T.intro.wonder, { queue: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the intro's lines, once per mount
  return (
    <>
      <Scene>
        <TitleCard title={T.title}>{pics}</TitleCard>
      </Scene>
      <Actions>
        <StartButton onClick={nav.next} />
      </Actions>
    </>
  );
}
