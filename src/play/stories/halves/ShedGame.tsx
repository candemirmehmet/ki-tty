// The sheds in a row, and the fence game played on them: place the fence, ask, the empty half fades.
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, FLY, Hint, Person, PickPlace, Piece, SHOW_BEAT, Scene, Spot, TapButton, Txt, calmMotion, pick, sfx, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { gapTracks, pitchFor, shedButton } from "./draws.ts";
import { FenceSvg, KeySvg, LOOK, ShedSvg, Strip, Tap, halving, last, size } from "./parts.tsx";
import type { ShedState, Span } from "./parts.tsx";
import { T } from "./text.ts";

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
  const b = shedButton(p);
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
            <TapButton
              key={i}
              quiet
              className="hv-shed"
              data-guide="tap"
              style={{ width: b.width, marginLeft: b.margin, marginRight: b.margin }}
              aria-label={k.t(label)}
              onClick={() => onOpen(i)}
            >
              {body}
            </TapButton>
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
 * KI-tty fades. `after` shows once KI-tty is found; `children` are always in the bar, then `bar(found)` (practice).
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
  bar,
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
  bar?: (found: boolean) => ReactNode;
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
  useWatch(showing);
  useHelp(phase === "found" ? doneHelp : phase === "ask" ? T.helpAsk : phase === "open" ? T.helpOpen : canShow ? T.helpShow : T.helpFence);
  const p = pitchFor(n);
  // Gaps closer than 48 px would overlap, so they take turns on 2 (16 sheds) or 3 (32 sheds) tracks.
  const tracks = gapTracks(p);
  const best = Math.ceil(Math.log2(n));
  const trackRef = useRef<HTMLDivElement>(null);
  const gapsRef = useRef<readonly number[]>([]);
  // The gap under the finger or the mouse while the fence is dragged: its leader and tick light up.
  const [dragging, setDragging] = useState(false);
  const [over, setOver] = useState<number | null>(null);

  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => {
      const els = trackRef.current?.querySelectorAll<HTMLElement>(".hv-gap") ?? [];
      let hit: number | null = null;
      for (const [i, el] of [...els].entries()) {
        const r = el.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) hit = gapsRef.current[i] ?? null;
      }
      setOver(hit);
    };
    const end = () => {
      setDragging(false);
      setOver(null);
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", end);
    document.addEventListener("pointercancel", end);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", end);
      document.removeEventListener("pointercancel", end);
    };
  }, [dragging]);

  useEffect(() => {
    k.setHat(null);
    if (solved) k.say(afterLine ?? intro, { mood: "happy" });
    else k.say(intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the game remounts (key) for each visit or round

  // true: the kit plays the place sound; false is her wrong pick and follows WRONG_PICK.
  const place = (_piece: string, spot: string): boolean => {
    const g = Number(spot.replace("gap-", ""));
    if (phase !== "place" || !(g >= span.lo && g < span.hi)) return false;
    setFence(g);
    setPhase("ask");
    return true;
  };

  const ask = () => {
    if (phase !== "ask" || fence === null || showing) return;
    k.cut();
    cut(fence);
  };

  // KI-tty shows the first cut once: the fence flies to the middle, she asks herself, then "Jetzt du".
  const show = () => {
    if (!canShow) return;
    k.cut();
    setShowing(true);
    setFence(mid);
    setPhase("ask");
    k.say(T.demo1, {
      mood: "proud",
      then: () =>
        k.say(T.demo2, {
          mood: "curious",
          then: () => k.later(SHOW_BEAT.beat, () => cut(mid, T.nowYou)),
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
    if (kept === 1) k.later(SHOW_BEAT.short, () => sfx.group());
    setSteps([...steps, isLeft ? { lo: span.lo, hi: g } : { lo: g + 1, hi: span.hi }]);
    setFence(null);
    setPhase(kept === 1 ? "open" : "place");
    const comment =
      kept === 1
        ? T.oneLeft
        : kept === other
          ? T.half
          : Math.abs(kept - other) === 1
            ? T.nearHalf
            : kept > other
              ? T.more
              : T.lucky;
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
    k.cut();
    sfx.meow();
    setPhase("found");
    k.react("cheer");
    const sayAfter = afterLine ? () => k.say(afterLine, { mood: "happy" }) : undefined;
    k.say(T.found, {
      mood: "proud",
      then: cuts > best ? () => k.say(pick(T.middleTip, n), { mood: "curious", then: sayAfter }) : sayAfter,
    });
  };

  const gaps = phase === "place" ? Array.from({ length: size(span) - 1 }, (_, i) => span.lo + i) : [];
  gapsRef.current = gaps;
  const fenceId = `fence-${cuts}`;

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="hv-board">
            <div className="hv-top">
              <Opa />
              <div className="hv-fencebox" onPointerDownCapture={() => setDragging(phase === "place")}>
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
                    transition={calmMotion(k.calm, FLY)}
                  >
                    <FenceSvg h={p * 1.1} />
                  </motion.span>
                )
              }
              track={
                <div ref={trackRef} className="hv-track" style={{ width: n * p, height: tracks * 50 + 2 }}>
                  {gaps.map((g) => {
                    const top = (g % tracks) * 50 + 2;
                    return [
                      <Spot
                        key={g}
                        id={`gap-${g}`}
                        label={T.gap(g, g + 1)}
                        className="hv-gap"
                        style={{
                          position: "absolute",
                          left: g * p - 24,
                          top,
                          width: 48,
                          height: 48,
                        }}
                      >
                        <FenceSvg h={36} ghost />
                      </Spot>,
                      // Right after its Spot, so `.hv-gap:focus-visible + .hv-lead` finds it. From the grass down to the target.
                      <span key={`lead-${g}`} className={`hv-lead${over === g ? " is-over" : ""}`} aria-hidden="true" style={{ left: g * p, top: -12, height: top + 12 }} />,
                    ];
                  })}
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
        {bar?.(phase === "found")}
      </Actions>
      <style href="ki-tty-halves" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
