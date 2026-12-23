// "What do I do now?" One place answers it for every story.
// 1. The help line: the story's explanation of the step on screen (StepDef.help, or useHelp in a part).
//    KI-tty's help button says it; without one, the hint under the scene is read again.
// 2. The show-me hand: numbered rings on what to take (1) and where to put it (2), and a hand that makes
//    the move once. It comes by itself when she has done nothing for a while, and at once on the help button.
//    Targets are found on the page: `data-guide="tap" | "from" | "to"` set by the story win; otherwise the
//    first free Piece and the first open Spot, a ToKitty piece and KI-tty, or the only big button.
// In calm mode the hand does not move: the rings and their numbers stay still.
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { handAct, handMiss, handStart, handTick } from "./hand.ts";
import type { HandClock } from "./hand.ts";
import { isSpeaking } from "./speech.ts";
import { HAND_TIMING } from "./tuning.ts";
import { isWatching, useWatching } from "./turn.tsx";
import type { Bi } from "./types.ts";

interface Store {
  stepHelp: Bi | null;
  partHelp: Bi | null;
  hint: Bi | null;
}
const store: Store = { stepHelp: null, partHelp: null, hint: null };
const demoSubs = new Set<() => void>();
const stepSubs = new Set<() => void>();

/** For the kit: the help line of the step on screen. */
export function setStepHelp(line: Bi | null): void {
  store.stepHelp = line;
}

/** For the kit: the hint under the scene, read again when there is no help line. */
export function setHintLine(line: Bi | null): () => void {
  store.hint = line;
  return () => {
    if (store.hint === line) store.hint = null;
  };
}

/** What the help button says now: a part's help, the step's help, or nothing (then the hint is read). */
export function helpNow(): { help: Bi | null; hint: Bi | null } {
  return { help: store.partHelp ?? store.stepHelp, hint: store.hint };
}

/** The one marker of a decision: spread on the element that holds her choices (Decision, JudgeButtons). */
export const DECISION_ATTR = { "data-decision": "" } as const;

/**
 * Wraps a choice of the story's own (piles, sort targets, rule cards, a digit pad) as a decision.
 * No ring and no hand ends inside it (Task 10): the hand never points at an answer.
 */
export function Decision({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div {...DECISION_ATTR} className={className ?? "pl-decision"}>
      {children}
    </div>
  );
}

/** Show the hand now. */
export function showMe(): void {
  demoSubs.forEach((f) => f());
}

/** For the kit (useSteps): a new step, or the same step again; the hand may come by itself once more. */
export function stepChanged(): void {
  stepSubs.forEach((f) => f());
}

/**
 * A part of a story explains itself: while it is mounted, KI-tty's help button says `line` (it wins over the
 * step's `help`). Pass null for "nothing of my own". Use it when one step has several things to do in a row.
 */
export function useHelp(line: Bi | null): void {
  useEffect(() => {
    if (line === null) return;
    store.partHelp = line;
    return () => {
      if (store.partHelp === line) store.partHelp = null;
    };
  }, [line]);
}

interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}
interface Demo {
  readonly id: number;
  readonly from: Box;
  readonly to: Box | null;
}

