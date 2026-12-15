import { useState } from "react";
import { Actions, Grid, Hint, NumberChoices, PickPlace, Scene, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { GridOutline } from "../../kit/index.ts";
import { CakePieceSvg } from "./art.tsx";
import {
  Chip,
  Label,
  MamaTray,
  NAIL_RESERVE,
  NailSpot,
  NextButton,
  SlotBadge,
  Spool,
  TrayBodySpot,
  TwiceLook,
  cakeCells,
  nailRect,
  rimOutline,
  slotsOf,
  stringLines,
} from "./parts.tsx";
import { T } from "./text.ts";

const P = 40;
const ROWS = 6;
const COLS = 9;
const STRINGS = 4;
const SLOTS = slotsOf(2, 3, 3, 3);

/** Oma's giant tray, three times as long and wide: she predicts, then lays 4 strings and the 9 slots show. */
export function ThreeBoard({ options, onNext }: { options: readonly number[]; onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [pick, setPick] = useState<number | null>(null);
  const [laid, setLaid] = useState(0);
  const done = laid >= STRINGS;
  const laying = pick !== null && !done;
  useHelp(pick === null ? null : done ? T.helpThreeDone : T.helpString);

  const choose = (x: number) => {
    k.cut();
    setPick(x);
    k.say(T.stringsOffer(x), { mood: "curious" });
  };

  const onPlace = (piece: string, spot: string): boolean => {
    if (piece !== "spool" || !laying) return false;
    if (spot === "tray") {
      k.cut();
      k.say(T.stringOnTray, { mood: "thinking" });
      return false;
    }
    if (spot !== "nail") return false;
    const n = laid + 1;
    setLaid(n);
    if (n === STRINGS) {
      k.cut();
      sfx.group();
      const said = pick;
      k.say(T.stringsDone, {
        mood: "happy",
        then: () =>
          c.run("slots", SLOTS.length, {
            speak: true,
            then: () => {
              k.say(T.threeResult, { mood: "proud" });
              if (said !== null) k.say(said === 9 ? T.threeYouRight : T.threeYouOther(said), { queue: true });
            },
          }),
      });
    }
    return true;
  };

  const outlines: GridOutline[] = [rimOutline(ROWS, COLS)];
  if (done) SLOTS.forEach((at, i) => outlines.push({ id: `slot${i}`, at, look: "dashed", color: "#6C7BD9", width: 2, radius: 4 }));
  const cells = done ? SLOTS.flatMap((s, i) => cakeCells(`g${i}`, 2, 3, s.r, s.c, true)) : [];
  const counted = c.shown("slots");

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="twice-board">
            <div className="twice-col" style={{ width: 150 }}>
              <Label line={T.labelMama} />
              <MamaTray r={2} c={3} p={P} />
              <div className="twice-chips">
                <Chip line={T.sideLen(3)} />
                <Chip line={T.sideWid(2)} />
              </div>
              {laying && <Spool guide />}
            </div>
            <div className="twice-col" style={{ width: COLS * P + 56 }}>
              <Grid
                rows={ROWS}
                cols={COLS}
                pitch={P}
                cells={cells}
                pic={<CakePieceSvg size={P - 2} />}
                label={T.labelOma}
                ground="lines"
                outlines={outlines}
                lines={stringLines(laid, 2, 3, 3, ROWS, COLS, P)}
                reserve={{ top: NAIL_RESERVE, right: NAIL_RESERVE, bottom: 8, left: 8 }}
                className="twice-tray"
              >
                {laying && <TrayBodySpot rows={ROWS} cols={COLS} />}
                {laying && <NailSpot at={nailRect(laid, 2, 3, 3, COLS, P)} guide />}
                {SLOTS.slice(0, counted).map((at, i) => (
                  <SlotBadge key={i} at={at} n={i + 1} />
                ))}
              </Grid>
              <div className="twice-row" style={{ paddingLeft: 8 }}>
                <Label line={T.labelOma} />
                <Chip line={T.sideLen(COLS)} />
                <Chip line={T.sideWid(ROWS)} />
              </div>
            </div>
          </div>
        </PickPlace>
        <Hint line={pick === null ? T.hintPredict : done ? T.hintNext : T.hintString} />
      </Scene>
      <Actions compact>
        {pick === null && <NumberChoices options={options} onPick={choose} guide />}
        {done && <NextButton onClick={onNext} />}
      </Actions>
      <TwiceLook />
    </>
  );
}
