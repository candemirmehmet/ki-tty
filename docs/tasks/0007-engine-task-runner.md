---
id: 0007
title: Engine task runner
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0002, 0006]
branch: task/0007-engine-task-runner
---

## Story
As the child, I want every task to move step by step the same way, story or practice, so that I always know what comes next.

## Goal
`src/engine/runner`: a pure, deterministic state machine that runs one task step by step, the same
for a scenario and for an instantiated practice item, unit-tested without a browser. Rough cut item 8,
part 1.

## Acceptance criteria
- [ ] States: bubble and card shown, working, committed, reaction, why, done. Each transition is a pure function with a unit test.
- [ ] Working: selecting, deselecting and opaque widget actions (such as a swap) change the working state; `undo` reverts the last action. Undo before "Prüfen" is free and leaves nothing on the path.
- [ ] "Prüfen" commits: for an answer step the runner calls the checker from the registry of task 0006 by `check.type` with the task's parameters and shows the step's `rightReaction`, the matching expected slip's reaction, or the `gentleReaction`; for a why step it calls `checkWhy` and shows `WhyVerdict.reaction`, the chosen option's own reaction (owner, gate 3 of task 0006). There is no "wrong" state.
- [ ] A `CheckerError` never reaches the child as a crash: the runner takes the gentle path and records the error in its state, where tests read it (the parent corner may show it later) (owner, gate 3 of task 0006).
- [ ] `tests/unit/smoke.test.ts` ("resolves Motion for React") and `tests/unit/draw-fresh-process.test.ts` get their own timeout of 30 s, and the full suite passes 5 runs in a row (owner, gate 3 of task 0006).
- [ ] Every committed attempt is appended to the task's path and is still there after a later attempt (plan criterion).
- [ ] Hints are released only on request, in order strategy, picture, first step; a fourth request releases nothing. The runner never releases a hint by itself.
- [ ] Steps run in order; hints and a practice item's draw are shared by all steps. A why step's options are shuffled with a seed (same seed, same order), and the public view has no `correct` mark before commit.
- [ ] Skip: on a warmup task, `skip` ends the task, emits no line and leaves no record (the state after a skip has no flag or count for it).
- [ ] The runner adds no child-facing text: walking every state of the fixture tasks, each Line it emits is one of the task's own Lines (plan criterion).
- [ ] The public view exposes no number about attempts, hints or time (test on its keys; SPEC 16, no counts).
- [ ] The runner imports only from `src/schemas/story.ts` and `src/engine/`; no React.

## Spec and ADR references
- SPEC sections 4, 5 (rules 4, 5, 6) and 11; SPEC 16 (no counts; stories are data files)
- `docs/content/schema.md` section 3; ADR-0007, ADR-0011
- Plan 0001 section 3.6; decision D6

## Test plan
- Write first: `tests/unit/runner.test.ts` with fixture tasks written in the test: an M1-W-shaped scenario (MULTI, then why), a two-step task, a scene-only task. Real M1-W joins in task 0014.
- Commands: `npm test -- tests/unit/runner.test.ts`, `npm run typecheck`.

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
