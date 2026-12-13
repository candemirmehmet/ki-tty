// The robot cook's board: a scene, a tray of step cards and a numbered row of places. Shared by the
// sandwich and the practice rounds. `simulate` decides what happens; `useRunner` plays it out step by step.
import { motion } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { BigButton, KIT, MountainIcon, Person, PickPlace, Piece, Spot, Txt, sfx, useKitty } from "../../kit/index.ts";
import type { Bi, Practice } from "../../kit/index.ts";
import type { Box, Routine, StepDef } from "./routines.tsx";
import type { Move } from "./coach.ts";
import { T } from "./text.ts";

/** A step card; `step: null` is the "3 mal" card. */
export interface Card {
  readonly id: string;
  readonly step: StepDef | null;
  readonly foreign?: boolean;
}

export interface Layer {
  readonly step: StepDef;
  readonly ok: boolean;
  readonly n: number;
  readonly miss?: string;
}

interface Frame {
  readonly slot: number;
  readonly layers: readonly Layer[];
  readonly line: Bi;
  readonly ok: boolean;
}

export interface Sim {
  readonly frames: readonly Frame[];
  readonly success: boolean;
  /** Why it is not done yet, beyond what the frames showed. */
  readonly endLine: Bi | null;
  readonly final: readonly Layer[];
}

export const cardLabel = (c: Card): Bi => (c.step ? c.step.label : T.repeatLabel);

export const join = (...lines: Bi[]): Bi => ({ de: lines.map((l) => l.de).join(" "), tr: lines.map((l) => l.tr).join(" ") });

/** Runs the cards literally, in slot order. A step whose needs have not run, or that comes after a step it must precede, goes funny. */
export function simulate(routine: Routine, cards: readonly (Card | null | undefined)[]): Sim {
  const layers: Layer[] = [];
  const at = new Map<string, number>();
  const frames: Frame[] = [];
  let allOk = true;
  let foreign = false;
  let hasRepeat = false;

  cards.forEach((card, slot) => {
    if (!card) return;
    let line: Bi;
    let ok = true;
    if (card.foreign && card.step) {
      line = T.notBelong(card.step.label);
      ok = false;
      foreign = true;
    } else if (!card.step) {
      hasRepeat = true;
      const prev = slot > 0 ? cards[slot - 1] : undefined;
      const idx = prev?.step && !prev.foreign ? at.get(prev.step.id) : undefined;
      const target = idx === undefined ? undefined : layers[idx];
      if (idx === undefined || !target) {
        line = T.repeatNothing;
        ok = false;
      } else {
        layers[idx] = { ...target, n: target.n + 2 };
        if (routine.repeat?.target === target.step.id) line = T.repeatOk(target.step.label);
        else {
          line = T.repeatWrong(target.step.label);
          ok = false;
        }
      }
    } else {
      const s = card.step;
      const missing = Object.keys(s.needs ?? {}).find((id) => {
        const i = at.get(id);
        return i === undefined || (s.needsOk === true && layers[i]?.ok !== true);
      });
      const lateHit = missing === undefined ? Object.keys(s.late ?? {}).find((id) => at.has(id)) : undefined;
      const miss = missing ?? lateHit;
      line = (missing !== undefined ? s.needs?.[missing] : lateHit !== undefined ? s.late?.[lateHit] : undefined) ?? s.say;
      ok = miss === undefined;
      at.set(s.id, layers.length);
      layers.push({ step: s, ok, n: 1, miss });
    }
    if (!ok) allOk = false;
    frames.push({ slot, layers: [...layers], line, ok });
  });

  let endLine: Bi | null = null;
  if (foreign) endLine = T.extraEnd;
  else if (hasRepeat && routine.repeat) {
    const want = routine.repeat.target;
    const i = at.get(want);
    const n = i === undefined ? 0 : (layers[i]?.n ?? 0);
    const step = routine.steps.find((s) => s.id === want);
    if (n < 3 && step) endLine = T.repeatMissing(step.label);
  }
  return { frames, success: allOk && endLine === null, endLine, final: layers };
}

