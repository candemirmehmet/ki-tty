// The one content schema (docs/content/schema.md, ADR-0021, plan 0001 decision D8). The compiler
// validates source with it and the engine imports its inferred types, so data and engine cannot
// drift apart. Expressions stay strings here; task 0003's parser reads them in the compiler.
// Every object is strict: a misspelt optional key (`kittywrong`) would otherwise vanish without an
// error. The one open object is a widget's `props`.
import { z } from "zod";

export const Lang = z.enum(["de", "tr"]);
export type Lang = z.infer<typeof Lang>;

export const Level = z.enum(["warmup", "climb", "steep", "summit"]);
export type Level = z.infer<typeof Level>;

export const Channel = z.enum(["screen", "body", "hands", "voice", "rhythm", "story", "together", "outside"]);
export type Channel = z.infer<typeof Channel>;

export const Purpose = z.enum(["werkzeug", "training", "staunen"]);
export type Purpose = z.infer<typeof Purpose>;

// All 13 tools of content/strategy-toolbox.md; version 1 uses the first 7 (SPEC section 18).
export const ToolId = z.enum(["ZE", "ZI", "LI", "MU", "KS", "RW", "VE", "SW", "AU", "RP", "WB", "GL", "EX"]);
export type ToolId = z.infer<typeof ToolId>;

export const Mood = z.enum(["curious", "thinking", "confused", "happy", "proud", "sleepy"]);
export type Mood = z.infer<typeof Mood>;

// One value, never a list: SPEC 16 allows at most one meta moment per task.
export const MetaMoment = z.enum(["none", "tool-pick", "compare", "steepness"]);
export type MetaMoment = z.infer<typeof MetaMoment>;

export const Review = z.enum(["draft", "approved"]);
export type Review = z.infer<typeof Review>;

export const Line = z.strictObject({
  de: z.string().min(1),
  tr: z.string().min(1),
  sayDe: z.string().min(1).optional(),
  sayTr: z.string().min(1).optional(),
  mood: Mood.optional(),
  claim: z.boolean().optional(),
  audio: z.enum(["tts", "parent"]).optional(),
  // Replaces the "[CHECK]" mark of the drafts (decision D7); the text itself never carries it. Names
  // the language a native speaker reads (task 0023), since German and Turkish may be read by different people.
  nativeCheck: z.enum(["de", "tr", "both"]).optional(),
  // A line of a language task about a relative's word itself; CAST lets it name it (schema.md 6.1).
  aboutWord: z.boolean().optional(),
});
export type Line = z.infer<typeof Line>;

export const ChannelOption = z.strictObject({
  channel: Channel,
  awayFromScreen: z.boolean(),
  safety: z.enum(["none", "together", "grown-up"]),
  // Shown and spoken like every other text, so they are Lines (owner, gate 3 of task 0008).
  materials: z.array(Line).optional(),
  twin: z.enum(["screen", "seated", "silent"]).optional(),
  prompt: Line,
});
export type ChannelOption = z.infer<typeof ChannelOption>;

export const WhyOption = z.strictObject({
  id: z.string().min(1),
  text: Line,
  correct: z.boolean(),
  // An identifier naming the misconception, never free text: what she reads is the reaction.
  misconception: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, { message: "a misconception is a kebab-case identifier (bigger-first)" }).optional(),
  reaction: Line.optional(),
});
export type WhyOption = z.infer<typeof WhyOption>;

// ---------------------------------------------------------------------------------------------
// Answer checkers (schema.md section 5). The data shape of all thirteen, so content validates
// before its checker exists.

const wholeNumber = z.number().int();
const ids = z.array(z.string().min(1));
const nonEmptyIds = ids.min(1);
const range = z.tuple([z.number(), z.number()]).refine(([min, max]) => min <= max, {
  message: "min must not be above max",
});

