import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BigButton,
  Hint,
  KIT,
  MathCard,
  Person,
  PickPlace,
  Piece,
  PracticeBar,
  Scene,
  Spot,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  shuffle,
  useCounting,
  useKitty,
  usePractice,
} from "../../kit/index.ts";
import type { Counting, PracticeSpec } from "../../kit/index.ts";
import { GuetzliSvg, JarSvg, MagnifierSvg } from "./art.tsx";
import { ExampleIcon, PatternExample } from "./Examples.tsx";
import type { ExampleId } from "./Examples.tsx";
import { LOOK, PatternRound } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "b2" | "b3" | "predict" | "b4" | "checked" | "why" | "square" | "kitty" | "kittyAsk" | "fixed" | "done";

const BUILD: Partial<Record<Step, number>> = { b2: 2, b3: 3, b4: 4 };
const RING_BG = ["#fff1c9", "#d9f2ee", "#ffe0dc", "#e4e6fb", "#e9f6d8"] as const;
const CELL = 24;

// s = figure 1, d = what each figure adds. Steep skips ahead to figure 10, where s = d would make
// "10 times the jump" come out right by accident.
const PRACTICE: PracticeSpec<"s" | "d"> = {
  normal: { s: [1, 5], d: [2, 4] },
  steep: { s: [2, 9], d: [3, 7] },
  where: (n, band) => band === "normal" || n.s !== n.d,
};

interface Cell {
  readonly r: number;
  readonly c: number;
  readonly ring: number;
  readonly iRing: number;
}

/** Cells of an n by n square in building order: ring k is the L that turns (k-1)² into k². */
function cellsOf(n: number): Cell[] {
  const out: Cell[] = [];
  for (let k = 1; k <= n; k++) {
    let i = 0;
    for (let c = 0; c < k; c++) out.push({ r: k - 1, c, ring: k, iRing: i++ });
    for (let r = k - 2; r >= 0; r--) out.push({ r, c: k - 1, ring: k, iRing: i++ });
  }
  return out;
}

function Tray({ n, filled, building, count }: { n: number; filled: number; building: boolean; count: Counting }) {
  const { calm } = useKitty();
  const cells = cellsOf(n);
  return (
    <div className="pa-grid" style={{ gridTemplateColumns: `repeat(${n}, ${CELL}px)`, gridTemplateRows: `repeat(${n}, ${CELL}px)` }}>
      {cells.map((cell, i) => {
        const style = { gridRow: n - cell.r, gridColumn: cell.c + 1 };
        if (i >= filled) return <span key={i} className="pa-ghost" data-show={building} style={style} />;
        const ringBadge = count.shown(`ring${cell.ring}`) > cell.iRing ? cell.iRing + 1 : null;
        const figBadge = count.shown(`fig${n}`) > i ? i + 1 : null;
        const badge = ringBadge ?? figBadge;
        return (
          <motion.span
            key={i}
            className="pa-cell"
            style={{ ...style, background: RING_BG[(cell.ring - 1) % RING_BG.length] }}
            initial={calm ? { opacity: 0 } : { scale: 0 }}
            animate={calm ? { opacity: 1 } : { scale: 1 }}
          >
            <GuetzliSvg size={CELL - 2} />
            {badge !== null && <span className="pa-badge">{badge}</span>}
          </motion.span>
        );
      })}
    </div>
  );
}

function Mystery({ label }: { label: ReactNode }) {
  return <div className="pa-mystery">{label}</div>;
}

function Jumps({ jumps }: { jumps: readonly (number | string)[] }) {
  const { calm } = useKitty();
  return (
    <div className="pa-jumps">
      <MagnifierSvg size={34} />
      {jumps.map((j, i) => (
        <motion.span
          key={i}
          className="pa-jump"
          initial={calm ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: calm ? 0 : i * 0.25 }}
        >
          +{j}
        </motion.span>
      ))}
    </div>
  );
}

