import { useState } from "react";
import {
  Actions,
  BigButton,
  Hint,
  KIT,
  MoreExamples,
  NumberChoices,
  PickPlace,
  Scene,
  Txt,
  celebrate,
  must,
  pick as pickLine,
  sfx,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi, Practice } from "../../kit/index.ts";
import { BackwardsLook, TimeStrip, clockTime } from "./parts.tsx";
import type { K } from "./draws.ts";
import { T } from "./text.ts";
import { disp, timeDe, timeTr } from "./time.ts";

const TIMES = [420, 440, 460, 520] as const;
const FEEDBACK: Readonly<Record<number, Bi>> = { 440: T.getupGuessRight, 460: T.getupGuess740, 520: T.getupGuess840, 420: T.getupGuess700 };

/**
 * The school morning: she picks a get-up time, walks the clock card back from 8:00 tile by tile, then plays
 * the morning forward. Example 0 of the examples step; its lines (scene, ask) come from the story's onEnter.
 */
export function Getup({ onMore, practice }: { onMore: () => void; practice: Practice<K> }) {
  const k = useKitty();
  const [pick, setPick] = useState<number | null>(null);
  const [p, setP] = useState(4);
  const [checked, setChecked] = useState(false);
  const walking = pick !== null && p > 0;
  useHelp(pick === null ? T.helpGetupPick : p > 0 ? T.helpGetupWalk : checked ? T.helpUseful : T.helpCheck);

  const choose = (t: number) => {
    k.cut();
    setPick(t);
    k.say(pickLine(T.getupPicked, t));
  };

  const place = (piece: string, spot: string): boolean => {
    if (piece !== "clock" || !(spot.startsWith("t") || spot === "up") || !walking) return false;
    k.cut();
    const j = spot === "up" ? -1 : Number(spot.slice(1));
    if (j !== p - 1) {
      k.say(T.hintGetupWalk);
      return false;
    }
    setP(j);
    if (j === 2) {
      sfx.group();
      k.say(T.getupLeave, { mood: "happy" });
    } else if (j === 0) {
      sfx.group();
      k.say(T.getupDone, { mood: "proud" });
    } else k.say(pickLine(T.getupTile, clockTime(j)));
    return true;
  };

  const check = () => {
    k.cut();
    setChecked(true);
    celebrate(k, "task");
    const fb = must(FEEDBACK[pick ?? 440], "getup feedback");
    k.say(T.getupCheck, { mood: "proud", then: () => k.say(fb, { then: () => k.say(T.useful, { then: () => k.say(T.hintUseful) }) }) });
  };

  const hint = pick === null ? T.hintGetupPick : p > 0 ? T.hintGetupWalk : checked ? T.hintUseful : T.hintCheck;
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <TimeStrip p={p} active={walking} ready={pick !== null} checked={checked} />
        </PickPlace>
      </Scene>
      <Actions>
        <NumberChoices
          options={TIMES}
          onPick={choose}
          picked={pick}
          disabled={pick !== null}
          text={disp}
          say={(t) => ({ de: timeDe(t), tr: timeTr(t) })}
        />
        {p === 0 && !checked && (
          <BigButton tone="go" pop guide onClick={check}>
            <Txt line={T.checkBtn} />
          </BigButton>
        )}
        {checked && (
          <>
            <MoreExamples line={T.exMore} onClick={onMore} quiet guide />
            {/* Hand-made without the ▶ that PractiseButton adds: its label stays (FT47). */}
            <BigButton tone="go" quiet onClick={() => practice.next()}>
              <Txt line={KIT.practise} />
            </BigButton>
          </>
        )}
        <Hint line={hint} />
      </Actions>
      <BackwardsLook />
    </>
  );
}
