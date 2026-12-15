// Step "hour": she turns the big hand one whole round from 15:00; the small hand walks from 3 to 4. At 60 the
// full disc flies to the shelf as an hour token and the hands get their second names.
import { useRef, useState } from "react";
import { Actions, BigButton, ClockFace, DigitalClock, KIT, PASSED_COLOR, Scene, Txt, clampValue, clockDigits, sfx, useHelp, useKitty } from "../../kit/index.ts";
import { Board, FACE, FaceDisc, HintBox, LABELS60, MARGIN, MinuteCard, Nudges, Shelf, SixtyLook, nextNum, useLive, useTokens } from "./parts.tsx";
import { T } from "./text.ts";

const START = 15 * 60;
const END = START + 60;

export function HourBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const tok = useTokens(k.calm);
  const [v, setV] = useState(START);
  const L = useLive(START);
  const [done, setDone] = useState(false);
  const half = useRef(false);

  const complete = () => {
    if (done) return;
    k.cut();
    sfx.group();
    k.react("hop");
    tok.add([{ v: 60, color: PASSED_COLOR }]);
    setDone(true);
    k.say(T.hourDone, { mood: "happy" });
    k.say(T.hourNames, { queue: true });
    k.say(T.hourSum, { queue: true });
  };

  const set = (x: number) => {
    const to = clampValue(x, START, END);
    setV(to);
    L.setLive(to);
    if (to === START + 30 && !half.current) {
      half.current = true;
      k.say(T.hourHalf);
    }
    if (to >= END) complete();
  };

  useHelp(done ? T.helpHourDone : null);

  return (
    <>
      <Scene>
        <Board
          clock={
            <ClockFace
              size={FACE}
              margin={MARGIN}
              value={v}
              min={START}
              max={END}
              drive={done ? "none" : "long"}
              numberTap={done ? "off" : "forward"}
              pace={200}
              labels={LABELS60}
              onChange={(x, how) => {
                setV(x);
                L.onChange(x, how);
              }}
              onStep={(x, dir) => {
                L.onStep(x, dir);
                if (x === START + 30 && dir > 0 && !half.current) {
                  half.current = true;
                  k.say(T.hourHalf);
                }
              }}
              onSettle={(x) => {
                if (x >= END) complete();
              }}
              slices={done || tok.flying ? [] : [{ id: "hour", from: START, to: "hand", color: PASSED_COLOR }]}
              tags={done ? { short: T.flagHour2, long: T.flagMinute2 } : { short: T.flagHour, long: T.flagMinute }}
              guide={done ? undefined : { knob: "from", number: { n: nextNum(L.live), kind: "to" } }}
            >
              {tok.flying && <FaceDisc tok={tok.flying} />}
            </ClockFace>
          }
          under={
            <Nudges back={T.nudgeBack} on={T.nudgeOn} onBack={() => set(v - 1)} onOn={() => set(v + 1)} disabled={done}>
              <DigitalClock value={L.live} label={T.clockAria(clockDigits(L.live))} height={52} />
            </Nudges>
          }
          right={
            <>
              <Shelf tokens={tok.list} label={T.tokenHour} />
              <MinuteCard m={done ? 0 : L.live - START} color={PASSED_COLOR} />
              <HintBox line={done ? T.hintNext : T.hintHour} />
            </>
          }
        />
      </Scene>
      <Actions compact>
        {done && (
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
