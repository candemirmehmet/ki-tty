// Two shorter worked examples: Opa's 10 boxes of 12 eggs (times 10), and a robot's 100 steps of 7 cm
// (times 100 moves two houses). She moves the digits by hand; no WHY round.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, KIT, MathCard, Person, Scene, Txt, celebrate, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { DigitShift } from "./Digits.tsx";
import { EggBoxSvg, LOOK, RobotSvg } from "./parts.tsx";
import { T } from "./text.ts";

export interface Example {
  readonly id: "eggs" | "robot";
  readonly from: number;
  readonly shift: 1 | 2;
  readonly factor: number;
  readonly text: { readonly intro: Bi; readonly done: Bi; readonly pic: Bi; readonly demo1?: Bi; readonly demo2?: Bi };
  readonly pic: ReactNode;
}

export const EXAMPLES: readonly Example[] = [
  {
    id: "eggs",
    from: 12,
    shift: 1,
    factor: 10,
    text: T.ex.eggs,
    pic: (
      <>
        <span style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: 14 }}>
          <Person who="dede" size={52} />
          <Txt line={KIT.dede} />
        </span>
        <span style={{ display: "grid", gridTemplateColumns: "repeat(5, 34px)", gap: 3 }}>
          {Array.from({ length: 10 }, (_, i) => (
            <EggBoxSvg key={i} size={34} />
          ))}
        </span>
      </>
    ),
  },
  {
    id: "robot",
    from: 7,
    shift: 2,
    factor: 100,
    text: T.ex.robot,
    pic: <RobotSvg size={66} />,
  },
];

/** One worked example. `back` is always shown; `children` (next example, practice) once it is done. */
export function TimesExample({ ex, back, children }: { ex: Example; back: ReactNode; children: ReactNode }) {
  const k = useKitty();
  const [done, setDone] = useState(false);
  const [hint, setHint] = useState<Bi | null>(null);
  const { demo1, demo2 } = ex.text;
  const result = ex.from * ex.factor;

  useEffect(() => {
    k.setHat(null);
    k.say(ex.text.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the example's opening line, once per example

  const finish = () => {
    setDone(true);
    celebrate(k, "task");
    k.say(ex.text.done, { mood: "proud", then: () => k.say(T.moreOrPractice, { mood: "happy" }) });
  };

  return (
    <>
      <Scene>
        <div className="tt-head" role="img" aria-label={k.t(ex.text.pic)}>
          {ex.pic}
          <MathCard>
            {ex.from} × {ex.factor} = {done ? result : "?"}
          </MathCard>
        </div>
        <DigitShift
          from={ex.from}
          shift={ex.shift}
          demo={demo1 && demo2 ? { one: demo1, two: demo2 } : undefined}
          onHint={setHint}
          onDone={finish}
        />
      </Scene>
      <Actions>
        {back}
        {done ? children : hint && <Hint line={hint} />}
      </Actions>
      <style href="ki-tty-times-ten" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
