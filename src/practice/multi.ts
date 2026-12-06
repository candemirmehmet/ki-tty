// The answer step of a MULTI practice item (task 0022). A named card generator picks the cards; each
// card shows its face's text filled from the draw, belongs when its face's `belongs` holds, and
// hands the widget the props its face names. A slip is the set of cards its expression holds for.
// Card texts are filled here, so a card's own numbers reach the runner only as option text.

import { fillPlaceholders, LINE_TEXTS, LineError } from "../engine/line/index.ts";
import type { Expr, Params } from "../engine/expr/index.ts";
import { ParamName } from "../schemas/story.ts";
import type { AnswerOption, ExpectedSlip, Level, Line, PracticeEntry } from "../schemas/story.ts";
import { compile, FACE, run, scalarsOf, symbolsOf } from "./draw.ts";
import type { Draw, RejectionTest } from "./draw.ts";
import { PracticeError } from "./error.ts";
import { cardGenerators as shippedCardGenerators } from "./generators/index.ts";
import { cardOrder } from "./random.ts";
import type { RandomSource } from "./random.ts";
import type { BandRanges, CardGenerators, DrawnCard } from "./types.ts";

export const CARD_COLLISION = "no two cards show the same text";
export const NO_RIGHT_CARD = "at least one card belongs";
export const MULTI_SLIP_COLLISION = "each slip's cards differ from the right cards and from each other slip's";

type Cards = NonNullable<PracticeEntry["cards"]>;
type CardProps = Readonly<Record<string, number | string>>;

interface CardView {
  readonly text: Line;
  readonly belongs: boolean;
  readonly slips: readonly boolean[];
  readonly props: CardProps;
}

export interface MultiStep {
  readonly options: AnswerOption[];
  readonly check: { type: "MULTI"; correct: string[] };
  readonly expectedSlips: ExpectedSlip[];
  /** For each expected slip, the index of the entry's slip it comes from. */
  readonly slipSources: number[];
  readonly props?: { cards: Record<string, CardProps> };
}

export interface MultiShape {
  readonly cards: (random: RandomSource, band: BandRanges) => readonly DrawnCard[];
  readonly rejectionTests: readonly RejectionTest[];
  readonly step: (drawn: Draw, seed: number) => MultiStep;
}

