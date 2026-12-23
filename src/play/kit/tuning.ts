// The one place for playtest-pending values (design 5.1). Each is one constant here, so a playtest verdict
// is a one-line change. Later tasks add D7 hand timing (Task 9), D6 step bar (Task 15) and D23 wrong-pick
// reaction (Task 16). Nothing here imports React, the DOM or import.meta at runtime: node tests read it.
// Type-only imports are allowed. Tests never assert these values; they assert behaviour.

/** How often KI-tty's claim is right, where a story lets her judge it (K1). */
export const KITTY_RIGHT_P = 1 / 3;
