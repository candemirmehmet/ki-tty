import { useState } from "react";
import { GridTap, sfx, useKitty } from "../../kit/index.ts";
import type { Bi, Counting, GridCell, Mood } from "../../kit/index.ts";
import { T } from "./text.ts";

export interface RowCount {
  /** Rows tapped (from the top), in tap order. */
  readonly tapped: readonly number[];
  readonly done: boolean;
  tap(r: number): void;
  /** For Shape.mark: tapped rows glow, the last cell of each carries the running total. */
  mark(c: number, r: number): Partial<GridCell> | undefined;
}

/**
 * Counting a rectangle row by row: each new row glows and KI-tty says the running totals (5, 10, 15).
 * After the last row `onDone` changes the board at once; the line it returns is said after the counting.
 */
export function useRowCount(o: { rows: number; width: number; c0: number; counting: Counting; onDone: () => { line: Bi; mood?: Mood } }): RowCount {
  const k = useKitty();
  const [tapped, setTapped] = useState<readonly number[]>([]);
  const done = tapped.length >= o.rows;
  return {
    tapped,
    done,
    tap(r) {
      k.cut();
      if (tapped.includes(r)) {
        k.react("wrongPick");
        k.say(T.rowAgain, { mood: "thinking" });
        return;
      }
      sfx.group();
      const next = [...tapped, r];
      setTapped(next);
      const end = next.length >= o.rows ? o.onDone() : null;
      o.counting.run("rows", next.length, {
        say: (i) => String(i * o.width),
        then: end ? () => k.say(end.line, { mood: end.mood, queue: true }) : undefined,
      });
    },
    mark(c, r) {
      const i = tapped.indexOf(r);
      if (i < 0) return undefined;
      return { glow: true, badge: c === o.c0 + o.width - 1 ? (i + 1) * o.width : undefined };
    },
  };
}

/** One tap band per row of the rectangle (inside its Grid); the hand points at the lowest row still dark. */
export function RowTaps({ rc, rows, c0, width }: { rc: RowCount; rows: number; c0: number; width: number }) {
  const open = Array.from({ length: rows }, (_, r) => r).filter((r) => !rc.tapped.includes(r));
  const lowest = open.length > 0 ? Math.max(...open) : -1;
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <GridTap key={r} at={{ r, c: c0, cols: width }} label={T.ariaRow(r + 1)} pressed={rc.tapped.includes(r)} guide={r === lowest} onTap={() => rc.tap(r)} />
      ))}
    </>
  );
}