const NumCheck = z
  .strictObject({
    type: z.literal("NUM"),
    exact: z.number().optional(),
    range: range.optional(),
    // Fermi questions: an expression over her earlier inputs.
    consistentWith: z.string().min(1).optional(),
  })
  .refine(
    (c) => [c.exact, c.range, c.consistentWith].filter((v) => v !== undefined).length === 1,
    { message: "NUM needs exactly one of exact, range or consistentWith" },
  );

export const CheckType = z.enum([
  "NUM", "CHOICE", "MULTI", "ORDER", "SORT", "BUILD", "GRID",
  "EXPR", "LIST", "PROOF", "TYPED_TR", "MYWAY", "COMPARE",
]);
export type CheckType = z.infer<typeof CheckType>;

export const Check = z.discriminatedUnion("type", [
  NumCheck,
  z.strictObject({ type: z.literal("CHOICE"), correct: z.string().min(1) }),
  z.strictObject({ type: z.literal("MULTI"), correct: ids }),
  z.strictObject({ type: z.literal("ORDER"), accepted: z.array(nonEmptyIds).min(1) }),
  z.strictObject({ type: z.literal("SORT"), groups: z.record(z.string(), ids) }),
  // A named property (coin sum, count, balance, time shown), never one picture.
  z.strictObject({ type: z.literal("BUILD"), property: z.string().min(1), target: z.union([z.number(), z.string()]) }),
  z.strictObject({ type: z.literal("GRID"), rule: z.string().min(1) }),
  // Section 5.1: no glued tiles, every intermediate result whole; the checker enforces both.
  z.strictObject({
    type: z.literal("EXPR"),
    numbers: z.array(wholeNumber).min(1),
    ops: z.array(z.enum(["+", "-", "×", ":"])).min(1),
    target: wholeNumber,
  }),
  z.strictObject({
    type: z.literal("LIST"),
    valid: z.string().min(1),
    sameIfSwapped: z.boolean().optional(),
    full: z.array(z.array(z.union([z.number(), z.string()]))),
  }),
  z.strictObject({ type: z.literal("PROOF"), needed: nonEmptyIds, distractors: ids.optional() }),
  // Section 5.2: compared after toLocaleLowerCase("tr-TR").
  z.strictObject({ type: z.literal("TYPED_TR"), accepted: z.array(z.string().min(1)).min(1) }),
  z.strictObject({ type: z.literal("MYWAY") }),
  z.strictObject({
    type: z.literal("COMPARE"),
    ways: z.array(z.strictObject({ by: z.string().min(1), text: Line })).min(1),
  }),
]);
export type Check = z.infer<typeof Check>;

// ---------------------------------------------------------------------------------------------
// Steps (decision D6, SPEC section 11 step types; per-step fields clarified at gate 2).

export const ExpectedSlip = z.strictObject({
  // A number for NUM, an id for CHOICE, a set of ids for MULTI.
  answer: z.union([z.string(), z.number(), z.array(z.string())]),
  reaction: Line,
});
export type ExpectedSlip = z.infer<typeof ExpectedSlip>;

const widgetRef = {
  widget: z.string().min(1),
  // Layout only, never child-facing text: texts go in Lines (options, lines), where checks see them.
  props: z.record(z.string(), z.unknown()).optional(),
};

// A card she picks in a CHOICE or MULTI step.
export const AnswerOption = z.strictObject({ id: z.string().min(1), text: Line });
export type AnswerOption = z.infer<typeof AnswerOption>;

const CARD_CHECKS: readonly string[] = ["CHOICE", "MULTI"];

const reactions = {
  rightReaction: Line,
  // For an answer that is neither right nor an expected slip; never "wrong".
  gentleReaction: Line,
};

export const AnswerStepKind = z.enum(["do", "compare", "predict", "try", "decide", "react", "create", "reflect"]);
export type AnswerStepKind = z.infer<typeof AnswerStepKind>;

const SceneStep = z.strictObject({
  kind: z.literal("scene"),
  widget: widgetRef.widget.optional(),
  props: widgetRef.props,
  lines: z.array(Line).min(1),
  check: z.never({ error: "a scene step carries no check" }).optional(),
});

