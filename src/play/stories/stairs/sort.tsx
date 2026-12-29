import { useState } from "react";
import { Actions, Card, Decision, Hint, KIT, PickPlace, Piece, SameOrDifferent, Scene, Spot, Txt, WhyChooser, at, celebrate, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import { CardSvg, HopCardSvg, JumpCardSvg } from "./art.tsx";
import { RouteStrip, StairsLook, Wall, pinsOf } from "./parts.tsx";
import { keyOf, last, routes } from "./routes.ts";
import type { Route } from "./routes.ts";
import { T } from "./text.ts";

type Side = "hop" | "jump";
type Phase = "sort" | "cut" | "ask" | "over";

const FOUR = routes(4);
const THREE = pinsOf(routes(3));
const TWO = pinsOf(routes(2));
const sideOf = (r: Route): Side => (last(r) === 1 ? "hop" : "jump");
const byKey = (key: string) => FOUR.find((r) => keyOf(r) === key) as Route;

/**
 * The tool, offered after her own 4-step build: sort the 5 routes by their last card, then take the last
 * card away. The hop column then matches the 3-step wall beside it, the jump column the 2-step wall.
 * Stays mounted from sort into why (s.to keeps it); from the step bar the why step starts with all cut.
 */
export function SortBoard({ step, onSame, onWhyRight }: { step: "sort" | "why"; onSame: () => void; onWhyRight: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const fresh = step === "sort";
  const [phase, setPhase] = useState<Phase>(fresh ? "sort" : "over");
  const [placed, setPlaced] = useState<Readonly<Record<string, Side>>>(() =>
    fresh ? {} : Object.fromEntries(FOUR.map((r) => [keyOf(r), sideOf(r)])),
  );
  const [cut, setCut] = useState<readonly string[]>(() => (fresh ? [] : FOUR.map(keyOf)));
  // The "=" signs answer the same-or-different question, so they show only after it: on "gleich", or
  // during the counting help after "anders".
  const [checking, setChecking] = useState(false);
  const eqOn = phase === "over" || checking;

  useHelp(step === "sort" ? (phase === "sort" ? T.helpSort : phase === "cut" ? T.helpCut : T.helpSame) : null);

  const tray = FOUR.filter((r) => !placed[keyOf(r)]);
  const col = (side: Side) => FOUR.filter((r) => placed[keyOf(r)] === side);
  const uncut = [...col("hop"), ...col("jump")].filter((r) => !cut.includes(keyOf(r)));

  const place = (piece: string, spot: string): boolean => {
    const [kind, key] = piece.split(":");
    if (key === undefined) return false;
    if (kind === "chip" && phase === "sort" && (spot === "hop" || spot === "jump")) {
      const r = byKey(key);
      k.cut();
      if (sideOf(r) !== spot) {
        k.react("wrongPick");
        k.say(spot === "hop" ? T.sortWrongToHop : T.sortWrongToJump);
        return false;
      }
      const next: Record<string, Side> = { ...placed, [key]: spot };
      setPlaced(next);
      if (Object.keys(next).length === FOUR.length) {
        sfx.group();
        setPhase("cut");
        k.say(T.sorted, { mood: "happy" });
      }
      return true;
    }
    if (kind === "cut" && phase === "cut" && spot === "box") {
      const next = [...cut, key];
      setCut(next);
      if (next.length === 1) {
        k.cut();
        k.say(T.cutFirst, { mood: "curious" });
      }
      if (next.length === FOUR.length) {
        k.cut();
        setPhase("ask");
        k.say(T.sameQ, { mood: "curious" });
      }
      return true;
    }
    return false;
  };

  const pickSame = (choice: "same" | "different") => {
    k.cut();
    c.clear();
    if (choice === "same") {
      sfx.group();
      setPhase("over");
      k.say(T.same, { mood: "happy" });
      k.say(KIT.whyPrompt, { queue: true });
      onSame();
      return;
    }
    k.react("wrongPick");
    setChecking(true);
    k.say(T.diffGentle, {
      then: () =>
        c.run("hopCol", 3, {
          speak: true,
          then: () =>
            c.run("wall3", 3, {
              speak: true,
              then: () => c.run("jumpCol", 2, { speak: true, then: () => c.run("wall2", 2, { speak: true, then: () => k.say(T.hintSame) }) }),
            }),
        }),
    });
  };

  const why = (id: string) => {
    k.cut();
    c.clear();
    if (id === "a") {
      celebrate(k, "task");
      onWhyRight();
      return;
    }
    k.react("wrongPick");
    if (id === "b") k.say(T.whyGentleB, { then: () => c.run("wall4", 5, { speak: true, then: () => k.say(T.whyOnce) }) });
    else
      k.say(T.whyGentleC, {
        then: () => c.run("hopCol", 3, { speak: true, then: () => c.run("wall3", 3, { speak: true, then: () => k.say(T.whyOnce) }) }),
      });
  };

  /** Counting badges on the column routes: per column, or across both for the 4-step wall. */
  const badge = (side: Side, i: number): number | undefined => {
    const own = c.shown(side === "hop" ? "hopCol" : "jumpCol");
    if (i < own) return i + 1;
    const at = side === "hop" ? i : 3 + i;
    return at < c.shown("wall4") ? at + 1 : undefined;
  };

  const guideChip = phase === "sort" ? tray[0] : undefined;
  const guideCut = phase === "cut" ? uncut[0] : undefined;

  // The drop Spot lies over the column only while sorting: in the cut phase the column holds Pieces, and a
  // button inside a button would break both. While sorting, the two columns are her decision: the hand rings
  // them as one group, never the right one.
  const column = (side: Side) => (
    <div key={side} className="stairs-col" data-side={side}>
      {phase === "sort" && <Spot id={side} label={side === "hop" ? T.colHop : T.colJump} className="stairs-col-spot" />}
      <div className="stairs-wall-title">
        {side === "hop" ? <HopCardSvg size={24} /> : <JumpCardSvg size={24} />}
        <Txt line={side === "hop" ? T.colHop : T.colJump} />
      </div>
      <div className="stairs-col-list">
        {col(side).map((r, i) => {
          const key = keyOf(r);
          const done = cut.includes(key);
          // Keeps its width while hidden, so the rows stay lined up with the wall beside them.
          const eq = (
            <span className="stairs-eq" style={{ visibility: eqOn ? "visible" : "hidden" }}>
              =
            </span>
          );
          return (
            <div key={key} className="stairs-col-row">
              {done && side === "hop" && eq}
              {phase === "sort" ? (
                <RouteStrip route={r} size="chip" bold badge={badge(side, i)} />
              ) : (
                <RouteStrip route={r.slice(0, -1)} size="chip" badge={badge(side, i)} layoutId={`stairs-cut-${key}`} />
              )}
              {phase === "cut" && !done && (
                <Piece id={`cut:${key}`} label={at(r, r.length - 1, "route") === 1 ? T.hopCard : T.jumpCard} guide={guideCut === r} className="stairs-cutpiece">
                  <span className="stairs-card" data-bold="true">
                    <CardSvg c={at(r, r.length - 1, "route")} size={48} />
                  </span>
                </Piece>
              )}
              {done && side === "jump" && eq}
            </div>
          );
        })}
      </div>
    </div>
  );

  // A column lines up row by row with the wall beside it: both list routes in canonical order, rows 48 px high.
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <Card className="stairs-wide">
            <div className="stairs-sort">
              {phase === "sort" && (
                <div className="stairs-tray">
                  {tray.map((r) => (
                    <Piece key={keyOf(r)} id={`chip:${keyOf(r)}`} label={T.routeAria(r)} guide={r === guideChip}>
                      <RouteStrip route={r} size="chip" bold />
                    </Piece>
                  ))}
                </div>
              )}
              <div className="stairs-mid">
                <Wall n={3} pins={THREE} size="chip" counted={c.shown("wall3")} />
                {/* Switches only at the sort's end, when the last chip leaves the tray and focus moves anyway. */}
                {phase === "sort" ? (
                  <Decision className="stairs-cols">
                    {column("hop")}
                    {column("jump")}
                  </Decision>
                ) : (
                  <div className="stairs-cols">
                    {column("hop")}
                    {column("jump")}
                  </div>
                )}
                <Wall n={2} pins={TWO} size="chip" counted={c.shown("wall2")} />
              </div>
              {phase === "cut" && (
                <Spot id="box" label={T.box} accepts guide className="stairs-box">
                  <Txt line={T.box} />
                </Spot>
              )}
            </div>
          </Card>
        </PickPlace>
      </Scene>
      <Actions>
        {step === "sort" && phase === "sort" && <Hint line={T.hintSort} />}
        {step === "sort" && phase === "cut" && <Hint line={T.hintCut} />}
        {step === "sort" && phase === "ask" && (
          <>
            <SameOrDifferent onPick={pickSame} />
            <Hint line={T.hintSame} />
          </>
        )}
        {step === "why" && (
          <>
            <WhyChooser
              prompt={null}
              right="a"
              reasons={[
                { id: "a", text: T.whyA },
                { id: "b", text: T.whyB },
                { id: "c", text: T.whyC },
              ]}
              onPick={why}
            />
            <Hint line={T.hintWhy} />
          </>
        )}
      </Actions>
      <StairsLook />
    </>
  );
}
