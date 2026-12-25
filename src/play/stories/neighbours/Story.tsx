import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Hint,
  JudgeButtons,
  KIT,
  PickPlace,
  PractiseButton,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useKitty,
  useSteps,
} from "../../kit/index.ts";
import type { Bi, StepDef } from "../../kit/index.ts";
import { LOOK, PlaceSvg, Pieces, StreetIcon } from "./art.tsx";
import { digits, makeSum, solve } from "./logic.ts";
import type { Op } from "./logic.ts";
import { NbPracticeRound, useNbPractice } from "./Round.tsx";
import { Street, Written } from "./Street.tsx";
import { T, join } from "./text.ts";
import { Worker } from "./Worker.tsx";
import { WORKED, workedEntry } from "./worked.ts";

type Step = "intro" | "street" | "worked" | "decide" | "why" | "right" | "idea" | "extras" | "practice";

// Worker steps have no line: the Worker says its own opening when it mounts.
// Worker parts set their own help per action; the step help is what is left when the sum is done.
// "worked" holds both worked sums (WORKED in worked.ts); «Weiter» after the first changes the sum, not the dot.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.help.intro },
  { id: "street", kind: "show", line: T.scene, help: T.help.street },
  { id: "worked", kind: "show", help: T.help.next },
  { id: "decide", kind: "decide", mood: "proud", help: T.help.decide },
  { id: "why", kind: "why", help: T.help.why },
  { id: "right", kind: "show", mood: "happy", help: T.help.next },
  { id: "idea", kind: "show", line: join(T.idea, T.useful, T.clickNext), mood: "proud", help: T.help.idea },
  { id: "extras", kind: "examples", line: T.menu, help: T.help.menu },
  { id: "practice", kind: "practice", help: T.money.choose.help },
];

const STREET = digits(1234);
const WRONG = makeSum(1234, 567, "−");
const SOLVED = solve(WRONG);
const KITTY_RES = [3, 3, 3, 1];

interface Extra {
  readonly a: number;
  readonly b: number;
  readonly op: Op;
}
// Gentle to hard within each group; the chooser and "next" follow this order.
const EXTRAS: readonly Extra[] = [
  { a: 1234, b: 213, op: "−" },
  { a: 123, b: 14, op: "−" },
  { a: 245, b: 68, op: "−" },
  { a: 500, b: 123, op: "−" },
  { a: 1234, b: 534, op: "−" },
  { a: 1234, b: 567, op: "−" },
  { a: 1000, b: 1, op: "−" },
  { a: 2003, b: 1456, op: "−" },
  { a: 58, b: 67, op: "+" },
  { a: 123, b: 89, op: "+" },
  { a: 478, b: 356, op: "+" },
  { a: 999, b: 1, op: "+" },
  { a: 4567, b: 2845, op: "+" },
];
const GROUPS: readonly Op[] = ["−", "+"];
const introOf = (e: Extra): Bi | undefined => T.extraIntro[`${e.a}${e.op}${e.b}`];
const noPlace = () => undefined;

