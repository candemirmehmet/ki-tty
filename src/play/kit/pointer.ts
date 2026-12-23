// Touch and mouse helpers for drag (K11). No DOM here, so tests can call them directly.

/** A click this soon after a drag ended is the drag's own tail (a mouse releases with a click); later it is a new tap. */
export const DRAG_TAIL_MS = 400;

/** True when the click belongs to the drag that just ended and should do nothing. */
export function clickIsDragTail(dragEndedAt: number | null, now: number): boolean {
  return dragEndedAt !== null && now - dragEndedAt <= DRAG_TAIL_MS;
}

/**
 * Where a drag let go, in client (viewport) coordinates, the way `getBoundingClientRect` reads boxes.
 * A mouse or pointer event carries them; a touch end carries them on its changed touch; otherwise the page
 * point minus the scroll.
 */
export function dropPoint(
  e: { readonly clientX?: number; readonly clientY?: number; readonly changedTouches?: ArrayLike<{ readonly clientX: number; readonly clientY: number }> },
  page: { readonly x: number; readonly y: number },
  scroll: { readonly x: number; readonly y: number },
): { x: number; y: number } {
  if (typeof e.clientX === "number" && typeof e.clientY === "number") return { x: e.clientX, y: e.clientY };
  const t = e.changedTouches && e.changedTouches.length > 0 ? e.changedTouches[0] : undefined;
  if (t) return { x: t.clientX, y: t.clientY };
  return { x: page.x - scroll.x, y: page.y - scroll.y };
}
