// The story's own screens that need no scissors: the title, the straight bed, the claim and its slow count,
// the judge and WHY, and the pictures of the idea.
import { useState } from "react";
import { BigButton, GridAt, GridTap, Hint, JudgeButtons, KIT, StartButton, Txt, WhyChooser, celebrate, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { GridCell } from "../../kit/index.ts";
import { SlantedBedIcon } from "./art.tsx";
import { cellParts, rect, shift } from "./geom.ts";
import type { Poly, Pt } from "./geom.ts";
import { BedGrid, BedPic, COLS, Column, LEAN, NextButton, PITCH, Pill, RefBed, SLANT, STRAIGHT, Top } from "./parts.tsx";
import type { Shape } from "./parts.tsx";
import { RowTaps, useRowCount } from "./rows.tsx";
import { T } from "./text.ts";

/** The fence along a parallelogram's left side. */
export const parFence = (o: number, h: number, dx = 0): (readonly [Pt, Pt])[] => [
  [
    [dx, 0],
    [dx + o, h],
  ],
];

export function IntroBoard({ onStart }: { onStart: () => void }) {
  return (
    <Column
      top={<Top people={["dede"]} />}
      board={
        <BedPic
          cols={13}
          rows={3}
          pitch={24}
          shapes={[
            { id: "straight", poly: STRAIGHT },
            { id: "slant", poly: SLANT, dx: 6 },
          ]}
          outlines={[STRAIGHT, shift(SLANT, 6)]}
          fence={parFence(2, 3, 6)}
        />
      }
      below={
        <StartButton pop onClick={onStart} />
      }
    />
  );
}

/** The straight bed, counted row by row: 5, 10, 15. */
export function StraightBoard({ onNext }: { onNext: () => void }) {
  const counting = useCounting();
  const rc = useRowCount({ rows: 3, width: 5, c0: 0, counting, onDone: () => ({ line: T.straightDone, mood: "happy" }) });
  useHelp(rc.done ? T.helpDone : null);
  return (
    <Column
      top={<Top people={["dede"]} />}
      board={
        <BedGrid cols={COLS} rows={3} pitch={PITCH} shapes={[{ id: "straight", poly: STRAIGHT, mark: (c, r) => rc.mark(c, r) }]} outlines={[STRAIGHT]} label={T.ariaBed(5, 3)}>
          <RowTaps rc={rc} rows={3} c0={0} width={5} />
        </BedGrid>
      }
      below={rc.done ? <NextButton onClick={onNext} /> : null}
      hint={<Hint key={String(rc.done)} line={rc.done ? T.hintNext : T.hintRow} />}
    />
  );
}

/** The slanted bed, square by square: the whole squares get numbers, the part squares at the ends stall the count. */
export function ClaimBoard({ onAsk }: { onAsk: () => void }) {
  const k = useKitty();
  const parts = cellParts(SLANT, 7, 3);
  const whole = parts.filter((p) => p.a === 1).sort((p, q) => p.j - q.j || p.i - q.i);
  const [numbered, setNumbered] = useState<readonly string[]>([]);
  const [glow, setGlow] = useState(false);
  const stalled = numbered.length >= whole.length;
  const key = (i: number, j: number) => `${i}:${j}`;
  const next = whole.find((p) => !numbered.includes(key(p.i, p.j)));
  useHelp(stalled ? T.helpAskOpa : null);

  const mark = (c: number, r: number, isWhole: boolean): Partial<GridCell> | undefined => {
    if (!isWhole) return glow ? { glow: true } : undefined;
    const n = numbered.indexOf(key(c, 2 - r));
    return n >= 0 ? { badge: n + 1 } : undefined;
  };
  const tap = (i: number, j: number, isWhole: boolean) => {
    k.cut();
    if (!isWhole) {
      setGlow(true);
      k.say(T.partTap, { mood: "thinking" });
      return;
    }
    if (numbered.includes(key(i, j))) {
      k.react("wrongPick");
      k.say(T.countedTap, { mood: "thinking" });
      return;
    }
    const nextList = [...numbered, key(i, j)];
    setNumbered(nextList);
    sfx.ding(nextList.length);
    if (nextList.length >= whole.length) {
      setGlow(true);
      k.say(T.stall, { mood: "confused" });
    }
  };

  return (
    <Column
      top={<Top left={<RefBed />} people={["dede"]} />}
      board={
        <BedGrid cols={COLS} rows={3} pitch={PITCH} shapes={[{ id: "slant", poly: SLANT, mark }]} outlines={[SLANT]} fence={parFence(2, 3)} label={T.ariaBed(5, 3)}>
          {parts.map((p) => (
            <GridTap
              key={key(p.i, p.j)}
              at={{ r: 2 - p.j, c: p.i }}
              label={p.a === 1 ? T.ariaCell : T.ariaPart}
              guide={!stalled && next !== undefined && next.i === p.i && next.j === p.j}
              onTap={() => tap(p.i, p.j, p.a === 1)}
            />
          ))}
          {stalled && (
            <GridAt at={{ r: 1, c: 7.3, cols: 2 }}>
              <Pill>{whole.length} + ?</Pill>
            </GridAt>
          )}
        </BedGrid>
      }
      below={
        stalled ? (
          <BigButton pop guide onClick={onAsk}>
            <Txt line={T.btnAskOpa} />
          </BigButton>
        ) : null
      }
      hint={<Hint key={String(stalled)} line={stalled ? T.hintAskOpa : T.hintCount} />}
    />
  );
}

/** A small still bed with a number under it. */
function Thumb({ cols, shapes, outlines, fence, n, rects }: { cols: number; shapes: readonly Shape[]; outlines: readonly Poly[]; fence?: (readonly [Pt, Pt])[]; n?: number; rects?: Parameters<typeof BedPic>[0]["rects"] }) {
  const rows = Math.max(3, ...outlines.map((p) => Math.max(...p.map((q) => q[1]))));
  return (
    <div className="slanted-bed-thumb">
      <BedPic cols={cols} rows={rows} pitch={16} shapes={shapes} outlines={outlines} fence={fence} rects={rects} />
      {n !== undefined && <Pill>{n}</Pill>}
    </div>
  );
}

const LEAN_RECT = rect(5, 10, 3);

/** Judge the claim on the three beds, then say why. */
export function WhyBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [judged, setJudged] = useState(false);
  const [done, setDone] = useState(false);
  const [cutRect, setCutRect] = useState(false);
  useHelp(done ? T.helpDone : judged ? T.helpWhy : null);

  const count = (then: () => void) => {
    setCutRect(true);
    c.run("why", 3, { say: (i) => String(i * 5), then });
  };
  const judge = (which: "more" | "same") => {
    k.cut();
    if (which === "more") {
      k.react("wrongPick");
      k.say(T.moreGentle);
      count(() => k.say(T.hintJudge, { queue: true }));
      return;
    }
    setJudged(true);
    // She caught KI-tty's claim wrong (B18): KI-tty tumbles and drops a bed.
    k.react("tumble", { item: <SlantedBedIcon size={40} /> });
    k.say(T.sameRight, { mood: "happy" });
    k.say(KIT.whyPrompt, { queue: true });
  };
  const reason = (id: string) => {
    k.cut();
    if (id === "a") {
      setDone(true);
      k.say(T.whyRight, { mood: "proud" });
      celebrate(k, "task");
      return;
    }
    k.react("wrongPick");
    k.say(id === "b" ? T.whyGentleB : T.whyGentleC);
    count(() => k.say(T.pickAgain, { queue: true }));
  };

  const shown = c.shown("why");
  const glowRow = (_c: number, r: number): Partial<GridCell> | undefined => (r >= 3 - shown ? { glow: true } : undefined);
  return (
    <div className="slanted-bed-why">
      <div className="slanted-bed-thumbs">
        <Thumb cols={5} shapes={[{ id: "s", poly: STRAIGHT }]} outlines={[STRAIGHT]} n={15} />
        <Thumb cols={7} shapes={[{ id: "p", poly: SLANT }]} outlines={[SLANT]} fence={parFence(2, 3)} n={15} />
        {cutRect ? (
          <Thumb cols={10} shapes={[{ id: "l", poly: LEAN_RECT, mark: glowRow }]} outlines={[LEAN_RECT]} n={15} />
        ) : (
          <Thumb cols={10} shapes={[{ id: "l", poly: LEAN }]} outlines={[LEAN]} fence={parFence(4, 3)} n={15} />
        )}
      </div>
      {!judged && (
        <div className="slanted-bed-judge">
          <JudgeButtons
            choices={[
              { id: "more", line: T.btnMore },
              { id: "same", line: T.btnSame },
            ]}
            onPick={judge}
          />
        </div>
      )}
      {judged && !done && (
        <WhyChooser
          prompt={null}
          right="a"
          onPick={reason}
          reasons={[
            { id: "a", text: T.whyA },
            { id: "b", text: T.whyB },
            { id: "c", text: T.whyC },
          ]}
        />
      )}
      {done && <NextButton onClick={onNext} />}
      <Hint key={done ? "done" : judged ? "why" : "judge"} line={done ? T.hintNext : judged ? T.hintWhy : T.hintJudge} />
    </div>
  );
}

const CORNER_TRI: Poly = [
  [0, 0],
  [6, 0],
  [0, 4],
];

/** The four beds of the idea: straight, slanted, leaning, and the corner bed in its dashed rectangle. */
export function IdeaPics() {
  return (
    <div className="slanted-bed-thumbs">
      <Thumb cols={5} shapes={[{ id: "s", poly: STRAIGHT }]} outlines={[STRAIGHT]} n={15} />
      <Thumb cols={7} shapes={[{ id: "p", poly: SLANT }]} outlines={[SLANT]} fence={parFence(2, 3)} n={15} />
      <Thumb cols={9} shapes={[{ id: "l", poly: LEAN }]} outlines={[LEAN]} fence={parFence(4, 3)} n={15} />
      <Thumb
        cols={6}
        shapes={[{ id: "t", poly: CORNER_TRI }]}
        outlines={[CORNER_TRI]}
        rects={[{ id: "r", at: { r: 0, c: 0, rows: 4, cols: 6 }, look: "dashed", color: "#6C7BD9" }]}
        n={12}
      />
    </div>
  );
}
