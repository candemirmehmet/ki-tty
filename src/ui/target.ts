import type { CSSProperties } from "react";

/** Every click target is at least 48 by 48 px (ADR-0010). */
export const TARGET: CSSProperties = { minWidth: 48, minHeight: 48 };

/** For a label that is the target: a label is inline, and min sizes do not apply to an inline box. */
export const TARGET_LABEL: CSSProperties = { ...TARGET, display: "inline-flex", alignItems: "center" };
