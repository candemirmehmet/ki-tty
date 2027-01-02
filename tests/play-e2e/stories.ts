// Which stories the walk plays, what each one may do differently (each exemption with its reason), and on
// which browsers each spec runs. No Playwright import: tests/play/walk-stories.test.ts checks this file in Vitest.

export type PackageId = "A1" | "A2" | "A3" | "S1" | "S2" | "S3" | "S4" | "S5" | "S6" | "S7" | "S8" | "S9" | "S10" | "R1" | "R2";
export type ShardId = "A" | "B" | "C";
export type SpecName = "flow" | "judge" | "hand" | "layout" | "touch" | "place" | "focus" | "warnings";
export type Colour = "GO" | "SUN";
/** What judge.spec checks on the first decide (else why) step. */
export type DecisionKind = "judge" | "numbers" | "why" | "none";
export type WhyKey = "steep" | "practiceEntry" | "backIntoExample" | "fixedOrder" | "drag" | "uprightArea" | "decision" | "langNumbers";

/** The six playtest stories of Phase 1a, in the order she meets them. Round 1 specs read these lists. */
export const PLAYTEST = ["apples", "apples-away", "clock-hands", "garden", "magic-square", "float-sink"] as const;
export type PlaytestId = (typeof PLAYTEST)[number];

/** Phase 2 Round 1: every item of the round, whether or not it is built yet. */
export const ROUND1_ALL = ["money-point", "change", "times-board", "neighbours"] as const;
export type Round1Id = (typeof ROUND1_ALL)[number];
/** The Round 1 items the walk plays: each story's integration step appends its id once the story is built. */
export const ROUND1: readonly Round1Id[] = ["money-point", "change", "times-board", "neighbours"];

/** The playtest and Round 1 stories, for the Round 1 checks (resume on every step); every story has a row in STORIES. */
export const WALKED: readonly WalkedId[] = [...PLAYTEST, ...ROUND1];
export type WalkedId = PlaytestId | Round1Id;

export interface StoryWalk {
  readonly id: string;
  readonly pkg: PackageId;
  readonly steep: "shown" | "afterRound" | "none";
  readonly practiceEntry: "button" | "exempt";
  readonly backIntoExample: boolean;
  /** As `npm run text:check -- --colour` prints it (R-13b); each row cites the naming text.ts lines. */
  readonly colourNamed: readonly Colour[];
  /** Selector of a decision kept in order on purpose (R-W7). */
  readonly fixedOrder: string | null;
  /** A step has a free piece and an open spot. */
  readonly drag: boolean;
  /** One of WIDE_BOARDS. */
  readonly wide: boolean;
  /** KI-tty above a story of at least 660 x 640 on the upright tablet. */
  readonly uprightArea: boolean;
  readonly decision: DecisionKind;
  /** A one-row practice budget: layout also in Turkish. */
  readonly tightRow: boolean;
  /** "perLang": a practice round's amounts follow each language's money, so a switch keeps the round, not its digits. */
  readonly langNumbers?: "same" | "perLang";
  readonly why: Readonly<Partial<Record<WhyKey, string>>>;
}

/** The tones a line names (play.css): "grün" is the go tone, "gelb" the sun tone. */
export const FILL: Readonly<Record<Colour, string>> = { GO: "rgb(46, 196, 182)", SUN: "rgb(255, 210, 63)" };

/** Boards that need the landscape tablet too (design 5.3 G, closed). */
export const WIDE_BOARDS: readonly string[] = [
  "fish", "neighbours", "balance", "halves", "sharing", "garden", "float-sink", "money-point", "change", "times-board",
  "kitchen-scale", "bead-chain", "number-train", "length", "liquids", "units",
];

const BACK_INTO_EXAMPLE = "the way back out of practice leads into an example, which shows «Jetzt üben» again only once it is done";
const NO_DRAG = "no step with a free piece and an open spot (1a walk annotation)";
const JUDGE_1A = "judge: the 1a order and one-fill check, which this story passed in Phase 1a";

