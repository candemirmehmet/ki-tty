// Steep practice, one round in three: the roles turn. She thinks of a number, KI-tty guesses in the middle every time.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Decision, Hint, Scene, Txt, pick, sfx, useHelp, useKitty } from "../../kit/index.ts";
import { LOOK, NumberLine, Strip, Tap, last } from "./parts.tsx";
import type { Mark, Span } from "./parts.tsx";
import { T } from "./text.ts";

type Phase = "ready" | "guess" | "found" | "empty";

/** `back` is always in the bar; `bar` (new numbers, steeper) whenever she is not answering a guess. */
export function KittyGuess({ total, back, bar }: { total: number; back: ReactNode; bar: (found: boolean) => ReactNode }) {
  const k = useKitty();
  const [steps, setSteps] = useState<readonly Span[]>([{ lo: 1, hi: total }]);
  const [marks, setMarks] = useState<readonly Mark[]>([]);
  const [phase, setPhase] = useState<Phase>("ready");
  const span = last(steps);
  const g = Math.floor((span.lo + span.hi) / 2);
  useHelp(phase === "ready" ? T.gHelpReady : phase === "guess" ? T.gHelpAnswer : phase === "empty" ? T.gRestartHint : T.helpPracticeDone);

  useEffect(() => {
    k.setHat(null);
    k.say(pick(T.gThink, total), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: a round remounts (key)

  const ready = () => {
    k.cut();
    sfx.pop();
    setPhase("guess");
    k.say(pick(T.gFirst, g), { mood: "thinking" });
  };

  const answer = (a: Mark["dir"]) => {
    if (phase !== "guess") return;
    k.cut();
    if (a === "hit") {
      setPhase("found");
      setMarks([...marks, { v: g, dir: "hit" }]);
      setSteps([...steps, { lo: g, hi: g }]);
      k.react("cheer");
      k.say(T.gFound, { mood: "proud" });
      return;
    }
    const next = a === "up" ? { lo: g + 1, hi: span.hi } : { lo: span.lo, hi: g - 1 };
    setMarks([...marks, { v: g, dir: a }]);
    // Her answers contradict each other: nothing is left. Gently start over.
    if (next.lo > next.hi) {
      k.react("wrongPick");
      setPhase("empty");
      k.say(T.gEmpty, { mood: "confused" });
      return;
    }
    sfx.pop();
    setSteps([...steps, next]);
    k.say(next.lo === next.hi ? T.gOnly : T.gIsIt, {
      mood: "thinking",
    });
  };

  const restart = () => {
    k.cut();
    sfx.pop();
    setSteps([{ lo: 1, hi: total }]);
    setMarks([]);
    setPhase("ready");
    k.say(pick(T.gThink, total), { mood: "curious" });
  };

  return (
    <>
      <Scene>
        <div className="hv-board">
          {phase === "guess" && (
            <div className="hv-guess">
              <Txt line={T.gGuessCard} />
              <span className="hv-big">{g}</span>
            </div>
          )}
          <NumberLine total={total} span={span} marks={marks} label={T.numbers(span.lo, span.hi)} />
          <Strip total={total} steps={steps} />
        </div>
      </Scene>
      <Actions>
        {back}
        {phase === "ready" && (
          <>
            <Tap>
              <BigButton onClick={ready}>
                <Txt line={T.gReadyBtn} />
              </BigButton>
            </Tap>
            <Hint line={T.gReadyHint} />
          </>
        )}
        {phase === "guess" && (
          <>
            {/* Number-line order on purpose (R-W7): smaller left, bigger right. No line names a colour. */}
            <Decision className="pl-decision hv-swap">
              <BigButton tone="plain" onClick={() => answer("down")}>
                ‹ <Txt line={T.gSmaller} />
              </BigButton>
              <BigButton tone="plain" onClick={() => answer("hit")}>
                <Txt line={T.gHit} />
              </BigButton>
              <BigButton tone="plain" onClick={() => answer("up")}>
                <Txt line={T.gBigger} /> ›
              </BigButton>
            </Decision>
            <Hint line={T.gAnswerHint} />
          </>
        )}
        {phase === "empty" && (
          <>
            <Tap>
              <BigButton onClick={restart}>
                <Txt line={T.gRestart} />
              </BigButton>
            </Tap>
            <Hint line={T.gRestartHint} />
          </>
        )}
        {phase === "found" && <Hint line={T.practiceDoneHint} />}
        {phase !== "guess" && bar(phase === "found")}
      </Actions>
      <style href="ki-tty-halves" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
