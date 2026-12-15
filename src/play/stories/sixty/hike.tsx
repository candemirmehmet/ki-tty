// Step "hike": with Opa up the hill (45 minutes) and down again (45 more), across 15:00 where the full round
// becomes an hour token. Then Opa says "eineinhalb Stunden", KI-tty says "90 Minuten": who is right?
import { useRef, useState } from "react";
import { Actions, BigButton, ClockFace, DigitalClock, KIT, Person, Scene, Txt, clockDigits, sfx, shuffle, useHelp, useKitty } from "../../kit/index.ts";
import type { ClockSlice } from "../../kit/index.ts";
import { HillSvg, KittyHeadSvg } from "./art.tsx";
import { Board, DOWN_COLOR, FACE, FaceDisc, HintBox, LABELS60, MARGIN, MinuteCard, Nudges, PicCard, Shelf, SixtyLook, UP_COLOR, nextNum, useLive, useTokens } from "./parts.tsx";
import { T } from "./text.ts";

const START = 14 * 60;
const TOP = START + 45;
const HOUR = START + 60;
const END = START + 90;

export function HikeBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const tok = useTokens(k.calm);
  const [phase, setPhase] = useState<"up" | "down" | "who" | "end">("up");
  const [v, setV] = useState(START);
  const L = useLive(START);
  const [order] = useState(() => shuffle(["opa", "kitty", "both"] as const));
  const roundSaid = useRef(false);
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
      } else k.say(T.upWrong(v - START), { mood: "thinking" });
      return;
    }
    if (v === END) {
      sfx.group();
      setPhase("who");
      k.say(T.downDone, { mood: "happy" });
      k.say(T.whoRight, { queue: true });
    } else k.say(T.downWrong(v - TOP), { mood: "thinking" });
  };

  const who = (o: "opa" | "kitty" | "both") => {
    k.cut();
    if (o === "opa") k.say(T.whoOpa, { mood: "curious" });
    else if (o === "kitty") k.say(T.whoKitty, { mood: "curious" });
    else {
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
            {order.map((o) => (
              <BigButton key={o} tone="plain" onClick={() => who(o)}>
                <Txt line={o === "opa" ? T.btnOpa : o === "kitty" ? T.btnKitty : T.btnBoth} />
              </BigButton>
            ))}
          </div>
        )}
        {phase === "end" && (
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
        )}
      </Actions>
      <SixtyLook />
    </>
  );
}
