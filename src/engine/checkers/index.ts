// Answer checkers (docs/content/schema.md section 5): pure functions of her answer and the step's
// parameters, found by name in one registry. Rule-based, no React.

export { checkChoice } from "./choice.ts";
export { CheckerError } from "./error.ts";
export type { CheckerErrorKind } from "./error.ts";
export { checkMulti } from "./multi.ts";
export { checkerFor, checkers } from "./registry.ts";
export type { Answer, Checker, CheckParams, CheckResult } from "./types.ts";
export { checkWhy, whyOptionsView } from "./why.ts";
export type { WhyOptionView, WhyStep, WhyVerdict } from "./why.ts";
