import { motion } from "motion/react";
import { useRef, useState } from "react";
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
  useSteps,
} from "../../kit/index.ts";
import type { Counting, PracticeSpec, StepDef } from "../../kit/index.ts";
import { GuetzliSvg, JarSvg, MagnifierSvg } from "./art.tsx";
import { ExampleIcon, PatternExample } from "./Examples.tsx";
import type { ExampleId } from "./Examples.tsx";
import { LOOK, PatternRound } from "./Round.tsx";
import { T } from "./text.ts";

// The step bar's steps. A step can hold several screens of the story's own flow (Phase below).
type Step = "intro" | "b2" | "b3" | "predict" | "why" | "kitty" | "idea" | "examples" | "practice";
type Phase = "intro" | "b2" | "b3" | "predict" | "b4" | "checked" | "why" | "square" | "kitty" | "kittyAsk" | "fixed" | "done";

// In story order: the title, the parts of the scene (tray 2, tray 3), the decision (guess, then build tray 4),
// the why, KI-tty wrong on purpose (tray 5), the idea, the extra examples, practice.
// Steps without a line speak from onEnter or from their own screen (the example, the round).
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious" },
  { id: "b2", line: T.scene1 },
  { id: "b3", line: T.built2, mood: "happy" },
  { id: "predict", line: T.predictQ, mood: "thinking" },
  { id: "why", line: T.whyQ, mood: "thinking" },
  { id: "kitty", line: T.kittyWrong, mood: "proud" },
  { id: "idea", mood: "proud" },
  { id: "examples" },
  { id: "practice" },
];

const BUILD: Partial<Record<Phase, number>> = { b2: 2, b3: 3, b4: 4 };
const RING_BG = ["#fff1c9", "#d9f2ee", "#ffe0dc", "#e4e6fb", "#e9f6d8"] as const;
const CELL = 24;
const EXAMPLE_ORDER: readonly ExampleId[] = ["stairs", "pond"];

