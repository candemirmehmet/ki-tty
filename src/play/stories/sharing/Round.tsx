// A practice round: total = g * q + r Guetzli for g plates. She guesses how many each plate gets, then
// deals to see. Steeper: most Guetzli come in packs of ten, which she deals first; the packs that are
// not enough for every plate are opened, then the single ones go round by round (long division by hand).
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, MathCard, NumberChoices, Scene, Txt, answerOptions, celebrate, joined, pick as pickLine, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { GuetzliSvg, Look, TenPackSvg } from "./art.tsx";
import { ONES_COL, afterGuess, guessMistakes, onesCols, plateWidth, resultLead } from "./draws.ts";
import { T } from "./text.ts";

type Phase = "guess" | "tens" | "open" | "deal" | "done";
interface Heap {
  readonly tens: number;
  readonly ones: number;
}
const value = (h: Heap) => h.tens * 10 + h.ones;

// What to do in each phase: the hint under the scene and the help button.
const HINT: Record<Phase, Bi> = { guess: T.hPGuess, tens: T.pDoTens, open: T.pDoOpen, deal: T.pDoRound, done: T.hPDone };
const HELP: Record<Phase, Bi> = { guess: T.helpPGuess, tens: T.helpTens, open: T.helpOpen, deal: T.helpRound, done: T.helpPDone };