function box(el: Element): Box | null {
  const r = el.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return null;
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

function find(root: ParentNode, sel: string): Element | null {
  for (const el of root.querySelectorAll(sel)) {
    if ((el as HTMLButtonElement).disabled) continue;
    // During her show KI-tty may point at a locked piece: it is the one she takes.
    if (!isWatching() && el.getAttribute("aria-disabled") === "true") continue;
    if (el.closest("[aria-hidden='true'], [inert]")) continue;
    if (box(el)) return el;
  }
  return null;
}

function targets(): { from: Box; to: Box | null } | null {
  const root = document.querySelector(".pl-story");
  if (!root) return null;
  const pair = (a: Element | null, b: Element | null) => {
    const from = a && box(a);
    if (!from) return null;
    return { from, to: b ? box(b) : null };
  };
  const tap = find(root, '[data-guide="tap"]');
  if (tap) return pair(tap, null);
  const to = find(root, '[data-guide="to"]') ?? find(root, '.pl-spot[data-open="true"]');
  const from = find(root, '[data-guide="from"]') ?? find(root, ".pl-piece.is-held") ?? find(root, ".pl-piece:not(.pl-to-kitty)");
  if (from && to && !to.contains(from)) return pair(from, to);
  const food = find(root, ".pl-to-kitty");
  if (food) return pair(food, document.getElementById("pl-kitty"));
  const buttons = [...root.querySelectorAll(".pl-actions .pl-big:not(:disabled)")].filter((b) => !b.closest(".pl-practice"));
  if (buttons.length === 1) return pair(buttons[0], null);
  return null;
}

function Ring({ b, n, calm }: { b: Box; n?: number; calm: boolean }) {
  const pad = 8;
  return (
    <motion.div
      className="pl-guide-ring"
      style={{ left: b.x - pad, top: b.y - pad, width: b.w + pad * 2, height: b.h + pad * 2 }}
      initial={{ opacity: 0 }}
      animate={calm ? { opacity: 1 } : { opacity: 1, scale: [1, 1.06, 1] }}
      transition={calm ? undefined : { scale: { repeat: Infinity, duration: 1.1 } }}
    >
      {n !== undefined && <span className="pl-guide-num">{n}</span>}
    </motion.div>
  );
}

function Hand() {
  return (
    <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
      <path
        d="M24 6c3 0 5 2 5 5v17l3-1c3-1 5 0 6 2l2-.5c3-.7 5 .7 6 3l1-.2c3-.5 6 1.5 6 5V46c0 8-6 14-14 14h-6c-5 0-9-2-12-6L10 40c-2-3-1-6 1-7s5-1 7 2l1 1V11c0-3 2-5 5-5z"
        fill="#fff"
        stroke="#3b3a55"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Drawn once by the stage, over everything, never in the way of a click. */
export function GuideLayer({ calm }: { calm: boolean }) {
  const [demo, setDemo] = useState<Demo | null>(null);
  const watching = useWatching();

  const clock = useRef<HandClock | null>(null);

  useEffect(() => {
    let hide = 0;
    let soon = 0;
    let n = 0;
    // A hand left over from before the change would otherwise never be hidden.
    setDemo(null);
    // Her turn starting or ending counts as an action: the clock (and once-per-step) survives this re-run.
    clock.current = clock.current ? handAct(clock.current, Date.now()) : handStart(Date.now());
    // True when the hand is on screen; false when nothing could be pointed at.
    const show = (): boolean => {
      window.clearTimeout(hide);
      const t = targets();
      if (!t) {
        setDemo(null);
        return false;
      }
      n += 1;
      setDemo({ id: n, ...t });
      hide = window.setTimeout(() => setDemo(null), HAND_TIMING.showMs);
      return true;
    };
    const off = () => {
      window.clearTimeout(hide);
      setDemo(null);
    };
    // By itself: once per step, idleMs after KI-tty's speech queue ends, never during her show; capMs bounds the
    // wait when the end of a line is lost (D7 in tuning.ts). A tick that finds nothing to point at does not spend
    // the once: the next tick looks again, so a piece or spot that comes later in the step still gets the hand.
    const tick = window.setInterval(() => {
      const before = clock.current;
      if (!before) return;
      const r = handTick(before, Date.now(), { speaking: isSpeaking(), watching: isWatching() });
      clock.current = r.show && !show() ? handMiss(before, r.clock) : r.clock;
    }, HAND_TIMING.tickMs);
    const act = () => {
      off();
      if (clock.current) clock.current = handAct(clock.current, Date.now());
    };
    const step = () => {
      off();
      clock.current = handStart(Date.now());
    };
    const now = () => {
      // After the click that asked for it has been handled.
      window.clearTimeout(soon);
      soon = window.setTimeout(() => {
        show();
        clock.current = handStart(Date.now());
      }, 60);
    };
    window.addEventListener("pointerdown", act);
    window.addEventListener("keydown", act);
    window.addEventListener("resize", act);
    demoSubs.add(now);
    stepSubs.add(step);
    return () => {
      window.removeEventListener("pointerdown", act);
      window.removeEventListener("keydown", act);
      window.removeEventListener("resize", act);
      demoSubs.delete(now);
      stepSubs.delete(step);
      window.clearInterval(tick);
      window.clearTimeout(soon);
      window.clearTimeout(hide);
    };
  }, [watching]);

  // During her show only a hand the story asked for (showMe) gets here: the idle one is held back above.
  if (!demo) return null;
  const { from, to } = demo;
  const fx = from.x + from.w / 2 - 22;
  const fy = from.y + from.h / 2 - 6;
  const tx = to ? to.x + to.w / 2 - 22 : fx;
  const ty = to ? to.y + to.h / 2 - 6 : fy;
  return (
    <div className="pl-guide" aria-hidden="true" key={demo.id}>
      <Ring b={from} n={to ? 1 : undefined} calm={calm} />
      {to && <Ring b={to} n={2} calm={calm} />}
      {calm ? (
        <div className="pl-guide-hand" style={{ left: fx, top: fy }}>
          <Hand />
        </div>
      ) : to ? (
        <motion.div
          className="pl-guide-hand"
          initial={{ left: fx, top: fy, opacity: 0, scale: 1 }}
          animate={{
            left: [fx, fx, fx, tx, tx, tx],
            top: [fy, fy, fy, ty, ty, ty],
            opacity: [0, 1, 1, 1, 1, 0],
            scale: [1, 1, 0.82, 0.82, 1, 1],
          }}
          transition={{ duration: 2.4, times: [0, 0.12, 0.28, 0.7, 0.86, 1], repeat: 1, repeatDelay: 0.3 }}
        >
          <Hand />
        </motion.div>
      ) : (
        <motion.div
          className="pl-guide-hand"
          initial={{ left: fx, top: fy, opacity: 0 }}
          animate={{ opacity: 1, scale: [1, 0.8, 1] }}
          transition={{ scale: { repeat: Infinity, duration: 0.9 } }}
        >
          <Hand />
        </motion.div>
      )}
    </div>
  );
}
