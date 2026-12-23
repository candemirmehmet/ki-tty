// Findings of `npm run text:check` kept on purpose, until the story is reworked. Sorted. An entry nothing matches
// any more is printed as stale: remove it.
//   long-line: `file|lang|first 40 characters` of a de or tr value over 230 characters (FT7), file relative to src/play
//   steps: a story folder with more than 9 steps (design 5.3 F)
//   why-card: a story folder whose right WHY card stands out by length or digit (design K6); stale only once
//     the folder passes `right` to its WhyChooser
export const ALLOW: { readonly "long-line": readonly string[]; readonly steps: readonly string[]; readonly "why-card": readonly string[] } = {
  "long-line": [
    "stories/balance/text.ts|de|Oma macht das beim Backen: Sie stellt di",
    "stories/clock-duration/text.ts|de|Links ist die Uhr, unten der Zeitstrahl ",
    "stories/coins/text.ts|de|Das Portemonnaie ist sehr voll. Zieh ein",
    "stories/coins/text.ts|de|Links ist mein Portemonnaie, grösste zue",
    "stories/coins/text.ts|de|Oben in der Kasse liegen Münzen und Note",
    "stories/coins/text.ts|de|Zwei Münzen geben höchstens zweimal die ",
    "stories/machine/text.ts|de|Das hilft auch zu Hause. Ein Spielzeug g",
    "stories/magic-square/text.ts|de|Dreh das Beet oder spiegle es, und alle ",
    "stories/magic-square/text.ts|de|Miau! Oma pflanzt im Herbst Tulpen. Ihr ",
    "stories/magic-square/text.ts|de|Unten liegen 9 Säckli, oben ist Omas Bee",
    "stories/magic-square/text.ts|tr|Aşağıda 9 torba, yukarıda babaannenin 9 ",
    "stories/magic-square/text.ts|tr|Miyav! Babaanne sonbaharda lale dikiyor.",
    "stories/magic-square/text.ts|tr|Tarhı çevir ya da aynadaki gibi ters çev",
    "stories/neighbours/text.ts|de|So rechnest du jede grosse Rechnung. Bei",
    "stories/recipe/text.ts|de|Ein Roboter macht genau das, was auf den",
    "stories/recipe/text.ts|tr|Robot, kartlarda ne yazıyorsa tam olarak",
    "stories/rectangles/text.ts|de|Die 12 Steine liegen als langer Weg. Das",
    "stories/slanted-bed/text.ts|de|Das merken wir uns: Ein schiefes Beet sc",
    "stories/slanted-bed/text.ts|de|Opa hat noch ein Eckbeet in der Ecke vom",
    "stories/slanted-bed/text.ts|tr|Bunu aklımızda tutalım: Eğik bir tarhı d",
    "stories/slanted-bed/text.ts|tr|Dedenin çitin köşesinde bir de köşe tarh",
    "stories/sorting/text.ts|de|So ein Rezept heisst Algorithmus. Comput",
    "stories/square-neighbours/text.ts|de|Miau! Oma backt ihren Apfelkuchen immer ",
    "stories/stairs/text.ts|de|Papa legt im Garten einen Weg aus kurzen",
    "stories/twice-as-big/text.ts|de|Links liegt eine kleine Pizza für 4 Fran",
    "stories/twice-as-big/text.ts|de|Miau! Mama hat einen kleinen Apfelkuchen",
    "stories/twice-as-big/text.ts|de|Papa holt in der Bäckerei Blechpizza. Ei",
    "stories/twice-as-big/text.ts|tr|Miyav! Anne küçük bir elmalı kek pişirdi",
    "stories/word-patterns/text.ts|de|Eine Katze heisst kedi, viele Katzen hei",
    "stories/word-patterns/text.ts|de|Miau! Oma hat mir Bildkarten geschenkt. ",
    "stories/word-patterns/text.ts|tr|Miyav! Babaannem bana resimli kartlar he",
  ],
  steps: [
    "apples-away",
    "backwards",
    "coins",
    "garden",
    "machine",
    "neighbours",
    "stairs",
  ],
  "why-card": [
    "bag-trick",
    "calendar-jumps",
    "magic-square",
    "odd-even",
    "pattern",
    "square-neighbours",
    "word-patterns",
  ],
};
