// Two shorter worked examples of the same rule: an orange with and without peel, an empty and a full bottle.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, Scene, sfx, useKitty } from "../../kit/index.ts";
import { LOOK, Lab, THINGS } from "./parts.tsx";
import type { Thing } from "./parts.tsx";
import { T } from "./text.ts";

export interface Example {
  readonly id: "orange" | "bottle";
  readonly things: readonly Thing[];
  readonly text: (typeof T.ex)["orange"];
}

export const EXAMPLES: readonly Example[] = [
  { id: "orange", things: [THINGS.orange, THINGS.orangePeeled], text: T.ex.orange },
  { id: "bottle", things: [THINGS.bottleEmpty, THINGS.bottleFull], text: T.ex.bottle },
];

/** `children` are the ways on (next example, practice), shown when both things are tested. */
export function FsExample({ ex, children }: { ex: Example; children: ReactNode }) {
  const k = useKitty();
  const [done, setDone] = useState(false);

  useEffect(() => {
    k.setHat(null);
    k.say(ex.text.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Scene>
        <Lab
          things={ex.things}
          mode="each"
          onDone={() => {
            sfx.done();
            k.react("cheer");
            setDone(true);
            k.say(ex.text.done, { mood: "proud", then: () => k.say(T.moreOrPractice, { mood: "happy" }) });
          }}
        />
      </Scene>
      <Actions>{done ? children : <Hint line={T.doGuessShort} />}</Actions>
      <style href="ki-tty-float-sink" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
