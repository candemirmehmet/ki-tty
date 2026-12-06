---
id: 0006
title: Checkers MULTI and CHOICE and the why step
status: done
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0002]
branch: task/0006-checkers-multi-choice-why
---

## Story
As the child, I want my choices and my reason checked fairly, so that I learn from what I actually picked.

## Goal
`src/engine/checkers/`: MULTI and CHOICE, and the choose-why step built on CHOICE, each a pure
function of her answer and the task's parameters, found by name in one registry. Rough cut item 9.

## Acceptance criteria
- [ ] MULTI returns `right` exactly when her selected ids equal the expected set (order and repeats ignored), `slip` with the slip's index when her set equals an expected slip's answer, and `gentle` otherwise. The result type has no "wrong" member.
- [ ] CHOICE does the same for one correct id.
- [ ] The why step uses CHOICE over the why options and returns the chosen option's reaction. The view of the options handed to the UI has no `correct` field, so the correct mark is never exposed before she commits.
- [ ] A registry maps checker names to functions; an unknown name is an error naming it.
- [ ] Checkers import types only from `src/schemas/story.ts`; no React.

## Spec and ADR references
- `docs/content/schema.md` section 5; SPEC sections 5 and 11; ADR-0007, ADR-0011
- Plan 0001 section 3.6

## Test plan
- Write first: `tests/unit/checkers.test.ts` with right, slip and gentle cases for MULTI and CHOICE, the why step, and the registry error.
- Commands: `npm test -- tests/unit/checkers.test.ts`, `npm run typecheck`.

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
- 2026-12-06 coder: added `src/engine/checkers/` (`types.ts` with `CheckResult` = right, slip (index into `expectedSlips`) or gentle; `multi.ts`, `choice.ts`, `why.ts` with `checkWhy` and `whyOptionsView`, `registry.ts` with `checkers` and `checkerFor`, `error.ts` with `CheckerError`, `index.ts`). `CheckParams` is `{ check, expectedSlips? }`, so an answer step from `story.ts` is passed as it is. The why step runs CHOICE over its options and returns the chosen option's reaction, falling back to the step's `rightReaction` or `gentleReaction` when the option has none; an id that is not an option is a `CheckerError` (`unknown-option`). The view handed to the UI is `{ id, text }` only; shuffling stays with the runner (task 0007). The registry holds MULTI and CHOICE keyed by `check.type`; `why` is not in it (a why step has no `check`). Tests written first and seen failing: `tests/unit/checkers.test.ts` (28 tests, including an import-boundary scan). `npm test -- tests/unit/checkers.test.ts`: 28 passed. `npm run typecheck`: clean. `npm test`: 14 files, 323 passed. No child-facing text.
- 2026-12-06 review: PASS. All five criteria met; no hard-rule violation; no child-facing text; only `src/engine/checkers/`, `tests/unit/checkers.test.ts` and this file changed. `vitest run tests/unit/checkers.test.ts`: 28 passed; `tsc -p tsconfig.app.json --noEmit` and `tsc -p tsconfig.node.json --noEmit`: clean; full `vitest run`: 322 passed, 1 timeout in `tests/unit/draw-fresh-process.test.ts` (task 0004, untouched; passes alone, 5 s limit under parallel load). Probes confirm a parsed answer step fits `CheckParams` as is. For the owner: (1) the why step is not in the registry although the Goal says one registry, so task 0007 must call `checkWhy` for why steps and use its `reaction`; (2) a slip whose answer has the wrong shape (MULTI slip `"c"`, CHOICE slip `3`) passes the schema and never matches, so its reaction silently never plays: no schema rule or content check covers it yet; (3) duplicate why-option ids pass the schema today and make `checkWhy` return `right` with the wrong option's reaction; task 0008 already makes them a compiler error.
- 2026-12-06 test: PASS. Own probes (scratchpad, not in the repo; `tsc --noEmit` on the probe: clean; 34 assertions, all met, plus printed error and schema observations). MULTI: right for the exact set in any order and with repeats (in her answer and in the data), gentle for a subset or superset that is no slip, slip index for a matching slip with order and repeats ignored, first matching slip wins, right wins over a slip equal to the correct set. CHOICE: right, slip (first wins), gentle, case-sensitive; a number or list answer is a `CheckerError` (`answer-shape`). Why: right and gentle with the option's reaction, both fallbacks, unknown id is `unknown-option` naming it; `whyOptionsView` keys are only `id` and `text`, its JSON carries no `correct`, `misconception` or `reaction`, and an extra runtime key is not passed on. Registry: only CHOICE and MULTI; NUM, why, multi, empty, toString, __proto__, constructor, hasOwnProperty, valueOf, isPrototypeOf and __defineGetter__ are each `unknown-checker` naming the name. Imports: only `./*.ts` and `import type` from `../../schemas/story.ts`; no React, DOM or Node API. `tsc -p tsconfig.app.json --noEmit` and `tsc -p tsconfig.node.json --noEmit`: clean. `vitest run tests/unit/checkers.test.ts`: 28 passed. Full `vitest run` 3 times: run 1 had 1 timeout (in `tests/unit/smoke.test.ts` "resolves Motion for React", 5 s, not draw-fresh-process), runs 2 and 3: 323 passed; `draw-fresh-process` timed out in none of the 3. Extra verbose run: Motion import 3466 ms, draw-fresh-process warmup 3303 ms and climb 2330 ms, so both files sit close to the 5 s limit under parallel load. Reviewer notes reproduced: a MULTI slip `"c"` and a CHOICE slip `3` both pass `Step` and never match (gentle); duplicate why ids pass `Step` and `checkWhy` returns `right` with the wrong option's reaction. Also seen: the coder's boundary scan does not see a dynamic `import(...)` (none present today), and `checkers` is read-only by type only, not frozen.
- 2026-12-06 owner: approved at gate 3; merged. The why step stays a separate `checkWhy`, outside the registry (task 0007 reworded); the slip-shape check goes to task 0013; duplicate why ids stay with task 0008