export const STORIES: readonly StoryWalk[] = [
  // apples text.ts:155 and :274 name the green button.
  {
    id: "apples", pkg: "A1", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: ["GO"], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: { backIntoExample: BACK_INTO_EXAMPLE, decision: JUDGE_1A },
  },
  {
    id: "apples-away", pkg: "A1", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: { backIntoExample: BACK_INTO_EXAMPLE, decision: JUDGE_1A },
  },
  {
    id: "clock-hands", pkg: "A2", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: false, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: { drag: `${NO_DRAG}: the hands turn on the clock face`, decision: JUDGE_1A },
  },
  {
    id: "magic-square", pkg: "A2", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: { decision: JUDGE_1A },
  },
  // garden text.ts:280 and :281 name the yellow button.
  {
    id: "garden", pkg: "A3", steep: "afterRound", practiceEntry: "button", backIntoExample: false, colourNamed: ["SUN"], fixedOrder: null,
    drag: false, wide: true, uprightArea: true, decision: "judge", tightRow: false,
    why: {
      steep: "«Steiler» shows only once a round is done (Round.tsx `phase === \"done\"`); the walk does not solve a round",
      drag: `${NO_DRAG}: the string cuts by tap`,
      decision: JUDGE_1A,
    },
  },
  // float-sink text.ts:94, :264, :266 and :267 name the yellow button.
  {
    id: "float-sink", pkg: "A3", steep: "shown", practiceEntry: "exempt", backIntoExample: false, colourNamed: ["SUN"], fixedOrder: ".fs-guess",
    drag: false, wide: true, uprightArea: true, decision: "judge", tightRow: false,
    why: {
      practiceEntry: "entered without «Jetzt üben»: float-sink uses PracticeBar there (FT47, Task 33)",
      fixedOrder:
        "R-W7: the guess pair «schwimmt | sinkt» is a prediction pair like yes or no; the right answer changes with the drawn thing, not the place, so the order check takes the next decision",
      drag: `${NO_DRAG}: things go into the water by tap`,
      decision: JUDGE_1A,
    },
  },
  // neighbours text.ts:381 and :393 name the yellow «10 bündeln» and «aufmachen» buttons, which sit in no decision.
  {
    id: "fish", pkg: "S5", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: true, wide: true, uprightArea: true, decision: "judge", tightRow: true,
    why: {},
  },
  {
    id: "neighbours", pkg: "S5", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: true, wide: true, uprightArea: true, decision: "judge", tightRow: true,
    why: {},
  },
  // odd-even text.ts:294 names the yellow «Zusammenlegen», which sits in no decision.
  {
    id: "odd-even", pkg: "S5", steep: "shown", practiceEntry: "exempt", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: true,
    why: { practiceEntry: "FT47: helpMore text.ts:177-180, the idea help (Story.tsx:42), names «Nochmal»" },
  },
  // halves text.ts:292, :350, :387 and :419 name the green button; :304, :313, :334 and :395 the yellow one.
  // tightRow (review S10 code row 4): a steep guess round puts back, «Raten», the hint and the bar in one row.
  {
    id: "halves", pkg: "S10", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: ["GO", "SUN"], fixedOrder: ".hv-swap",
    drag: true, wide: true, uprightArea: true, decision: "judge", tightRow: true,
    why: {
      backIntoExample: "practice back opens the examples she came from",
      fixedOrder: "R-W7: Kleiner, Getroffen, Grösser in number order; the book halves .hv-halves stay in reading order too",
    },
  },
  {
    id: "slanted-bed", pkg: "S10", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: {},
  },
  {
    id: "twice-as-big", pkg: "S10", steep: "afterRound", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: { steep: "«Steiler» comes with «Nochmal» once a round is done (practice.tsx:323)" },
  },
  // recipe text.ts:52 and :85 name the yellow «Los», :62 the green «Los geht's!».
  {
    id: "recipe", pkg: "S3", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: ["GO", "SUN"], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: true,
    why: {},
  },
  {
    id: "sorting", pkg: "S3", steep: "shown", practiceEntry: "exempt", backIntoExample: false, colourNamed: [], fixedOrder: ".so-cmp",
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: true,
    why: {
      practiceEntry: "FT47: T.helpChoose text.ts:154-157, said on idea and examples, names «Nochmal»",
      fixedOrder: "R-W7: Tauschen, So lassen; the right one follows the pair",
    },
  },
  // S1: no line in clock-minutes, clock-day or clock-duration names a button by colour (text:check --colour, 2026-12-24).
  {
    id: "clock-minutes", pkg: "S1", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: false, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: {
      backIntoExample: "PracticeBar back opens the last example (Story.tsx:112-117)",
      drag: "no step with a free piece and an open spot; the knob drag is a person check",
    },
  },
  {
    id: "clock-day", pkg: "S1", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: {},
  },
  {
    id: "clock-duration", pkg: "S1", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: false, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: {
      backIntoExample: "PracticeBar back opens the last example seen (Story.tsx:147)",
      drag: "no step with a free piece and an open spot; pieces are tapped in order and the knob drag is a person check",
    },
  },
  // S2: no line in coins, sixty, year or calendar-jumps names a button by colour (text:check --colour, 2026-12-24).
  {
    id: "coins", pkg: "S2", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: true,
    why: { backIntoExample: "practice entered from the examples goes back into the last example (Story.tsx:175-178, review S2 code row 7)" },
  },
  {
    id: "sixty", pkg: "S2", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: false, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: {
      drag: "no step with a free piece and an open spot; the hands turn by the nudge buttons (practice.tsx:170, 246, 355)",
      backIntoExample: "back from practice entered from an example reopens that example in the idea step (Story.tsx:79-81)",
    },
  },
  {
    id: "year", pkg: "S2", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: {},
  },
  {
    id: "calendar-jumps", pkg: "S2", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: false, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: { drag: "beads and dates are taps; no free piece onto an open spot" },
  },
  // S4: no line in make-ten names a button by colour (text:check --colour, 2026-12-24).
  {
    id: "make-ten", pkg: "S4", steep: "shown", practiceEntry: "exempt", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: true,
    why: {
      practiceEntry: "FT47: hintIdea text.ts:189 (Story.tsx:531) and helpIdea text.ts:190 (the idea step's help, Story.tsx:53), said on the idea step, name «Nochmal»",
      backIntoExample: "back from practice reopens the last example (Story.tsx:148-151)",
    },
  },
  // S6: times-ten text.ts:55, :166, :171 and :239 name the yellow button; rows text.ts:12, :121, :125, :176, :206 the
  // green and :47, :53, :117, :214 the yellow one; no line in halve-double or square-neighbours names a colour
  // (text:check --colour, 2026-12-24).
  {
    id: "times-ten", pkg: "S6", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: ["SUN"], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: {},
  },
  // rows: the build step and every example fill a row with free chairs and open spots (review S6 code row 4); the
  // practice row holds five controls, so the layout also runs in Turkish.
  {
    id: "rows", pkg: "S6", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: ["SUN", "GO"], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: true,
    why: {},
  },
  {
    id: "halve-double", pkg: "S6", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: {
      practiceEntry: "«Jetzt üben» shows only once Oma's Guetzli is cut, slid and its product picked (examples.tsx:111); the walk enters by the practice dot",
      backIntoExample: "practice back is s.go(\"idea\") (Story.tsx:78): Oma's Guetzli starts fresh and shows «Jetzt üben» only once it is solved (examples.tsx:111)",
    },
  },
  {
    id: "square-neighbours", pkg: "S6", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: {},
  },
  // S7: no line in sharing, fractions, rectangles or average names a button by colour (text:check --colour, 2026-12-24).
  {
    id: "sharing", pkg: "S7", steep: "afterRound", practiceEntry: "exempt", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: true, wide: true, uprightArea: true, decision: "judge", tightRow: false,
    why: {
      practiceEntry: "FT47: helpChoose text.ts:179-181, the idea help (Story.tsx:69), names «Nochmal»",
      backIntoExample: "back from practice reopens the example it came from, Story.tsx:237-241",
      steep: "«Steiler» shows in practice only once a round is done (Round.tsx `phase === \"done\" && children`); the walk does not solve a round, walk:sharing-steep-plates-fit starts steep rounds from the examples step",
    },
  },
  {
    id: "fractions", pkg: "S7", steep: "shown", practiceEntry: "exempt", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: {
      practiceEntry: "FT47: helpNext text.ts:88-90, the idea help (Story.tsx:42), names «Nochmal»",
      backIntoExample: "back from practice reopens the example it came from, Story.tsx:322-326",
    },
  },
  // rectangles: the claim step holds no JudgeButtons, so the judge spec reads its why step.
  {
    id: "rectangles", pkg: "S7", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "why", tightRow: false,
    why: {},
  },
  {
    id: "average", pkg: "S7", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: { backIntoExample: "practice entered by the step bar goes back to the last example, Story.tsx:118-123, 162-165" },
  },
  // balance text.ts:157-158 (helpIntro) name the green start button.
  {
    id: "balance", pkg: "S8", steep: "shown", practiceEntry: "exempt", backIntoExample: false, colourNamed: ["GO"], fixedOrder: null,
    drag: true, wide: true, uprightArea: true, decision: "numbers", tightRow: false,
    why: { practiceEntry: "FT47: text.ts:160-162, 217-219, the idea and examples help (Story.tsx:41, 43), name «Nochmal»" },
  },
  {
    id: "backwards", pkg: "S8", steep: "afterRound", practiceEntry: "exempt", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: {
      steep: "PracticeBar shows once the round is done (Story.tsx:380-384)",
      practiceEntry: "FT47: «Jetzt üben» is hand-made without ▶ and appears only once the morning or an example is done (getup.tsx:80-87, examples.tsx:61-70)",
      backIntoExample: "back opens the morning or the example practice came from (Story.tsx:207)",
    },
  },
  {
    id: "bag-trick", pkg: "S8", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: { backIntoExample: "back from practice opened in an example reopens that example (Story.tsx:146)" },
  },
  {
    id: "machine", pkg: "S8", steep: "afterRound", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "numbers", tightRow: false,
    why: { steep: "the PracticeBar returns once the round is done (Story.tsx:528)" },
  },
  // pattern text.ts:88-94 and :282-283 name the green button.
  {
    id: "pattern", pkg: "S9", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: ["GO"], fixedOrder: null,
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: { backIntoExample: "the practice back button opens the example she left (Story.tsx:299, toExample(exIndex))" },
  },
  // word-patterns text.ts:225-226 and :351-352 name the green button, :331-332 the yellow one.
  {
    id: "word-patterns", pkg: "S9", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: ["GO", "SUN"], fixedOrder: ".wp-piles",
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: {
      backIntoExample: "practice back opens the examples by default (Story.tsx:60, 108, 302-306)",
      fixedOrder: "the -ler and -lar piles are named by their ending; their place is the layout (R-W7 kind)",
    },
  },
  {
    id: "stairs", pkg: "S9", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: ".stairs-cols",
    drag: true, wide: false, uprightArea: true, decision: "judge", tightRow: false,
    why: { fixedOrder: "the Hüpfer and Sprung columns line up with their walls; their place is the layout (R-W7 kind)" },
  },
  // Phase 2 Round 1 (neighbours keeps its S5 row above). No line in money-point, change or times-board names a button
  // by colour (text:check --colour). Wide: Round 1 walked their layout on the landscape tablet too.
  {
    id: "money-point", pkg: "R1", steep: "shown", practiceEntry: "button", backIntoExample: true, colourNamed: [], fixedOrder: null,
    drag: true, wide: true, uprightArea: true, decision: "judge", tightRow: false, langNumbers: "perLang",
    why: {
      backIntoExample: "practice entered from an example goes back into the last example (Story.tsx:130)",
      langNumbers: "amounts follow the local money, Franken and Rappen against lira and kuruş; relang keeps the round's draws (draws.ts:115-135, 297-299)",
    },
  },
  {
    id: "change", pkg: "R1", steep: "shown", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: true, wide: true, uprightArea: true, decision: "judge", tightRow: false,
    why: {},
  },
  {
    id: "times-board", pkg: "R1", steep: "afterRound", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null,
    drag: false, wide: true, uprightArea: true, decision: "judge", tightRow: false,
    why: {
      steep: "the practice bar shows once a round reaches its paint, done or shown phase (Practice.tsx:177, 312, 413)",
      drag: "no step with a free piece and an open spot; rows and cells are taps",
    },
  },
  { id: "kitchen-scale", pkg: "R2", steep: "afterRound", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null, drag: true, wide: true, uprightArea: true, decision: "judge", tightRow: false, why: { steep: "the PracticeBar shows once the round is done (script section 9)" } },
  { id: "bead-chain", pkg: "R2", steep: "afterRound", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null, drag: false, wide: true, uprightArea: true, decision: "judge", tightRow: false, why: { steep: "the PracticeBar shows once the round is done (script step 8)", drag: "beads are threaded and picked by taps; no free piece and open spot" } },
  { id: "number-train", pkg: "R2", steep: "afterRound", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null, drag: false, wide: true, uprightArea: true, decision: "judge", tightRow: false, why: { steep: "the PracticeBar shows once the round is done (script step 8)", drag: "wagons and gaps are tapped; no free piece and open spot" } },
  { id: "length", pkg: "R2", steep: "afterRound", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: ".ln-boxes", drag: true, wide: true, uprightArea: true, decision: "judge", tightRow: false, why: { steep: "the PracticeBar shows once the round is done (plan section 3)", fixedOrder: "the unit boxes stand smallest first, mm to km; their place is the layout, the cards are shuffled (R-W7 kind)" } },
  { id: "liquids", pkg: "R2", steep: "afterRound", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null, drag: true, wide: true, uprightArea: true, decision: "judge", tightRow: false, why: { steep: "the PracticeBar shows once the round is done (plan section 5)" } },
  {
    id: "units", pkg: "R2", steep: "afterRound", practiceEntry: "button", backIntoExample: false, colourNamed: [], fixedOrder: null, drag: true, wide: true, uprightArea: true, decision: "judge", tightRow: false, langNumbers: "perLang",
    why: {
      steep: "the PracticeBar shows once the round is done (plan section 4)",
      langNumbers: "a thing shows in each language's own unit and money, 1 dm as 10 cm, 20 Rappen as 50 kuruş; the switch keeps the round's thing and kind (draws.ts amountIn)",
    },
  },
];

