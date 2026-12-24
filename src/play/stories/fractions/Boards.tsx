// The two hands-on boards of the main scene: cutting a pizza, and laying quarters on a half.
import type { ReactNode } from "react";
import { CountBadge, Decision, KIT, Person, PickPlace, Piece, Spot, Txt, useKitty } from "../../kit/index.ts";
import type { OnPlace } from "../../kit/index.ts";
import { Frac, HalfSvg, KnifeSvg, PizzaSvg, QuarterSvg } from "./parts.tsx";
import type { Cut, Quarter } from "./parts.tsx";
import { T } from "./text.ts";

export const QUARTERS: readonly Quarter[] = ["tl", "tr", "bl", "br"];
export const qid = (q: Quarter): string => `q-${q}`;

/** Cut spots: `mid` and `across` go through the middle, `side` would give unfair pieces. */
export type CutSpot = "mid" | "side" | "across";

/**
 * A pizza on a board with dashed cut lines to put a knife on. `people` stand beside it; `left` is
 * shown before it (the first pizza, already cut). Where to cut is her fairness choice, so the board is a
 * Decision and no line is marked; the knives stay outside it as the tool she carries.
 */
export function CutBoard({
  cuts,
  spots,
  knives,
  onPlace,
  people,
  left,
  ghost = [],
}: {
  cuts: readonly Cut[];
  spots: readonly CutSpot[];
  knives: number;
  onPlace: OnPlace;
  people: readonly ("papa" | "mama" | "babaanne")[];
  left?: ReactNode;
  /** KI-tty's demo: see-through knives lying on these lines. */
  ghost?: readonly CutSpot[];
}) {
  const k = useKitty();
  const n = cuts.length === 0 ? 1 : cuts.length * 2;
  return (
    <PickPlace onPlace={onPlace}>
      <div className="fr-row">
        <div className="fr-col">
          <div className="fr-row" style={{ gap: 4 }}>
            {people.map((who) => (
              <span key={who} className="fr-col">
                <Person who={who} size={people.length > 1 ? 40 : 60} />
                <Txt line={KIT[who]} />
              </span>
            ))}
          </div>
          {left}
        </div>
        <Decision className="fr-cutdec">
          <div className="fr-board" role="group" aria-label={k.t(T.pizzaCut(n))}>
            <PizzaSvg size={220} cuts={cuts} />
            {spots.map((sp) => (
              <Spot
                key={sp}
                id={sp}
                label={sp === "mid" ? T.cutMid : sp === "side" ? T.cutSide : T.cutAcross}
                className={`fr-cut fr-cut-${sp === "across" ? "h" : "v"}`}
                style={sp === "across" ? undefined : { left: sp === "mid" ? 86 : 30 }}
              >
                <span className="fr-line" />
              </Spot>
            ))}
            {ghost.map((g) => (
              <span key={g} className={`fr-ghost fr-ghost-${g === "across" ? "h" : "v"}${k.calm ? "" : " fr-ghost-move"}`} aria-hidden="true">
                <KnifeSvg size={104} />
              </span>
            ))}
          </div>
        </Decision>
        <div className="fr-knives">
          {Array.from({ length: knives }, (_, i) => (
            <Piece key={`k${i}`} id={`knife-${i}`} label={T.knife} wiggle={i === 0} className="fr-knife">
              <KnifeSvg size={104} />
            </Piece>
          ))}
        </div>
      </div>
    </PickPlace>
  );
}

/**
 * The half of the first pizza beside the quarters of the second. `used` quarters lie on the half.
 * `accepts` lets a quarter be laid; `counts` shows two small pizzas with count badges (the WHY help).
 */
export function LayBoard({
  used,
  accepts,
  onPlace,
  counts,
}: {
  used: readonly string[];
  accepts: boolean;
  onPlace: OnPlace;
  counts?: { halves: number; quarters: number };
}) {
  return (
    <PickPlace onPlace={onPlace}>
      <div className="fr-row">
        <div className="fr-col">
          <Spot id="half" label={used.length ? T.halfWith(used.length) : T.halfSpot} accepts={accepts} className="fr-half">
            <HalfSvg size={210} laid={used.length} />
          </Spot>
          <span>
            <Txt line={T.half} /> <Frac n={1} d={2} />
          </span>
        </div>
        <div className="fr-col">
          <div className="fr-quarters">
            {QUARTERS.map((q) =>
              used.includes(qid(q)) ? (
                <span key={q} />
              ) : (
                <Piece key={q} id={qid(q)} label={T.quarterPiece} disabled={!accepts} wiggle={accepts && q === "tr"} className="fr-qpiece">
                  <QuarterSvg q={q} size={96} />
                </Piece>
              ),
            )}
          </div>
          <span>
            <Txt line={T.quarter} /> <Frac n={1} d={4} />
          </span>
        </div>
        {counts && (
          <div className="fr-col" aria-hidden="true">
            <Mini cuts={["v"]} marks={[[25, 50], [75, 50]]} shown={counts.halves} />
            <Mini cuts={["v", "h"]} marks={[[25, 25], [75, 25], [25, 75], [75, 75]]} shown={counts.quarters} />
          </div>
        )}
      </div>
    </PickPlace>
  );
}

function Mini({ cuts, marks, shown }: { cuts: readonly Cut[]; marks: readonly (readonly [number, number])[]; shown: number }) {
  return (
    <span className="fr-mini">
      <PizzaSvg size={96} cuts={cuts} labels={false} />
      {marks.slice(0, shown).map(([x, y], i) => (
        <span key={i} className="fr-mark" style={{ left: `${x + 14}%`, top: `${y - 6}%` }}>
          <CountBadge n={i + 1} />
        </span>
      ))}
    </span>
  );
}
