// Step "seconds": she names the three hands, then watches one calm round of the second hand (60 real seconds;
// the clock that runs is the subject, nothing presses her). At 60 the big hand steps one mark and a minute token
// flies to the shelf. While it runs, KI-tty counts every fifth second with the number voice (not in calm mode).
import { useEffect, useRef, useState } from "react";
import { Actions, BigButton, ClockFace, DigitalClock, KIT, Scene, Txt, clockDigits, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { ClockSweep, HandKind } from "../../kit/index.ts";
import { Board, FACE, FaceDisc, FaceTap, HintBox, LABELS60, MARGIN, SEC_COLOR, Shelf, SixtyLook, useTokens } from "./parts.tsx";
import { T } from "./text.ts";

const ORDER: readonly HandKind[] = ["short", "long", "second"];
const NAME_LINE = { short: T.nameHour, long: T.nameMinute, second: T.nameSecond } as const;

export function SecondsBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const tok = useTokens(k.calm);
  const c = useCounting();
  const [named, setNamed] = useState<readonly HandKind[]>([]);
  const [phase, setPhase] = useState<"names" | "ready" | "run" | "done">("names");
  const [sec, setSec] = useState(0);
  const [paused, setPaused] = useState(false);
  const [v, setV] = useState(14 * 60 + 50);
  const [sw, setSw] = useState<ClockSweep | null>(null);
  const sweeps = useRef(0);
  const rounds = useRef(0);

  // One step a second while it runs; leaving the step unmounts the board and stops it.
  useEffect(() => {
    if (phase !== "run" || paused) return;
    const id = window.setInterval(() => setSec((s) => Math.min(60, s + 1)), 1000);
    return () => window.clearInterval(id);
  }, [phase, paused]);

  const endRound = () => {
    k.cut();
    sfx.ding(1);
    const key = ++sweeps.current;
    setSw({ key, from: v, ms: 200, watch: false, onDone: () => setSw((s) => (s?.key === key ? null : s)) });
    setV(v + 1);
    rounds.current += 1;
    // Up to three tokens on the shelf; later rounds still add their minute to the clock.
    if (tok.list.length + (tok.flying ? 1 : 0) < 3) tok.add([{ v: 60, color: SEC_COLOR }]);
    setPhase("done");
    setPaused(false);
    k.say(rounds.current === 1 ? T.secDone : T.secAgain, { mood: "happy" });
  };

  useEffect(() => {
    if (phase !== "run") return;
    if (sec === 30) k.say(T.secHalf);
    // 30 and 60 have their own lines (secHalf, secDone); nothing lights up, the count is only heard.
    else if (sec > 0 && sec < 60 && sec % 5 === 0 && !k.calm) c.run("five", 1, { say: () => String(sec), step: 1 });
    if (sec === 60) endRound();
  }, [sec]); // eslint-disable-line react-hooks/exhaustive-deps

  useHelp(phase === "ready" ? T.helpStart : phase === "run" ? T.helpRun : phase === "done" ? T.helpSecDone : null);

  const tapHand = (h: HandKind) => {
    k.cut();
    k.say(NAME_LINE[h], { mood: "happy" });
    if (named.includes(h)) return;
    const next = [...named, h];
    setNamed(next);
    if (next.length === 3 && phase === "names") {
      setPhase("ready");
      k.say(T.namesDone, { queue: true });
    }
  };

  const start = () => {
    k.cut();
    setSec(0);
    setPaused(false);
    setPhase("run");
    if (rounds.current === 0) k.say(T.secRun);
  };

  const firstOpen = ORDER.find((h) => !named.includes(h));
  const hint = phase === "names" ? T.hintNames : phase === "ready" ? T.hintStart : phase === "run" ? T.hintRun : T.hintSecDone;

  return (
    <>
      <Scene>
        <Board
          clock={
            <ClockFace
              size={FACE}
              margin={MARGIN}
              value={v}
              seconds={sec}
              labels={LABELS60}
              sweep={sw}
              slices={phase === "run" && sec > 0 ? [{ id: "sec", from: 0, to: sec, color: SEC_COLOR }] : []}
              onHandTap={phase === "names" || phase === "ready" ? tapHand : undefined}
              tags={{
                short: named.includes("short") ? T.flagHour : undefined,
                long: named.includes("long") ? T.flagMinute : undefined,
                second: named.includes("second") ? T.flagSecond : undefined,
              }}
              guide={phase === "names" && firstOpen ? { hand: firstOpen } : undefined}
            >
              {tok.flying && <FaceDisc tok={tok.flying} />}
              {/* During the run the show-me hand points at the clock she watches; a tap there reads the hint again. */}
              {phase === "run" && <FaceTap label={T.hintRun} onTap={() => k.say(T.hintRun, { queue: true })} />}
            </ClockFace>
          }
          under={
            <div className="sixty-under">
              <DigitalClock value={v} label={T.clockAria(clockDigits(v))} height={52} />
            </div>
          }
          right={
            <>
              <Shelf tokens={tok.list} label={T.tokenMinute} />
              <HintBox line={hint} />
            </>
          }
        />
      </Scene>
      <Actions compact>
        {phase === "ready" && (
          <BigButton tone="go" pop guide onClick={start}>
            <Txt line={T.btnStart} /> ▶
          </BigButton>
        )}
        {phase === "run" && (
          <BigButton tone="plain" onClick={() => setPaused((p) => !p)}>
            <Txt line={paused ? T.btnGoOn : T.btnPause} />
          </BigButton>
        )}
        {phase === "done" && (
          <>
            <BigButton tone="plain" onClick={start}>
              <Txt line={T.btnRoundAgain} />
            </BigButton>
            <BigButton
              tone="go"
              guide
              onClick={() => {
                k.cut();
                onNext();
              }}
            >
              <Txt line={KIT.next} /> ▶
            </BigButton>
          </>
        )}
      </Actions>
      <SixtyLook />
    </>
  );
}
