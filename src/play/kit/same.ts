// Prop equality for the kit's memoised parts (P5, P6, P10): a story hands a Grid new objects and new JSX on every
// render (`pic={<AppleSvg />}`, `{ id, r, c }`), so React.memo's identity check would never skip. Two values count as
// the same when they would draw the same: equal primitives, plain objects and arrays with the same entries, and
// elements of the same type and key with the same props, a few levels deep. A function is the same only if it is the
// same function, so a part with an inline handler still renders.
import { isValidElement } from "react";

const DEPTH = 4;

function plain(v: unknown): v is Record<string, unknown> {
  if (v === null || typeof v !== "object") return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

/** True when `a` and `b` would draw the same (see the file comment). */
export function same(a: unknown, b: unknown, depth = DEPTH): boolean {
  if (Object.is(a, b)) return true;
  if (depth <= 0) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((x, i) => same(x, b[i], depth - 1));
  }
  if (isValidElement(a) || isValidElement(b)) {
    if (!isValidElement(a) || !isValidElement(b)) return false;
    return a.type === b.type && a.key === b.key && sameProps(a.props as Record<string, unknown>, b.props as Record<string, unknown>, depth - 1);
  }
  if (plain(a) && plain(b)) return sameProps(a, b, depth - 1);
  return false;
}

/** Every own key of `a` and `b` holds the same value. The comparison React.memo takes. */
export function sameProps(a: Readonly<Record<string, unknown>>, b: Readonly<Record<string, unknown>>, depth = DEPTH): boolean {
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && same(a[k], b[k], depth));
}
