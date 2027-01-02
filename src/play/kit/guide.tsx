// "What do I do now?" One place answers it for every story.
// 1. The help line: the story's explanation of the step on screen (StepDef.help, or useHelp in a part).
//    KI-tty's help button says it; without one, the hint under the scene is read again.
// 2. The show-me hand: numbered rings on what to take (1) and where to put it (2), and a hand that makes
//    the move once. It comes by itself once per step when she has done nothing for a while, and at once on the
//    help button. Targets are found on the page, never inside a Decision (`data-decision`): `data-guide="tap"`,
//    then `data-guide="from" | "to"` set by the story, otherwise the first free Piece and the first open Spot.
//    A knob with `data-guide-dir` is shown as an arc along the rim of its clock or dial. Then a ToKitty piece
//    and KI-tty, the only big button (not while a Decision waits), the first Decision as a whole (one ring, no hand),
//    the Hint (one ring).
// In calm mode the hand does not move: it rests on what to take, the rings stay still.
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { last as lastOf } from "./at.ts";
import { arcPoints, handAct, handMiss, handStart, handTick, sweepTo } from "./hand.ts";
import type { GuideDir, HandClock, Pt } from "./hand.ts";
import { sfx } from "./sound.ts";
import { isActivated, isSpeaking, speakLine } from "./speech.ts";
import { FROM_ONLY_SWEEP_DEG, HAND_MOVE, HAND_TIMING, SECOND_TAP_MS } from "./tuning.ts";
import { isWatching, useWatching } from "./turn.tsx";
import type { Bi, Lang } from "./types.ts";
import { calmMotion } from "./motion.ts";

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

// The last two taps, seen before any handler (capture on window). A tap counts at pointerdown, since the clock and
// the dial answer on pointer events before any click; a key press counts at its click (detail 0).
let clickAt = -Infinity;
let clickBefore = -Infinity;
const tapped = () => {
  clickBefore = clickAt;
  clickAt = performance.now();
};
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", tapped, { capture: true });
  window.addEventListener("click", (e) => e.detail === 0 && tapped(), { capture: true });
}

/** Tests only: each test starts with no click behind it, whatever the test before it clicked. */
export function forgetClicks(): void {
  clickAt = -Infinity;
  clickBefore = -Infinity;
}

/**
 * True for the second tap of a double tap. It lands on whatever took the place of the choice she just picked (a
 * not-yet button, the hint), so answering it would repeat the line KI-tty is about to say.
 */
export function isSecondTap(): boolean {
  return clickAt - clickBefore < SECOND_TAP_MS;
}

/** A tap on something not open yet: the look-again sound, the help (or the hint) as an aside, and the hand. */
export function notYet(lang: Lang): void {
  if (isSecondTap()) return;
  sfx.lookAgain();
  const { help, hint } = helpNow();
  const line = help ?? hint;
  if (line) speakLine(line, lang, { aside: true });
  showMe();
}

/** What the help button says now: a part's help, the step's help, or nothing (then the hint is read). */
export function helpNow(): { help: Bi | null; hint: Bi | null } {
  return { help: store.partHelp ?? store.stepHelp, hint: store.hint };
}

/** The one marker of a decision: spread on the element that holds her choices (Decision, JudgeButtons). */
export const DECISION_ATTR = { "data-decision": "" } as const;
/** The same marker, read back: the hand (find, targets) and KI-tty's sleep check use this, never a literal. */
export const DECISION_SELECTOR = "[data-decision]";

/**
 * Wraps a choice of the story's own (piles, sort targets, rule cards, a digit pad) as a decision.
 * No ring and no hand ends inside it: the hand rings the whole group once, and never points at an answer.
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
type DemoKind = "move" | "tap" | "arc" | "ring";
interface Demo {
  readonly id: number;
  readonly from: Box;
  readonly to: Box | null;
  readonly kind: DemoKind;
  /** "arc" only: centre points along the rim, the first on `from`. */
  readonly path?: readonly Pt[];
}

