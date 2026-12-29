import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Card, CountBadge, Hint, NextButton, NumberChoices, PickPlace, Piece, Scene, Spot, Txt, sfx, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { HopCardSvg, JumpCardSvg, StairSvg } from "./art.tsx";
import { BuilderButtons, NumberRow, OpaRuleSign, RouteRow, RouteStrip, StairsLook, Wall, pinsOf, useRouteBuilder, wallWidth } from "./parts.tsx";
import type { Pin } from "./parts.tsx";
import { keyOf, last, routes, sum, ways } from "./routes.ts";
import type { Route, Rule } from "./routes.ts";
import { T } from "./text.ts";

/** five: the story's 5-step stair. normal: a practice round. opa: the steep round with Opa's rule. */
export type CarryMode = "five" | "normal" | "opa";
type Phase = "predict" | "carry" | "build" | "done";

/**
 * The fast way for n steps: she predicts, drags the (n-1)-wall over (every route gets a hop), then builds
 * only the routes that end with a jump. The source of those is the (n-2)-wall, or the (n-3)-wall under
 * Opa's rule (a hop must come before the jump).
 */
export function CarryRound({
  n,
  mode,
  options,
  intro,
  onEnd,
  onNext,
  actions,
}: {
  n: number;
  mode: CarryMode;
  options: readonly number[];
  /** Said on mount (practice rounds); the five step says its own line. */
  intro?: Bi;
  /** The round is done: the parent says the end lines. */
  onEnd: (pick: number) => void;
  /** Given: a "Weiter" button shows once the round is done, so she sees the full wall before moving on. */
  onNext?: () => void;
  actions?: ReactNode;
}) {
  const k = useKitty();
  const rule: Rule = mode === "opa" ? "opa" : "fib";
  const tail: Route = rule === "opa" ? [1, 2] : [2];
  const srcN = n - sum(tail);
  const srcRoutes = useMemo(() => routes(srcN, rule), [srcN, rule]);
  const target = ways(srcN, rule);
  const [phase, setPhase] = useState<Phase>("predict");
  const [pick, setPick] = useState<number | null>(null);
  const [upper, setUpper] = useState<readonly Route[]>([]);
  const [lower, setLower] = useState<readonly Pin[]>([]);
  const [refusals, setRefusals] = useState(0);
  // KI-tty's demo: the route and how many of its cards are in the row. Kept in state and stepped by an
  // effect (cleared only on unmount), so a cut line can never leave the board locked under "Schau zu".
  const [demo, setDemo] = useState<{ cards: Route; at: number } | null>(null);
  const [srcGlow, setSrcGlow] = useState<string | null>(null);
  const demoRef = useRef(false);
  useWatch(demo !== null);

  useEffect(() => {
    if (intro) k.say(intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line, once per round

  const help = useMemo<Bi | null>(() => {
    if (phase === "done") return mode === "five" ? T.helpFiveDone : T.helpPDone;
    if (phase === "predict") return mode === "five" ? T.helpPredict : mode === "opa" ? T.helpPOpaPredict : T.helpP;
    if (mode === "opa") return T.helpPOpa;
    if (phase === "carry") return T.helpCarry;
    return T.helpJumpBuild;
  }, [phase, mode]);
  useHelp(help);

  const refuse = () => setRefusals((r) => r + 1);

  const b = useRouteBuilder(n, {
    rule,
    onTap: () => setSrcGlow(null),
    // With one step left every finish ends with a hop, which is refused: lead her to undo instead.
    onOvershoot: () => {
      k.cut();
      k.react("wrongPick");
      k.say(T.overshootEnd, { mood: "thinking" });
    },
    onRuleRefuse: () => {
      k.cut();
      k.react("wrongPick");
      refuse();
      // A hop now still leaves room for [1, 2] at the end only with 3 or more steps left.
      k.say(n - sum(b.row) >= 3 ? T.opaRefuse : T.opaRefuseEnd, { mood: "thinking" });
    },
    onComplete: (route, fly) => {
      k.cut();
      const key = keyOf(route);
      if (last(route) === 1) {
        k.react("wrongPick");
        refuse();
        k.say(T.endsHop, { mood: "thinking" });
        return { pin: false, twin: key };
      }
      if (lower.some((p) => keyOf(p.r) === key)) {
        k.react("wrongPick");
        refuse();
        k.say(T.duplicate, { mood: "thinking" });
        return { pin: false, twin: key };
      }
      sfx.group();
      const next = [...lower, { r: route, fly }];
      setLower(next);
      setSrcGlow(keyOf(route.slice(0, route.length - tail.length)));
      if (next.length >= target) {
        setPhase("done");
        demoRef.current = false;
        onEnd(pick ?? 0);
      } else if (demoRef.current) {
        demoRef.current = false;
        k.say(T.nowYou, { mood: "curious" });
      }
      return { pin: true };
    },
  });

  const choose = (x: number) => {
    k.cut();
    setPick(x);
    setPhase("carry");
    k.say(T.predicted, { mood: "curious" });
    k.say(T.carry, { queue: true });
  };

  const place = (piece: string, spot: string): boolean | void => {
    if (piece !== "wall" || spot !== "upper" || phase !== "carry") return false;
    k.cut();
    setUpper(routes(n - 1, rule).map((r) => [...r, 1] as Route));
    setPhase("build");
    sfx.group();
    k.say(T.carried, { mood: "happy" });
  };

  const targets = srcRoutes.map((r) => [...r, ...tail] as Route);
  const built = new Set(lower.map((p) => keyOf(p.r)));
  const missing = targets.filter((r) => !built.has(keyOf(r)));

  /** KI-tty builds one jump route herself from the source wall; it counts as built. */
  const showHow = () => {
    k.cut();
    const cards = missing[0];
    if (!cards) return;
    demoRef.current = true;
    b.show([]);
    setDemo({ cards, at: 0 });
    k.say(rule === "opa" ? T.watchOpa : T.watch, { mood: "proud" });
  };

  useEffect(() => {
    if (!demo) return;
    const { cards, at } = demo;
    // A plain timer by design (see `demo` above): a k.later would be dropped by k.cut() and leave the watch on.
    const t = window.setTimeout(
      () => {
        if (at < cards.length - 1) {
          sfx.place();
          b.show(cards.slice(0, at + 1));
          setDemo({ cards, at: at + 1 });
        } else {
          setDemo(null);
          b.finish(cards);
        }
      },
      at === 0 ? 1850 : 450,
    );
    return () => window.clearTimeout(t);
  }, [demo]); // eslint-disable-line react-hooks/exhaustive-deps -- one run per demo step; `b` is this render's builder

  const values = Array.from({ length: n }, (_, i) => (i + 1 < n || phase === "done" ? ways(i + 1, rule) : null));
  const showBtn = phase === "build" && refusals >= 2 && demo === null;
  const upperPins = pinsOf(upper);
  const hint =
    phase === "predict"
      ? T.hintPredict
      : phase === "carry"
        ? T.hintCarry
        : phase === "build"
          ? showBtn
            ? T.hintShow
            : T.hintJumpBuild
          : onNext
            ? T.hintFiveDone
            : null;

  return (
    <>
      <Scene>
        {rule === "opa" && <OpaRuleSign />}
        <PickPlace onPlace={place}>
          <div className="stairs-two">
            <Card className="stairs-treppe" active={phase === "build"}>
              <div role="img" aria-label={k.t(T.stairAria(n, b.at))}>
                <StairSvg n={n} at={b.at} calm={k.calm} />
              </div>
              <RouteRow route={b.row} fly={b.fly} />
            </Card>
            <Card className="stairs-waende" active={phase === "carry"}>
              <div className="stairs-five">
                <div style={{ gridColumn: 1, gridRow: 1 }}>
                  {phase === "predict" || phase === "carry" ? (
                    <Piece id="wall" label={T.wall(n - 1)} guide={phase === "carry"} disabled={phase === "predict"} className="stairs-wallpiece">
                      <Wall n={n - 1} pins={pinsOf(routes(n - 1, rule))} />
                    </Piece>
                  ) : (
                    <Wall n={n - 1} pins={pinsOf(routes(n - 1, rule))} />
                  )}
                </div>
                <div className="stairs-newwall" style={{ width: wallWidth(n) }}>
                  <div className="stairs-wall-title">
                    <Txt line={T.wall(n)} />
                    {upper.length + lower.length > 0 && <CountBadge key={upper.length + lower.length} n={upper.length + lower.length} />}
                  </div>
                  <Spot id="upper" label={T.colHop} accepts={phase === "carry"} guide={phase === "carry"} className="stairs-half">
                    <span className="stairs-half-label">
                      <HopCardSvg size={16} />
                      <Txt line={T.colHop} />
                    </span>
                    {upperPins.map((p, i) => (
                      <RouteStrip key={keyOf(p.r)} route={p.r} size="mini" glow={b.glow === keyOf(p.r)} delay={i * 0.12} />
                    ))}
                  </Spot>
                  <div className="stairs-half stairs-half-low">
                    <span className="stairs-half-label">
                      <JumpCardSvg size={16} />
                      <Txt line={T.colJump} />
                    </span>
                    {lower.map((p) => (
                      <RouteStrip key={keyOf(p.r)} route={p.r} size="mini" layoutId={p.fly} glow={b.glow === keyOf(p.r)} />
                    ))}
                  </div>
                </div>
                <div style={{ gridColumn: 3, gridRow: 2 }}>
                  <Wall n={srcN} pins={pinsOf(srcRoutes)} glow={srcGlow} />
                </div>
              </div>
              <NumberRow values={values} next={phase === "done" ? undefined : n - 1} />
            </Card>
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {phase === "predict" && <NumberChoices options={options} picked={pick} onPick={choose} />}
        {showBtn && (
          <BigButton tone="sun" guide onClick={showHow}>
            <Txt line={T.showBtn} />
          </BigButton>
        )}
        {phase === "done" && onNext && <NextButton onClick={onNext} />}
        {hint && <Hint line={hint} />}
        {/* No card marked: building the jump routes is her task; the hand goes to "Zeig es mir" or the hint. */}
        {phase === "build" && <BuilderButtons b={b} guide={null} />}
        {actions}
      </Actions>
      <StairsLook />
    </>
  );
}
