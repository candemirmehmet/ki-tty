// Three examples inside the idea step: Mama's fabric, Papa's attic wall, Opa's garden path. Any pick shows
// the solved board at once (no watch), the rows are counted, then KI-tty names the number.
import { useEffect, useState } from "react";
import { Hint, NumberChoices, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, GridCell, Who } from "../../kit/index.ts";
import type { Look } from "./art.tsx";
import { PAPER_EDGE } from "./art.tsx";
import { cutApart, parallelogram, rightTri, turnedCopy } from "./geom.ts";
import type { Poly } from "./geom.ts";
import { BedGrid, COLS, Column, PITCH, Top, freshScope, polyLines } from "./parts.tsx";
import type { Shape } from "./parts.tsx";
import { T } from "./text.ts";

type Ex =
  | { readonly kind: "par"; readonly who: Who; readonly line: Bi; readonly look: Look; readonly b: number; readonly h: number; readonly o: number; readonly options: readonly number[]; readonly why: Readonly<Record<number, Bi>> }
  | { readonly kind: "tri"; readonly who: Who; readonly line: Bi; readonly look: Look; readonly a: number; readonly d: number; readonly options: readonly number[]; readonly why: Readonly<Record<number, Bi>> };

// The right number sits in the middle, then largest, then smallest.
export const EXAMPLES: readonly Ex[] = [
  { kind: "par", who: "mama", line: T.exMama, look: "paper", b: 7, h: 2, o: 3, options: [12, 14, 20], why: { 12: T.exColLess(7), 20: T.wBox(20) } },
  { kind: "tri", who: "papa", line: T.exPapa, look: "soil", a: 8, d: 5, options: [13, 14, 20], why: { 13: T.wSides(8, 5), 14: T.wWhole(14) } },
  { kind: "par", who: "dede", line: T.exOpa, look: "soil", b: 9, h: 2, o: 4, options: [18, 20, 26], why: { 20: T.exColMore(9), 26: T.wBox(26) } },
];

export function ExampleBoard({ index }: { index: number }) {
  const ex = EXAMPLES[index];
  const k = useKitty();
  const c = useCounting();
  const [pick, setPick] = useState<number | null>(null);
  const [scope] = useState(() => freshScope(`slanted-bed-ex${index}`));
  const solved = pick !== null;
  useHelp(solved ? T.helpExDone : ex.kind === "tri" ? T.exHelpTri : T.exHelp);
  useEffect(() => {
    k.say(ex.line, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const right = ex.kind === "par" ? ex.b * ex.h : (ex.a * ex.d) / 2;
  const rows = ex.kind === "par" ? ex.h : ex.d;
  const width = ex.kind === "par" ? ex.b : ex.a;
  const c0 = ex.kind === "par" ? ex.o : 0;
  const shown = c.shown("ex");
  const mark = (col: number, r: number): Partial<GridCell> | undefined => {
    const fromBottom = rows - 1 - r;
    if (!solved || fromBottom >= shown) return undefined;
    return { glow: true, badge: col === c0 + width - 1 ? (fromBottom + 1) * width : undefined };
  };

  const choose = (n: number) => {
    k.cut();
    setPick(n);
    k.say(n === right ? T.right(n) : (ex.why[n] ?? T.pickAgain), { mood: n === right ? "happy" : "thinking" });
    // The triangle's badges count its whole rectangle, so its last line names the rectangle and the half.
    const last = ex.kind === "tri" ? T.exShownTri(ex.a * ex.d, right) : T.exShown(right);
    c.run("ex", rows, { say: (i) => String(i * width), then: () => k.say(last, { queue: true }) });
  };

  let shapes: Shape[];
  let outlines: Poly[];
  let lines = [] as ReturnType<typeof polyLines>;
  let rects: { id: string; at: { r: number; c: number; rows: number; cols: number }; look: "dashed"; color: string }[] = [];
  let cols = COLS;
  if (ex.kind === "par") {
    const bed = parallelogram(ex.b, ex.h, ex.o);
    // Cut straight up at x = o: the same cells before and after, so the piece slides over.
    const { left, right: rest } = cutApart(bed, ex.o, ex.o, ex.h);
    shapes = [
      { id: "rest", poly: rest, look: ex.look, mark },
      { id: "piece", poly: left, look: ex.look, dx: solved ? ex.b : 0, mark },
    ];
    outlines = solved
      ? [
          [
            [ex.o, 0],
            [ex.o + ex.b, 0],
            [ex.o + ex.b, ex.h],
            [ex.o, ex.h],
          ],
        ]
      : [bed];
  } else {
    cols = ex.a;
    const bed = rightTri(ex.a, ex.d, "bl");
    const copy = turnedCopy(ex.a, ex.d, "bl");
    shapes = [{ id: "bed", poly: bed, look: ex.look, mark }];
    outlines = [bed];
    if (solved) {
      shapes.push({ id: "copy", poly: copy, look: "paper", mark });
      lines = polyLines("copy", copy, ex.d, PAPER_EDGE, 2);
      rects = [{ id: "rect", at: { r: 0, c: 0, rows: ex.d, cols: ex.a }, look: "dashed", color: "#6C7BD9" }];
    }
  }

  return (
    <Column
      top={<Top people={[ex.who]} />}
      board={<BedGrid cols={cols} rows={rows} pitch={PITCH} shapes={shapes} outlines={outlines} lines={lines} rects={rects} scope={scope} label={T.ariaBed(width, rows)} />}
      // guide on the whole group: otherwise the idle hand falls back to Jetzt üben, the only button in example 3.
      below={<NumberChoices options={ex.options} picked={pick} disabled={solved} guide={!solved} onPick={choose} />}
      hint={<Hint key={String(solved)} line={!solved ? T.hintPick : index < EXAMPLES.length - 1 ? T.hintIdea : T.hintPractise} />}
    />
  );
}