export function multiShape(entry: PracticeEntry, cards: Cards, band: Level, registry: CardGenerators = shippedCardGenerators): MultiShape {
  const fail = (kind: "generator-output" | "card-value", message: string): never => {
    throw new PracticeError(kind, `${entry.id}, band ${band}: ${message}`, { entryId: entry.id, band });
  };
  const faceNames = Object.keys(cards.faces);
  const generator = Object.hasOwn(registry, cards.generator) ? registry[cards.generator] : undefined;
  if (generator === undefined) {
    throw new PracticeError("unknown-generator", `${entry.id} names the card generator ${cards.generator}, which is not registered`, {
      entryId: entry.id,
    });
  }
  const symbols = [...symbolsOf(entry), ...faceNames];
  const tree = (source: string): Expr => compile(entry, band, source);
  const constraintTrees = (cards.constraints ?? []).map(tree);
  const faceTrees = new Map(
    Object.entries(cards.faces).map(([name, face]) => [
      name,
      { belongs: tree(face.belongs), props: Object.entries(face.props ?? {}).map(([prop, source]) => [prop, tree(source)] as const) },
    ]),
  );
  const slipTrees = entry.slips.map((slip) => tree(slip.answer));
  const hasProps = Object.values(cards.faces).some((face) => face.props !== undefined);

  const drawCards = (random: RandomSource, ranges: BandRanges): readonly DrawnCard[] => {
    const drawn: unknown = generator.draw(random, ranges, faceNames);
    if (!Array.isArray(drawn) || drawn.length < 2) fail("generator-output", `the card generator ${cards.generator} must return a list of at least two cards`);
    return (drawn as unknown[]).map((card) => checkedCard(card));
  };
  const checkedCard = (card: unknown): DrawnCard => {
    const { face, values } = (typeof card === "object" && card !== null ? card : {}) as Partial<DrawnCard>;
    if (typeof face !== "string" || !faceNames.includes(face)) {
      fail("generator-output", `the card generator ${cards.generator} returns the face ${JSON.stringify(face)}, which the entry does not have`);
    }
    if (typeof values !== "object" || values === null) fail("generator-output", `a card of ${cards.generator} has no values object`);
    for (const [name, value] of Object.entries(values as object)) {
      if (name === FACE || !ParamName.safeParse(name).success || !Number.isSafeInteger(value)) {
        fail(
          "generator-output",
          `the card generator ${cards.generator} returns ${JSON.stringify(name)} = ${JSON.stringify(value)}; a card value is a whole ` +
            `number named with letters, digits and _, not de, tr, ${FACE}, __proto__, constructor or prototype`,
        );
      }
    }
    const names = Object.keys(values as object);
    if (names.length !== generator.values.length || generator.values.some((name) => !names.includes(name))) {
      fail("generator-output", `a card of ${cards.generator} carries ${JSON.stringify(names)}, not the values it declares, ${JSON.stringify(generator.values)}`);
    }
    // Copied into a fresh object by Object.fromEntries, so no name sets a prototype.
    return { face: face as string, values: Object.fromEntries(Object.entries(values as object)) };
  };

  const scopeOf = (d: Draw, card: DrawnCard): Params => {
    // Checked against the draw, so a named generator's parameters are covered too.
    const clash = Object.keys(card.values).find((name) => Object.hasOwn(d.params, name) || Object.hasOwn(d.derived, name));
    if (clash !== undefined) fail("generator-output", `the card generator ${cards.generator} returns ${clash}, which the draw also has`);
    return { ...scalarsOf(d.params), ...d.derived, ...card.values, [FACE]: card.face };
  };
  const evaluate = (t: Expr, d: Draw, card: DrawnCard) => run(entry, band, t, scopeOf(d, card), symbols);
  const yes = (t: Expr, d: Draw, card: DrawnCard): boolean => {
    const value = evaluate(t, d, card);
    if (typeof value !== "boolean") throw new PracticeError("expression", `${entry.id}: "${t.source}" is a number, not yes or no`, { entryId: entry.id, band });
    return value;
  };
  const textOf = (d: Draw, card: DrawnCard): Line => {
    const template = cards.faces[card.face]?.text as Line;
    const values = { ...d.params, ...d.derived, ...card.values };
    const filled: Record<string, string> = {};
    for (const [key, lang] of LINE_TEXTS) {
      const source = template[key];
      if (source === undefined) continue;
      try {
        filled[key] = fillPlaceholders(source, lang, values);
      } catch (error) {
        if (!(error instanceof LineError)) throw error;
        fail("card-value", `the ${card.face} card's ${key} text cannot be filled: ${error.message}`);
      }
    }
    return { ...template, ...filled };
  };
  const propsOf = (d: Draw, card: DrawnCard): CardProps => {
    const scope = scopeOf(d, card);
    const props = (faceTrees.get(card.face)?.props ?? []).map(([prop, t]) => {
      // A bare name passes its value as it is, so a word such as the face can reach the widget.
      const value = t.root.type === "name" && Object.hasOwn(scope, t.root.name) ? scope[t.root.name] : evaluate(t, d, card);
      const bad =
        typeof value === "boolean"
          ? "yes or no, which could tell whether it belongs"
          : typeof value === "number" && !Number.isSafeInteger(value)
            ? `${value}, not a whole number`
            : typeof value === "string" && !ParamName.safeParse(value).success
              ? `the word ${JSON.stringify(value)}; a word prop is a name (letters, digits and _), never free text`
              : undefined;
      if (bad !== undefined) fail("card-value", `the ${card.face} card's prop ${prop} ("${t.source}") is ${bad}`);
      return [prop, value as number | string] as const;
    });
    return Object.fromEntries(props);
  };

  const views = new WeakMap<Draw, CardView[]>();
  const viewsOf = (d: Draw): CardView[] => {
    const known = views.get(d);
    if (known !== undefined) return known;
    const made = (d.cards ?? []).map((card) => ({
      text: textOf(d, card),
      belongs: yes(faceTrees.get(card.face)?.belongs as Expr, d, card),
      slips: slipTrees.map((t) => yes(t, d, card)),
      props: hasProps ? propsOf(d, card) : {},
    }));
    views.set(d, made);
    return made;
  };
  // A set of cards as a key, "1" for each card in it; slips that pick no card are left out.
  const setKeys = (d: Draw): string[] => {
    const v = viewsOf(d);
    const key = (inSet: (view: CardView) => boolean) => v.map((view) => (inSet(view) ? "1" : "0")).join("");
    const slips = slipTrees.map((_, i) => key((view) => view.slips[i] === true)).filter((k) => k.includes("1"));
    return [key((view) => view.belongs), ...slips];
  };

  const rejectionTests: RejectionTest[] = [
    // First, so a card constraint guards belongs and props (`face != divide or whole(a / b)`).
    ...constraintTrees.map((t) => ({ name: t.source, rejects: (d: Draw) => (d.cards ?? []).some((card) => !yes(t, d, card)) })),
    {
      name: CARD_COLLISION,
      rejects: (d) => {
        const texts = viewsOf(d).map((view) => view.text);
        return !distinct(texts.map((t) => t.de)) || !distinct(texts.map((t) => t.tr));
      },
    },
    { name: NO_RIGHT_CARD, rejects: (d) => !viewsOf(d).some((view) => view.belongs) },
  ];
  if (slipTrees.length > 0) rejectionTests.push({ name: MULTI_SLIP_COLLISION, rejects: (d) => !distinct(setKeys(d)) });

  const step = (drawn: Draw, seed: number): MultiStep => {
    const v = viewsOf(drawn);
    const order = cardOrder(v.length, seed);
    const idAt = (place: number) => `card-${place + 1}`;
    const idsWhere = (inSet: (view: CardView) => boolean) =>
      order.flatMap((card, place) => (inSet(v[card] as CardView) ? [idAt(place)] : []));
    const kept = entry.slips.flatMap((slip, i) => {
      const answer = idsWhere((view) => view.slips[i] === true);
      return answer.length === 0 ? [] : [{ slip: { answer, reaction: slip.reaction }, source: i }];
    });
    return {
      options: order.map((card, place) => ({ id: idAt(place), text: (v[card] as CardView).text })),
      check: { type: "MULTI", correct: idsWhere((view) => view.belongs) },
      expectedSlips: kept.map((k) => k.slip),
      slipSources: kept.map((k) => k.source),
      ...(hasProps ? { props: { cards: Object.fromEntries(order.map((card, place) => [idAt(place), (v[card] as CardView).props])) } } : {}),
    };
  };

  return { cards: drawCards, rejectionTests, step };
}

function distinct(values: readonly unknown[]): boolean {
  return new Set(values).size === values.length;
}