export function PatternStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [step, setStep] = useState<Step>("intro");
  const [filled, setFilled] = useState<Readonly<Record<number, number>>>({ 1: 1, 2: 1, 3: 4, 4: 9, 5: 16 });
  const [guess, setGuess] = useState<number | null>(null);
  const [lupe, setLupe] = useState(0);
  const [choices] = useState(() => shuffle([14, 16, 18]));
  const [jumpChoices] = useState(() => shuffle([7, 9]));
  const [example, setExample] = useState<ExampleId | null>(null);
  const [lastEx, setLastEx] = useState<ExampleId | null>(null);
  const nextEx: ExampleId = lastEx === "stairs" ? "pond" : "stairs";

  useEffect(() => {
    k.say(T.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    sfx.meow();
    setStep("b2");
    k.say(T.scene1);
  };

  const finish = (n: number) => {
    if (n === 2) {
      setStep("b3");
      k.say(T.built2, { mood: "happy" });
    } else if (n === 3) {
      setStep("predict");
      k.say(T.predictQ, { mood: "thinking" });
    } else if (n === 4) {
      setStep("checked");
      if (guess === 16) {
        k.react("cheer");
        k.say(T.checkRight, { mood: "proud" });
      } else if (guess === 14) {
        k.setMood("confused");
        k.say(T.check14);
        setLupe(1);
        count.run("ring4", 7, { speak: true });
      } else {
        k.setMood("confused");
        k.say(T.check18);
        count.run("fig4", 16);
      }
    }
  };

  const place = (_piece: string, spot: string) => {
    const n = BUILD[step];
    if (!n || spot !== `tray${n}`) return;
    const have = filled[n] ?? 0;
    if (have >= n * n) return;
    sfx.pop();
    setFilled((f) => ({ ...f, [n]: have + 1 }));
    if (have + 1 === n * n) {
      k.react("hop");
      k.later(700, () => finish(n));
    }
  };

  const pickGuess = (n: number) => {
    setGuess(n);
    setStep("b4");
    k.react("search");
    k.say(T.predicted(n), { mood: "curious" });
  };

  const lookLupe = () => {
    const next = lupe + 1;
    setLupe(next);
    k.react("search");
    k.say(next % 2 === 1 ? T.hint1 : T.hint2, { mood: "thinking" });
    if (next % 2 === 1) count.run("ring2", 3, { step: 400, then: () => count.run("ring3", 5, { step: 400 }) });
  };

  const toWhy = () => {
    count.clear();
    setStep("why");
    k.say(T.whyQ, { mood: "thinking" });
  };

  const why = (id: string) => {
    if (id === "a") {
      count.clear();
      k.react("cheer");
      setStep("square");
      k.say(T.right, { mood: "happy" });
      return;
    }
    k.setMood("confused");
    k.react("squash");
    if (id === "b") {
      k.say(T.gentleB);
      setLupe(1);
      count.run("ring2", 3, { step: 450, then: () => count.run("ring3", 5, { step: 450, then: () => count.run("ring4", 7, { step: 450 }) }) });
    } else {
      k.say(T.gentleC);
      count.run("fig3", 9);
    }
    k.later(3200, () => k.setMood("curious"));
  };

  const toKitty = () => {
    setStep("kitty");
    k.react("dance");
    k.say(T.kittyWrong, { mood: "proud" });
  };

  const answerKitty = (agree: boolean) => {
    if (agree) {
      k.setMood("confused");
      setLupe(1);
      k.say(T.kittyYes);
      count.run("ring2", 3, { step: 400, then: () => count.run("ring3", 5, { step: 400, then: () => count.run("ring4", 7, { step: 400 }) }) });
      return;
    }
    count.clear();
    setStep("kittyAsk");
    k.say(T.kittyAsk, { mood: "thinking" });
  };

  const pickJump = (j: number) => {
    if (j === 7) {
      k.setMood("confused");
      k.react("squash");
      k.say(T.jump7);
      count.run("ring2", 3, { step: 400, then: () => count.run("ring3", 5, { step: 400, then: () => count.run("ring4", 7, { step: 400 }) }) });
      return;
    }
    count.clear();
    setStep("fixed");
    k.react("cheer");
    k.say(T.jump9, { mood: "happy" });
    if (k.calm) setFilled((f) => ({ ...f, 5: 25 }));
    else
      for (let i = 1; i <= 9; i++)
        k.later(i * 220, () => {
          sfx.pop();
          setFilled((f) => ({ ...f, 5: 16 + i }));
        });
    k.later(k.calm ? 300 : 2400, () => count.run("ring5", 9));
  };

  const toDone = () => {
    count.clear();
    setStep("done");
    k.setHat(<MagnifierSvg size={44} />);
    k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy" }) });
  };

  const openExample = () => {
    count.clear();
    setLastEx(nextEx);
    setExample(nextEx);
  };

  const toPractice = () => {
    setExample(null);
    practice.next();
  };

  const moreButton = (
    <BigButton tone="sun" onClick={openExample}>
      <ExampleIcon id={nextEx} /> <Txt line={T.moreExample} />
    </BigButton>
  );

  if (example) return <PatternExample key={example} id={example} onMore={openExample} onPractice={toPractice} />;

  if (practice.nums) {
    return (
      <>
        <PatternRound key={practice.round} s={practice.nums.s} d={practice.nums.d} steep={practice.band === "steep"} round={practice.round} />
        <Actions>
          <div className="pa-choices">
            {moreButton}
            <PracticeBar practice={practice} />
          </div>
        </Actions>
      </>
    );
  }

  const building = BUILD[step];
  const shownTrays = step === "b2" ? 2 : step === "b3" || step === "predict" ? 3 : step === "fixed" || step === "done" ? 5 : 4;
  const mystery = step === "predict" ? "?" : step === "kitty" || step === "kittyAsk" ? "23 ?" : null;
  const jumps: (number | string)[] =
    step === "kitty" ? [3, 5, 7, "7 ?"] : step === "kittyAsk" ? [3, 5, 7, "?"] : step === "fixed" || step === "done" ? [3, 5, 7, 9] : step === "predict" ? [3, 5] : [3, 5, 7];
  const showJumps = (lupe > 0 && step !== "b4") || step === "kitty" || step === "kittyAsk" || step === "fixed" || step === "done";

  return (
    <>
      <Scene>
        {step === "intro" ? (
          <TitleCard title={T.title}>
            <MagnifierSvg size={72} />
            <GuetzliSvg size={56} />
            <GuetzliSvg size={56} />
          </TitleCard>
        ) : (
          <PickPlace onPlace={place}>
            <div className="pa-stage">
              <div className="pa-source">
                <Person who="babaanne" size={60} />
                <Piece id="guetzli" label={T.jar} disabled={!building} wiggle={!!building} className="pa-jar">
                  <JarSvg size={76} />
                </Piece>
              </div>
              <div className="pa-row">
                {Array.from({ length: shownTrays }, (_, i) => i + 1).map((n) => {
                  const have = filled[n] ?? 0;
                  const tray = <Tray n={n} filled={have} building={building === n} count={count} />;
                  return (
                    <div key={n} className="pa-fig">
                      {building === n ? (
                        <Spot id={`tray${n}`} label={T.tray(n, have)} accepts className="pa-tray pa-tray-active">
                          {tray}
                        </Spot>
                      ) : (
                        <div className="pa-tray">{tray}</div>
                      )}
                      <span className="pa-num" data-done={have === n * n}>
                        {have === n * n ? have : "..."}
                      </span>
                    </div>
                  );
                })}
                {mystery && (
                  <div className="pa-fig">
                    <Mystery label={mystery} />
                    <span className="pa-num">?</span>
                  </div>
                )}
              </div>
            </div>
            {showJumps && <Jumps jumps={jumps} />}
            {step === "square" && (
              <div className="pa-equations">
                <MathCard delay={0.1}>1 × 1 = 1</MathCard>
                <MathCard delay={0.3}>2 × 2 = 4</MathCard>
                <MathCard delay={0.5}>3 × 3 = 9</MathCard>
                <MathCard delay={0.7}>4 × 4 = 16</MathCard>
              </div>
            )}
            {step === "done" && (
              <div className="pa-equations">
                <MathCard delay={0.2}>1, 4, 9, 16, 25</MathCard>
                <span className="pa-tool">
                  <MagnifierSvg size={40} /> <Txt line={T.repeats} />
                </span>
              </div>
            )}
          </PickPlace>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {building && <Hint line={T.doBuild} />}
        {step === "predict" && (
          <div className="pa-choices">
            {choices.map((n) => (
              <BigButton key={n} tone="plain" onClick={() => pickGuess(n)}>
                {n}
              </BigButton>
            ))}
            <BigButton tone="sun" onClick={lookLupe}>
              <MagnifierSvg size={28} /> <Txt line={T.lupe} />
            </BigButton>
          </div>
        )}
        {(step === "checked" || step === "square" || step === "fixed") && (
          <BigButton onClick={step === "checked" ? toWhy : step === "square" ? toKitty : toDone}>{k.t(KIT.next)} ▶</BigButton>
        )}
        {step === "why" && (
          <WhyChooser
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
          />
        )}
        {step === "kitty" && (
          <div className="pa-choices">
            <BigButton tone="same" onClick={() => answerKitty(true)}>
              <Txt line={T.yes} />
            </BigButton>
            <BigButton tone="diff" onClick={() => answerKitty(false)}>
              <Txt line={T.no} />
            </BigButton>
          </div>
        )}
        {step === "kittyAsk" && (
          <div className="pa-choices">
            {jumpChoices.map((j) => (
              <BigButton key={j} tone="plain" onClick={() => pickJump(j)}>
                +{j}
              </BigButton>
            ))}
          </div>
        )}
        {step === "done" && (
          <div className="pa-choices">
            {moreButton}
            <PracticeBar practice={practice} />
          </div>
        )}
      </Actions>
      <style href="ki-tty-pattern" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
