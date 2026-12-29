import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Card,
  Hint,
  JudgeButtons,
  KIT,
  MoreExamples,
  PracticeBar,
  PractiseButton,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  at,
  celebrate,
  pick as pickLine,
  sfx,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Band, Bi, Practice, StepDef } from "../../kit/index.ts";
import { PineConeSvg, StairSvg, SunflowerSvg } from "./art.tsx";
import { CarryRound } from "./carry.tsx";
import { EXAMPLES, ExampleScene } from "./examples.tsx";
import { SPEC, sumOptions } from "./draws.ts";
import type { K } from "./draws.ts";
import { BuilderButtons, NumberRow, RouteRow, StairsLook, Wall, pinsOf, useRouteBuilder } from "./parts.tsx";
import type { Pin } from "./parts.tsx";
import { Round } from "./practice.tsx";
import { FIB, fib, keyOf, nextCardFor, routes } from "./routes.ts";
import { SortBoard } from "./sort.tsx";
import { T } from "./text.ts";

/**
 * The steps, in story order: the title, the slow way (1, 2, then 3 steps on one dot), KI-tty's claim on 4
 * steps, the sorting tool, the WHY, the fast way on 5 steps, the idea and what it is good for, examples, practice.
 */
type Step = "intro" | "small" | "claim" | "sort" | "why" | "five" | "idea" | "examples" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "small", kind: "show", line: T.s1, help: T.helpBuild },
  { id: "claim", kind: "decide", mood: "proud", help: T.helpBuild }, // onEnter: the claim, then what to build
  { id: "sort", kind: "show", line: T.sortOffer, help: T.helpSort },
  { id: "why", kind: "why", line: KIT.whyPrompt, help: T.helpWhy },
  { id: "five", kind: "decide", line: T.fivePredict, help: T.helpPredict },
  { id: "idea", kind: "show", mood: "proud", help: T.helpIdea }, // onEnter: the idea and its lines
  { id: "examples", kind: "examples" }, // the example says its own line and help
  { id: "practice", kind: "practice" }, // the round says its own line and help
];

type Walls = Readonly<Record<number, readonly Pin[]>>;
/** Walls 1 to n - 1 complete, as if every step before were done. */
const fullTo = (n: number): Walls => Object.fromEntries(Array.from({ length: n - 1 }, (_, i) => [i + 1, pinsOf(routes(i + 1))]));

