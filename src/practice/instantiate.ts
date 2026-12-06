// instantiate(entry, band, seed): one practice item as a Task the runner plays like a scenario, plus
// the drawn values that fill its card on screen (schema.md section 4, ADR-0022, plan 0001 3.6).
//
// Everything that depends on the numbers comes from the draw: the cards and the checker's correct
// ids, the expected slips, whether KI-tty's claim holds, and which why reason is right. CHOICE shows
// number cards (answer, slips, distractors); MULTI cards come from a card generator (multi.ts). The
// card and every other line stay as written; renderLine fills them from the item's values, which
// hold only the names those lines use. A draw whose cards would repeat, or whose why step would not
// have exactly one right reason, is rejected and counts toward draw's cap.

import { LINE_TEXTS, LineError, tokenizeLine } from "../engine/line/index.ts";
import type { PlaceholderValues } from "../engine/line/index.ts";
import type { Expr } from "../engine/expr/index.ts";
import { Task } from "../schemas/story.ts";
import type { Level, PracticeEntry, Step } from "../schemas/story.ts";
import { compile, draw, run, scalarsOf, symbolsOf } from "./draw.ts";
import type { Draw, DrawContext, RejectionTest } from "./draw.ts";
import { PracticeError } from "./error.ts";
import { multiShape } from "./multi.ts";
import { cardOrder } from "./random.ts";
import type { CardGenerators, ParamValue } from "./types.ts";

export const SLIP_COLLISION = "slips differ from the answer and from each other";
export const DISTRACTOR_COLLISION = "distractors differ from the answer, the slips and each other";
export const WHY_NOT_ONE = "exactly one why reason is right";

export interface InstantiateContext extends Pick<DrawContext, "generators" | "sets"> {
  /** The id of the module the entry comes from; the entry's own id if left out. */
  readonly module?: string;
  /** Card generators for MULTI entries; the shipped list if left out. */
  readonly cardGenerators?: CardGenerators;
}

export interface PracticeItem {
  readonly generator: string;
  readonly band: Level;
  readonly seed: number;
  readonly task: Task;
  /** The drawn parameters, which the recent-draw store compares. */
  readonly params: Readonly<Record<string, ParamValue>>;
  /** Every derived value of the draw, for tools that show the whole draw (the review sheet); the runner gets `values`. */
  readonly derived: Readonly<Record<string, number | boolean>>;
  /** The parameters and derived values the task's lines show, for start(task, { seed, values }). */
  readonly values: PlaceholderValues;
  /**
   * For each expected slip of the answer step, in order, the index in `entry.slips` it comes from:
   * a MULTI slip that picks no card in this draw is left out of the item (`--show` labels by this).
   */
  readonly slipSources: readonly number[];
}

// What an entry needs to become a Task; the schema leaves these optional for draw-only entries.
const REQUIRED = ["purpose", "production", "metaMoment", "channels", "step", "bubble", "rightReaction", "gentleReaction"] as const;
// Only CHOICE and MULTI have an item shape so far.
const REQUIRED_BY_CHECKER: Readonly<Record<string, readonly ("answer" | "cards")[]>> = { CHOICE: ["answer"], MULTI: ["cards"] };
export type ItemField = (typeof REQUIRED)[number] | "answer" | "cards";

/**
 * The fields `entry` lacks to become an item, by its checker, or undefined when items with its
 * checker are not built yet. The compiler asks the same of every entry (tools/content/test-draws.ts).
 */
export function missingForItem(entry: PracticeEntry): ItemField[] | undefined {
  const byChecker = Object.hasOwn(REQUIRED_BY_CHECKER, entry.checker) ? REQUIRED_BY_CHECKER[entry.checker] : undefined;
  return byChecker === undefined ? undefined : [...REQUIRED, ...byChecker].filter((field) => entry[field] === undefined);
}
type CompleteEntry = PracticeEntry & Required<Pick<PracticeEntry, (typeof REQUIRED)[number]>>;

