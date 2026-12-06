---
id: 0022
title: MULTI practice items
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0009]
branch: task/0022-multi-practice-items
---

## Story
As the child, I want swap practice to ask "which cards stay the same?" with new cards each round, so that I can practise the swap idea, not only single answers.

## Goal
`instantiate` of task 0009 supports CHOICE only; `m1.swap-or-not` (task 0014) is a MULTI item with operation cards. This task adds the MULTI item shape, so task 0014 can write it as data. Added at gate 3 of task 0009 on the reviewer's recommendation.

## Acceptance criteria
- [ ] A MULTI practice entry gets its cards from a named generator (`schema.md` section 3): each card has a text template, a yes/no `belongs` expression and widget props from the draw.
- [ ] The item is `check: { type: MULTI, correct: [ids] }`, with the card order shuffled by the seed and ids `card-1`, `card-2`, ... as for CHOICE, so an id never shows which cards belong.
- [ ] A MULTI slip is a set of cards described by one expression per card (for example "the minus card"), stored as an id list in `expectedSlips[].answer`, with its own reaction.
- [ ] A draw is rejected, and counted toward the cap of task 0004, when two cards are equal, a slip set equals the right set or another slip set, or the right set is empty.
- [ ] The compiler type-checks the new expressions statically (task 0008); other checkers stay an `unsupported-checker` error.
- [ ] The values `instantiate` hands to `start` hold only the names the item's lines use, so the right card's number never sits in the runner's view unless a line shows it (tester's note, gate 3 of task 0009).
- [ ] An empty list placeholder is an error in `renderLine`, never an empty string (follow-up of task 0009).
- [ ] A MULTI fixture entry in `content/fixtures/practice/` plays three items through the runner of task 0007 to `done`, reaching right, a slip and the gentle reaction; same entry, band and seed give a deep-equal item in a fresh process.

## Spec and ADR references
- `docs/content/schema.md` sections 3 and 4; ADR-0007, ADR-0021, ADR-0022
- Task 0009 (CHOICE items), task 0014 (`m1.swap-or-not`)

## Test plan
- Write first: `tests/unit/instantiate-multi.test.ts`, MULTI cases in `tests/unit/practice-through-runner.test.ts`, the empty-list case in the placeholder tests.
- Commands: `npm test -- tests/unit/instantiate-multi.test.ts tests/unit/practice-through-runner.test.ts`, `npm run typecheck`.

## Review gates remaining for a person
- None: fixture text only.

## Log
- 2026-12-06 main session: written at gate 3 of task 0009 (owner's standing instruction: recommended option until v1).
