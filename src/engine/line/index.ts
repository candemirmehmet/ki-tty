// Line text: language parts and number placeholders, read by one tokenizer (task 0005).

export { LineError } from "./error.ts";
export type { LineErrorKind } from "./error.ts";
export { GERMAN_FORMS, LINE_TEXTS, TURKISH_FORMS, tokenizeLine } from "./tokenize.ts";
export type { LineToken, PlaceholderForm } from "./tokenize.ts";
export { fillPlaceholders, renderLine } from "./render.ts";
export type { LinePart, PlaceholderValues } from "./render.ts";
