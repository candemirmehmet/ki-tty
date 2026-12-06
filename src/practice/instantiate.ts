// instantiate(entry, band, seed): one practice item as a Task the runner plays like a scenario, plus
// the drawn values that fill its card on screen (schema.md section 4, ADR-0022, plan 0001 3.6).
//
// Everything that depends on the numbers comes from the draw: the answer card and the checker's
// correct id, the expected slips, the distractor cards, whether KI-tty's claim holds, and which why
// reason is right. The card and every other line stay as written; renderLine fills the card from
// the item's values. A draw whose cards would repeat a number, or whose why step would not have
// exactly one right reason, is rejected and counts toward draw's cap.

import type { PlaceholderValues } from "../engine/line/index.ts";
import type { Expr } from "../engine/expr/index.ts";
import { Task } from "../schemas/story.ts";
import type { Level, PracticeEntry, Step } from "../schemas/story.ts";
import { compile, draw, run, scalarsOf, symbolsOf } from "./draw.ts";
import type { Draw, DrawContext, RejectionTest } from "./draw.ts";
import { PracticeError } from "./error.ts";
import { createRandom } from "./random.ts";
import type { ParamValue } from "./types.ts";

export const SLIP_COLLISION = "slips differ from the answer and from each other";
export const DISTRACTOR_COLLISION = "distractors differ from the answer, the slips and each other";
export const WHY_NOT_ONE = "exactly one why reason is right";

export interface InstantiateContext extends Pick<DrawContext, "generators" | "sets"> {
  /** The id of the module the entry comes from; the entry's own id if left out. */
  readonly module?: string;
}

export interface PracticeItem {
  readonly generator: string;
  readonly band: Level;
  readonly seed: number;
  readonly task: Task;
  /** The drawn parameters, which the recent-draw store compares. */
  readonly params: Readonly<Record<string, ParamValue>>;
  /** Parameters and derived values, for start(task, { seed, values }). */
  readonly values: PlaceholderValues;
}

// What an entry needs to become a Task; the schema leaves these optional for draw-only entries, and
// the compiler requires them of every entry it compiles (tools/content/test-draws.ts).
export const REQUIRED = [
  "purpose",
  "production",
  "metaMoment",
  "channels",
  "step",
  "answer",
  "bubble",
  "rightReaction",
  "gentleReaction",
] as const;
type CompleteEntry = PracticeEntry & Required<Pick<PracticeEntry, (typeof REQUIRED)[number]>>;

// Mixed into the seed for the card order, so it does not repeat the first numbers drawn.
const CARD_ORDER_MIX = 0x632be5ab;

