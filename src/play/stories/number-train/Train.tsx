// The train on the kit's PatternBoard: the engine left, the wagons, the tunnel mouth with its tag right. Above the
// wagons a 64 px arc band holds the jump arcs and the gap spots (moved up into the band, so a gap spot never lies on
// a wagon); above that a 44 px row holds the jump sign and a check card. The pitch follows the measured width: 80 at
// 1024 x 768, 104 at 1280 x 800 (seven wagons: 70 with the engine half drawn).
import type { ReactNode } from "react";
import { PatternBoard, Txt } from "../../kit/index.ts";
import type { Bi, GridFly, PatternArc } from "../../kit/index.ts";
import { EngineSvg, MagnifierSvg, TunnelSvg, WagonSvg } from "./art.tsx";
import { T, gapName, tagName, wagonName } from "./text.ts";

export const ARC_H = 64;
const WAGON_H = 60;
const NUM_H = 20;
const TOP_H = 44;
const TUNNEL_H = 96;

export type Arc = PatternArc;

export const arcLabel = (d: number): string => (d < 0 ? `\u2212${-d}` : `+${d}`);

export interface TrainProps {
  /** The first wagon on screen (1 until the train rolls out). */
  readonly from?: number;
  readonly cols?: 6 | 7;
  /** The number on wagon k. */
  readonly num: (k: number) => number;
  readonly hidden?: ReadonlySet<number>;
  /** Arc i spans wagons i and i + 1. */
  readonly arcs?: ReadonlyMap<number, Arc>;
  /** Live gap spots (gap i between wagons i and i + 1), in order. One tab stop. */
  readonly gaps?: readonly number[];
  readonly onGap?: (i: number) => void;
  /** Wagon tap targets; `live` are hers, the rest answer like a not-yet piece. One tab stop. */
  readonly wagons?: readonly number[];
  readonly live?: ReadonlySet<number>;
  readonly onWagon?: (k: number) => void;
  /** The hand rings these targets (wagon or gap), never on a decision. */
  readonly guideWagon?: number | null;
  readonly guideGap?: boolean;
  readonly rings?: ReadonlyMap<number, "on" | "strong">;
  readonly glowGaps?: boolean;
  readonly tag?: number | null;
  /** Under the tag: "?" until it is known. */
  readonly tagMark?: string;
  readonly sign?: Bi | null;
  /** A small card in the top row over a wagon, or over the tunnel (`at: "tag"`). */
  readonly card?: { readonly at: number | "tag"; readonly text: string } | null;
  readonly lupe?: readonly number[];
  readonly scope: string;
  readonly fly?: GridFly | null;
  readonly className?: string;
}

export function Train(p: TrainProps) {
  const from = p.from ?? 1;
  const cols = p.cols ?? 6;
  const hidden = p.hidden ?? new Set<number>();
  const card = p.card;
  return (
    <PatternBoard
      window={{ from, count: cols }}
      fit={{ max: cols > 6 ? 70 : 104, min: 48, rowH: WAGON_H }}
      renderItem={(k, pitch) => <WagonSvg w={pitch - 10} n={p.num(k)} snow={hidden.has(k)} />}
      lead={{ width: cols > 6 ? 32 : 64, className: "nt-engine", art: () => <EngineSvg /> }}
      cover={{
        width: (w) => (w < 800 ? 96 : 120),
        top: ARC_H + WAGON_H - TUNNEL_H,
        className: "nt-tunnel",
        art: (w) => <TunnelSvg w={w} />,
        far:
          p.tag != null ? (
            <>
              <Txt line={tagName(p.tag)} />
              <b>{p.tagMark ?? "?"}</b>
            </>
          ) : undefined,
        farClassName: "nt-tag",
      }}
      rings={p.rings}
      line={{ y: 1, color: "#6b5a4a", width: 3 }}
      numH={NUM_H}
      marks={p.lupe ? { at: p.lupe, render: (pitch) => <MagnifierSvg size={Math.round(Math.min(pitch, 72))} /> } : undefined}
      band={ARC_H}
      arcs={p.arcs}
      gaps={{ live: p.gaps ?? [], onTap: (i) => p.onGap?.(i), label: gapName, className: `nt-gap${p.glowGaps ? " nt-gap-glow" : ""}`, guide: p.guideGap ?? false }}
      taps={{
        places: p.wagons ?? [],
        onTap: (k) => p.onWagon?.(k),
        label: (k) => wagonName(k, hidden.has(k) ? null : p.num(k)),
        live: p.live,
        guide: p.guideWagon ?? null,
        className: "nt-wagon-tap",
      }}
      above={{
        height: TOP_H,
        className: "nt-top",
        render: (g) => (
          <>
            {/* A card over the tunnel is right-aligned: centred there, "50 × 9 = 450" would reach past the story edge. */}
            {card && (
              <span className="nt-card" style={card.at === "tag" ? { right: 0, transform: "none" } : { left: g.x(card.at) }}>
                {card.text}
              </span>
            )}
            {p.sign && (
              <span className="nt-sign">
                <Txt line={p.sign} />
              </span>
            )}
          </>
        ),
      }}
      label={T.board.label}
      scope={p.scope}
      fly={p.fly}
      boxClassName={p.className}
      gridClassName="nt-grid"
    />
  );
}

export function Choices({ children }: { children: ReactNode }) {
  return <div className="nt-choices">{children}</div>;
}

/** Story CSS, one string for every part. */
export const LOOK = `
.nt-stage { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; }
.nt-top { position: relative; display: flex; justify-content: flex-end; align-items: center; }
.nt-sign { font-size: 20px; font-weight: 700; padding: 4px 10px; border-radius: 12px; background: #ffffffcc; border: 2px solid #7b4fd6; }
.nt-card { position: absolute; top: 4px; transform: translateX(-50%); padding: 4px 10px; border-radius: 10px; background: #fff; border: 2px solid #c8553d; font-size: 20px; font-weight: 700; white-space: nowrap; }
.nt-engine { height: 60px; overflow: hidden; display: flex; justify-content: flex-end; align-items: flex-end; }
.nt-grid { flex: none; }
.nt-gap { border-radius: 50%; }
.nt-gap::after { content: ""; position: absolute; inset: 14px; border-radius: 50%; border: 3px dashed #7b4fd6; background: #ffffffaa; }
.nt-gap-glow::after { border-color: #e0a100; background: #fff3c4; }
.nt-tunnel { height: 96px; }
.nt-tag { position: absolute; left: 50%; top: 40px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; padding: 2px 6px; border: 2px solid var(--ink); border-radius: 8px; background: #fff; font-size: 16px; font-weight: 700; white-space: nowrap; line-height: 20px; }
.nt-choices { display: flex; justify-content: center; min-height: 64px; }
.nt-choices .pl-decision, .nt-choices .pl-choices { flex-wrap: nowrap; }
.nt-idea-card { padding: 8px 16px; border-radius: 14px; background: #fff; border: 2px solid #7b4fd6; font-size: 20px; font-weight: 700; text-align: center; max-width: 560px; }
.pl-story:has(.nt-stage) .pl-actions[data-compact] { padding-bottom: 8px; }
`;
