import { drawNumbers } from "../../src/play/kit/practice.ts";
import type { Band, Draw, PracticeSpec } from "../../src/play/kit/practice.ts";

/** n successive practice draws in one band, each one aware of the previous draw. */
export function sample<K extends string>(spec: PracticeSpec<K>, band: Band, n: number): Draw<K>[] {
  const out: Draw<K>[] = [];
  for (let i = 0; i < n; i++) out.push(drawNumbers(spec[band], (d) => spec.where?.(d, band) ?? true, out[i - 1] ?? null));
  return out;
}