// What the trays hold when a step starts, as if every step before it were done.
const START: Readonly<Record<number, number>> = { 1: 1, 2: 1, 3: 4, 4: 9, 5: 16 };
const FILLED: Readonly<Record<Step, Readonly<Record<number, number>>>> = {
  intro: START,
  b2: START,
  b3: { ...START, 2: 4 },
  predict: { ...START, 2: 4, 3: 9 },
  why: { ...START, 2: 4, 3: 9, 4: 16 },
  kitty: { ...START, 2: 4, 3: 9, 4: 16 },
  idea: { 1: 1, 2: 4, 3: 9, 4: 16, 5: 25 },
  examples: START,
  practice: START,
};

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
  const [phase, setPhase] = useState<Phase>("intro");
  const [filled, setFilled] = useState<Readonly<Record<number, number>>>(START);
  const [guess, setGuess] = useState<number | null>(null);
  const [lupe, setLupe] = useState(0);
  const [choices] = useState(() => shuffle([14, 16, 18]));
  const [jumpChoices] = useState(() => shuffle([7, 9]));
  const [exIndex, setExIndex] = useState(0);
  // Back from practice lands on the example she came from; any other way in starts with the first one.
  const keepExample = useRef(false);

  const sayIdea = () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy" }) });

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      count.clear();
      k.setHat(id === "idea" ? <MagnifierSvg size={44} /> : null);
      setFilled(FILLED[id]);
      setGuess(null);
      setLupe(0);
      setPhase(id === "idea" || id === "examples" || id === "practice" ? "done" : id);
      if (id === "kitty") k.react("dance");
      if (id === "idea") sayIdea();
      if (id === "examples" && !keepExample.current) setExIndex(0);
      keepExample.current = false;
      if (id === "practice") practice.next();
    },
  });

  // The story's own flow moves to the next step of the bar: a page sound, no reset.
  const advance = (id: Step, p: Phase) => {
    sfx.page();
    s.to(id);
    setPhase(p);
  };

  // Counts the rings one after another, each number spoken.
  const countRings = (keys: readonly [string, number][]) => {
    const run = (i: number) => {
      const [key, n] = keys[i];
      count.run(key, n, { speak: true, step: 450, then: i + 1 < keys.length ? () => run(i + 1) : undefined });
    };
    run(0);
  };

  const start = () => {
    s.go("b2");
    sfx.meow();
  };

  const finish = (n: number) => {
    if (n === 2) {
      advance("b3", "b3");
      k.say(T.built2, { mood: "happy" });
    } else if (n === 3) {
      advance("predict", "predict");
      k.say(T.predictQ, { mood: "thinking" });
    } else if (n === 4) {
      setPhase("checked");
      if (guess === 16) {
        k.react("cheer");
        k.say(T.checkRight, { mood: "proud" });
      } else if (guess === 14) {
        sfx.lookAgain();
        k.setMood("confused");
        k.say(T.check14);
        setLupe(1);
        count.run("ring4", 7, { speak: true });
      } else {
        sfx.lookAgain();
        k.setMood("confused");
        k.say(T.check18);
        count.run("fig4", 16, { speak: true });
      }
    }
  };

  const place = (_piece: string, spot: string): boolean | void => {
    const n = BUILD[phase];
    if (!n || spot !== `tray${n}`) return;
    const have = filled[n] ?? 0;
    if (have >= n * n) return;
    setFilled((f) => ({ ...f, [n]: have + 1 }));
    if (have + 1 === n * n) {
      sfx.group();
      k.react("hop");
      k.later(700, () => finish(n));
    }
    return true;
  };

  const pickGuess = (n: number) => {
    setGuess(n);
    setPhase("b4");
    k.react("search");
    k.say(T.predicted(n), { mood: "curious" });
  };

  const lookLupe = () => {
    const next = lupe + 1;
    setLupe(next);
    k.react("search");
    k.say(next % 2 === 1 ? T.hint1 : T.hint2, { mood: "thinking" });
    if (next % 2 === 1) countRings([["ring2", 3], ["ring3", 5]]);
  };

  const toWhy = () => {
    count.clear();
    advance("why", "why");
    k.say(T.whyQ, { mood: "thinking" });
  };

  const why = (id: string) => {
    if (id === "a") {
      count.clear();
      k.react("cheer");
      setPhase("square");
      k.say(T.right, { mood: "happy" });
      return;
    }
    sfx.lookAgain();
    k.setMood("confused");
    k.react("squash");
    if (id === "b") {
      k.say(T.gentleB);
      setLupe(1);
      countRings([["ring2", 3], ["ring3", 5], ["ring4", 7]]);
    } else {
      k.say(T.gentleC);
      count.run("fig3", 9, { speak: true });
    }
    k.later(3200, () => k.setMood("curious"));
  };

  const toKitty = () => {
    count.clear();
    advance("kitty", "kitty");
    k.react("dance");
    k.say(T.kittyWrong, { mood: "proud" });
  };

  const answerKitty = (agree: boolean) => {
    if (agree) {
      sfx.lookAgain();
      k.setMood("confused");
      setLupe(1);
      k.say(T.kittyYes);
      countRings([["ring2", 3], ["ring3", 5], ["ring4", 7]]);
      return;
    }
    count.clear();
    sfx.page();
    setPhase("kittyAsk");
    k.say(T.kittyAsk, { mood: "thinking" });
  };

  const pickJump = (j: number) => {
    if (j === 7) {
      sfx.lookAgain();
      k.setMood("confused");
      k.react("squash");
      k.say(T.jump7);
      countRings([["ring2", 3], ["ring3", 5], ["ring4", 7]]);
      return;
    }
    count.clear();
    setPhase("fixed");
    k.react("cheer");
    k.say(T.jump9, { mood: "happy" });
    if (k.calm) setFilled((f) => ({ ...f, 5: 25 }));
    else
      for (let i = 1; i <= 9; i++)
        k.later(i * 220, () => {
          sfx.place();
          setFilled((f) => ({ ...f, 5: 16 + i }));
          if (i === 9) sfx.group();
        });
    k.later(k.calm ? 300 : 2400, () => count.run("ring5", 9, { speak: true }));
  };

  const toIdea = () => {
    count.clear();
    advance("idea", "done");
    sfx.done();
    k.setHat(<MagnifierSvg size={44} />);
    sayIdea();
  };

  const toExample = (i: number) => {
    setExIndex(i);
    keepExample.current = true;
    s.go("examples");
  };

  const toPractice = () => s.go("practice");

  const look = (
    <style href="ki-tty-pattern" precedence="default">
      {LOOK}
    </style>
  );

  if (s.step === "practice" && practice.nums) {
    return (
      <>
        <PatternRound key={`${s.visit}-${practice.round}`} s={practice.nums.s} d={practice.nums.d} steep={practice.band === "steep"} round={practice.round} />
        <Actions>
          <div className="pa-choices">
            <BigButton tone="plain" onClick={() => toExample(exIndex)}>
              ◀ <Txt line={T.toExamples} />
            </BigButton>
            <PracticeBar practice={practice} />
          </div>
        </Actions>
        {look}
      </>
    );
  }

  if (s.step === "examples") {
    const exId = EXAMPLE_ORDER[exIndex] ?? "stairs";
    const last = exIndex === EXAMPLE_ORDER.length - 1;
    const back =
      exIndex === 0 ? (
        <BigButton tone="plain" onClick={() => s.go("idea")}>
          ◀ <Txt line={T.backToIdea} />
        </BigButton>
      ) : (
        <BigButton tone="plain" onClick={() => toExample(exIndex - 1)}>
          ◀ <Txt line={T.prevExample} />
        </BigButton>
      );
    const nextId = EXAMPLE_ORDER[exIndex + 1];
    const forward = (
      <>
        {!last && nextId && (
          <BigButton tone="sun" onClick={() => toExample(exIndex + 1)}>
            <ExampleIcon id={nextId} /> <Txt line={T.nextExample} /> ▶
          </BigButton>
        )}
        <BigButton tone="go" onClick={toPractice}>
          <Txt line={T.toPractice} /> ▶
        </BigButton>
      </>
    );
    return <PatternExample key={`${exId}-${s.visit}`} id={exId} back={back} menu={forward} />;
  }

  const building = BUILD[phase];
  const shownTrays = phase === "b2" ? 2 : phase === "b3" || phase === "predict" ? 3 : phase === "fixed" || phase === "done" ? 5 : 4;
  const mystery = phase === "predict" ? "?" : phase === "kitty" || phase === "kittyAsk" ? "23 ?" : null;
  const jumps: (number | string)[] =
    phase === "kitty"
      ? [3, 5, 7, "7 ?"]
      : phase === "kittyAsk"
        ? [3, 5, 7, "?"]
        : phase === "fixed" || phase === "done"
          ? [3, 5, 7, 9]
          : phase === "predict"
            ? [3, 5]
            : [3, 5, 7];
  const showJumps = (lupe > 0 && phase !== "b4") || phase === "kitty" || phase === "kittyAsk" || phase === "fixed" || phase === "done";

  return (
    <>
      <Scene>
        {phase === "intro" ? (
          <TitleCard title={T.title}>
            <MagnifierSvg size={72} />
            <GuetzliSvg size={56} />
            <GuetzliSvg size={56} />
          </TitleCard>
        ) : (
          <PickPlace onPlace={place}>
            <div className="pa-stage" key={s.visit}>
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
            {phase === "square" && (
              <div className="pa-equations">
                <MathCard delay={0.1}>1 × 1 = 1</MathCard>
                <MathCard delay={0.3}>2 × 2 = 4</MathCard>
                <MathCard delay={0.5}>3 × 3 = 9</MathCard>
                <MathCard delay={0.7}>4 × 4 = 16</MathCard>
              </div>
            )}
            {phase === "done" && (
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
        {phase === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {building && <Hint line={T.doBuild} />}
        {phase === "predict" && (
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
        {(phase === "checked" || phase === "square" || phase === "fixed") && (
          <BigButton onClick={phase === "checked" ? toWhy : phase === "square" ? toKitty : toIdea}>{k.t(KIT.next)} ▶</BigButton>
        )}
        {phase === "why" && (
          <WhyChooser
            key={s.visit}
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
            prompt={null}
          />
        )}
        {phase === "kitty" && (
          <div className="pa-choices">
            <BigButton tone="same" onClick={() => answerKitty(true)}>
              <Txt line={T.yes} />
            </BigButton>
            <BigButton tone="diff" onClick={() => answerKitty(false)}>
              <Txt line={T.no} />
            </BigButton>
          </div>
        )}
        {phase === "kittyAsk" && (
          <div className="pa-choices">
            {jumpChoices.map((j) => (
              <BigButton key={j} tone="plain" onClick={() => pickJump(j)}>
                +{j}
              </BigButton>
            ))}
          </div>
        )}
        {phase === "done" && (
          <div className="pa-choices">
            <BigButton tone="sun" onClick={() => toExample(0)}>
              <ExampleIcon id="stairs" /> <Txt line={T.toExamplesFirst} />
            </BigButton>
            <BigButton tone="go" onClick={toPractice}>
              <Txt line={T.toPractice} /> ▶
            </BigButton>
          </div>
        )}
      </Actions>
      {look}
    </>
  );
}
