// Divide and conquer: find KI-tty in 16 sheds, first one by one, then by halving with a fence.
import { useEffect, useState } from "react";
import { Actions, BigButton, Hint, KIT, PracticeBar, Scene, TitleCard, Txt, sfx, useKitty } from "../../kit/index.ts";
import type { Practice } from "../../kit/index.ts";
import { BookExample } from "./Book.tsx";
import { GuessExample } from "./Guess.tsx";
import { FenceSvg, LOOK, ShedSvg } from "./parts.tsx";
import { HalvesRound, useHalvesPractice } from "./Round.tsx";
import { Opa, ShedGame, ShedRow } from "./ShedGame.tsx";
import { Think } from "./Think.tsx";
import { T } from "./text.ts";

type Step = "intro" | "slow" | "game" | "think";

const N = 16;
// Not among the first four from the left, and not in the middle, so every cut matters.
const HIDE = 11;
const SLOW_LINES = [T.empty1, T.empty2, T.giggle, T.slowLong] as const;
const EXAMPLES = ["book", "guess"] as const;

export function HalvesStory() {
  const k = useKitty();
  const practice = useHalvesPractice();
  const [step, setStep] = useState<Step>("intro");
  const [opened, setOpened] = useState<readonly number[]>([]);
  // The worked example on screen, and how many were opened, so the next one follows on.
  const [ex, setEx] = useState<number | null>(null);
  const [seen, setSeen] = useState(0);

  useEffect(() => {
    k.say(T.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    sfx.meow();
    setStep("slow");
    k.say(T.slowStart, { mood: "curious" });
  };

  const openSlow = (i: number) => {
    if (opened.includes(i) || opened.length >= SLOW_LINES.length) return;
    sfx.clack();
    const next = [...opened, i];
    setOpened(next);
    if (next.length >= 3) k.react("hop");
    k.say(SLOW_LINES[next.length - 1] ?? T.slowLong, { mood: next.length >= 3 ? "happy" : "curious" });
  };

  const openExample = () => {
    sfx.pop();
    setEx(seen % EXAMPLES.length);
    setSeen(seen + 1);
  };
  // Practice as it is, but leaving an example when she starts a round.
  const toPractice: Practice<"size" | "at"> = {
    ...practice,
    next: (band) => {
      setEx(null);
      practice.next(band);
    },
  };
  const moreBtn = (
    <BigButton tone="plain" onClick={openExample}>
      <Txt line={T.moreBtn} />
    </BigButton>
  );

  const shown = ex === null ? undefined : EXAMPLES[ex];
  if (shown) {
    const ways = (
      <>
        {moreBtn}
        <PracticeBar practice={toPractice} />
      </>
    );
    return shown === "book" ? <BookExample key={seen}>{ways}</BookExample> : <GuessExample key={seen}>{ways}</GuessExample>;
  }

  if (practice.nums) {
    return (
      <HalvesRound key={practice.round} band={practice.band} nums={practice.nums}>
        <PracticeBar practice={practice} />
        {moreBtn}
      </HalvesRound>
    );
  }

  if (step === "game") {
    return (
      <ShedGame
        n={N}
        at={HIDE}
        intro={T.fenceIntro}
        after={
          <BigButton onClick={() => setStep("think")}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        }
      />
    );
  }

  if (step === "think") {
    return (
      <Think>
        {moreBtn}
        <PracticeBar practice={practice} />
      </Think>
    );
  }

  const slowDone = opened.length >= SLOW_LINES.length;

  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <ShedSvg w={60} />
            <FenceSvg h={70} />
            <ShedSvg w={60} state="found" />
          </TitleCard>
        )}
        {step === "slow" && (
          <div className="hv-board">
            <div className="hv-top">
              <Opa />
            </div>
            <ShedRow n={N} span={{ lo: 1, hi: N }} opened={opened} next={slowDone ? null : opened.length + 1} onOpen={openSlow} />
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {step === "slow" && !slowDone && <Hint line={T.slowHint} />}
        {step === "slow" && slowDone && (
          <BigButton tone="sun" onClick={() => setStep("game")}>
            <Txt line={T.cleverBtn} />
          </BigButton>
        )}
      </Actions>
      <style href="ki-tty-halves" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
