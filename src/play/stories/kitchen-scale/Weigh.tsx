// Weighing on the scale table: she lays Oma's weights into the right pan until the scale is level ("level"), or
// lays a recipe's grams with the fewest weights ("fewest"). The pan is the caller's state, so a round can keep or
// empty it (language switch). Every move answers at once; lines only talk about the board.
import { useRef } from "react";
import type { ReactNode } from "react";
import { tiltOf, useKitty } from "../../kit/index.ts";
import type { Tilt } from "../../kit/index.ts";
import { fewest, panGrams } from "./draws.ts";
import type { WeightId } from "./draws.ts";
import { PanWeights, Table, WeightBox, Zettel } from "./Table.tsx";
import { T } from "./text.ts";

export interface WeighProps {
  readonly set: readonly WeightId[];
  readonly pan: readonly WeightId[];
  readonly setPan: (pan: readonly WeightId[]) => void;
  /** What lies in the left pan, in grams (tilt only). */
  readonly leftGrams: number;
  readonly mode: "level" | "fewest";
  /** fewest: the recipe's grams. */
  readonly target?: number;
  readonly left: ReactNode;
  readonly sideTop?: ReactNode;
  readonly sideBottom?: ReactNode;
  readonly zettel: "show" | "hidden";
  readonly zettelLit?: boolean;
  readonly zettelExtra?: string;
  /** Say once, after her first weight, where the sum stands (steps gram and kilo). */
  readonly zettelLine?: boolean;
  /** Done: the board stays as it is, nothing moves. */
  readonly done: boolean;
  readonly onDone: (pan: readonly WeightId[]) => void;
  readonly guide?: WeightId | null;
  /** Something else in the right pan for a moment (the kilo swap, a probe), and its tilt. */
  readonly show?: { readonly right: ReactNode; readonly tilt: Tilt; readonly grams?: number } | null;
  readonly round?: string;
  readonly data?: Readonly<Record<string, string | number>>;
  /** Prefix of the weights' layoutId. */
  readonly layout: string;
}

export function Weigh(p: WeighProps) {
  const k = useKitty();
  const lastTilt = useRef<Tilt | null>(null);
  const firstSaid = useRef(false);
  const wasOver = useRef(false);
  const sum = panGrams(p.pan);
  const tilt = p.show ? p.show.tilt : tiltOf(p.leftGrams, sum);
  const layout = k.calm ? null : p.layout;

  const changed = (pan: readonly WeightId[]) => {
    p.setPan(pan);
    const g = panGrams(pan);
    if (p.mode === "level") {
      const t = tiltOf(p.leftGrams, g);
      if (t === 0) {
        p.onDone(pan);
        return;
      }
      const lines = [];
      if (p.zettelLine && !firstSaid.current && pan.length > 0) {
        firstSaid.current = true;
        lines.push(T.common.zettel);
      }
      if (t !== lastTilt.current) {
        lastTilt.current = t;
        lines.push(t > 0 ? T.common.light : T.common.heavy);
      }
      lines.forEach((l, i) => k.say(l, i > 0 ? { queue: true } : { mood: "thinking" }));
      return;
    }
    const target = p.target ?? 0;
    const over = g > target;
    if (over && !wasOver.current) k.say(T.common.over, { mood: "thinking" });
    wasOver.current = over;
    if (g === target) {
      if (pan.length > fewest(target)) k.say(T.common.fewer, { mood: "thinking" });
      else p.onDone(pan);
    }
  };

  const place = (piece: string, spot: string): boolean | void => {
    if (p.done || p.show) return;
    const id = piece as WeightId;
    if (!p.set.includes(id)) return;
    const inPan = p.pan.includes(id);
    if (spot === "pan-L") {
      k.cut();
      k.say(T.common.toRight, { mood: "thinking" });
      return false;
    }
    if (spot === "pan-R") {
      if (inPan) return;
      k.cut();
      changed([...p.pan, id]);
      return true;
    }
    if (spot === "box") {
      if (!inPan) return;
      k.cut();
      changed(p.pan.filter((x) => x !== id));
      return true;
    }
  };

  const back = (id: WeightId) => {
    if (p.done || p.show) return;
    k.cut();
    changed(p.pan.filter((x) => x !== id));
  };

  const live = !p.done && !p.show;
  return (
    <Table
      onPlace={place}
      tilt={tilt}
      left={p.left}
      right={p.show ? p.show.right : <PanWeights ids={p.pan} onBack={back} layout={layout} still={!live} />}
      leftSpot={live ? { accepts: true, unmarked: true } : null}
      rightSpot={live ? { accepts: true } : null}
      zettel={<Zettel grams={p.show?.grams ?? sum} hidden={p.zettel === "hidden"} lit={p.zettelLit} extra={p.zettelExtra} />}
      side={
        <>
          {p.sideTop}
          <WeightBox set={p.set} inPan={p.pan} disabled={!live} guide={p.guide ?? null} backAccepts={live && p.pan.length > 0} layout={layout} />
          {p.sideBottom}
        </>
      }
      round={p.round}
      data={{ weights: p.pan.length, ...p.data }}
    />
  );
}