export function NeighboursStory() {
  const k = useKitty();
  const count = useCounting();
  const pr = useNbPractice();
  const [visited, setVisited] = useState<readonly number[]>([]);
  const [finished, setFinished] = useState(false);
  const [extra, setExtra] = useState<number | null>(null);
  const [opened, setOpened] = useState<readonly number[]>([]);
  const [worked, setWorked] = useState<0 | 1>(0);
  // The step entered last: back from the claim, dot 3 opens the subtraction (workedEntry).
  const prev = useRef<Step>("intro");

  const claim = () => {
    k.react("search");
    k.say(T.claim, { mood: "proud", then: () => k.say(T.claimAsk, { mood: "thinking" }) });
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      count.clear();
      setFinished(false);
      setExtra(null);
      setWorked(id === "worked" ? workedEntry(prev.current) : 0);
      if (id === "street") setVisited([]);
      if (id === "decide") claim();
      if (id === "practice") pr.enter();
      prev.current = id;
    },
  });

  const visit = (p: number) => {
    k.cut();
    const seen = visited.includes(p) ? visited : [...visited, p];
    const all = seen.length === 4 && visited.length === 3;
    setVisited(seen);
    const info = T.houseInfo[p] ?? T.houseInfo[0];
    count.run(`h${p}`, STREET[p] ?? 0, {
      speak: true,
      then: () => {
        if (all) {
          sfx.group();
          k.say(info, { mood: "happy", then: () => k.say(T.rule, { mood: "proud" }) });
        } else k.say(info, { mood: "happy" });
      },
    });
  };

  const decide = (agree: boolean) => {
    k.cut();
    if (!agree) {
      s.next();
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    k.say(T.gentleYes, { then: () => count.run("h0", 4, { speak: true, then: () => k.say(T.gentleYesAfter, { mood: "curious" }) }) });
  };

  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      s.next();
      k.react("cheer");
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    const again = () => k.say(T.pickAgain, { mood: "curious" });
    if (id === "b") k.say(T.gentleB, { then: () => count.run("h1", 3, { speak: true, then: again }) });
    else k.say(T.gentleC, { then: () => count.run("h0", 4, { speak: true, then: again }) });
  };

  const openExtra = (i: number) => {
    k.cut();
    sfx.page();
    setFinished(false);
    setExtra(i);
    setOpened((o) => (o.includes(i) ? o : [...o, i]));
  };
  const nextCard = EXTRAS.findIndex((_, i) => !opened.includes(i));

  const toChooser = () => {
    k.cut();
    sfx.page();
    setExtra(null);
    k.setMood("curious");
    k.say(T.menu);
  };

  const next = (onClick: () => void) => (
    <BigButton onClick={onClick}>
      <Txt line={T.next} /> ▶
    </BigButton>
  );
  const backBtn = (
    <BigButton tone="plain" onClick={toChooser}>
      ◀ <Txt line={T.back} />
    </BigButton>
  );

  // The second worked sum, on the same dot: the board changes at once, the new Worker says its own opening.
  const toSecond = () => {
    k.cut();
    sfx.page();
    setFinished(false);
    setWorked(1);
  };

  // `demo`: the first sum of each kind, where KI-tty shows the new move once herself.
  const sumWorker = (wkey: string, a: number, b: number, op: Op, after: Bi, onNext: () => void, intro?: Bi, demo = false) => (
    <Worker
      key={wkey}
      a={a}
      b={b}
      op={op}
      intro={intro}
      demo={demo}
      onDone={() => {
        setFinished(true);
        k.say(join(after, T.clickNext), { mood: "happy" });
      }}
    >
      {finished && next(onNext)}
    </Worker>
  );

  if (s.step === "worked") {
    const w = WORKED[worked];
    return sumWorker(`worked${worked}-${s.visit}`, w.a, w.b, w.op, worked === 0 ? T.addDone : T.sub1Done, worked === 0 ? toSecond : s.next, undefined, true);
  }
  if (s.step === "right") return sumWorker(`${s.step}-${s.visit}`, 1234, 567, "−", T.rightDone, s.next, T.right);

  if (s.step === "extras" && extra !== null) {
    const ex = EXTRAS[extra];
    if (ex) {
      const last = extra === EXTRAS.length - 1;
      return (
        <Worker
          key={`x${extra}-${s.visit}`}
          a={ex.a}
          b={ex.b}
          op={ex.op}
          intro={introOf(ex)}
          doneHelp={last ? T.help.extraLast : T.help.extraDone}
          onDone={() => {
            setFinished(true);
            k.say(last ? T.extraDoneLast : T.extraDone, { mood: "happy" });
          }}
        >
          {backBtn}
          {last ? (
            <PractiseButton guide={finished} onClick={() => s.go("practice")} />
          ) : (
            <span className="nb-tap" data-guide={finished ? "tap" : undefined}>
              <BigButton tone="go" onClick={() => openExtra(extra + 1)}>
                <Txt line={T.nextExample} /> ▶
              </BigButton>
            </span>
          )}
        </Worker>
      );
    }
  }

  if (s.step === "practice" && pr.cfg) return <NbPracticeRound key={s.visit} pr={pr} onBack={() => s.go("extras")} />;

  const showStreet = s.step === "street" || s.step === "decide" || s.step === "why";

  return (
    <>
      <Scene>
        {s.step === "intro" && (
          <TitleCard title={T.title}>
            <StreetIcon />
          </TitleCard>
        )}

        {showStreet && (
          <PickPlace onPlace={noPlace}>
            <div className="nb-fit">
              <div className="nb-wrap">
                <Street
                  h={STREET}
                  onHouse={
                    s.step === "street"
                      ? visit
                      : (p) => {
                          count.clear();
                          count.run(`h${p}`, STREET[p] ?? 0, { speak: true });
                        }
                  }
                  shown={(p) => count.shown(`h${p}`)}
                  tap={s.step === "street" ? [0, 1, 2, 3].find((p) => !visited.includes(p)) ?? null : null}
                  top={
                    s.step === "street"
                      ? undefined
                      : (p) => {
                          const g = WRONG.bd[p] ?? 0;
                          return g > 0 ? <span className="nb-bag">− {g}</span> : null;
                        }
                  }
                />
                {s.step !== "street" && (
                  <div className="nb-right">
                    <Written sum={WRONG} res={KITTY_RES} />
                    <div className="nb-side">
                      <div className="nb-hintbox">
                        <Hint line={s.step === "decide" ? T.decideHint : T.whyHint} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </PickPlace>
        )}

        {s.step === "idea" && (
          <div className="nb-wrap">
            <div className="nb-idea" role="img" aria-label={k.t(T.ideaLabel)}>
              {[0, 1, 2].map((p) => (
                <div key={p} className="nb-eq">
                  <span style={{ display: "inline-flex", minWidth: 140, justifyContent: "center" }}>
                    <Pieces place={p} n={10} s={0.9} />
                  </span>
                  <span>=</span>
                  <PlaceSvg place={p + 1} s={1.3} />
                </div>
              ))}
            </div>
            <Written sum={WRONG} res={SOLVED.res} marks={SOLVED.marks} />
          </div>
        )}

        {s.step === "extras" && (
          <div className="nb-fit">
            <div className="nb-menu">
              <h3>
                <Txt line={T.menuTitle} />
              </h3>
              {GROUPS.map((g) => (
                <div key={g} className="nb-group">
                  <h4>
                    <span>
                      {g} <Txt line={g === "+" ? T.opPlus : T.opMinus} />
                    </span>
                    <span className="nb-scale">
                      <Txt line={T.easy} /> → <Txt line={T.hard} />
                    </span>
                  </h4>
                  <div className="nb-cards">
                    {EXTRAS.map((e, i) =>
                      e.op === g ? (
                        <button
                          key={i}
                          type="button"
                          className="nb-card"
                          data-seen={opened.includes(i)}
                          data-guide={i === nextCard ? "tap" : undefined}
                          onClick={() => openExtra(i)}
                        >
                          {e.a} {e.op} {e.b}
                        </button>
                      ) : null,
                    )}
                  </div>
                </div>
              ))}
              <Hint line={T.menuHint} />
            </div>
          </div>
        )}

        {s.step === "practice" && <Txt line={T.money.choose.ask} />}
      </Scene>
      <Actions>
        {s.step === "intro" && (
          <StartButton
            onClick={() => {
              sfx.meow();
              s.next();
            }}
          />
        )}
        {s.step === "street" && (visited.length < 4 ? <Hint line={visited.length === 0 ? T.visitHint : T.visitHintMore} /> : next(s.next))}
        {s.step === "decide" && <JudgeButtons choices={[{ id: "yes", line: T.yes }, { id: "no", line: T.no }]} onPick={(id) => decide(id === "yes")} />}
        {s.step === "why" && (
          <WhyChooser
            key={s.visit}
            prompt={join(T.caught, KIT.whyPrompt)}
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
            right="a"
          />
        )}
        {s.step === "idea" && next(s.next)}
        {s.step === "extras" && <PractiseButton onClick={() => s.go("practice")} />}
        {s.step === "practice" && (
          <BigButton
            tone="go"
            onClick={() => {
              k.cut();
              pr.p.next();
            }}
          >
            <Txt line={T.pNew} /> ▶
          </BigButton>
        )}
      </Actions>
      <style href="ki-tty-neighbours" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
