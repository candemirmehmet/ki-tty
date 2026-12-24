// Which stories the walk plays, and what each one is allowed to do differently.

/** The six playtest stories of Phase 1a, in the order she meets them. */
export const PLAYTEST = ["apples", "apples-away", "clock-hands", "garden", "magic-square", "float-sink"] as const;
export type PlaytestId = (typeof PLAYTEST)[number];

/** Phase 2 Round 1: every item of the round, whether or not it is built yet. */
export const ROUND1_ALL = ["money-point", "change", "times-board", "neighbours"] as const;
export type Round1Id = (typeof ROUND1_ALL)[number];
/** The Round 1 items the walk plays: each story's integration step appends its id once the story is built. */
export const ROUND1: readonly Round1Id[] = ["money-point", "change", "times-board", "neighbours"];

/** Every story the walk plays screen by screen. */
export const WALKED: readonly WalkedId[] = [...PLAYTEST, ...ROUND1];
export type WalkedId = PlaytestId | Round1Id;

/** Stories whose practice has the "Steiler" switch. R-14b: every playtest story uses PracticeBar. */
export const STEEP_STORIES: readonly PlaytestId[] = PLAYTEST;

// The tones a line names (play.css): "grün" is the go tone, "gelb" the sun tone.
const GO = "rgb(46, 196, 182)";
const SUN = "rgb(255, 210, 63)";

/**
 * Button fills a line names by colour, per story (`npm run text:check -- --colour`, R-13b): apples
 * text.ts:155 and :274 name the green button, float-sink :94, :264, :266, :267 and garden :280, :281 the
 * yellow one. A decision may show these fills beside its one neutral fill.
 */
export const COLOUR_NAMED: Readonly<Partial<Record<WalkedId, readonly string[]>>> = {
  apples: [GO],
  "float-sink": [SUN],
  garden: [SUN],
};

/**
 * R-W7: decisions whose order stays fixed on purpose, by selector. float-sink's guess pair "schwimmt | sinkt" is a
 * prediction pair like yes or no: the right answer changes with the drawn thing, not with the position, and a
 * two-word pair reordered on every visit confuses more than it guards. The order check uses the story's next decision.
 */
export const FIXED_ORDER: Readonly<Partial<Record<WalkedId, string>>> = { "float-sink": ".fs-guess" };

/** Stories entered into practice without "Jetzt üben": float-sink uses PracticeBar there (FT47, Task 33). */
export const PRACTICE_ENTRY_EXEMPT: readonly PlaytestId[] = ["float-sink"];

/** Stories whose "Steiler" shows only once a round is done (garden: Round.tsx `phase === "done"`); the walk does not solve a round. */
export const STEEP_AFTER_ROUND: readonly PlaytestId[] = ["garden"];

/** Stories whose way back out of practice leads into an example, which shows "Jetzt üben" again only once it is done. */
export const BACK_INTO_EXAMPLE: readonly PlaytestId[] = ["apples", "apples-away"];
