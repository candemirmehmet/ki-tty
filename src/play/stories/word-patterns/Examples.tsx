// The two shorter worked examples: Turkish -de or -da with the same vowel rule, and German words she invents.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, Scene, sfx, useKitty } from "../../kit/index.ts";
import { LOOK } from "./art.tsx";
import { InventExample } from "./Compound.tsx";
import { LOC, SortBoard, sideOf } from "./Plural.tsx";
import type { Mark, Side } from "./Plural.tsx";
import { T, TR_LOC } from "./text.ts";

export const EXAMPLES = ["loc", "invent"] as const;
export type ExampleId = (typeof EXAMPLES)[number];

export function WpExample({ which, back, children }: { which: ExampleId; back: ReactNode; children: ReactNode }) {
  return which === "loc" ? <LocExample back={back}>{children}</LocExample> : <InventExample back={back}>{children}</InventExample>;
}

function LocExample({ back, children }: { back: ReactNode; children: ReactNode }) {
  const k = useKitty();
  const [placed, setPlaced] = useState<Readonly<Record<string, Side>>>({});
  const [mark, setMark] = useState<Mark>(null);
  const done = Object.keys(placed).length === TR_LOC.length;

  useEffect(() => {
    k.setHat(null);
    k.say(T.locIntro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (piece: string, spot: string): boolean => {
    if (done || placed[piece] || (spot !== "front" && spot !== "back")) return false;
    const side = sideOf(piece);
    if (spot !== side) {
      setMark("last");
      k.say(T.tryOther(piece, LOC[spot], LOC[side]), { mood: "thinking" });
      return false;
    }
    const next = { ...placed, [piece]: side };
    setPlaced(next);
    if (Object.keys(next).length === TR_LOC.length) {
      sfx.group();
      sfx.done();
      k.react("cheer");
      k.say(T.locDone, { mood: "proud", then: () => k.say(T.moreOrPractice, { mood: "happy" }) });
    } else k.say(T.placed(piece + LOC[side]), { mood: "happy" });
    return true;
  };

  return (
    <>
      <Scene>
        <SortBoard cards={TR_LOC} placed={placed} ends={LOC} onPlace={place} accepting={!done} mark={done ? "last" : mark} />
      </Scene>
      <Actions>
        {back}
        {!done && <Hint line={T.doLoc} />}
        {done && children}
      </Actions>
      <style href="ki-tty-word-patterns" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
