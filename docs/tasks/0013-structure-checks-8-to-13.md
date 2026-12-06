---
id: 0013
title: Content checks 8 to 13 (structure)
status: in-review
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0010]
branch: task/0013-structure-checks-8-to-13
---

## Story
As the parent, I want structural rules (why steps, Gipfel prerequisites, twins, spoken numbers) checked by the build, so that a broken story never reaches my review.

## Goal
Checks 8 to 13 of `docs/content/schema.md` section 6: `WEAK_WHY`, `SUMMIT_GATE`, `TWIN`, `META`,
`CLAIM` and `SPOKEN_NUMBER`, each with fixtures. Rough cut item 7.

## Acceptance criteria
- [ ] The six checks are registered in the check list of task 0008, all as errors.
- [ ] A first step that is an answer step and has its own `bubble` or `card` is an error naming the entry, since the runner opens the first step with the task's bubble and card and ignores the step's own (owner, gate 3 of task 0007).
- [ ] An expected slip's answer has the shape of its step's check type (a list of ids for MULTI, one id for CHOICE), and every id in it is an option id of that step; otherwise an error naming the step and slip (owner, gate 3 of task 0006).
- [ ] Each has a fixture in `content/fixtures/checks/` that triggers it and one that passes; compiling a failing fixture exits non-zero and prints the code (plan criterion).
- [ ] `materials` on a channel option become bilingual Lines (shown and spoken in both languages, checked like every other text), and `misconception` on a why option becomes a kebab-case identifier, not free text; `src/schemas/story.ts`, the compiler and `docs/content/schema.md` change with it (owner, gate 3 of task 0008).
- [ ] `WEAK_WHY`: above warmup, a wrong why option without both `misconception` and `reaction` fails; at warmup it passes.
- [ ] `SUMMIT_GATE`: a big idea with a summit task whose earlier tasks use fewer than three channels, or none away from the screen, or none with `production: true`, fails; a fixture meeting all three passes.
- [ ] `TWIN`: an away option without a seated or silent twin fails. A twin with a different checker fails; if the schema gives channel options no checker of their own, a test documents that this half holds by construction.
- [ ] `META`: source with more than one meta moment in a task (a list, or a second field) fails with code `META`, not only with a schema message (plan criterion: at most one meta moment, enforced by the schema and `META`).
- [ ] `CLAIM`: a task in which KI-tty is deliberately wrong whose claim line lacks `claim: true` fails.
- [ ] `SPOKEN_NUMBER`: a number placeholder in a spoken line of a practice generator (bubble, reactions, hints) fails; the same placeholder on the card passes (ADR-0022).
- [ ] Follow-ups of task 0009 (owner, gate 3): duplicate why option ids in a practice entry are an error, as for scenarios, and a why step whose options are all fixed must have exactly one right reason at compile time, not only at instantiate; the checks cover the practice entry's new lines (`claim.line`, `why.*`, `channels[].prompt`), check 13 included.
- [ ] `SPOKEN_NUMBER` treats a MULTI face text (with its `sayDe` and `sayTr`) as card text, so number placeholders in face texts pass, while the entry's bubble, reactions and hints stay number-free (owner, gate 3 of task 0022).

## Spec and ADR references
- `docs/content/schema.md` section 6; SPEC sections 5, 6 and 16 (one meta moment; three channels, one away, each with a twin)
- ADR-0021, ADR-0022
- Plan 0001 section 3.5 (step 4)

## Test plan
- Write first: `tests/checks/structure-checks.test.ts`, one case per fixture pair.
- Commands: `npm test -- tests/checks/structure-checks.test.ts`, `npm run content -- --src content/fixtures/checks/<fixture> --out <tmp>`, `npm run typecheck`.

