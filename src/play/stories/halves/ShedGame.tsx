// The sheds in a row, and the fence game played on them: place the fence, ask, the empty half fades.
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, Person, PickPlace, Piece, Scene, Spot, Txt, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { FenceSvg, KeySvg, LOOK, ShedSvg, Strip, Tap, halving, last, size } from "./parts.tsx";
import type { ShedState, Span } from "./parts.tsx";
import { T } from "./text.ts";

/** Room per shed: 16 sheds get 52 px (a 48 px button), 32 get 26 px. */
export const pitchFor = (n: number): number => Math.min(56, Math.floor(832 / n));

/** Opa with his key, the way into the garden. */
export function Opa() {
  const k = useKitty();
  return (
    <span className="hv-who" role="img" aria-label={k.t(T.opaKey)}>
      <span className="hv-who-pic">
        <Person who="dede" size={56} />
        <KeySvg />
      </span>
    </span>
  );
}

/**
 * n sheds; those outside `span` fade. `next` is the one shed that can be clicked open.
 * `overlay` sits on the row (the placed fence), `track` below it (the gaps).
 */
export function ShedRow({
  n,
  span,
  opened = [],
  found = null,
  next = null,
  onOpen,
  onStray,
  overlay,
  track,
}: {
  n: number;
  span: Span;
  opened?: readonly number[];
  found?: number | null;
  next?: number | null;
  onOpen?: (i: number) => void;
  /** A click on a closed shed that is not `next`: say a kind line. */
  onStray?: () => void;
  overlay?: ReactNode;
  track?: ReactNode;
}) {
  const k = useKitty();
  const p = pitchFor(n);
  return (
    <div className="hv-yard">
      <div className="hv-row" style={{ width: n * p }}>
        {Array.from({ length: n }, (_, j) => {
          const i = j + 1;
          const state: ShedState = found === i ? "found" : opened.includes(i) ? "open" : "closed";
          const label = state === "found" ? T.shedFound(i) : state === "open" ? T.shedEmpty(i) : T.shed(i);
          const body = (
            <>
              <ShedSvg w={p - 4} state={state} />
              <span className="hv-num" style={{ fontSize: p < 40 ? 11 : 15 }}>
                {i}
              </span>
            </>
          );
          return i === next && onOpen ? (
            <button key={i} type="button" className="hv-shed" data-guide="tap" style={{ width: p }} aria-label={k.t(label)} onClick={() => onOpen(i)}>
              {body}
            </button>
          ) : (
            <span key={i} className="hv-shed" role="img" style={{ width: p }} aria-label={k.t(label)} data-out={i < span.lo || i > span.hi} onClick={state === "closed" && next !== null ? onStray : undefined}>
              {body}
            </span>
          );
        })}
        {overlay}
      </div>
      <div className="hv-grass" style={{ width: n * p }} />
      {track}
    </div>
  );
}

type Phase = "place" | "ask" | "open" | "found";

/**
 * KI-tty hides in shed `at` of n. Each round she places the fence, asks, and the half without
 * KI-tty fades. `after` shows once KI-tty is found; `children` are always in the bar (practice).
 * `afterLine` is said once she has found KI-tty. `solved` starts with KI-tty already found by middle cuts
 * (coming back to this step from an example). `demo`: a "Zeig es mir" button lets KI-tty make the first cut
 * herself (its lines say 8 and 8, so only for 16 sheds). `doneHint` and `doneHelp` explain the buttons once found.
 */
