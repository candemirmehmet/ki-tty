// Practice rounds: a Turkish word onto -ler or -lar, or a German compound built in order and read from the back.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, PickPlace, Piece, Scene, Spot, Txt, sfx, shuffle, useHelp, useKitty } from "../../kit/index.ts";
import { Compose, CompoundWord, DE_ART, LOOK, joinWord } from "./art.tsx";
import { DeCard } from "./Compound.tsx";
import { PLURAL, SortBoard, lastVowel, sideOf } from "./Plural.tsx";
import type { Mark, Side } from "./Plural.tsx";
import { GLOSS, T } from "./text.ts";
import type { TrWord } from "./text.ts";

const STYLE = (
  <style href="ki-tty-word-patterns" precedence="default">
    {LOOK}
  </style>
);

export function TrRound({ word, children }: { word: TrWord; children: ReactNode }) {
  const k = useKitty();
  const [placed, setPlaced] = useState<Readonly<Record<string, Side>>>({});
  const [mark, setMark] = useState<Mark>(null);
  const done = placed[word.w] !== undefined;
  const v = lastVowel(word.w);
  useHelp(done ? T.helpRoundDone : T.helpTr);

  useEffect(() => {
    k.setHat(null);
    k.say(T.pTrScene(word.w, word.de), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (_piece: string, spot: string): boolean => {
    if (done || (spot !== "front" && spot !== "back")) return false;
    k.cut();
    const side = sideOf(word.w);
    if (spot !== side) {
      setMark("last");
      k.say(T.pTrTry(word.w), { mood: "thinking" });
      return false;
    }
    setPlaced({ [word.w]: side });
    setMark("last");
    sfx.done();
    k.react("cheer");
    k.say(T.pTrRight(word.w + PLURAL[side], v), { mood: "happy", then: () => k.say(T.pMore, { mood: "curious" }) });
    return true;
  };

  const show = () => {
    k.cut();
    setMark("last");
    k.say(T.pShow(word.w, v), { mood: "thinking" });
  };

  return (
    <>
      <Scene>
        {/* The hand first points at the vowel button; once the vowel is lit, it takes the card to its pile. */}
        <SortBoard cards={[word]} placed={placed} ends={PLURAL} onPlace={place} accepting={!done} mark={mark} guide={mark !== null}>
          {!done && (
            <div className="wp-controls">
              <span data-guide={mark === null ? "tap" : undefined} className="wp-tap">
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
        {children}
      </Actions>
      {STYLE}
    </>
  );
}

type Phase = "build" | "ask" | "done";

export function DeRound({ parts, children }: { parts: readonly string[]; children: ReactNode }) {
  const k = useKitty();
  const word = joinWord(parts);
  const last = parts[parts.length - 1] ?? "";
  const [filled, setFilled] = useState<readonly string[]>([]);
  const [tray] = useState(() => shuffle(parts));
  const [options] = useState(() => shuffle(parts));
  const [phase, setPhase] = useState<Phase>("build");
  const [hl, setHl] = useState(false);
  const want = phase === "build" ? parts[filled.length] : undefined;
  useHelp(phase === "build" ? T.helpDeBuild : phase === "ask" ? T.helpDeAsk : T.helpRoundDone);

  useEffect(() => {
    k.setHat(null);
    k.say(T.pDeScene(word, parts[0] ?? ""), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (piece: string, spot: string): boolean => {
    const j = filled.length;
    if (phase !== "build" || spot !== `slot${j}`) return false;
    k.cut();
    if (parts[j] !== piece) {
      k.say(T.pDeOrder, { mood: "thinking" });
      return false;
    }
    const next = [...filled, piece];
    setFilled(next);
    if (next.length === parts.length) {
      sfx.group();
      setPhase("ask");
      k.say(T.pDeAsk(word), { mood: "thinking" });
    }
    return true;
  };

  const pick = (p: string) => {
    k.cut();
    if (p === last) {
      setPhase("done");
      setHl(true);
      sfx.done();
      k.react("cheer");
      k.say(T.pDeRight(word, last, GLOSS[last] ?? last), { mood: "happy", then: () => k.say(T.pMore, { mood: "curious" }) });
    } else {
      sfx.lookAgain();
      setHl(true);
      k.say(T.pDeTry(last), { mood: "thinking" });
    }
  };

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
            <div className="wp-tray">
              {tray
                .filter((p) => !filled.includes(p))
                .map((p, i) => (
                  <Piece key={p} id={p} label={T.part(p)} wiggle={i === 0} guide={p === want} layoutId={k.calm ? undefined : `wp-pr-${p}`} className="wp-card">
                    <DeCard w={p} size={0} />
                  </Piece>
                ))}
            </div>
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
            {phase !== "build" && (
              <div className="wp-controls">
                {options.map((o) => (
                  <BigButton key={o} tone="plain" disabled={phase === "done"} onClick={() => pick(o)}>
                    {o}
                    {k.lang === "tr" && GLOSS[o] ? ` (${GLOSS[o]})` : ""}
                  </BigButton>
                ))}
              </div>
            )}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        <Hint line={phase === "build" ? T.doDeBuild : phase === "ask" ? T.doDeAsk : T.doPick} />
        {children}
      </Actions>
      {STYLE}
    </>
  );
}