const AnswerStep = z.strictObject({
  kind: AnswerStepKind,
  ...widgetRef,
  // Per-step lines for a task that chains answers; the task's bubble and card open the first step.
  bubble: Line.optional(),
  card: Line.optional(),
  options: z.array(AnswerOption).optional(),
  check: Check,
  expectedSlips: z.array(ExpectedSlip).optional(),
  ...reactions,
  // KI-tty is deliberately wrong in this step; check 12 (CLAIM) then needs a `claim: true` line.
  kittyWrong: z.boolean().optional(),
}).superRefine((step, ctx) => {
  const { check, options } = step;
  if (!CARD_CHECKS.includes(check.type)) {
    if (options !== undefined) {
      ctx.addIssue({ code: "custom", path: ["options"], message: "options belong to CHOICE and MULTI steps" });
    }
    return;
  }
  if (options === undefined) {
    ctx.addIssue({ code: "custom", path: ["options"], message: `a ${check.type} step needs options` });
    return;
  }
  const known = new Set<string>();
  options.forEach((option, i) => {
    if (known.has(option.id)) {
      ctx.addIssue({ code: "custom", path: ["options", i, "id"], message: `option id ${option.id} is used twice` });
    }
    known.add(option.id);
  });
  if (check.type === "CHOICE" && !known.has(check.correct)) {
    ctx.addIssue({ code: "custom", path: ["check", "correct"], message: `${check.correct} is not an option id` });
  }
  if (check.type === "MULTI") {
    check.correct.forEach((id, i) => {
      if (!known.has(id)) {
        ctx.addIssue({ code: "custom", path: ["check", "correct", i], message: `${id} is not an option id` });
      }
    });
  }
  // An expected slip is an answer she could give: one option id for CHOICE, a list of them for MULTI.
  // Ids are strings and the checkers compare strictly, so a slip written as the number 5 is refused
  // rather than coerced: it would never match the option "5".
  step.expectedSlips?.forEach(({ answer }, s) => {
    const path = ["expectedSlips", s, "answer"];
    const multi = check.type === "MULTI";
    const ids = multi ? (Array.isArray(answer) ? answer : undefined) : typeof answer === "string" ? [answer] : undefined;
    if (ids === undefined) {
      const want = multi ? "a list of option ids" : "one option id (quote an id written as a number)";
      ctx.addIssue({ code: "custom", path, message: `expected slip ${s} of a ${check.type} step is ${want}` });
      return;
    }
    ids.forEach((id, i) => {
      if (!known.has(id)) {
        ctx.addIssue({ code: "custom", path: multi ? [...path, i] : path, message: `expected slip ${s}: ${id} is not an option id` });
      }
    });
  });
});

const WhyStep = z.strictObject({
  kind: z.literal("why"),
  ...widgetRef,
  prompt: Line,
  options: z
    .array(WhyOption)
    .min(2)
    .refine((options) => options.filter((o) => o.correct).length === 1, {
      message: "a why step has exactly one correct option",
    }),
  ...reactions,
});

export const Step = z.discriminatedUnion("kind", [SceneStep, AnswerStep, WhyStep]);
export type Step = z.infer<typeof Step>;

// ---------------------------------------------------------------------------------------------
// Task: the shape both kinds compile into.

const hints = z.array(Line).min(2).max(3); // strategy, picture, first step; never the answer

const taskShape = z.strictObject({
  id: z.string().min(1),
  module: z.string().min(1),
  bigIdea: z.string().min(1),
  level: Level,
  purpose: Purpose,
  tool: ToolId.optional(),
  production: z.boolean(),
  metaMoment: MetaMoment,
  bubble: Line,
  card: Line.optional(),
  channels: z.array(ChannelOption).min(1),
  reportBack: Line.optional(),
  hints: hints.optional(),
  steps: z.array(Step).min(1),
  callbackTo: z.string().optional(),
  lifeBridge: Line.optional(),
});