/** Folders not walked yet; each group commit moves its ids into STORIES. */
export const NOT_YET: readonly string[] = [
];

export const SHARD_OF: Readonly<Record<PackageId, ShardId>> = {
  A1: "A", A2: "A", A3: "A", S1: "A", S4: "A",
  S2: "B", S3: "B", S5: "B", S6: "B",
  S7: "C", S8: "C", S9: "C", S10: "C",
  R1: "A",
  R2: "A",
};

/** The core matrix: what runs per story on every package walk. */
export const MATRIX: Readonly<Record<SpecName, readonly string[]>> = {
  flow: ["chrome", "msedge"],
  judge: ["chrome"],
  hand: ["chrome"],
  layout: ["chrome", "webkit", "tablet-upright"],
  touch: ["tablet-upright"],
  place: ["chrome"],
  focus: ["chrome"],
  warnings: ["dev-warnings"],
};

/** The 1a matrix, for the six after a kit change (WALK_DEEP=1). */
export const DEEP_MATRIX: Readonly<Record<SpecName, readonly string[]>> = {
  flow: ["chrome", "webkit", "msedge", "tablet-upright", "tablet-landscape"],
  judge: ["chrome", "webkit", "msedge", "tablet-upright", "tablet-landscape"],
  layout: ["chrome", "webkit", "msedge", "tablet-upright", "tablet-landscape"],
  hand: ["chrome", "webkit", "tablet-upright"],
  touch: ["tablet-upright", "tablet-landscape"],
  place: ["chrome"],
  focus: ["chrome"],
  warnings: ["dev-warnings"],
};

/** `--grep "@s:<id>( |$)"` picks one story: the tags close the title string, so apples never matches apples-away. */
export function storyTags(s: StoryWalk): string[] {
  return [`@s:${s.id}`, `@pkg:${s.pkg}`, `@shard:${SHARD_OF[s.pkg]}`];
}

export function runsOn(spec: SpecName, project: string, s: Pick<StoryWalk, "wide">, deep: boolean): boolean {
  const m = deep ? DEEP_MATRIX[spec] : s.wide && spec === "layout" ? DEEP_MATRIX.layout : MATRIX[spec];
  return m.includes(project);
}

/** Kit and shell tests: one story stands in for the kit, so they run with shard A. */
export const KIT_TAGS: readonly string[] = ["@kit", "@shard:A"];

/** The deep matrix is asked for by WALK_DEEP=1. */
export const DEEP = typeof process !== "undefined" && process.env.WALK_DEEP === "1";
