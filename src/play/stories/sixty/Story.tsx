import { useRef, useState } from "react";
import { Actions, BigButton, KIT, PracticeBar, Scene, TitleCard, shuffle, sfx, useKitty, usePractice, useSteps } from "../../kit/index.ts";
import type { StepDef } from "../../kit/index.ts";
import { SixtyIcon } from "./art.tsx";
import { ClaimBoard, WhyBoard } from "./claim.tsx";
import { HikeBoard } from "./hike.tsx";
import { HourBoard } from "./hour.tsx";
import { EXAMPLES, ExampleScene, IdeaBoard } from "./idea.tsx";
import { SixtyLook } from "./parts.tsx";
import { Round, SPEC } from "./practice.tsx";
import type { Slot } from "./practice.tsx";
import { SecondsBoard } from "./seconds.tsx";
import { ShareBoard } from "./share.tsx";
import { T } from "./text.ts";

/**
 * The title, the three hands and 60 seconds, one hour turned by hand, the hour shared for four and three,
 * KI-tty's clock of 100 (her claim), WHY, Opa's hike (90 minutes or eineinhalb Stunden), the idea with its
 * examples, practice.
 */
type Step = "intro" | "seconds" | "hour" | "share" | "claim" | "why" | "hike" | "idea" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "seconds", line: T.secNames, help: T.helpNames },
  { id: "hour", line: T.hourDo, help: T.helpHour },
  { id: "share", line: T.shareIntro, help: T.helpShare },
  { id: "claim", mood: "proud", help: T.helpClaim }, // onEnter: the claim, then what to do
  { id: "why", line: KIT.whyPrompt, help: T.helpWhy },
  { id: "hike", line: T.hikeIntro, help: T.helpUp },
  { id: "idea", mood: "proud", help: T.helpIdea }, // onEnter: the idea and its lines
  { id: "practice" }, // each round says its own line and help
];

export function SixtyStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  const [ex, setEx] = useState<number | null>(null);
  const [from, setFrom] = useState<"idea" | "examples">("idea");
  const [roundDone, setRoundDone] = useState(-1);
  // Where the right answer of a steep pick sits, shuffled per practice visit and walked round by round.
  const [cycle, setCycle] = useState<readonly Slot[]>([0, 1, 2]);
  // Set just before s.go: which example to reopen, where practice was opened from.
  const exStart = useRef<number | null>(null);
  const lastEx = useRef(0);
  const nextFrom = useRef<"idea" | "examples" | null>(null);

  const sayIdea = () => {
    k.say(T.idea, { mood: "proud" });
    k.say(T.ideaWords, { queue: true });
    k.say(T.ideaOld, { queue: true });
    k.say(T.ideaUseful, { queue: true });
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(null);
      if (id === "claim") {
        k.say(T.claim, { mood: "proud" });
        k.say(T.claimDo, { queue: true });
      }
      if (id === "idea") {
        const back = exStart.current;
        exStart.current = null;
        setEx(back);
        if (back === null) sayIdea();
      }
      if (id === "practice") {
        setFrom(nextFrom.current ?? "idea");
        nextFrom.current = null;
        setCycle(shuffle([0, 1, 2] as Slot[]));
        setRoundDone(-1);
        practice.next();
      }
    },
  });

  const toPractice = () => {
    nextFrom.current = ex === null ? "idea" : "examples";
    lastEx.current = ex ?? 0;
    s.go("practice");
  };
  const backFromPractice = () => {
    if (from === "examples") exStart.current = lastEx.current;
    s.go("idea");
  };
  const openExample = (i: number | null) => {
    k.cut();
    setEx(i);
  };

  let board;
  switch (s.step) {
    case "intro":
      board = (
        <>
          <Scene>
            <TitleCard title={T.title}>
              <SixtyIcon size={220} />
            </TitleCard>
          </Scene>
          <Actions>
            <BigButton
              quiet
              onClick={() => {
                sfx.meow();
                s.go("seconds");
              }}
            >
              {k.t(KIT.start)} ▶
            </BigButton>
          </Actions>
        </>
      );
      break;
    case "seconds":
      board = <SecondsBoard key={s.visit} onNext={() => s.go("hour")} />;
      break;
    case "hour":
      board = <HourBoard key={s.visit} onNext={() => s.go("share")} />;
      break;
    case "share":
      board = <ShareBoard key={s.visit} onNext={() => s.go("claim")} />;
      break;
    case "claim":
      board = (
        <ClaimBoard
          key={s.visit}
          onProof={() => {
            s.to("why");
            k.say(T.judgeMore, { mood: "happy" });
            k.say(KIT.whyPrompt, { queue: true });
          }}
        />
      );
      break;
    case "why":
      board = (
        <WhyBoard
          key={s.visit}
          onRight={() => {
            s.to("hike");
            k.say(T.whyRight, { mood: "happy" });
            k.say(T.hikeIntro, { queue: true });
          }}
        />
      );
      break;
    case "hike":
      board = <HikeBoard key={s.visit} onNext={() => s.go("idea")} />;
      break;
    case "idea":
      board =
        ex === null ? (
          <IdeaBoard key={s.visit} onMore={() => openExample(0)} onPractise={toPractice} />
        ) : (
          <ExampleScene
            key={`${s.visit}:${ex}`}
            idx={ex}
            onBack={() => openExample(ex === 0 ? null : ex - 1)}
            onMore={ex < EXAMPLES.length - 1 ? () => openExample(ex + 1) : undefined}
            onPractise={toPractice}
          />
        );
      break;
    case "practice": {
      const round = practice.round;
      const bar = <PracticeBar practice={practice} guide={roundDone === round} back={{ label: from === "idea" ? T.toIdea : T.exBack, onClick: backFromPractice }} />;
      board = practice.nums ? (
        <Round key={round} draw={practice.nums} slot={cycle[round % 3]} onDone={() => setRoundDone(round)} bar={bar} />
      ) : (
        <>
          <Scene>{null}</Scene>
          <Actions compact>{bar}</Actions>
        </>
      );
      break;
    }
  }

  return (
    <>
      {board}
      <SixtyLook />
    </>
  );
}