// Only a scene-only task (an opener) may leave out hints and the card.
function requireUnlessSceneOnly(task: z.infer<typeof taskShape>, ctx: z.RefinementCtx): void {
  if (task.steps.every((step) => step.kind === "scene")) return;
  if (task.hints === undefined) {
    ctx.addIssue({ code: "custom", path: ["hints"], message: "a task with an answer step needs two or three hints" });
  }
  if (task.card === undefined) {
    ctx.addIssue({ code: "custom", path: ["card"], message: "a task with an answer step needs a card" });
  }
}

export const Task = taskShape.superRefine(requireUnlessSceneOnly);
export type Task = z.infer<typeof Task>;

export const ScenarioEntry = taskShape
  .extend({ kind: z.literal("scenario") })
  .superRefine(requireUnlessSceneOnly);
export type ScenarioEntry = z.infer<typeof ScenarioEntry>;

// ---------------------------------------------------------------------------------------------
// Practice generators (schema.md section 4).

const identifier = z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/, { message: "a name is letters, digits and _" });

// `de` and `tr` are taken by inline language parts (`{tr:...}`), which share the braces with number
// placeholders (`{a:acc}`); task 0005 parses both.
// UNSAFE_NAMES reach Object.prototype through an ordinary object. One rule for parameter, derived
// value and generator output names, here and in src/practice/draw.ts (task 0010).
export const UNSAFE_NAMES: readonly string[] = ["__proto__", "constructor", "prototype"];
export const ParamName = identifier
  .refine((name) => name !== "de" && name !== "tr", { message: "de and tr are reserved for language parts" })
  .refine((name) => !UNSAFE_NAMES.includes(name), { message: "__proto__, constructor and prototype are not names" });

// Zod's record skips a "__proto__" key without an error (assigning it would replace the prototype of
// the object it builds), so the raw input is checked for one before the record parses it.
function namedRecord<T extends z.ZodType>(value: T, name: z.ZodType<string, string> = ParamName) {
  return z
    .unknown()
    .superRefine((raw, ctx) => {
      if (typeof raw === "object" && raw !== null && Object.hasOwn(raw, "__proto__")) {
        ctx.addIssue({ code: "custom", path: ["__proto__"], message: "__proto__, constructor and prototype are not names" });
      }
    })
    .pipe(z.record(name, value));
}

const BAND_REF = /^band\.([A-Za-z_][A-Za-z0-9_]*)$/;

export const Param = z.union([
  z.strictObject({
    int: z
      .string()
      .regex(BAND_REF, { message: "an int parameter is band.<name>" })
      .refine((ref) => ParamName.safeParse(BAND_REF.exec(ref)?.[1]).success, { message: "a band range name follows the parameter name rule" }),
  }),
  z.strictObject({ oneOf: z.array(z.union([z.string(), z.number()])).min(1) }),
  // A named verified set in content/sets/.
  z.strictObject({ set: z.string().min(1) }),
]);
export type Param = z.infer<typeof Param>;

const bandRange = z.tuple([wholeNumber, wholeNumber]).refine(([min, max]) => min <= max, {
  message: "min must not be above max",
});
// Range names follow the parameter name rule, so `band.constructor` and a `__proto__` range are refused.
const band = namedRecord(bandRange);

export const Bands = z.strictObject({
  warmup: band,
  climb: band.optional(),
  steep: band.optional(),
  summit: band.optional(),
});
export type Bands = z.infer<typeof Bands>;

// A why option of a practice entry: whether it is the right reason may depend on the draw.
const PracticeWhyOption = WhyOption.extend({ correct: z.union([z.boolean(), z.string().min(1)]) });