function box(el: Element): Box | null {
  const r = el.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return null;
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

function mid(b: Box): Pt {
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
}

const DEV = import.meta.env?.DEV === true;
const warned = new WeakSet<Element>();

function hidden(el: Element): boolean {
  return el.closest("[aria-hidden='true'], [inert]") !== null;
}

function find(root: ParentNode, sel: string): Element | null {
  for (const el of root.querySelectorAll(sel)) {
    // The hand never ends inside a decision: a `guide` there would point at an answer.
    if (el.closest(DECISION_SELECTOR)) {
      if (DEV && el.hasAttribute("data-guide") && !warned.has(el)) {
        warned.add(el);
        console.warn("[kit] guide inside a Decision is ignored", el);
      }
      continue;
    }
    if ((el as HTMLButtonElement).disabled) continue;
    // During her show KI-tty may point at a locked piece: it is the one she takes.
    if (!isWatching() && el.getAttribute("aria-disabled") === "true") continue;
    if (hidden(el)) continue;
    if (box(el)) return el;
  }
  return null;
}

/** A knob marked `data-guide-dir`: an arc along the rim, to a `to` in the same clock or dial, else a quarter turn. */
function knobArc(from: Element, fromBox: Box): Omit<Demo, "id"> | null {
  const raw = from.getAttribute("data-guide-dir");
  if (raw === null) return null;
  const face = from.closest(".pl-clock, .pl-dial");
  const faceBox = face && box(face);
  if (!face || !faceBox) return null;
  const centre = mid(faceBox);
  const dir: GuideDir = raw === "ccw" ? "ccw" : "cw";
  const start = mid(fromBox);
  const toEl = find(face, '[data-guide="to"]');
  const to = toEl && !toEl.contains(from) ? box(toEl) : null;
  const sweep = to ? sweepTo(centre, start, mid(to), dir) : FROM_ONLY_SWEEP_DEG;
  return { from: fromBox, to, kind: "arc", path: arcPoints(centre, start, dir, sweep) };
}

/** A control of a decision; `disabled` means answered. */
const OPEN_CONTROL = "button:not(:disabled), input:not(:disabled), select:not(:disabled), [role='slider'], [role='button']";
/**
 * She can press it now, or once KI-tty's show ends (locked: `aria-disabled` while watching). Outside a show,
 * `aria-disabled` is the story's own `disabled` (NumberChoices, JudgeButtons): in every caller the choice is made,
 * and the decision stays on screen beside the button that goes on.
 */
const pressable = (c: Element) => isWatching() || c.getAttribute("aria-disabled") !== "true";

function targets(): Omit<Demo, "id"> | null {
  const root = document.querySelector(".pl-story");
  if (!root) return null;
  const pair = (a: Element | null, b: Element | null): Omit<Demo, "id"> | null => {
    const from = a && box(a);
    if (!from) return null;
    const to = b ? box(b) : null;
    return { from, to, kind: to ? "move" : "tap" };
  };
  const ring = (el: Element | undefined): Omit<Demo, "id"> | null => {
    const b = el && box(el);
    return b ? { from: b, to: null, kind: "ring" } : null;
  };
  // 1. A tap the story marked.
  const tap = find(root, '[data-guide="tap"]');
  if (tap) return pair(tap, null);
  // 2. What to take and where it goes; a knob turns along its rim.
  const from = find(root, '[data-guide="from"]') ?? find(root, ".pl-piece.is-held") ?? find(root, ".pl-piece:not(.pl-to-kitty)");
  const fromBox = from && box(from);
  const arc = from && fromBox ? knobArc(from, fromBox) : null;
  if (arc) return arc;
  const to = find(root, '[data-guide="to"]') ?? find(root, '.pl-spot[data-open="true"]');
  if (from && to && !to.contains(from)) return pair(from, to);
  // 3. Food for KI-tty.
  const food = find(root, ".pl-to-kitty");
  if (food) return pair(food, document.getElementById("pl-kitty"));
  // A decision waits while one of its controls can be pressed now or after KI-tty's show.
  const decisions = [...root.querySelectorAll(DECISION_SELECTOR)].filter((d) => !hidden(d) && box(d));
  const waiting = decisions.find((d) => [...d.querySelectorAll(OPEN_CONTROL)].some(pressable));
  // 4. The only big button outside decisions and practice, unless a decision waits: beside one, that button is the
  //    way back or «Jetzt üben», and tapping it would lead her away from the choice.
  if (!waiting) {
    const buttons = [...root.querySelectorAll(".pl-actions .pl-big:not(:disabled)")].filter(
      (b) => !b.closest(".pl-practice") && !b.closest(DECISION_SELECTOR),
    );
    const [only] = buttons;
    if (buttons.length === 1 && only) return pair(only, null);
  }
  // 4b. Every decision on the board is answered: the round is over, and the hand points at "Nochmal" (B13).
  if (!waiting && decisions.length > 0) {
    const again = find(root, ".pl-practice .pl-big");
    if (again) return pair(again, null);
  }
  // 5. A decision is ringed as a whole, never one of its choices.
  const decision = waiting ?? decisions[0];
  if (decision) return ring(decision);
  // 6. The hint.
  return ring([...root.querySelectorAll(".pl-hint")].find((h) => !hidden(h) && box(h)));
}

function Ring({ b, n, calm }: { b: Box; n?: number; calm: boolean }) {
  const pad = 8;
  return (
    <motion.div
      className="pl-guide-ring"
      style={{ left: b.x - pad, top: b.y - pad, width: b.w + pad * 2, height: b.h + pad * 2 }}
      initial={{ opacity: 0 }}
      animate={calm ? { opacity: 1 } : { opacity: 1, scale: [1, 1.06, 1] }}
      transition={calmMotion(calm, { scale: { repeat: Infinity, duration: HAND_MOVE.ringS } })}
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
    // The tick runs only while the hand can still come by itself (P12): once it was shown in this step (once per
    // step) and during her show (this effect starts again when the show ends) it stops; a step change or showMe()
    // starts it again. A spent clock or a show only ever returned "no show", so nothing she sees changes.
    let tick = 0;
    const spent = () => HAND_TIMING.oncePerStep && clock.current?.shown === true;
    const stop = () => {
      window.clearInterval(tick);
      tick = 0;
    };
    const run = () => {
      const before = clock.current;
      if (!before) return;
      // Behind the start screen (deep link, reload) the step has not begun for her: its clock starts at her tap.
      if (!isActivated()) {
        clock.current = { ...before, since: Date.now(), quietSince: null };
        return;
      }
      const r = handTick(before, Date.now(), { speaking: isSpeaking(), watching: isWatching() });
      clock.current = r.show && !show() ? handMiss(before, r.clock) : r.clock;
      if (spent()) stop();
    };
    const go = () => {
      if (tick === 0 && !watching && !spent()) tick = window.setInterval(run, HAND_TIMING.tickMs);
    };
    go();
    const act = () => {
      off();
      if (clock.current) clock.current = handAct(clock.current, Date.now());
    };
    const step = () => {
      off();
      clock.current = handStart(Date.now());
      go();
    };
    const now = () => {
      // After the click that asked for it has been handled.
      window.clearTimeout(soon);
      soon = window.setTimeout(() => {
        show();
        clock.current = handStart(Date.now());
        go();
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
      stop();
      window.clearTimeout(soon);
      window.clearTimeout(hide);
    };
  }, [watching]);

  // During her show only a hand the story asked for (showMe) gets here: the idle one is held back above.
  if (!demo) return null;
  const { from, to, kind } = demo;
  if (kind === "ring") {
    return (
      <div className="pl-guide" aria-hidden="true" key={demo.id}>
        <Ring b={from} calm={calm} />
      </div>
    );
  }
  // The hand's fingertip sits on a point; its box is offset from it.
  const at = (p: Pt) => ({ x: p.x - 22, y: p.y - 6 });
  const f = at(mid(from));
  // A move is a straight line from `from` to `to`, an arc a path along the rim; both glide in the move part of
  // the HAND_MOVE timeline (appear, press, move, release, fade), the path points evenly spaced in it.
  const path = kind === "arc" && demo.path ? demo.path.map(at) : kind === "move" && to ? [f, at(mid(to))] : null;
  const glide = (pts: readonly Pt[]) => {
    const inner = pts.slice(1, -1);
    const last = lastOf(pts, "hand glide");
    const k = pts.length - 1;
    return {
      x: [f.x, f.x, f.x, ...inner.map((p) => p.x), last.x, last.x, last.x],
      y: [f.y, f.y, f.y, ...inner.map((p) => p.y), last.y, last.y, last.y],
      opacity: [0, 1, 1, ...inner.map(() => 1), 1, 1, 0],
      scale: [1, 1, 0.82, ...inner.map(() => 0.82), 0.82, 1, 1],
      times: [0, 0.12, 0.28, ...inner.map((_, i) => 0.28 + (0.42 * (i + 1)) / k), 0.7, 0.86, 1],
    };
  };
  const g = path && path.length >= 2 ? glide(path) : null;
  return (
    <div className="pl-guide" aria-hidden="true" key={demo.id}>
      <Ring b={from} n={to ? 1 : undefined} calm={calm} />
      {to && <Ring b={to} n={2} calm={calm} />}
      {calm ? (
        <div className="pl-guide-hand" style={{ left: f.x, top: f.y }}>
          <Hand />
        </div>
      ) : g ? (
        <motion.div
          className="pl-guide-hand"
          // Moved by transform from the corner (P9): no layout per frame; will-change (play.css) keeps it on its own layer.
          style={{ left: 0, top: 0 }}
          initial={{ x: f.x, y: f.y, opacity: 0, scale: 1 }}
          animate={{ x: g.x, y: g.y, opacity: g.opacity, scale: g.scale }}
          transition={{ duration: HAND_MOVE.durationS, times: g.times, repeat: HAND_MOVE.plays - 1, repeatDelay: HAND_MOVE.restS }}
        >
          <Hand />
        </motion.div>
      ) : (
        <motion.div
          className="pl-guide-hand"
          style={{ left: 0, top: 0 }}
          initial={{ x: f.x, y: f.y, opacity: 0 }}
          animate={{ opacity: 1, scale: [1, 0.8, 1] }}
          transition={{ scale: { repeat: Infinity, duration: HAND_MOVE.tapS } }}
        >
          <Hand />
        </motion.div>
      )}
    </div>
  );
}
