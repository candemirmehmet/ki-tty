---
id: 0020
title: swap-cards widget and the M1 flow
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0014, 0019, 0026]
branch: task/0020-swap-cards-and-m1-flow
---

## Story
As the child, I want to play the M1 warm-up and then swap practice with new numbers, so that I can practise as long as I like.

## Goal
The `swap-cards` widget, and M1 playable end to end: the opener, M1-W as written, then practice rounds
from `m1.swap-or-not` with new numbers each time. Rough cut item 14, part 3.

## Design session
D2 in `docs/sprints/sprint-01.md`. Coding starts after it is held and the owner has approved the criteria it changes (ADR-0026).

## Acceptance criteria
- [ ] `swap-cards` shows each card's calculation with a swap button; a swap moves the numbers to each other's place and shows both results; a minus card whose swapped result is below zero shows a small thermometer at that value. In calm mode the swap is a fade. The same widget serves M1-W and `m1.swap-or-not` unchanged.
- [ ] Flow: the opener, then M1-W as written; after it, a calm offer of another round with new numbers from `m1.swap-or-not` at the warmup band, and a way to stop with no comment. The offer comes again after each round.
- [ ] A later repeat of M1-W comes from `m1.swap-or-not`, not from the written M1-W (decision D1 A).
- [ ] The recent-draw store of task 0009 is kept in localStorage; with a fixed seed source, ten practice rounds in a row never repeat the previous round's numbers (component test; plan criterion).
- [ ] Development builds show the practice item's seed; `npm run build` output does not.
- [ ] The YAML-only fixture practice type plays as a practice round after `npm run content`, with no change under `src/`; the named-generator fixture plays with its name appearing under `src/` only in its own file and the registry line, and nowhere under `src/engine/` or `src/ui/` (plan criterion).
- [ ] A browser test completes M1-W and one practice round with the keyboard alone, and every interactive target measures at least 48 by 48 px (SPEC 16, keyboard part; plan criterion).
- [ ] With "Reduce motion" emulated in the browser, calm mode is on, the swap is a fade with no spring or bounce, and no cat sound plays; the manual switch does the same (plan criterion).
- [ ] No timer, score, point, star, streak or count is rendered in a practice round (component test as in task 0019).
- [ ] Follow-ups of task 0009 (owner, gate 3): when every tried seed repeats a recent draw, `nextItem` returns the candidate matching the oldest recent draw, not the newest; the caller passes `module` to `instantiate`, guards reading `window.localStorage`, and handles instantiate errors from `nextItem` on the gentle path.
- [ ] On her first start the cat picker of task 0026 comes before the M1 opener; later starts go straight in (owner, 2026-12-06).
- [ ] Decisions of D2 for the swap-cards widget (owner, 2026-12-06; see task 0019): the criteria below.
- [ ] Each calculation card is a group named by its calculation and holds, top to bottom: two number tiles of 72 by 72 px with the sign printed between them (not interactive), a native swap button of at least 56 by 56 px named "Tauschen" / "Değiştir", the result line, a reserved other-order line, and a full-width tick tile of 72 px, a checkbox labelled "bleibt gleich" / "aynı kalıyor"; swap button and tick tile are siblings (`tests/component/SwapCards.test.tsx`).
- [ ] Before the first swap the other-order line is empty; after a swap it shows the other order with its result; swapping back empties it; the card's height never changes (`tests/component/SwapCards.test.tsx`).
- [ ] Before "Prüfen" the widget shows no equality mark, colour difference or sound for any card, and the swap position never changes `canCheck` (`tests/component/SwapCards.test.tsx`).
- [ ] A swapped minus card with a result below zero shows the thermometer at that value with the accessible text "3 unter null" / "sıfırın altında 3" for the drawn value (`tests/component/SwapCards.test.tsx`).
- [ ] Three ways to swap give the same widget action: the swap button; click-to-place (click a number tile, then the other tile of the same card; clicking it again, clicking elsewhere or Escape puts it down with no swap); drag onto the other tile, where the whole tile plus a 12 px margin is the target, a miss returns the tile with no sound, and movement under 6 px counts as a click (`tests/component/SwapCards.test.tsx`, `tests/e2e/m1-keyboard.spec.ts` for the pointer paths).
- [ ] Keyboard: Tab reaches, per card, the swap button and then the tick tile; number tiles are not Tab stops; Enter and Space swap and focus stays on the swap button; Enter and Space tick and untick; no arrow key is needed to finish M1-W or a practice round (`tests/e2e/m1-keyboard.spec.ts`).
- [ ] After each swap a polite live region with `lang` announces the new and the previous order with their results (`tests/component/SwapCards.test.tsx`).
- [ ] The focus ring is visible on every control, does not fade, and its style is used by no other state; picked-up, drop-target, ticked and read-only each have their own style (`tests/component/SwapCards.test.tsx`).
- [ ] After a right reaction every card shows both orders with both results and a word chip "gleich" / "aynı" or "nicht gleich" / "aynı değil", and the widget is read-only; after a slip or gentle reaction no chip appears and the result and other-order lines of all cards carry the same outline, identical on every card (`tests/component/SwapCards.test.tsx`).
- [ ] When she agreed with a claim that has `kittyWrong: true`, the card the claim is about shows its swapped state with both results and no chip, the slot shows "Nochmal schauen", and she stays on the step; without a content line for it the plain gentle reaction is shown (`tests/component/SwapCards.test.tsx`).
- [ ] On a claim scene the calculation cards are drawn without swap buttons and tick tiles; the controls appear after "Weiter" (`tests/component/SwapCards.test.tsx`).
- [ ] Normal mode: the swap is a 200 ms slide with no spring or bounce, and a click or key during it completes it. With "Reduce motion" emulated or the manual switch on: a cross-fade in place, no transform animation on any widget element, no cat sound, and the same end state as in normal mode (`tests/e2e/calm-mode.spec.ts`; refines the existing calm criterion).
- [ ] Switching language mid-task keeps the tile order, the other-order line, the ticks and, for a practice item, the numbers (`tests/component/SwapCards.test.tsx`).
- [ ] At 1280x600, M1-W and a practice round with three cards fit with no scroll in German and Turkish, including the widest warm-up draw and a thermometer card, and every interactive target measures at least 48 by 48 px (`tests/e2e/m1-keyboard.spec.ts`).
- [ ] Widget actions are plain JSON data (as task 0019 requires), and the same component serves M1-W and `m1.swap-or-not` with only props differing (`tests/component/SwapCards.test.tsx`).
- [ ] Owner decision recorded in the Log before coding: the most cards a round shows and what a swapped division card shows (D2 open point 2).

## Spec and ADR references
- SPEC sections 4, 5, 11 and 16; ADR-0007, ADR-0010, ADR-0018, ADR-0022
- `docs/content/v1-threads.md` sections 3.0 and 3.1
- Plan 0001 sections 3.7 and 3.8; decisions D1 and D2

## Test plan
- Write first: `tests/component/SwapCards.test.tsx`, `tests/component/PracticeRounds.test.tsx` (ten rounds, no repeats, no counts), `tests/component/FixturePractice.test.tsx`, `tests/e2e/m1-keyboard.spec.ts`, `tests/e2e/calm-mode.spec.ts`.
- Commands: `npm test -- tests/component`, `npm run e2e -- tests/e2e/m1-keyboard.spec.ts tests/e2e/calm-mode.spec.ts`, `npm run build`, `npm run typecheck`.

## Review gates remaining for a person
- A short playtest with her: the swap animation, calm mode, and whether practice rounds feel like play or like drill (plan risk "Needs the child").
- The parent decides how many rounds to offer in a row (plan risk "Needs the parent").

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
