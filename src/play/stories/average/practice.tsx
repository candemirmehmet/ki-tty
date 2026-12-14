import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, MathCard, Scene, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Bi, Draw, PracticeSpec } from "../../kit/index.ts";
import { LevelBoard, sum, useLevel } from "./parts.tsx";
import { NOUN, PEOPLE, T } from "./text.ts";
import type { Carrier, ItemKind } from "./text.ts";

// t: 0 tens round, 1 outlier round (steep). n: piles. s: setting. a to e: piles or their seeds. L: level seed.
// pos: where the big pile goes (outlier). u: layers above the level (tens).
// Ribbon boards need no free top row (piles never grow past the tallest), so rows = the tallest pile; tens
// boards stop at 8 layers. Both keep the practice bar above the fold on 1024 x 768.
export type K = "t" | "n" | "s" | "a" | "b" | "c" | "d" | "e" | "L" | "pos" | "u";
export const SPEC: PracticeSpec<K> = {
  normal: { t: [0, 0], n: [3, 5], s: [0, 2], a: [1, 8], b: [1, 8], c: [1, 8], d: [1, 8], e: [1, 8], L: [0, 0], pos: [0, 0], u: [0, 0] },
  // t 1 to 3 are all outlier rounds: outliers pass the filter far less often, and this brings them to about half.
  steep: { t: [0, 3], n: [4, 4], s: [0, 1], a: [0, 6], b: [0, 6], c: [0, 6], d: [0, 0], e: [0, 0], L: [2, 6], pos: [0, 3], u: [1, 3] },
  where: (n, band) => layout(n, band) !== null,
};

type Kind = "nuts" | "jars" | "read" | "tens" | "outlier";
interface Layout {
  readonly piles: readonly number[];
  /** The level as a row (ones) or a number of tens (tens). */
  readonly level: number;
  readonly unit: 1 | 10;
  readonly rows: number;
  readonly item: ItemKind;
  readonly kind: Kind;
  readonly carriers: readonly Carrier[];
}

const moves = (piles: readonly number[], level: number) => sum(piles.map((p) => Math.max(0, p - level)));
const family = (n: number): Carrier[] => PEOPLE.slice(0, n).map((who) => ({ who }));

export function layout(d: Draw<K>, band: Band): Layout | null {
  if (band === "normal") {
    const piles = [d.a, d.b, d.c, d.d, d.e].slice(0, d.n);
    if (d.s < 2 && d.n === 5) return null;
    const total = sum(piles);
    if (total % d.n !== 0) return null;
    const level = total / d.n;
    if (level < 2 || level > 7) return null;
    const m = moves(piles, level);
    if (m < 2 || m > 8 || piles.every((p) => p === level)) return null;
    const read = d.s === 2;
    return {
      piles,
      level,
      unit: 1,
      rows: Math.max(...piles),
      item: read ? "box" : d.s === 1 ? "guetzli" : "nut",
      kind: read ? "read" : d.s === 1 ? "jars" : "nuts",
      carriers: read ? piles.map((_, day) => ({ day })) : family(d.n),
    };
  }
  if (d.t === 0) {
    const dev = [d.a - 3, d.b - 3, d.c - 3, 9 - d.a - d.b - d.c];
    if (Math.abs(dev[3]) > 3 || dev.every((x) => x === 0)) return null;
    const m = sum(dev.filter((x) => x > 0));
    if (m < 2 || m > 6) return null;
    const layers = d.L + d.u;
    if (layers > 8) return null;
    return { piles: dev.map((x) => 10 * d.L + x), level: d.L, unit: 10, rows: layers, item: "nut", kind: "tens", carriers: family(4) };
  }
  if (d.L > 4) return null;
  const m = d.L + 1;
  const small = [d.a, d.b, d.c].map((x) => 1 + (x % (m - 1)));
  const big = 4 * m - sum(small);
  if (big > 8 || big - m < 3 || big - m > 6) return null;
  const piles = [...small];
  piles.splice(d.pos, 0, big);
  return { piles, level: m, unit: 1, rows: big, item: d.s === 1 ? "guetzli" : "nut", kind: "outlier", carriers: family(4) };
}

function sceneLine(g: Layout): Bi {
  if (g.kind === "tens") return T.pSceneTens(g.piles);
  if (g.kind === "read") return T.pSceneRead(g.piles.map((p) => 5 * p));
  return g.item === "guetzli" ? T.pSceneJars(g.piles) : T.pSceneNuts(g.piles);
}

/**
 * A practice round: lay the ribbon where what lies above fills the gaps below, then fill them. The round
 * number is never shown and nothing tallies her answers.
 */
export function Round({ draw, band, onDone, bar }: { draw: Draw<K>; band: Band; onDone: () => void; bar: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const [g] = useState(() => layout(draw, band) as Layout);
  const read = g.kind === "read";
  const n = g.piles.length;
  const total = sum(g.piles);
  const L = g.level * g.unit;
  const lv = useLevel({ start: g.piles, unit: g.unit, item: NOUN[g.item], count, after: T.hintFill, onLevel: finish });

  function finish() {
    sfx.done();
    k.react("hop");
    onDone();
    const done =
      g.kind === "read" ? T.pDoneRead(L) : g.kind === "tens" ? T.pDoneTens(L) : g.kind === "outlier" ? T.pDoneOutlier(L) : T.pDone(L, NOUN[g.item]);
    const check = read ? T.pCheck(5 * total, n, 5 * L) : T.pCheck(total, n, L);
    k.say(done, { mood: "proud", then: () => k.say(check, { then: () => k.say(T.pNextDo, { mood: "curious" }) }) });
  }

  const tens = g.unit === 10;
  useHelp(lv.phase === "done" ? T.helpPDone : lv.phase === "fill" ? T.helpFill : tens ? T.helpBig : T.helpP);

  useEffect(() => {
    k.setHat(null);
    k.say(sceneLine(g), { mood: "curious", then: () => k.say(T.pHow) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The check sits under the board, so a wide tens board never has to share its row and nothing jumps sideways.
  return (
    <>
      <Scene>
        <div className="average-row">
          <LevelBoard
            piles={lv.piles}
            unit={g.unit}
            rows={g.rows}
            carriers={g.carriers}
            item={g.item}
            ladder
            ribbon={lv.ribbon}
            phase={lv.phase}
            count={count}
            onPlace={lv.place}
          />
        </div>
        {lv.phase === "done" && (
          <div className="average-under">
            <MathCard>
              {read ? 5 * total : total} : {n} = {read ? 5 * L : L}
            </MathCard>
          </div>
        )}
      </Scene>
      <Actions>
        {bar}
        {lv.phase === "place" && <Hint line={tens ? T.hintBig : T.hintRibbon} />}
        {lv.phase === "fill" && <Hint line={T.hintFill} silent />}
        {lv.phase === "done" && <Hint line={T.pNextDo} silent />}
      </Actions>
    </>
  );
}
