// Which button of a row or a board the arrow keys move to. Pure, so the keys are tested without a page.

export type RovingKey = "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown" | "Home" | "End";

/** The next index, or null for a key it does not handle. Line: Left and Right step, Home and End jump to the ends, Up and Down
 *  do nothing. Board (cols set): Left and Right step in reading order, Up and Down move by cols, Home and End go to the
 *  start and end of the current line. Always clamped, never wraps past the first or last. */
export function rovingNext(index: number, key: string, o: { readonly count: number; readonly cols?: number }): number | null {
  const last = o.count - 1;
  if (last < 0) return null;
  const i = Math.min(Math.max(Math.round(index), 0), last);
  const cols = o.cols !== undefined && o.cols > 0 ? Math.round(o.cols) : undefined;
  switch (key) {
    case "ArrowLeft":
      return Math.max(i - 1, 0);
    case "ArrowRight":
      return Math.min(i + 1, last);
    case "ArrowUp":
      if (cols === undefined) return null;
      return i - cols >= 0 ? i - cols : i;
    case "ArrowDown":
      if (cols === undefined) return null;
      return i + cols <= last ? i + cols : i;
    case "Home":
      return cols === undefined ? 0 : i - (i % cols);
    case "End":
      return cols === undefined ? last : Math.min(i - (i % cols) + cols - 1, last);
    default:
      return null;
  }
}
