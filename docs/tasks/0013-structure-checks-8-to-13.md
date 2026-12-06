---
id: 0013
title: Content checks 8 to 13 (structure)
status: todo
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
