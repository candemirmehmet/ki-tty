// Shorter worked examples of the same rule: an orange with and without peel, an empty and a full bottle,
// a big ball and a small marble.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, Scene, celebrate, useKitty } from "../../kit/index.ts";
import { Lab, labHint } from "./Lab.tsx";
import type { LabPhase } from "./Lab.tsx";
import { LOOK, THINGS } from "./parts.tsx";
import type { Thing } from "./parts.tsx";
import { T } from "./text.ts";

export interface Example {
  readonly id: "orange" | "bottle" | "ballMarble";
  readonly things: readonly Thing[];
  readonly text: (typeof T.ex)["orange"];
}

export const EXAMPLES: readonly Example[] = [
  { id: "orange", things: [THINGS.orange, THINGS.orangePeeled], text: T.ex.orange },
  { id: "bottle", things: [THINGS.bottleEmpty, THINGS.bottleFull], text: T.ex.bottle },
  { id: "ballMarble", things: [THINGS.ball, THINGS.marble], text: T.ex.ballMarble },
];

/** `children` are the ways on (next example, practice), shown when both things are tested. */
export function FsExample({ ex, children }: { ex: Example; children: ReactNode }) {
  const k = useKitty();
  const [done, setDone] = useState(false);
  const [phase, setPhase] = useState<LabPhase>("guess");
  const hint = labHint(phase, "each");

  useEffect(() => {
    k.setHat(null);
    k.say(ex.text.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: an example remounts (key) for each new one

  return (
    <>
      <Scene>
        <Lab
          things={ex.things}
          mode="each"
          onPhase={setPhase}
          onDone={() => {
            celebrate(k, "task");
            setDone(true);
            k.say(ex.text.done, { mood: "proud", then: () => k.say(T.moreOrPractice, { mood: "happy" }) });
          }}
        />
      </Scene>
      <Actions>{done ? children : hint && <Hint line={hint} silent />}</Actions>
      <style href="ki-tty-float-sink" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
