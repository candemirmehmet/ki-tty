// The two shorter worked examples: Turkish -de or -da with the same vowel rule, and German words she invents.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, Scene, Txt, sfx, useHelp, useKitty } from "../../kit/index.ts";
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

/** show: waiting for "Zeig es mir"; watch: KI-tty moves ev herself; do: her turn. */
type LocPhase = "show" | "watch" | "do";

function LocExample({ back, children }: { back: ReactNode; children: ReactNode }) {
  const k = useKitty();
  const [placed, setPlaced] = useState<Readonly<Record<string, Side>>>({});
  const [mark, setMark] = useState<Mark>(null);
  const [phase, setPhase] = useState<LocPhase>("show");
  const done = Object.keys(placed).length === TR_LOC.length;
  useHelp(done ? T.helpChooseOn : phase === "show" ? T.helpLocShow : phase === "watch" ? null : T.helpLoc);
  // In watch, no help line of our own: k.say would drop the demo's `then`; the kit reads the hint instead.

  useEffect(() => {
    k.setHat(null);
    k.say(T.locIntro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // KI-tty moves the first card (ev, last vowel e) herself, then it is her turn.
  // A later line (help button, replay) drops the `then`, so a slow fallback makes the move too; it runs once.
  const moved = useRef(false);
  const demo = () => {
    setPhase("watch");
    setMark("last");
    const move = () => {
      if (moved.current) return;
      moved.current = true;
      setPlaced({ ev: "front" });
      sfx.place();
      k.react("hop");
      k.later(600, () => {
        setPhase("do");
        k.say(T.locNow, { mood: "happy" });
      });
    };
    k.say(T.locDemo, { mood: "thinking", then: () => k.later(300, move) });
    k.later(20000, move);
  };

  const place = (piece: string, spot: string): boolean => {
    if (phase !== "do" || done || placed[piece] || (spot !== "front" && spot !== "back")) return false;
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
        <SortBoard
          cards={TR_LOC}
          placed={placed}
          ends={LOC}
          onPlace={place}
          accepting={phase === "do" && !done}
          trayOff={phase !== "do"}
          mark={done ? "last" : mark}
          guide
        >
          {phase === "show" && (
            <div className="wp-controls">
              <span data-guide="tap" className="wp-tap">
                <BigButton tone="sun" onClick={demo}>
                  <Txt line={T.showBtn} /> ▶
                </BigButton>
              </span>
            </div>
          )}
        </SortBoard>
      </Scene>
      <Actions>
        {back}
        {phase === "show" && <Hint line={T.doShow} />}
        {phase === "watch" && <Hint line={T.doWatch} silent />}
        {phase === "do" && !done && <Hint line={T.doLoc} />}
        {done && children}
      </Actions>
      <style href="ki-tty-word-patterns" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
