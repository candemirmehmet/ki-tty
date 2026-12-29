// Practice rounds: a Turkish word onto -ler or -lar, or a German compound built in order and read from the back.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Decision, Hint, PickPlace, Piece, Scene, Spot, Txt, celebrate, pick as pickLine, sfx, shuffle, useHelp, useKitty } from "../../kit/index.ts";
import { Compose, CompoundWord, DE_ART, LOOK } from "./art.tsx";
import { DeCard } from "./Compound.tsx";
import { PLURAL, SortBoard, lastVowel, sideOf } from "./Plural.tsx";
import type { Mark, Side } from "./Plural.tsx";
import { GLOSS, T, TR_VOWELS } from "./text.ts";
import type { TrWord } from "./text.ts";

const STYLE = (
  <style href="ki-tty-word-patterns" precedence="default">
    {LOOK}
  </style>
);

/** `children(done)`: the round's ways on; `done` once the word is placed (the hand then points at Nochmal, B13). */
export function TrRound({ word, children }: { word: TrWord; children: (done: boolean) => ReactNode }) {
  const k = useKitty();
  const [placed, setPlaced] = useState<Readonly<Record<string, Side>>>({});
  const [mark, setMark] = useState<Mark>(null);
  const done = placed[word.w] !== undefined;
  const vi = TR_VOWELS.indexOf(lastVowel(word.w));
  useHelp(done ? T.helpRoundDone : T.helpTr);

  useEffect(() => {
    k.setHat(null);
    k.say(T.pTrScene, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line, once per round

  const place = (_piece: string, spot: string): boolean => {
    if (done || (spot !== "front" && spot !== "back")) return false;
    k.cut();
    const side = sideOf(word.w);
    if (spot !== side) {
      setMark("last");
      k.react("wrongPick");
      k.say(T.pTrTry);
      return false;
    }
    setPlaced({ [word.w]: side });
    setMark("last");
    celebrate(k, "task");
    k.say(pickLine(T.pTrRight, vi), { mood: "happy", then: () => k.say(T.pMore, { mood: "curious" }) });
    return true;
  };

  const show = () => {
    k.cut();
    setMark("last");
    k.say(pickLine(T.pShow, vi), { mood: "thinking" });
  };

  return (
    <>
      <Scene>
        {/* No hand on the vowel button: it lights the vowel and says the rule, so it waits for her own press. */}
        <SortBoard cards={[word]} placed={placed} ends={PLURAL} onPlace={place} accepting={!done} mark={mark} guide>
          {!done && (
            <div className="wp-controls">
              <span className="wp-tap">
                <BigButton tone="plain" onClick={show}>
                  <Txt line={T.showVowel} />
                </BigButton>
              </span>
            </div>
          )}
        </SortBoard>
      </Scene>
      <Actions>
        <Hint line={done ? T.doPick : T.doTr} />
        {children(done)}
      </Actions>
      {STYLE}
    </>
  );
}

type Phase = "build" | "ask" | "done";

/** `children(done)`: the round's ways on; `done` once she named the last part (the hand then points at Nochmal, B13). */
export function DeRound({ parts, children }: { parts: readonly string[]; children: (done: boolean) => ReactNode }) {
  const k = useKitty();
  const last = parts[parts.length - 1] ?? "";
  const [filled, setFilled] = useState<readonly string[]>([]);
  const [tray] = useState(() => shuffle(parts));
  const [options] = useState(() => shuffle(parts));
  const [phase, setPhase] = useState<Phase>("build");
  const [hl, setHl] = useState(false);
  useHelp(phase === "build" ? T.helpDeBuild : phase === "ask" ? T.helpDeAsk : T.helpRoundDone);

  useEffect(() => {
    k.setHat(null);
    k.say(T.pDeScene, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line, once per round

  const place = (piece: string, spot: string): boolean => {
    const j = filled.length;
    if (phase !== "build" || spot !== `slot${j}`) return false;
    k.cut();
    if (parts[j] !== piece) {
      k.react("wrongPick");
      k.say(T.pDeOrder, { mood: "thinking" });
      return false;
    }
    const next = [...filled, piece];
    setFilled(next);
    if (next.length === parts.length) {
      sfx.group();
      setPhase("ask");
      k.say(T.pDeAsk, { mood: "thinking" });
    }
    return true;
  };

  const pick = (p: string) => {
    k.cut();
    if (p === last) {
      setPhase("done");
      setHl(true);
      celebrate(k, "task");
      k.say(T.pDeRight, { mood: "happy", then: () => k.say(T.pMore, { mood: "curious" }) });
    } else {
      k.react("wrongPick");
      setHl(true);
      k.say(T.pDeTry);
    }
  };

  const optionButtons = options.map((o) => (
    <BigButton key={o} tone="plain" disabled={phase === "done"} onClick={() => pick(o)}>
      {o}
      {k.lang === "tr" && GLOSS[o] ? ` (${GLOSS[o]})` : ""}
    </BigButton>
  ));
  const a = DE_ART[parts[parts.length - 2] ?? ""];
  const b = DE_ART[last];

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="wp-join">
            <p className="wp-target-word">
              <CompoundWord parts={parts} lastOn={hl} />
            </p>
            {/* Which piece comes next is hers to read from the word: the tray is a Decision with no hand and no
                wiggle on a piece (the shuffled first piece is often not the next one). Once built the tray is
                empty, so a plain box keeps the layout. */}
            {phase === "build" ? (
              <Decision className="wp-tray">
                {tray
                  .filter((p) => !filled.includes(p))
                  .map((p) => (
                    <Piece key={p} id={p} label={T.part(p)} layoutId={`wp-pr-${p}`} className="wp-card">
                      <DeCard w={p} size={0} />
                    </Piece>
                  ))}
              </Decision>
            ) : (
              <div className="wp-tray" />
            )}
            <div className="wp-slots">
              {parts.map((p, j) => (
                <span key={j} style={{ display: "contents" }}>
                  {j > 0 && <span aria-hidden="true">+</span>}
                  <Spot
                    id={`slot${j}`}
                    label={filled[j] ? T.part(p) : T.slot(j + 1)}
                    accepts={phase === "build" && j === filled.length}
                    className="wp-slot"
                    style={hl && j === parts.length - 1 ? { borderColor: "#c0504d", borderStyle: "solid" } : undefined}
                  >
                    {filled[j] ? <DeCard w={p} size={0} /> : <small><Txt line={T.slot(j + 1)} /></small>}
                  </Spot>
                </span>
              ))}
              {phase === "done" && a && b && (
                <>
                  <span aria-hidden="true">=</span>
                  <Compose a={a} b={b} size={84} />
                </>
              )}
            </div>
            {/* Her pick of the part is a Decision while she asks; answered, the buttons are off and the hand goes on. */}
            {phase === "ask" && <Decision className="wp-controls">{optionButtons}</Decision>}
            {phase === "done" && <div className="wp-controls">{optionButtons}</div>}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        <Hint line={phase === "build" ? T.doDeBuild : phase === "ask" ? T.doDeAsk : T.doPick} />
        {children(phase === "done")}
      </Actions>
      {STYLE}
    </>
  );
}