## Review gates remaining for a person
- None: fixture text only.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
- 2026-12-06 coder: tests first (`tests/checks/structure-checks.test.ts`, 63 tests; seen failing: 57 failed, 6 passed, the 6 asserting what already held), then the code. Baseline before any change: 37 files, 1307 passed.
  - **Checks** in `tools/content/structure/`, one module each, registered through `structureChecks` in `tools/content/checks.ts`, all errors. `WEAK_WHY` and `CLAIM` run on scenarios and on every test-drawn item (an item's level is its band, its why reasons right or wrong by the draw, its claim scene marked by `instantiate`). `SUMMIT_GATE`, `TWIN` and `SPOKEN_NUMBER` run once on the source (skip items). `META` reads the source text through a new optional `ContentCheck.source` hook (run by `compileFile` before the YAML reader), so a list, a repeated `metaMoment` key (which the reader refuses) or a second `meta...` field fails with the code; its `run` catches a task object that skipped the schema.
  - **Choices the task did not settle**: `SUMMIT_GATE` counts earlier entries of the same big idea in the same module only (both kinds), and treats a practice entry with a `summit` band as a summit task; `CLAIM` accepts a `claim: true` line in the task's bubble, any line of an earlier step, or the step's own bubble (not its reactions, not the card); `SPOKEN_NUMBER` treats every line of a practice entry except `card` as spoken (`isCardText` is where task 0022's face texts join); `TWIN`'s checker half holds by construction (test documents it).
  - **Gate 3 rules**: a first answer step with its own `bubble` or `card` is a compiler error naming the entry; expected slips are one option id for CHOICE, a list of option ids for MULTI (schema, in the answer step's refine; NUM and other checkers unchanged); `materials` are Lines; `misconception` is kebab-case; a practice entry's duplicate why option ids, and all-fixed why options with not exactly one right, are compiler errors before any draw (`tools/content/structure/entry-rules.ts`, called from `compileFile`).
  - **Existing tests adjusted to the new rules**: `tests/unit/schema.test.ts` (misconception `order-never-matters`), `content/fixtures/compiler/cases/line-collision.yaml` and `tests/compiler/line-ids.test.ts` (the colliding bubble moved to step 1), `tests/compiler/test-draws.test.ts` (the unknown placeholder moved from the bubble to the card's `sayDe`). `vite.config.ts`: `tests/checks/**` added to the compiler project. `schema.md` sections 3, 4 and 6 updated.
  - **Not done**: criterion "SPOKEN_NUMBER treats a MULTI face text as card text" needs task 0022's face texts, not on main; adding them is one line in `isCardText` plus a test.
  - **Checks**: `npm run typecheck` exit 0. `node_modules/.bin/vitest run`: 38 files, 1370 passed. `npm test -- tests/checks/structure-checks.test.ts`: 63 passed. `npm run content -- --src content/fixtures/checks/<fixture> --out <tmp>`: each `-fail` exit 1 printing its code, each `-pass` exit 0. About 290 lines added under `src` and `tools` (comments included).
  - **For review:** no child-facing text; all new lines are fixture text. Found, not fixed (older code, fits task 0024): a YAML alias bomb makes `readYaml` throw a raw `ReferenceError` from `toJS`, so the compiler crashes instead of reporting.
- 2026-12-06 coder, fix round after gate 3 (reviewer's findings, recommended options taken):
  - **S1**: an expected slip of a CHOICE step must be a string (`answer: 5` with option `id: "5"` compiled and never matched, since the checker compares strictly); the `String()` coercion is gone and MULTI ids are checked the same way (`src/schemas/story.ts`). Tests first: the CHOICE test failed before the fix (no error reported); a numeric id in a MULTI slip was already refused by the `ExpectedSlip` union (lists are of strings), so its test pins that, at the `answer` path.
  - **S3**: tests that kill the five surviving mutations: summit task with the three channels after it; claim in a later step's own bubble passes; claim marks on the card, a hint or a channel prompt are refused; a number placeholder in `sayTr`; `WEAK_WHY` at steep and summit.
  - **N1**: `META` counts only the keys `metaMoment` and `metaMoments`; `metadata: x` beside one `metaMoment` is the schema's unknown-key error (test failed before the change). `schema.md` check 11 row and the slip id note updated.
  - **N5**: header comment of `tools/content/checks.ts` no longer says the checks arrive with tasks 0012 and 0013.
  - **S2**: `vite.config.ts` gets a separate `checks` project (the block task 0012 adds, byte for byte); the `compiler` project's `include` is back to `["tests/compiler/**/*.test.ts"]`.
  - **Mutation rerun** (reviewer's `mutate.py` in a scratch copy, M5 and M7 adjusted to the changed code, M14 and M15 added for S1 and N1): all 15 killed, the five survivors M1, M2, M3, M4 and M10 included.
  - **Checks**: `tsc --noEmit -p tsconfig.app.json` exit 0, `tsc --noEmit -p tsconfig.node.json` exit 0. `node_modules/.bin/vitest run`: 38 files, 1380 passed (`checks` project 73, `compiler` 78).
  - **For review:** no child-facing text; new lines are fixture or test text only.
- 2026-12-06 coder, merge resolution after `main` (task 0011, review sheet) was merged into the branch:
  - **Conflict**: task 0011's review sheet wrote materials as strings and its fixture used string materials; task 0013 made them Lines. `tsc -p tsconfig.node.json` failed (TS2345) and the compile crashed in `cellText`.
  - **Review sheet** (`tools/content/review-sheet.ts`): a material is a Line, so it gets its own row in the line table with its id (the compiler already collects it there); the channel row names each material by its id with the German text, e.g. `` `channels.1.materials.0` (Probepapier) ``, so every material is distinct and a blank one stays visible. Layout work proper stays with task 0023.
  - **Fixture** `content/fixtures/practice/review-sheet.yaml`: materials as Lines (`Probepapier` / `Deneme kağıdı`, `Probestift` / `Deneme kalemi`); its misconceptions were already kebab-case.
  - **Tests** (`tests/compiler/review-sheet.test.ts`): channel row expectation and summary line count (36 to 38) follow the materials change; new test that a material is a line-table row with its id and both languages. The test "fills the entry's own draw-dependent lines" put number placeholders into the claim line and `gentleReaction`, which `SPOKEN_NUMBER` now refuses; it now checks the card, the one line of a practice entry that may depend on the draw, and that spoken lines do not appear in a sample. Snapshot `tests/compiler/__snapshots__/review-sheet.md` regenerated: only the line count, the two material rows and the channel row changed.
  - **Checks**: `tsc --noEmit -p tsconfig.app.json` exit 0, `tsc --noEmit -p tsconfig.node.json` exit 0. `node_modules/.bin/vitest run`: 39 files, 1403 passed, exit 0. `npm run content -- --src content/fixtures/practice --out <new tmp folder>`: 3 modules compiled, 0 warnings, exit 0.
  - **For review:** no child-facing text; the two Turkish material texts are fixture draft text.
- 2026-12-06 tester: **FAIL** (one finding, low severity). Run on `ce901f7` from a scratch copy; no file of the worktree touched.
  - **Suite**: `tsc --noEmit -p tsconfig.app.json` and `-p tsconfig.node.json` exit 0, `npm run typecheck` exit 0. `node_modules/.bin/vitest run` three times: 39 files, 1403 passed each. `checks` project 73 passed, `tests/compiler/review-sheet.test.ts` 20 passed.
  - **Acceptance 1 to 12**: each criterion's tests pass and a probe of the tester's agrees (six fixture pairs through `npm run content`: each `-fail` exit 1 with its code and no output folder, each `-pass` exit 0; M1 opener and M1-W text compiles clean; review sheet after the merge: materials as line-table rows, no path in any sheet, no folder after a failed compile). Criterion 13 deferred, not tested.
  - **Edge probes** (about 600 direct and end-to-end rows over the six checks, YAML traps, `__proto__`, `constructor` and `prototype` as keys and values): all as expected, no throw outside the known alias bomb, `Object.prototype` untouched.
  - **Mutations**: 15 from the fix round and 45 new: all 60 killed. Of 15 predicted to survive, 12 survived (V1 uniqueKeys, V2, V3, V4, V5, V6, V7, V11, V12, V13, V14, V15); V8, V9 and V10 were killed.
  - **Finding**: `CLAIM` is quadratic in the steps of one task (each answer step re-walks all earlier steps). A task of 2,000 answer steps, each `kittyWrong: true`, takes 6.4 to 6.7 s to compile (the same task without `kittyWrong` takes 1.4 to 1.7 s), over the 5 s limit of the plan. No real story has that many steps; fix is to carry a running "claim seen" flag.
  - **For review:** no child-facing text; nothing needs a person.