/** Plays a simulation: one card at a time, KI-tty says what she does, the scene changes. */
export function useRunner() {
  const k = useKitty();
  const token = useRef(0);
  const [layers, setLayers] = useState<readonly Layer[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(
    () => () => {
      token.current += 1;
    },
    [],
  );

  const run = (sim: Sim, onEnd: () => void, pause = 350) => {
    token.current += 1;
    const mine = token.current;
    setLayers([]);
    setActive(null);
    setRunning(true);
    const play = (i: number) => {
      if (token.current !== mine) return;
      const f = sim.frames[i];
      if (!f) {
        setActive(null);
        setRunning(false);
        onEnd();
        return;
      }
      setActive(f.slot);
      setLayers(f.layers);
      if (f.ok) sfx.pop();
      else k.react("squash");
      let moved = false;
      const next = () => {
        if (moved) return;
        moved = true;
        k.later(pause, () => play(i + 1));
      };
      k.say(f.line, { mood: f.ok ? "happy" : "confused", then: next });
      // If the line is cut short or no voice ends it, the run still goes on.
      k.later(11000, next);
    };
    k.later(450, () => play(0));
  };

  const show = (l: readonly Layer[]) => {
    token.current += 1;
    setRunning(false);
    setActive(null);
    setLayers(l);
  };

  return { layers, active, running, run, show };
}

/** The scene: the routine's backdrop and the layers in the order they ran. */
export function Kitchen({ routine, layers }: { routine: Routine; layers: readonly Layer[] }) {
  const k = useKitty();
  const target = routine.repeat?.target;
  return (
    <div className="rc-kitchen" role="img" aria-label={k.t(routine.title)}>
      {routine.who && (
        <span className="rc-who">
          <Person who={routine.who} size={46} />
        </span>
      )}
      <svg viewBox="0 0 240 150" aria-hidden="true">
        {routine.backdrop}
        {layers.flatMap((l) => {
          const isTarget = l.step.id === target;
          const copies = isTarget ? 1 : l.n;
          return Array.from({ length: copies }, (_, i) => (
            <motion.g
              key={isTarget ? `${l.step.id}-t${l.n}` : `${l.step.id}-${i}`}
              initial={k.calm ? { opacity: 0 } : { opacity: 0, y: -26 }}
              animate={k.calm ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={k.calm ? { duration: 0.3 } : { type: "spring", stiffness: 260, damping: 15 }}
            >
              <g transform={`translate(${i * 16} ${-i * 6})`}>{l.step.draw(l.ok, isTarget ? l.n : 1, l.miss)}</g>
            </motion.g>
          ));
        })}
      </svg>
    </div>
  );
}

const REPEAT_BOX: Box = [0, 0, 60, 40];
function RepeatPic() {
  return (
    <g>
      <path d="M14 22 a12 12 0 1 1 6 10" fill="none" stroke="#6C7BD9" strokeWidth="4" strokeLinecap="round" />
      <path d="M12 28 L20 33 L23 25" fill="none" stroke="#6C7BD9" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <text x="34" y="28" fontSize="16" fontWeight="bold" fill="#4b58b8">
        3×
      </text>
    </g>
  );
}

function CardFace({ card }: { card: Card }) {
  const s = card.step;
  const box = s ? (s.icon?.box ?? s.box) : REPEAT_BOX;
  return (
    <span className={`rc-face${s ? "" : " is-repeat"}`}>
      <svg viewBox={box.join(" ")} aria-hidden="true">
        {s ? (s.icon?.pic ?? s.draw(true, 1)) : <RepeatPic />}
      </svg>
      <span className="rc-label">
        <Txt line={cardLabel(card)} />
      </span>
    </span>
  );
}

const SPRING = { type: "spring", stiffness: 320, damping: 16 } as const;

export function Board({
  routine,
  cards,
  slots,
  locked,
  showing = false,
  active,
  layers,
  onPlace,
  onTakeBack,
  move = null,
}: {
  routine: Routine;
  cards: readonly Card[];
  slots: readonly (string | null)[];
  /** Not this part of the step: the cards lie flat ("not yet"). */
  locked: boolean;
  /** KI-tty's show runs: the kit locks the cards (the story calls useWatch); the board only drops its own marks. */
  showing?: boolean;
  active: number | null;
  layers: readonly Layer[];
  /** True keeps the card (the kit plays `place`), false refuses it (the kit plays `lookAgain`). */
  onPlace: (cardId: string, slot: number) => boolean;
  onTakeBack: (slot: number) => void;
  /** The next move, marked for the show-me hand. */
  move?: Move;
}) {
  const k = useKitty();
  const byId = new Map(cards.map((c) => [c.id, c]));
  const used = new Set(slots.filter((s): s is string => s !== null));
  const left = cards.filter((c) => !used.has(c.id));
  const put = move && "card" in move ? move : null;
  const back = move && "back" in move ? move.back : null;
  const still = locked || showing;
  return (
    <PickPlace
      onPlace={(piece, spot) => {
        const i = Number(spot.replace("slot-", ""));
        return Number.isInteger(i) ? onPlace(piece, i) : false;
      }}
    >
      <div className="rc-board">
        <div className="rc-top">
          <Kitchen routine={routine} layers={layers} />
          <div className="rc-tray" role="group" aria-label={k.t(T.tray)}>
            {left.map((c, i) => (
              <Piece
                key={c.id}
                id={c.id}
                label={cardLabel(c)}
                disabled={locked}
                wiggle={!still && used.size === 0 && (put ? put.card === c.id : i === 0)}
                guide={!still && put?.card === c.id}
                layoutId={k.calm ? undefined : c.id}
                className="rc-piece"
              >
                <CardFace card={c} />
              </Piece>
            ))}
          </div>
        </div>
        <div className="rc-slots">
          {slots.map((id, i) => {
            const c = id ? byId.get(id) : undefined;
            return (
              <Fragment key={i}>
                {i > 0 && (
                  <svg className="rc-arrow" width="16" height="22" viewBox="0 0 16 22" aria-hidden="true">
                    <path d="M4 3 L12 11 L4 19" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                <Spot
                  id={`slot-${i}`}
                  label={c ? T.slotWith(i + 1, cardLabel(c)) : T.slot(i + 1)}
                  accepts={!still && !c}
                  guide={!still && put?.slot === i}
                  onClick={c && !still ? () => onTakeBack(i) : undefined}
                  className={`rc-slot${c ? " is-filled" : ""}${active === i ? " is-active" : ""}`}
                >
                  <span className="rc-num">{i + 1}</span>
                  {c && (
                    <motion.span
                      className="rc-placed"
                      layoutId={k.calm ? undefined : c.id}
                      transition={SPRING}
                      data-guide={!still && back === i ? "tap" : undefined}
                    >
                      <CardFace card={c} />
                    </motion.span>
                  )}
                  {c && !still && (
                    <span className="rc-back" aria-hidden="true">
                      ↩
                    </span>
                  )}
                </Spot>
              </Fragment>
            );
          })}
        </div>
      </div>
    </PickPlace>
  );
}

/** "Nochmal" (a new routine, never the same one twice in a row) and the "Steiler" switch. */
export function RecipeBar({ practice }: { practice: Practice<"r"> }) {
  const k = useKitty();
  const steep = practice.band === "steep";
  return (
    <div className="pl-practice">
      <BigButton
        tone="go"
        quiet
        onClick={() => {
          k.cut();
          sfx.page();
          practice.next();
        }}
      >
        <Txt line={KIT.again} />
      </BigButton>
      <button type="button" className="pl-steep" aria-pressed={steep} onClick={() => {
          k.cut();
          sfx.page();
          practice.next(steep ? "normal" : "steep");
        }}
      >
        <MountainIcon /> <Txt line={KIT.steeper} />
      </button>
    </div>
  );
}

/** A small way-finding button: back to where she came from, on to another example or to practice. */
export function NavBtn({ line, back = false, onClick }: { line: Bi; back?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className="pl-steep rc-nav"
      onClick={() => {
        sfx.tap();
        onClick();
      }}
    >
      {back && <span aria-hidden="true">◀ </span>}
      <Txt line={line} />
      {!back && <span aria-hidden="true"> ▶</span>}
    </button>
  );
}

export const LOOK = `
.rc-board { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.rc-top { display: flex; align-items: center; justify-content: center; gap: 18px; }
.rc-kitchen { position: relative; width: 256px; height: 160px; flex: none; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 20px; overflow: hidden; }
.rc-kitchen svg { display: block; width: 100%; height: 100%; }
.rc-who { position: absolute; left: 4px; top: 2px; }
.rc-tray { display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: 6px; width: 470px; min-height: 100px; padding: 6px; background: #f3ede3; border-radius: 20px; box-sizing: border-box; }
.pl-piece.rc-piece { width: 82px; height: 86px; padding: 2px; background: #fff; border: 3px solid #e0d3bd; border-radius: 14px; box-shadow: 0 3px 0 #0001; }
.rc-face { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; width: 74px; height: 78px; }
.rc-face svg { width: 68px; height: 42px; }
.rc-face.is-repeat svg { width: 60px; }
.rc-label { font-size: 12.5px; line-height: 1.12; text-align: center; }
.rc-slots { display: flex; align-items: center; gap: 4px; padding-top: 10px; }
.rc-arrow { color: #b9a98e; flex: none; }
.pl-spot.rc-slot { display: grid; place-items: center; width: 88px; height: 94px; background: #fffdf7; border: 3px dashed #cdbfa6; border-radius: 16px; }
.pl-spot.rc-slot.is-filled { background: #fff; border-style: solid; border-color: #e0d3bd; cursor: pointer; }
.pl-spot.rc-slot.is-active { background: #fff7d1; border-color: #F4B942; outline: 4px solid #F4B942; outline-offset: 2px; }
.rc-num { position: absolute; top: -12px; left: -10px; display: grid; place-items: center; width: 26px; height: 26px; font-size: 15px; color: #fff; background: #6c7bd9; border-radius: 13px; }
.rc-placed { display: grid; place-items: center; }
.rc-row .pl-big:disabled { filter: grayscale(0.85) opacity(0.55); box-shadow: none; }
.rc-back { position: absolute; right: -10px; top: -12px; display: grid; place-items: center; width: 28px; height: 28px; font-size: 17px; font-weight: bold; color: #4b58b8; background: #eef0ff; border: 2px solid #6c7bd9; border-radius: 14px; }
.rc-show { display: inline-block; }
.rc-compare { display: flex; align-items: flex-start; justify-content: center; gap: 28px; }
.rc-frame { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.rc-frame h3 { margin: 0; font-size: 20px; }
.rc-done { display: flex; align-items: center; justify-content: center; gap: 28px; }
.rc-idea { max-width: 300px; font-size: 22px; text-align: center; }
.rc-sum { display: flex; align-items: center; gap: 16px; }
.rc-col { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.rc-col > .pl-hint { font-size: 19px; padding: 6px 20px; }
.rc-row { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 14px; }
.rc-row .pl-big { min-height: 60px; padding: 8px 26px; }
.rc-row .pl-hint { max-width: 560px; font-size: 19px; }
.pl-steep.rc-nav { min-height: 60px; }
`;