// A MULTI entry's cards (task 0022): a named card generator picks faces; each face is a text template,
// a yes/no `belongs` and widget props, all over the card's values and the item's draw.
const CardFace = z.strictObject({
  text: Line,
  belongs: z.string().min(1),
  props: namedRecord(z.string().min(1)).optional(),
});
/** The band range a card generator takes its card count from. */
export const CARD_COUNT = "cards";
const Cards = z.strictObject({
  generator: z.string().min(1),
  faces: namedRecord(CardFace).refine((faces) => Object.keys(faces).length > 0, { message: "give at least one face" }),
  // Over each card; a card that breaks one rejects the draw.
  constraints: z.array(z.string().min(1)).optional(),
});

export const PracticeEntry = z
  .strictObject({
    kind: z.literal("practice"),
    id: z.string().min(1),
    bigIdea: z.string().min(1),
    // What an item needs to become a Task (task 0009). Optional here so entries that only draw
    // stay valid; instantiate() refuses an entry that lacks one, naming it.
    purpose: Purpose.optional(),
    tool: ToolId.optional(),
    production: z.boolean().optional(),
    metaMoment: MetaMoment.optional(),
    channels: z.array(ChannelOption).min(1).optional(),
    step: AnswerStepKind.optional(),
    widget: z.string().min(1),
    checker: CheckType,
    // Expressions over the draw: the answer, and cards that are neither the answer nor a slip.
    answer: z.string().min(1).optional(),
    distractors: z.array(z.string().min(1)).optional(),
    cards: Cards.optional(),
    // KI-tty's claim, spoken before the answer step; `holds` says from the draw whether it is true.
    claim: z.strictObject({ line: Line, holds: z.string().min(1) }).optional(),
    why: z
      .strictObject({
        ...widgetRef,
        prompt: Line,
        options: z.array(PracticeWhyOption).min(2),
        ...reactions,
      })
      .optional(),
    params: namedRecord(Param).optional(),
    // A small named generator in src/practice/generators/, for what expressions cannot say.
    generator: z.string().min(1).optional(),
    bands: Bands,
    constraints: z.array(z.string().min(1)),
    derive: namedRecord(z.string().min(1)),
    card: Line,
    slips: z.array(z.strictObject({ answer: z.string().min(1), reaction: Line })),
    hints,
    // Spoken lines carry no number placeholders (ADR-0022, check 13).
    bubble: Line.optional(),
    rightReaction: Line.optional(),
    gentleReaction: Line.optional(),
  })
  .superRefine((entry, ctx) => {
    if (entry.params === undefined && entry.generator === undefined) {
      ctx.addIssue({ code: "custom", path: ["params"], message: "give params or name a generator" });
    }
    for (const name of Object.keys(entry.derive)) {
      if (Object.hasOwn(entry.params ?? {}, name)) {
        ctx.addIssue({ code: "custom", path: ["derive", name], message: `${name} is a parameter; a derived value needs its own name` });
      }
    }
    if (entry.cards !== undefined && entry.checker !== "MULTI") {
      ctx.addIssue({ code: "custom", path: ["cards"], message: "cards belong to a MULTI entry" });
    }
    for (const key of ["answer", "distractors"] as const) {
      if (entry.checker === "MULTI" && entry[key] !== undefined) {
        ctx.addIssue({ code: "custom", path: [key], message: `a MULTI entry has no ${key}; its cards' belongs say which are right` });
      }
    }
    // A card generator draws at least two cards (task 0022), so a count range below 2 cannot work.
    for (const [level, ranges] of Object.entries(entry.bands)) {
      const count = entry.cards === undefined || ranges === undefined ? undefined : ranges[CARD_COUNT];
      if (count !== undefined && count[0] < 2) {
        ctx.addIssue({ code: "custom", path: ["bands", level, CARD_COUNT], message: "a MULTI item shows at least two cards" });
      }
    }
    for (const [name, param] of Object.entries(entry.params ?? {})) {
      if (!("int" in param)) continue;
      const rangeName = BAND_REF.exec(param.int)?.[1];
      if (rangeName === undefined) continue;
      const missing = Object.entries(entry.bands).filter(([, b]) => b !== undefined && !(rangeName in b));
      for (const [level] of missing) {
        ctx.addIssue({
          code: "custom",
          path: ["params", name, "int"],
          message: `band ${level} has no range ${rangeName}`,
        });
      }
    }
  });