export function instantiate(entry: PracticeEntry, band: Level, seed: number, context: InstantiateContext = {}): PracticeItem {
  const complete = completeEntry(entry, band);
  const symbols = symbolsOf(entry);
  const tree = (source: string): Expr => compile(entry, band, source);
  const holdsTree = entry.claim === undefined ? undefined : tree(entry.claim.holds);
  const whyTrees = (entry.why?.options ?? []).map((option) => (typeof option.correct === "boolean" ? option.correct : tree(option.correct)));

  const scope = (d: Draw) => ({ ...scalarsOf(d.params), ...d.derived });
  const truthOf = (d: Draw, t: Expr | boolean): boolean =>
    typeof t === "boolean" ? t : truth(entry, band, t, run(entry, band, t, scope(d), symbols));

  // completeEntry has made sure CHOICE has an answer and MULTI its cards.
  const shape =
    complete.checker === "MULTI" && complete.cards !== undefined
      ? multiShape(entry, complete.cards, band, context.cardGenerators)
      : choiceShape(complete as CompleteEntry & { answer: string }, band, seed);
  const rejectionTests: RejectionTest[] = [...shape.rejectionTests];
  if (entry.why !== undefined) {
    rejectionTests.push({ name: WHY_NOT_ONE, rejects: (d) => whyTrees.filter((t) => truthOf(d, t)).length !== 1 });
  }

  const drawn = draw(entry, band, seed, { ...pick(context), rejectionTests, ...("cards" in shape ? { cards: shape.cards } : {}) });
  const { slipSources, ...answerShape } = shape.step(drawn, seed);
  const answer: Step = {
    kind: complete.step,
    widget: entry.widget,
    ...answerShape,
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
  const shown = namesShown(entry, band, parsed.data);
  const values = Object.fromEntries(Object.entries({ ...drawn.params, ...drawn.derived }).filter(([name]) => shown.has(name)));
  return { generator: entry.id, band, seed, task: parsed.data, params: drawn.params, derived: drawn.derived, values, slipSources };
}

interface ChoiceShape {
  readonly rejectionTests: readonly RejectionTest[];
  readonly step: (drawn: Draw) => Pick<Extract<Step, { check: unknown }>, "options" | "check" | "expectedSlips"> & { slipSources: number[] };
}

// Number cards: the answer, then each slip, then each distractor.
function choiceShape(entry: CompleteEntry & { answer: string }, band: Level, seed: number): ChoiceShape {
  const symbols = symbolsOf(entry);
  const tree = (source: string): Expr => compile(entry, band, source);
  const answerTree = tree(entry.answer);
  const slipTrees = entry.slips.map((slip) => tree(slip.answer));
  const distractorTrees = (entry.distractors ?? []).map(tree);
  const cardsOf = (d: Draw): number[] => {
    const values = { ...scalarsOf(d.params), ...d.derived };
    return [answerTree, ...slipTrees, ...distractorTrees].map((t) => cardValue(entry, band, seed, t, run(entry, band, t, values, symbols)));
  };

  const slipCards = 1 + slipTrees.length;
  const rejectionTests: RejectionTest[] = [];
  if (slipTrees.length > 0) {
    rejectionTests.push({ name: SLIP_COLLISION, rejects: (d) => !distinct(cardsOf(d).slice(0, slipCards)) });
  }
  if (distractorTrees.length > 0) rejectionTests.push({ name: DISTRACTOR_COLLISION, rejects: (d) => !distinct(cardsOf(d)) });

  const step = (drawn: Draw) => {
    const cards = cardsOf(drawn);
    const order = cardOrder(cards.length, seed);
    const idOf = (card: number): string => `card-${order.indexOf(card) + 1}`;
    return {
      options: order.map((card, place) => ({ id: `card-${place + 1}`, text: { de: String(cards[card]), tr: String(cards[card]) } })),
      check: { type: "CHOICE" as const, correct: idOf(0) },
      expectedSlips: entry.slips.map((slip, i) => ({ answer: idOf(1 + i), reaction: slip.reaction })),
      slipSources: entry.slips.map((_, i) => i),
    };
  };
  return { rejectionTests, step };
}

// The placeholder names of every line of the task; a widget's layout-only props hold no line.
function namesShown(entry: PracticeEntry, band: Level, task: Task): Set<string> {
  const names = new Set<string>();
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) return value.forEach(visit);
    if (typeof value !== "object" || value === null) return;
    const record = value as Record<string, unknown>;
    if (typeof record.de === "string" && typeof record.tr === "string") {
      for (const [key, lang] of LINE_TEXTS) {
        const text = record[key];
        if (typeof text !== "string") continue;
        try {
          for (const token of tokenizeLine(text, lang)) if (token.kind === "placeholder") names.add(token.name);
        } catch (error) {
          if (!(error instanceof LineError)) throw error;
          throw new PracticeError("item-shape", `${entry.id}, band ${band}: ${error.message}`, { entryId: entry.id, band }, { cause: error });
        }
      }
      return;
    }
    for (const [key, child] of Object.entries(record)) if (key !== "props") visit(child);
  };
  visit(task);
  return names;
}

function completeEntry(entry: PracticeEntry, band: Level): CompleteEntry {
  const missing = missingForItem(entry);
  if (missing === undefined) {
    throw new PracticeError("unsupported-checker", `${entry.id}: practice items with the checker ${entry.checker} are not built yet`, {
      entryId: entry.id,
      band,
    });
  }
  if (missing.length > 0) {
    throw new PracticeError("incomplete-entry", `${entry.id} cannot become a task without ${missing.join(", ")}`, {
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