export function instantiate(entry: PracticeEntry, band: Level, seed: number, context: InstantiateContext = {}): PracticeItem {
  const complete = completeEntry(entry, band);
  const symbols = symbolsOf(entry);
  const tree = (source: string): Expr => compile(entry, band, source);
  const answerTree = tree(complete.answer);
  const slipTrees = entry.slips.map((slip) => tree(slip.answer));
  const distractorTrees = (entry.distractors ?? []).map(tree);
  const holdsTree = entry.claim === undefined ? undefined : tree(entry.claim.holds);
  const whyTrees = (entry.why?.options ?? []).map((option) => (typeof option.correct === "boolean" ? option.correct : tree(option.correct)));

  const scope = (d: Draw) => ({ ...scalarsOf(d.params), ...d.derived });
  const cardsOf = (d: Draw): number[] => {
    const values = scope(d);
    return [answerTree, ...slipTrees, ...distractorTrees].map((t) => cardValue(entry, band, seed, t, run(entry, band, t, values, symbols)));
  };
  const truthOf = (d: Draw, t: Expr | boolean): boolean =>
    typeof t === "boolean" ? t : truth(entry, band, t, run(entry, band, t, scope(d), symbols));

  const slipCards = 1 + slipTrees.length;
  const rejectionTests: RejectionTest[] = [];
  if (slipTrees.length > 0) {
    rejectionTests.push({ name: SLIP_COLLISION, rejects: (d) => !distinct(cardsOf(d).slice(0, slipCards)) });
  }
  if (distractorTrees.length > 0) rejectionTests.push({ name: DISTRACTOR_COLLISION, rejects: (d) => !distinct(cardsOf(d)) });
  if (entry.why !== undefined) {
    rejectionTests.push({ name: WHY_NOT_ONE, rejects: (d) => whyTrees.filter((t) => truthOf(d, t)).length !== 1 });
  }

  const drawn = draw(entry, band, seed, { ...pick(context), rejectionTests });
  const cards = cardsOf(drawn);
  const order = shuffled(cards.map((_, i) => i), (seed ^ CARD_ORDER_MIX) >>> 0);
  const idOf = (card: number): string => `card-${order.indexOf(card) + 1}`;

  const answer: Step = {
    kind: complete.step,
    widget: entry.widget,
    options: order.map((card, place) => ({ id: `card-${place + 1}`, text: { de: String(cards[card]), tr: String(cards[card]) } })),
    check: { type: "CHOICE", correct: idOf(0) },
    expectedSlips: entry.slips.map((slip, i) => ({ answer: idOf(1 + i), reaction: slip.reaction })),
    rightReaction: complete.rightReaction,
    gentleReaction: complete.gentleReaction,
    ...(holdsTree === undefined ? {} : { kittyWrong: !truthOf(drawn, holdsTree) }),
  };
  const steps: Step[] = [answer];
  if (entry.claim !== undefined) steps.unshift({ kind: "scene", lines: [{ ...entry.claim.line, claim: true }] });
  if (entry.why !== undefined) {
    const { options, ...why } = entry.why;
    steps.push({ kind: "why", ...why, options: options.map((option, i) => ({ ...option, correct: truthOf(drawn, whyTrees[i] ?? false) })) });
  }

  const parsed = Task.safeParse({
    id: entry.id,
    module: context.module ?? entry.id,
    bigIdea: entry.bigIdea,
    level: band,
    purpose: complete.purpose,
    ...(entry.tool === undefined ? {} : { tool: entry.tool }),
    production: complete.production,
    metaMoment: complete.metaMoment,
    bubble: complete.bubble,
    card: entry.card,
    channels: complete.channels,
    hints: entry.hints,
    steps,
  });
  if (!parsed.success) {
    const problems = parsed.error.issues.map((issue) => `${issue.path.map(String).join(".")}: ${issue.message}`).join("; ");
    throw new PracticeError("item-shape", `${entry.id}, band ${band}, seed ${seed}: the item is not a valid task: ${problems}`, {
      entryId: entry.id,
      band,
    });
  }
  return { generator: entry.id, band, seed, task: parsed.data, params: drawn.params, values: { ...drawn.params, ...drawn.derived } };
}

function completeEntry(entry: PracticeEntry, band: Level): CompleteEntry {
  const missing = REQUIRED.filter((field) => entry[field] === undefined);
  if (missing.length > 0) {
    throw new PracticeError("incomplete-entry", `${entry.id} cannot become a task without ${missing.join(", ")}`, {
      entryId: entry.id,
      band,
    });
  }
  // Only CHOICE has an item shape so far: number cards for the answer, the slips and the distractors.
  if (entry.checker !== "CHOICE") {
    throw new PracticeError("unsupported-checker", `${entry.id}: practice items with the checker ${entry.checker} are not built yet`, {
      entryId: entry.id,
      band,
    });
  }
  return entry as CompleteEntry;
}

function pick(context: InstantiateContext): DrawContext {
  return {
    ...(context.generators === undefined ? {} : { generators: context.generators }),
    ...(context.sets === undefined ? {} : { sets: context.sets }),
  };
}

// A card shows its number as digits in both languages, so it must be a whole number 0 or above.
function cardValue(entry: PracticeEntry, band: Level, seed: number, tree: Expr, value: number | boolean): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new PracticeError(
      "card-value",
      `${entry.id}, band ${band}, seed ${seed}: the card "${tree.source}" is ${value}; a card shows a whole number 0 or above`,
      { entryId: entry.id, band },
    );
  }
  return value;
}

function truth(entry: PracticeEntry, band: Level, tree: Expr, value: number | boolean): boolean {
  if (typeof value !== "boolean") {
    throw new PracticeError("expression", `${entry.id}: "${tree.source}" is a number, not yes or no`, { entryId: entry.id, band });
  }
  return value;
}

function distinct(values: readonly number[]): boolean {
  return new Set(values).size === values.length;
}

/** A seeded order (Fisher-Yates) from the practice random source; the input is not changed. */
function shuffled<T>(items: readonly T[], seed: number): T[] {
  const random = createRandom(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = random.int(0, i);
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}