export function StairsStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  const [stair, setStair] = useState(1);
  const [walls, setWalls] = useState<Walls>({});
  const [judge, setJudge] = useState(false);
  const [dupes, setDupes] = useState(0);
  const firstPin = useRef(false);
  const [exIdx, setExIdx] = useState(0);
  const [from, setFrom] = useState<"idea" | "examples">("examples");
  const [doneRound, setDoneRound] = useState(-1);
  // The 5-step prediction: 8 and two tempting numbers, drawn where the step opens (onEnter or the WHY's end).
  const [fiveOptions, setFiveOptions] = useState<readonly number[]>([]);
  // Set just before s.go: which example to open, which band to practise, where practice was opened from.
  const exStart = useRef(0);
  const lastEx = useRef(0);
  const nextBand = useRef<Band | undefined>(undefined);
  const nextFrom = useRef<"idea" | "examples" | null>(null);

  const startClaim = () => {
    setStair(4);
    setJudge(false);
    setDupes(0);
  };

  const sayIdea = (queue: boolean) => {
    k.say(T.idea, { mood: "proud", queue });
    k.say(T.row, { queue: true });
    k.say(T.fib, { queue: true });
    k.say(T.useful, { queue: true });
    k.say(T.nature, { queue: true });
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      b.reset();
      firstPin.current = false;
      // The claim's judge buttons and start help belong to the claim only: clear them on every step.
      setJudge(false);
      setDupes(0);
      const n = id === "intro" || id === "small" ? 1 : 4;
      setStair(n);
      setWalls(fullTo(n));
      if (id === "claim") {
        k.say(T.claim, { mood: "proud", then: () => k.say(T.claimBuild) });
      }
      if (id === "five") setFiveOptions(sumOptions(3, 5, "stairs:five"));
      if (id === "idea") sayIdea(false);
      if (id === "examples") {
        setExIdx(exStart.current);
        exStart.current = 0;
      }
      if (id === "practice") {
        setFrom(nextFrom.current ?? "examples");
        if (nextFrom.current === null) lastEx.current = EXAMPLES.length - 1;
        nextFrom.current = null;
        practice.next(nextBand.current);
        nextBand.current = undefined;
      }
    },
  });
  const step = s.step;

  const b = useRouteBuilder(stair, {
    onTap: () => setJudge(false),
    onOvershoot: () => {
      k.cut();
      k.react("wrongPick");
      // One step left: only a hop fits. If that route already hangs on the wall, lead her to undo.
      const done = (walls[stair] ?? []).some((p) => keyOf(p.r) === keyOf([...b.row, 1]));
      k.say(done ? T.overshootUndo : T.overshoot, { mood: "thinking" });
    },
    onComplete: (route, fly) => {
      const key = keyOf(route);
      const pinned = walls[stair] ?? [];
      if (pinned.some((p) => keyOf(p.r) === key)) {
        k.cut();
        k.react("wrongPick");
        k.say(T.duplicate, { mood: "thinking" });
        if (step === "claim") {
          const d = dupes + 1;
          setDupes(d);
          if (d === 2) k.say(startLine, { queue: true });
        }
        return { pin: false, twin: key };
      }
      k.cut();
      sfx.group();
      const next = [...pinned, { r: route, fly }];
      setWalls({ ...walls, [stair]: next });
      const full = next.length === fib(stair);
      if (stair === 1) {
        if (!firstPin.current) k.say(T.firstPin, { mood: "happy" });
        firstPin.current = true;
        k.say(T.done1, { queue: true });
        k.say(T.s2, { queue: true });
        setStair(2);
      } else if (stair === 2 && full) {
        // The 3-step wall stays on the "small" dot.
        k.react("hop");
        setStair(3);
        k.say(pickLine(T.doneWall, 2), { mood: "happy" });
        k.say(T.s3, { queue: true });
      } else if (stair === 3 && full) {
        k.react("hop");
        startClaim();
        s.to("claim");
        k.say(pickLine(T.doneWall, 3), { mood: "happy" });
        k.say(T.claim, { mood: "proud", queue: true });
        k.say(T.claimBuild, { queue: true });
      } else if (stair === 4 && next.length === 4) {
        setJudge(true);
        k.say(T.claimFour, { mood: "proud" });
      } else if (stair === 4 && full) {
        setJudge(false);
        k.react("tumble");
        k.say(T.fifth, { mood: "happy" });
        s.to("sort");
        k.say(T.sortOffer, { queue: true });
      }
      return { pin: true };
    },
  });

  // Worked out from the wall as it is now, so the start help and the hand never point at a route she has.
  const have = new Set((walls[stair] ?? []).map((p) => keyOf(p.r)));
  const missing = routes(stair).filter((r) => !have.has(keyOf(r)));
  const startOn = step === "claim" && dupes >= 2;
  const startLine: Bi = missing.some((r) => r[0] === 2) ? T.helpStartJump : T.helpStartHop;
  useHelp(step === "claim" ? (judge ? T.helpJudge : startOn ? startLine : null) : null);

  // The practice buttons on the idea and example screens open the practice step.
  const toPractice = () => {
    nextFrom.current = s.step === "examples" ? "examples" : "idea";
    lastEx.current = exIdx;
    s.go("practice");
  };
  // Inside practice: a new round must not hear the last round's pending lines.
  const newRound: Practice<K> = {
    ...practice,
    next: (band) => {
      k.cut();
      practice.next(band);
    },
  };
  const openExample = (i: number) => {
    exStart.current = i;
    s.go("examples");
  };
  const backFromPractice = () => {
    if (from === "idea") s.go("idea");
    else openExample(lastEx.current);
  };

  const judgeClick = (which: "agree" | "search") => {
    k.cut();
    setJudge(false);
    if (which === "agree") {
      k.react("wrongPick");
      k.say(T.agreeGentle);
    } else k.say(T.searchGo, { mood: "curious" });
  };

  // The full 5-step wall and its 8 stay on screen with the end lines; her "Weiter" opens the idea.
  const endFive = (pick: number) => {
    celebrate(k, "task");
    k.say(pickLine(pick === fib(5) ? T.doneRight : T.doneOther, 5), { mood: "happy" });
    k.say(T.saved, { queue: true });
  };
  const fiveToIdea = () => {
    k.cut();
    s.to("idea");
    sayIdea(false);
  };

  if (step === "examples") {
    const isLast = exIdx >= EXAMPLES.length - 1;
    return (
      <ExampleScene
        key={`${s.visit}:${exIdx}`}
        ex={at(EXAMPLES, exIdx, "stairs example")}
        backLine={exIdx === 0 ? T.toIdea : T.exPrev}
        onBack={() => (exIdx === 0 ? s.go("idea") : openExample(exIdx - 1))}
        onMore={isLast ? undefined : () => openExample(exIdx + 1)}
        onPractise={toPractice}
      />
    );
  }

  if (step === "practice") {
    const round = practice.round;
    const bar = (
      <div className="stairs-bar">
        <BigButton tone="plain" quiet onClick={backFromPractice}>
          ◀ <Txt line={from === "idea" ? T.toIdea : T.exBack} />
        </BigButton>
        <PracticeBar practice={newRound} guide={doneRound === round} />
      </div>
    );
    return practice.nums ? (
      <Round key={round} draw={practice.nums} band={practice.band} onDone={() => setDoneRound(round)} actions={bar} />
    ) : (
      <>
        <Scene>{null}</Scene>
        <Actions>{bar}</Actions>
      </>
    );
  }

  if (step === "five") return <CarryRound key={s.visit} n={5} mode="five" options={fiveOptions} onEnd={endFive} onNext={fiveToIdea} />;

  if (step === "sort" || step === "why")
    return (
      <SortBoard
        key={s.visit}
        step={step}
        onSame={() => s.to("why")}
        onWhyRight={() => {
          setFiveOptions(sumOptions(3, 5, "stairs:five"));
          s.to("five");
          k.say(T.whyRight, { mood: "happy" });
          k.say(T.fivePredict, { queue: true });
        }}
      />
    );

  if (step === "intro" || step === "idea")
    return (
      <>
        <Scene>
          {step === "intro" ? (
            <TitleCard title={T.title}>
              <StairSvg n={4} at={0} calm={k.calm} />
            </TitleCard>
          ) : (
            <Card className="stairs-wide">
              <div className="stairs-idea">
                <NumberRow values={FIB.slice(1, 11)} size={52} arcs from={5} />
                <div className="stairs-nature">
                  <PineConeSvg />
                  <SunflowerSvg />
                </div>
              </div>
            </Card>
          )}
        </Scene>
        <Actions>
          {step === "intro" ? (
            <StartButton
              quiet
              onClick={() => {
                sfx.meow();
                s.go("small");
              }}
            />
          ) : (
            <>
              <MoreExamples line={T.exMore} quiet guide onClick={() => openExample(0)} />
              <PractiseButton onClick={toPractice} />
              <Hint key={s.visit} line={T.hintIdea} />
            </>
          )}
        </Actions>
        <StairsLook />
      </>
    );

  // The slow way and the claim: the stair with its builder left, the walls right.
  const shown = Array.from({ length: stair }, (_, i) => i + 1);
  // In the claim the missing fifth route is her discovery: no card is marked until the start help after her
  // second duplicate, then the hand starts the route that line names. Before that the hand goes to the hint.
  const guide = step === "claim" && !startOn ? null : nextCardFor(missing, b.row, startOn && startLine === T.helpStartJump ? 2 : undefined);
  return (
    <>
      <Scene>
        <div className="stairs-two">
          <Card className="stairs-treppe" active>
            <div role="img" aria-label={k.t(T.stairAria(stair, b.at))}>
              <StairSvg n={stair} at={b.at} calm={k.calm} />
            </div>
            <RouteRow route={b.row} fly={b.fly} />
          </Card>
          <Card className="stairs-waende">
            <div className="stairs-walls">
              {shown.map((w) => (
                <Wall key={w} n={w} pins={walls[w] ?? []} glow={w === stair ? b.glow : null} />
              ))}
            </div>
            {/* In the claim the 4-step card stays blank: a "?" would tell her the wall is unfinished. */}
            <NumberRow
              values={shown.map((w) => ((walls[w]?.length ?? 0) === fib(w) ? fib(w) : null))}
              blank={step === "claim" ? [3] : []}
            />
          </Card>
        </div>
      </Scene>
      <Actions>
        {judge && (
          <div className="stairs-judge">
            <JudgeButtons
              choices={[
                { id: "agree", line: T.btnAgree },
                { id: "search", line: T.btnSearch },
              ]}
              onPick={judgeClick}
            />
          </div>
        )}
        <Hint line={judge ? T.hintJudge : T.hintBuild} />
        <BuilderButtons b={b} guide={judge ? null : guide} />
      </Actions>
      <StairsLook />
    </>
  );
}