/** `back` is always there; `children` (the ways on) only when the round is done, so nothing else is marked. */
export function SharingRound({ g, q, r, steep, back, children }: { g: number; q: number; r: number; steep: boolean; back: ReactNode; children: ReactNode }) {
  const k = useKitty();
  const total = g * q + r;
  const [phase, setPhase] = useState<Phase>("guess");
  const [guess, setGuess] = useState(0);
  const [pile, setPile] = useState<Heap>(() => (steep ? { tens: Math.floor(total / 10), ones: total % 10 } : { tens: 0, ones: total }));
  const [plates, setPlates] = useState<readonly Heap[]>(() => Array.from({ length: g }, () => ({ tens: 0, ones: 0 })));
  const [options] = useState(() => answerOptions(q, guessMistakes(g, q, r), { count: 3, key: "sharing-guess", min: 1 }));
  useHelp(HELP[phase]);

  useEffect(() => {
    k.setHat(null);
    const scene = steep ? joined(T.pSceneLead, total, T.pSceneUnit, T.pSceneTens) : joined(T.pSceneLead, total, T.pSceneUnit);
    k.say(scene, { mood: "curious", then: () => k.say(T.pAsk, { mood: "thinking", then: () => k.say(T.pPick) }) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only intro; each round is keyed by its number

  // `first`: the line of the last move, said before the result. The round is over at once, not after it.
  const finish = (first: Bi) => {
    setPhase("done");
    celebrate(k, "task");
    // Each joined line ends on its number; the next piece follows as its own line.
    const each = joined(...resultLead(guess, q).map((key) => T[key]), q);
    const more = () => k.say(T.pMore, { mood: "curious" });
    const check = () => k.say(joined(T.pMulLead, g * q), { then: r > 0 ? () => k.say(joined(T.pMulRest, total), { then: more }) : more });
    const lines = () => k.say(each, { mood: "proud", then: () => k.say(joined(T.pRest, r), { then: check }) });
    k.say(first, { then: lines });
  };

  const pick = (n: number) => {
    k.cut();
    sfx.pop();
    setGuess(n);
    setPhase(steep ? "tens" : "deal");
    k.say(T[afterGuess(steep)], { mood: "happy", then: () => k.say(steep ? T.pDoTens : T.pDoRound) });
  };

  const dealTens = () => {
    k.cut();
    const per = Math.floor(pile.tens / g);
    const left = pile.tens % g;
    if (per === 0) {
      k.say(T.tensFew, { mood: "thinking", then: () => k.say(T.pDoOpen) });
      setPhase("open");
      return;
    }
    sfx.group();
    setPlates((ps) => ps.map((p) => ({ ...p, tens: p.tens + per })));
    setPile({ tens: left, ones: pile.ones });
    if (left > 0) {
      k.say(pickLine(T.tensDealt, per * 10), { then: () => k.say(T.tensLeft, { mood: "thinking", then: () => k.say(T.pDoOpen) }) });
      setPhase("open");
    } else if (pile.ones < g) {
      finish(pickLine(T.tensDealt, per * 10));
    } else {
      k.say(pickLine(T.tensDealt, per * 10), { mood: "happy", then: () => k.say(T.pDoRound) });
      setPhase("deal");
    }
  };

  const openPacks = () => {
    k.cut();
    sfx.snip();
    const ones = pile.ones + pile.tens * 10;
    setPile({ tens: 0, ones });
    if (ones < g) finish(T.opened);
    else {
      k.say(T.opened, { mood: "happy", then: () => k.say(T.pDoRound) });
      setPhase("deal");
    }
  };

  const round = () => {
    if (phase !== "deal" || pile.ones < g) return;
    k.cut();
    sfx.place();
    const ones = pile.ones - g;
    setPile({ tens: pile.tens, ones });
    const next = plates.map((p) => ({ ...p, ones: p.ones + 1 }));
    setPlates(next);
    const each = next[0] ? value(next[0]) : 0;
    if (ones < g) finish(T.num(each));
    else k.say(T.num(each));
  };

  const width = plateWidth(g);
  const cols = onesCols(width);
  const done = phase === "done";

  return (
    <>
      <Scene>
        <div className="sh-ppile" role="img" aria-label={k.t(T.pPile(value(pile)))}>
          {done && r > 0 && (
            <span className="sh-tag">
              <Txt line={T.rest} />
            </span>
          )}
          {Array.from({ length: pile.tens }, (_, i) => (
            <TenPackSvg key={`t${i}`} h={40} />
          ))}
          {Array.from({ length: pile.ones }, (_, i) => (
            <GuetzliSvg key={`o${i}`} size={pile.ones > 40 ? 15 : 20} />
          ))}
        </div>
        <div className="sh-pplates">
          {plates.map((p, i) => (
            <div key={i} className="sh-pplate" style={{ width }} role="img" aria-label={k.t(T.pPlate(i + 1, value(p)))}>
              <span className="sh-ptens">
                {Array.from({ length: p.tens }, (_, j) => (
                  <TenPackSvg key={j} h={32} />
                ))}
              </span>
              <span className="sh-pones" style={{ gridTemplateColumns: `repeat(${cols}, ${ONES_COL.size}px)` }}>
                {Array.from({ length: p.ones }, (_, j) => (
                  <GuetzliSvg key={j} size={15} />
                ))}
              </span>
              <span className="sh-pnum">{value(p)}</span>
            </div>
          ))}
        </div>
        <div className="sh-ctrl">
          {phase === "guess" && (
            <>
              <p>
                <Txt line={T.pAsk} />
              </p>
              <NumberChoices options={options} onPick={pick} />
            </>
          )}
          {phase === "tens" && (
            <span data-guide="tap" className="sh-tap">
              <BigButton tone="sun" onClick={dealTens}>
                <Txt line={T.tensBtn} />
              </BigButton>
            </span>
          )}
          {phase === "open" && (
            <span data-guide="tap" className="sh-tap">
              <BigButton tone="sun" onClick={openPacks}>
                <Txt line={T.openBtn} />
              </BigButton>
            </span>
          )}
          {phase === "deal" && (
            <>
              <span data-guide="tap" className="sh-tap">
                <BigButton tone="sun" onClick={round}>
                  <Txt line={T.roundBtn} />
                </BigButton>
              </span>
              <p>
                <Txt line={T.roundHint} />
              </p>
            </>
          )}
          {done && (
            <div className="sh-eqs">
              <MathCard delay={0.2}>
                {total} : {g} = {q}
                {r > 0 ? ` ${k.t(T.rest)} ${r}` : ""}
              </MathCard>
              <MathCard delay={0.5}>
                {g} × {q}
                {r > 0 ? ` + ${r}` : ""} = {total}
              </MathCard>
            </div>
          )}
        </div>
      </Scene>
      <Actions>
        <Hint line={HINT[phase]} silent />
        {back}
        {phase === "done" && children}
      </Actions>
      <Look />
    </>
  );
}