export function ShedGame({
  n,
  at,
  intro,
  after,
  afterLine,
  solved = false,
  demo = false,
  doneHint,
  doneHelp,
  children,
}: {
  n: number;
  at: number;
  intro: Bi;
  after?: ReactNode;
  afterLine?: Bi;
  solved?: boolean;
  demo?: boolean;
  doneHint: Bi;
  doneHelp: Bi;
  children?: ReactNode;
}) {
  const k = useKitty();
  const [steps, setSteps] = useState<readonly Span[]>(() => (solved ? halving(n, at) : [{ lo: 1, hi: n }]));
  const [fence, setFence] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>(solved ? "found" : "place");
  // KI-tty is making the first cut herself: nothing for her to press until "Jetzt du".
  const [showing, setShowing] = useState(false);
  const span = last(steps);
  const cuts = steps.length - 1;
  const mid = Math.floor((span.lo + span.hi) / 2);
  const canShow = demo && n === 16 && cuts === 0 && phase === "place" && !showing;
  useHelp(
    showing ? T.helpDemo : phase === "found" ? doneHelp : phase === "ask" ? T.helpAsk : phase === "open" ? T.helpOpen : canShow ? T.helpShow : T.helpFence,
  );
  const p = pitchFor(n);
  // Below 50 px two neighbouring 48 px gaps would overlap, so they alternate between two tracks.
  const two = p < 50;
  const best = Math.ceil(Math.log2(n));

  useEffect(() => {
    k.setHat(null);
    if (solved) k.say(afterLine ?? intro, { mood: "happy" });
    else k.say(intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // true: the kit plays the place sound; false: its gentle look-again sound.
  const place = (_piece: string, spot: string): boolean => {
    const g = Number(spot.replace("gap-", ""));
    if (phase !== "place" || !(g >= span.lo && g < span.hi)) return false;
    setFence(g);
    setPhase("ask");
    return true;
  };

  const ask = () => {
    if (phase !== "ask" || fence === null || showing) return;
    cut(fence);
  };

  // KI-tty shows the first cut once: the fence flies to the middle, she asks herself, then "Jetzt du".
  const show = () => {
    if (!canShow) return;
    setShowing(true);
    setFence(mid);
    setPhase("ask");
    k.say(T.demo1, {
      mood: "proud",
      then: () =>
        k.say(T.demo2, {
          mood: "curious",
          then: () => k.later(500, () => cut(mid, T.nowYou)),
        }),
    });
  };

  // Called from a click or from the demo chain started by one; both see the state of before the cut.
  const cut = (g: number, end?: Bi) => {
    setShowing(false);
    const leftN = g - span.lo + 1;
    const rightN = span.hi - g;
    const isLeft = at <= g;
    const kept = isLeft ? leftN : rightN;
    const other = isLeft ? rightN : leftN;
    sfx.whoosh();
    if (kept === 1) k.later(400, () => sfx.group());
    setSteps([...steps, isLeft ? { lo: span.lo, hi: g } : { lo: g + 1, hi: span.hi }]);
    setFence(null);
    setPhase(kept === 1 ? "open" : "place");
    const comment =
      kept === 1
        ? T.oneLeft
        : kept === other
          ? T.half(kept)
          : Math.abs(kept - other) === 1
            ? T.nearHalf(kept)
            : kept > other
              ? T.more(kept)
              : T.lucky(kept);
    const andThen = end ? () => k.say(end, { mood: "happy" }) : undefined;
    k.say(isLeft ? T.left : T.right, {
      mood: "happy",
      then: () =>
        k.say(comment, {
          mood: kept > other + 1 ? "thinking" : "curious",
          then: andThen,
        }),
    });
  };

  const open = () => {
    if (phase !== "open") return;
    sfx.meow();
    setPhase("found");
    k.react("cheer");
    const sayAfter = afterLine ? () => k.say(afterLine, { mood: "happy" }) : undefined;
    k.say(T.found(cuts), {
      mood: "proud",
      then: cuts > best ? () => k.say(T.middleTip(n, best), { mood: "curious", then: sayAfter }) : sayAfter,
    });
  };

  const gaps = phase === "place" ? Array.from({ length: size(span) - 1 }, (_, i) => span.lo + i) : [];
  const fenceId = `fence-${cuts}`;

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="hv-board">
            <div className="hv-top">
              <Opa />
              <div className="hv-fencebox">
                {phase === "place" && (
                  <Piece id={fenceId} label={T.fence} layoutId={k.calm ? undefined : fenceId} wiggle={cuts === 0} className="hv-piece">
                    <FenceSvg h={64} />
                  </Piece>
                )}
              </div>
              <Strip total={n} steps={steps} caption={phase === "found" ? T.took(n, cuts) : undefined} />
            </div>
            <ShedRow
              n={n}
              span={span}
              found={phase === "found" ? at : null}
              next={phase === "open" ? span.lo : null}
              onOpen={open}
              onStray={() => k.say(T.strayShed, { mood: "curious" })}
              overlay={
                fence !== null && (
                  <motion.span
                    className="hv-placed"
                    layoutId={k.calm ? undefined : fenceId}
                    style={{ left: fence * p - (p * 1.1 * 12) / 64 }}
                    transition={{ type: "spring", stiffness: 320, damping: 18 }}
                  >
                    <FenceSvg h={p * 1.1} />
                  </motion.span>
                )
              }
              track={
                <div className="hv-track" style={{ width: n * p, height: two ? 100 : 52 }}>
                  {gaps.map((g) => (
                    <Spot
                      key={g}
                      id={`gap-${g}`}
                      label={T.gap(g, g + 1)}
                      className="hv-gap"
                      guide={g === mid}
                      style={{
                        position: "absolute",
                        left: g * p - 24,
                        top: two && g % 2 === 1 ? 50 : 2,
                        width: 48,
                        height: 48,
                      }}
                    >
                      <FenceSvg h={36} ghost />
                    </Spot>
                  ))}
                </div>
              }
            />
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {canShow && (
          <>
            <Tap>
              <BigButton tone="sun" onClick={show}>
                <Txt line={T.showBtn} />
              </BigButton>
            </Tap>
            <Hint line={T.showHint} />
          </>
        )}
        {phase === "place" && !canShow && <Hint line={T.doFence} />}
        {showing && <Hint line={T.demoHint} />}
        {phase === "ask" && !showing && (
          <>
            <Tap>
              <BigButton tone="sun" onClick={ask}>
                <Txt line={T.askBtn} />
              </BigButton>
            </Tap>
            <Hint line={T.askHint} />
          </>
        )}
        {phase === "open" && (
          <>
            <BigButton onClick={open}>
              <Txt line={T.openBtn} />
            </BigButton>
            <Hint line={T.openHint} />
          </>
        )}
        {phase === "found" && (
          <>
            {after}
            <Hint line={doneHint} />
          </>
        )}
        {children}
      </Actions>
      <style href="ki-tty-halves" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