export type PracticeEntry = z.infer<typeof PracticeEntry>;

// A named verified set, content/sets/<name>.json: the list a `set` parameter picks from, and the
// verifier that produced it. Loading a set re-runs that verifier on every entry (task 0004). One kind
// per set (owner, task 0004 review): all whole numbers, or all lists of whole numbers (four numbers
// for a Mach 24 card). Words are refused; a choice of words is a oneOf parameter.
const setList = z.array(wholeNumber).min(1);
export const SetEntry = z.union([wholeNumber, setList]);
export type SetEntry = z.infer<typeof SetEntry>;

export const SetFile = z.strictObject({
  verifier: z.string().min(1),
  entries: z.union([z.array(wholeNumber).min(1), z.array(setList).min(1)]),
});
export type SetFile = z.infer<typeof SetFile>;

// content/friends.json: the owner's list of real friends' names, which CAST allows (schema.md 6.1).
export const FriendsFile = z.strictObject({ friends: z.array(z.string().trim().min(1)) });

// ---------------------------------------------------------------------------------------------
// Module: one source file (decision D7: a release build leaves out draft modules).

export const Entry = z.discriminatedUnion("kind", [ScenarioEntry, PracticeEntry]);
export type Entry = z.infer<typeof Entry>;

export const Module = z.strictObject({
  id: z.string().min(1),
  review: Review,
  entries: z.array(Entry),
});
export type Module = z.infer<typeof Module>;

// ---------------------------------------------------------------------------------------------
// The `ui` module (content/src/ui.yaml; task 0015): the shell's shared interface lines, keyed by a
// name the shell asks for. Line ids are ui.<name>.

export const UI_MODULE_ID = "ui";

export const UiLineName = z
  .string()
  .regex(/^[a-z][A-Za-z0-9]*$/, { message: "a ui line name is camelCase letters and digits" })
  .refine((name) => !UNSAFE_NAMES.includes(name), { message: "__proto__, constructor and prototype are not names" });

export const UiModule = z.strictObject({
  id: z.literal(UI_MODULE_ID),
  review: Review,
  lines: namedRecord(Line, UiLineName).refine((lines) => Object.keys(lines).length > 0, {
    message: "the ui module needs at least one line",
  }),
});
export type UiModule = z.infer<typeof UiModule>;

// ---------------------------------------------------------------------------------------------
// Compiled files as the app reads them (tools/content/compiler.ts writes them; task 0015). The app
// validates every file with these before it uses any of it.

// The compiler's rule for module and line ids: they name files, so no slash and no leading dot.
export const COMPILED_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
export const CompiledId = z.string().regex(COMPILED_ID_PATTERN, { message: "not a compiled id" });

export const ModulesFile = z.strictObject({
  release: z.boolean(),
  modules: z.array(z.strictObject({ id: CompiledId, review: Review })),
});
export type ModulesFile = z.infer<typeof ModulesFile>;

export const LanguageFile = z.strictObject({
  module: CompiledId,
  lang: Lang,
  lines: namedRecord(z.strictObject({ text: z.string().min(1), hash: z.string().regex(/^[0-9a-f]{16}$/) }), CompiledId),
});
export type LanguageFile = z.infer<typeof LanguageFile>;

// A Line in a structure file: its id and its marks, without the texts.
export const LineRef = Line.omit({ de: true, tr: true, sayDe: true, sayTr: true }).extend({ line: CompiledId });

export const UiStructureFile = z.strictObject({
  id: z.literal(UI_MODULE_ID),
  review: Review,
  lines: namedRecord(LineRef, UiLineName),
});
export type UiStructureFile = z.infer<typeof UiStructureFile>;
