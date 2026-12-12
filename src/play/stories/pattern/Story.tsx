import { useRef, useState } from "react";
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
  useHelp,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import { GuetzliSvg, JarSvg, MagnifierSvg } from "./art.tsx";
import { ExampleIcon, PatternExample } from "./Examples.tsx";
import { BUILD, EXAMPLE_ORDER, FILLED, HELP, HINT, PRACTICE, START, STEPS } from "./flow.ts";
import type { Phase, Step } from "./flow.ts";
import { LOOK, PatternRound } from "./Round.tsx";
import { T } from "./text.ts";
import { Jumps, Mystery, Tray } from "./Trays.tsx";

export function PatternStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [phase, setPhase] = useState<Phase>("intro");
  const [filled, setFilled] = useState<Readonly<Record<number, number>>>(START);
  const [guess, setGuess] = useState<number | null>(null);
  const [lupe, setLupe] = useState(0);
  // KI-tty places the first Guetzli of tray 2 herself (her show, so the kit locks the board).
  const [demo, setDemo] = useState(false);
  const watching = phase === "b2" && demo;
  // KI-tty fills tray 5 herself after the right jump.
  const [filling, setFilling] = useState(false);
  useWatch(watching || filling);
  const [choices] = useState(() => shuffle([14, 16, 18]));
  const [jumpChoices] = useState(() => shuffle([7, 9]));
  const [exIndex, setExIndex] = useState(0);
  // Back from practice lands on the example she came from; any other way in starts with the first one.
  const keepExample = useRef(false);

  const sayIdea = () =>
    k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy", then: () => k.say(T.ideaChoose) }) });

  // Started from a click (the start button or the step bar), never from a mount effect.
  // Any other line (the help button) drops a pending `then`, so a `later` finishes the move too.
  const demoMoved = useRef(false);
  const showFirstMove = () => {
    demoMoved.current = false;
    setDemo(true);
    const move = () => {
      if (demoMoved.current) return;
      demoMoved.current = true;
      k.later(2100, () => {
        sfx.place();
        setFilled((f) => ({ ...f, 2: Math.max(f[2] ?? 0, 2) }));
      });
      k.later(3000, () => {
        setDemo(false);
        k.say(T.nowYouB2, { mood: "happy" });
      });
    };
    k.say(T.showB2, { then: move });
    k.later(9000, move);
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      count.clear();
      k.setHat(id === "idea" ? <MagnifierSvg size={44} /> : null);
      setFilled(FILLED[id]);
      setGuess(null);
      setLupe(0);
      setDemo(false);
      setFilling(false);
      setPhase(id === "idea" || id === "examples" || id === "practice" ? "done" : id);
      if (id === "b2") showFirstMove();
      if (id === "kitty") k.react("dance");
      if (id === "idea") sayIdea();
      if (id === "examples" && !keepExample.current) setExIndex(0);
      keepExample.current = false;
      if (id === "practice") practice.next();
    },
  });

  const main = s.step !== "examples" && s.step !== "practice";
  useHelp(main ? HELP[phase] : null);

  // The story's own flow moves to the next step of the bar: a page sound, no reset.
  // KI-tty's filling of tray 5 is a watch of its step only: leaving the step ends it (s.go ends it in onEnter).
  const advance = (id: Step, p: Phase) => {
    sfx.page();
    setFilling(false);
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
    k.cut();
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
    // Also drops the magnifier's ring counts: a later count on tray 4 must not show them (ring badges win).
    k.cut();
    setGuess(n);
    setPhase("b4");
    k.react("search");
    k.say(T.predicted(n), { mood: "curious" });
  };

  const lookLupe = () => {
    k.cut();
    const next = lupe + 1;
    setLupe(next);
    k.react("search");
    k.say(next % 2 === 1 ? T.hint1 : T.hint2, { mood: "thinking" });
    if (next % 2 === 1) countRings([["ring2", 3], ["ring3", 5]]);
  };

  const toWhy = () => {
    k.cut();
    advance("why", "why");
    k.say(T.whyQ, { mood: "thinking" });
  };

  const why = (id: string) => {
    k.cut();
    if (id === "a") {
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
    k.cut();
    advance("kitty", "kitty");
    k.react("dance");
    k.say(T.kittyWrong, { mood: "proud" });
  };

  const answerKitty = (agree: boolean) => {
    k.cut();
    if (agree) {
      sfx.lookAgain();
      k.setMood("confused");
      setLupe(1);
      k.say(T.kittyYes);
      countRings([["ring2", 3], ["ring3", 5], ["ring4", 7]]);
      return;
    }
    sfx.page();
    setPhase("kittyAsk");
    k.say(T.kittyAsk, { mood: "thinking" });
  };

  const pickJump = (j: number) => {
    k.cut();
    if (j === 7) {
      sfx.lookAgain();
      k.setMood("confused");
      k.react("squash");
      k.say(T.jump7);
      countRings([["ring2", 3], ["ring3", 5], ["ring4", 7]]);
      return;
    }
    setPhase("fixed");
    k.react("cheer");
    k.say(T.jump9, { mood: "happy" });
    if (k.calm) setFilled((f) => ({ ...f, 5: 25 }));
    else {
      setFilling(true);
      for (let i = 1; i <= 9; i++)
        k.later(i * 220, () => {
          sfx.place();
          setFilled((f) => ({ ...f, 5: 16 + i }));
          if (i === 9) {
            sfx.group();
            setFilling(false);
          }
        });
    }
    k.later(k.calm ? 300 : 2400, () => count.run("ring5", 9, { speak: true }));
  };

  const toIdea = () => {
    // Stops tray 5's filling and its ring count if «Weiter» came early; the tray is then filled at once.
    k.cut();
    setFilled(FILLED.idea);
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
        <PatternRound
          key={`${s.visit}-${practice.round}`}
          s={practice.nums.s}
          d={practice.nums.d}
          steep={practice.band === "steep"}
          round={practice.round}
          back={
            <BigButton tone="plain" onClick={() => toExample(exIndex)}>
              ◀ <Txt line={T.toExamples} />
            </BigButton>
          }
          bar={<PracticeBar practice={practice} />}
        />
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
          <Txt line={KIT.practise} /> ▶
        </BigButton>
      </>
    );
    return <PatternExample key={`${exId}-${s.visit}`} id={exId} back={back} menu={forward} />;
  }

  const building = BUILD[phase];
  const canBuild = !!building;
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
                <Piece id="guetzli" label={T.jar} disabled={!canBuild} wiggle={canBuild} className="pa-jar">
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
                        <Spot id={`tray${n}`} label={T.tray(n, have)} accepts={canBuild} className="pa-tray pa-tray-active">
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
        {!watching && <Hint line={HINT[phase]} />}
        {phase === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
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
              <Txt line={KIT.practise} /> ▶
            </BigButton>
          </div>
        )}
      </Actions>
      {look}
    </>
  );
}
