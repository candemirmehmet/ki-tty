// Steps 5 and 6: the months on two fists (knuckle = 31 days), then why the trick fits the calendar.
import { useState } from "react";
import type { ReactNode } from "react";
import { Actions, Dial, Hint, MONTHS, PickPlace, Piece, Scene, WhyChooser, sfx, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { Abs, AtPos, DayChip, FistsBoard, MONTHS_1_12, MiniFists, PLACE_X, isHill, len } from "./parts.tsx";
import { T } from "./text.ts";

/** The month card on the deck: the name on top of a stack edge that shows how many are left. */
export function MonthCard({ m, left, extra }: { m: number; left: number; extra?: ReactNode }) {
  const { lang } = useKitty();
  return (
    <span className="year-deck" style={{ boxShadow: Array.from({ length: Math.min(left - 1, 6) }, (_, i) => `${(i + 1) * 2}px ${(i + 1) * 2}px 0 #e9dcc8`).join(", ") || undefined }}>
      {extra}
      <b>{MONTHS[m - 1].long[lang]}</b>
    </span>
  );
}

export const placeLine = (m: number): Bi => (m === 2 ? T.febSay : isHill(m) ? T.hillSay(m) : T.valleySay(m));

export function FistsStepBoard({ onDone }: { onDone: () => void }) {
  const k = useKitty();
  const [placed, setPlaced] = useState<readonly number[]>([]);
  const next = placed.length < 12 ? placed.length + 1 : null;

  const onPlace = (piece: string, spot: string) => {
    if (piece !== "deck" || next === null) return false;
    k.cut();
    if (spot !== `p${PLACE_X[next]}`) {
      k.say(next === 8 && spot === "gap" ? T.gapLine : next === 1 ? T.firstPlace : T.wrongPlace(next, next - 1), { mood: "thinking" });
      return false;
    }
    setPlaced([...placed, next]);
    k.say(placeLine(next), { mood: "happy" });
    if (next === 7) k.say(T.julyEdge, { queue: true, mood: "curious" });
    if (next === 12) {
      sfx.done();
      k.say(T.fistsDone, { mood: "proud" });
      onDone();
    }
    return true;
  };

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="year-board" style={{ height: 470 }}>
            <FistsBoard placed={placed} next={next} markNext guideNext free={next === null} />
            {next !== null && (
              <Abs x={270} y={370}>
                <Piece id="deck" label={T.lblDeck(next)} guide>
                  <MonthCard m={next} left={13 - next} />
                </Piece>
              </Abs>
            )}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        <Hint line={T.hintFists} />
      </Actions>
    </>
  );
}

/** A small year ring with every month's day count. */
export function DaysRing({ size }: { size: number }) {
  return (
    <Dial n={12} size={size} label={T.lblYear} ticks>
      {MONTHS_1_12.map((m) => (
        <AtPos key={m} pos={m} r={size * 0.36} w={26} h={20}>
          <DayChip n={len(m)} size={18} />
        </AtPos>
      ))}
    </Dial>
  );
}

export function WhyBoard({ onRight }: { onRight: () => void }) {
  const k = useKitty();
  const pick = (id: string) => {
    k.cut();
    if (id === "b") k.say(T.whyGentleB, { mood: "thinking" });
    else if (id === "c") k.say(T.whyGentleC, { mood: "thinking" });
    else {
      sfx.done();
      k.react("cheer");
      k.say(T.whyRight, { mood: "happy" });
      onRight();
    }
  };
  return (
    <>
      <Scene>
        <div className="year-board" style={{ height: 556 }}>
          <Abs x={8} y={8}>
            <DaysRing size={130} />
          </Abs>
          <Abs x={150} y={12}>
            <MiniFists width={360} outline={[7, 8]} lit={[7, 8]} />
          </Abs>
          <Abs x={0} y={200} w={660} h={340}>
            <WhyChooser
              prompt={null}
              reasons={[
                { id: "a", text: T.whyA },
                { id: "b", text: T.whyB },
                { id: "c", text: T.whyC },
              ]}
              onPick={pick}
            />
          </Abs>
        </div>
      </Scene>
      <Actions compact>
        <span className="year-hint-wrap" data-guide="tap">
          <Hint line={T.hintWhy} />
        </span>
      </Actions>
    </>
  );
}
