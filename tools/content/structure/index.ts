// Content checks 8 to 13 (schema.md section 6), and the structural entry rules that came with them.
import type { ContentCheck } from "../checks.ts";
import { claim } from "./claim.ts";
import { meta } from "./meta.ts";
import { spokenNumber } from "./spoken-number.ts";
import { summitGate } from "./summit-gate.ts";
import { twin } from "./twin.ts";
import { weakWhy } from "./weak-why.ts";

export const structureChecks: readonly ContentCheck[] = [weakWhy, summitGate, twin, meta, claim, spokenNumber];
export { checkFirstStep, checkPracticeWhy } from "./entry-rules.ts";
