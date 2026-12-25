// Step "hike": with Opa up the hill (45 minutes) and down again (45 more), across 15:00 where the full round
// becomes an hour token. Then Opa says "eineinhalb Stunden", KI-tty says "90 Minuten": who is right?
import { useRef, useState } from "react";
import { Actions, BigButton, ClockFace, DigitalClock, JudgeButtons, KIT, Person, Scene, Txt, clockDigits, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { ClockSlice } from "../../kit/index.ts";
import { HillSvg, KittyHeadSvg } from "./art.tsx";
import { Board, DOWN_COLOR, FACE, FaceDisc, HintBox, LABELS60, MARGIN, MinuteCard, Nudges, PicCard, Shelf, SixtyLook, UP_COLOR, nextNum, useLive, useTokens } from "./parts.tsx";
import { T } from "./text.ts";

const START = 14 * 60;
const TOP = START + 45;
const HOUR = START + 60;
const END = START + 90;
/**
 * The second tap of a double tap on «Beide» lands on «Weiter ▶», which now stands where the verdicts were.
 * Taps on it this soon after «Beide» are dropped, so whoBoth is heard and the step stays.
 */
const NEXT_SETTLE_MS = 500;

export function HikeBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const tok = useTokens(k.calm);
  const [phase, setPhase] = useState<"up" | "down" | "who" | "end">("up");
  const [v, setV] = useState(START);
  const L = useLive(START);
  const roundSaid = useRef(false);
  // A double tap on «Opa» or «KI-tty» says its line once: a repeat of that verdict waits until its line is over.
  const whoRun = useRef<"opa" | "kitty" | null>(null);
  const bothAt = useRef(0);
  const turning = phase === "up" || phase === "down";
  const min = phase === "up" ? START : TOP;
  // Down stops at 60 minutes past the top, the most the minute card can show.
  const max = phase === "up" ? START + 59 : TOP + 60;

  const crossed = (dir: 1 | -1) => {
    if (phase !== "down") return;
    if (dir < 0) {
      tok.remove();
      return;
    }
    tok.add([
      { v: 45, color: UP_COLOR },
      { v: 15, color: DOWN_COLOR },
    ]);
    if (!roundSaid.current) {
      roundSaid.current = true;
      k.say(T.roundFull, { mood: "happy", queue: true });
    }
  };

  const set = (x: number) => {
    const to = Math.max(min, Math.min(max, x));
    if (v < HOUR && to >= HOUR) crossed(1);
    if (v >= HOUR && to < HOUR) crossed(-1);
    setV(to);
    L.setLive(to);
  };

  const done = () => {
    k.cut();
    if (phase === "up") {
      if (v === TOP) {
        sfx.group();
        setPhase("down");
        k.say(T.upDone, { mood: "happy" });
      } else k.say(T.upWrong, { mood: "thinking" });
      return;
    }
    if (v === END) {
      sfx.group();
      setPhase("who");
      k.say(T.downDone, { mood: "happy" });
      k.say(T.whoRight, { queue: true });
    } else k.say(T.downWrong, { mood: "thinking" });
  };

  const who = (o: "opa" | "kitty" | "both") => {
    if (o === whoRun.current) return;
    k.cut();
    if (o !== "both") {
      // Opa and KI-tty are both right, each in part: not a wrong pick, so no wrongPick look.
      whoRun.current = o;
      k.say(o === "opa" ? T.whoOpa : T.whoKitty, {
        mood: "curious",
        then: () => {
          whoRun.current = null;
        },
      });
    } else {
      whoRun.current = null;
      bothAt.current = performance.now();
      sfx.done();
      k.react("cheer");
      setPhase("end");
      k.say(T.whoBoth, { mood: "happy" });
    }
  };

  const live = L.live;
  // Once she has turned, the show-me hand goes to the Hint: the knob ring would point past a right stop.
  const moved = turning && live !== min;
  const slices: ClockSlice[] =
    phase === "up"
      ? [{ id: "up", from: START, to: "hand", color: UP_COLOR }]
      : live < HOUR
        ? [
            { id: "up", from: START, to: TOP, color: UP_COLOR },
            { id: "down", from: TOP, to: "hand", color: DOWN_COLOR },
          ]
        : [{ id: "down2", from: HOUR, to: "hand", color: DOWN_COLOR }];

  useHelp(phase === "down" ? T.helpDown : phase === "who" ? T.helpWho : phase === "end" ? T.helpHikeDone : null);
  const hint = phase === "up" ? T.hintUp : phase === "down" ? T.hintDown : phase === "who" ? T.hintWho : T.hintNext;

  return (
    <>
      <Scene>
        <Board
          clock={
            <ClockFace
              size={FACE}
              margin={MARGIN}
              value={v}
              min={min}
              max={max}
              drive={turning ? "long" : "none"}
              numberTap={turning ? "forward" : "off"}
              pace={200}
              labels={LABELS60}
              onChange={(x, how) => {
                setV(x);
                L.onChange(x, how);
              }}
              onStep={L.onStep}
              onHour={(x, dir) => {
                if (x === HOUR) crossed(dir);
              }}
              slices={slices}
              guide={turning && !moved ? { knob: "from", number: { n: nextNum(live), kind: "to" } } : undefined}
            >
              {tok.flying && <FaceDisc tok={tok.flying} />}
            </ClockFace>
          }
          under={
            <Nudges back={T.nudgeBack} on={T.nudgeOn} onBack={() => set(v - 1)} onOn={() => set(v + 1)} disabled={!turning}>
              <DigitalClock value={live} label={T.clockAria(clockDigits(live))} height={52} />
            </Nudges>
          }
          right={
            turning ? (
              <>
                <PicCard label={T.hill}>
                  <HillSvg t={live - START} calm={k.calm} />
                </PicCard>
                <Shelf tokens={tok.list} label={T.tokenHour} />
                <MinuteCard m={phase === "up" ? live - START : live - TOP} color={phase === "up" ? UP_COLOR : DOWN_COLOR} />
                <HintBox line={hint} guide={moved} />
              </>
            ) : (
              <>
                <Shelf tokens={tok.list} label={T.tokenHour} />
                <div className="sixty-speech" data-gold={phase === "end" || undefined}>
                  <Person who="dede" size={56} />
                  <span className="sixty-bubble">{k.t(T.ninetyLabel)}</span>
                </div>
                <div className="sixty-speech" data-gold={phase === "end" || undefined}>
                  <KittyHeadSvg size={56} />
                  <span className="sixty-bubble">{k.t(T.cardKitty90)}</span>
                </div>
                <HintBox line={hint} guide={phase === "who"} />
              </>
            )
          }
        />
      </Scene>
      <Actions compact>
        {turning && (
          <BigButton tone="plain" pop onClick={done}>
            <Txt line={T.btnDone} />
          </BigButton>
        )}
        {phase === "who" && (
          <div className="sixty-act">
            <JudgeButtons
              choices={[
                { id: "opa", line: T.btnOpa },
                { id: "kitty", line: T.btnKitty },
                { id: "both", line: T.btnBoth },
              ]}
              onPick={who}
            />
          </div>
        )}
        {phase === "end" && (
          <BigButton
            tone="go"
            guide
            onClick={() => {
              if (performance.now() - bothAt.current < NEXT_SETTLE_MS) return;
              k.cut();
              onNext();
            }}
          >
            <Txt line={KIT.next} /> ▶
          </BigButton>
        )}
      </Actions>
      <SixtyLook />
    </>
  );
}
