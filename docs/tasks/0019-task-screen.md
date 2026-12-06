---
id: 0019
title: Task screen for any compiled task
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0009, 0016, 0017, 0018, 0025]
branch: task/0019-task-screen
---

## Story
As an author, I want any compiled task to play on one task screen, so that a new task needs data, not code.

## Goal
One task screen that plays any compiled task through the runner, with a widget registry and a first
generic widget, so a new task that uses existing widgets and checkers needs no code. Rough cut
item 14, part 2.

## Design session
D2 in `docs/sprints/sprint-01.md`. Coding starts after it is held and the owner has approved the criteria it changes (ADR-0026).

## Acceptance criteria
- [ ] `src/ui/TaskScreen` shows KI-tty with the bubble, the card, the step's widget from `src/ui/widgets/index.ts`, "Prüfen", "Zurück", "Tipp", the reactions, the committed path, the why step and the end, all driven by the runner of task 0007.
- [ ] The first widget, `select-cards`, built on task 0017, serves MULTI, CHOICE and the why step. Widget actions are typed as plain data (JSON values only: no Date, Map, function or cycle), since the runner's view copies them (owner, gate 3 of task 0007).
- [ ] Hints appear only after "Tipp", in order, at most three; nothing appears by itself.
- [ ] Committed attempts stay visible as steps on the path after later attempts, with no tally anywhere: no count of right, slip or gentle attempts (ADR-0007; owner, gate 3 of task 0007).
- [ ] A warmup task shows "Ich bin schon warm" / "Ben zaten ısındım"; skipping ends the task with no comment (plan criterion).
- [ ] Switching language mid-task keeps her selection, the task state and, for a practice item, the numbers (component test with a fixture scenario and a fixture practice item; plan criterion).
- [ ] No timer, score, point, star, streak or count is rendered in any state: no element with the role timer, progressbar or meter, and no digit outside the task's own text (component test; plan criterion).
- [ ] A fixture scenario in `content/fixtures/scenarios/` that uses only `select-cards` and CHOICE plays after `npm run content`, with no change under `src/`: its id appears nowhere under `src/` (plan criterion).
- [ ] A browser test completes the fixture scenario with the keyboard alone, and every interactive target measures at least 48 by 48 px.
- [ ] An answer step without an opening line goes straight to `working`, so a practice item's claim scene is not followed by an empty bubble and a second "Weiter"; whether the claim keeps its own "Weiter" is decided in design session D2 (owner, gate 3 of task 0009).
- [ ] Story modules are loaded at start, every module `modules.json` lists, through the loader of task 0015 and its cross-file checks, so no request happens after load (ADR-0003; review of task 0015).

## Spec and ADR references
- SPEC sections 5 (rules 4 to 8), 11 and 16; ADR-0007, ADR-0010, ADR-0011
- Plan 0001 sections 3.6 and 3.7

## Test plan
- Write first: `tests/component/TaskScreen.test.tsx` (states, hints, path, skip, language switch, no counts), `tests/e2e/fixture-scenario.spec.ts` (keyboard only, 48 px).
- Commands: `npm test -- tests/component/TaskScreen.test.tsx`, `npm run e2e -- tests/e2e/fixture-scenario.spec.ts`, `npm run typecheck`.

## Review gates remaining for a person
- None: fixture text only. The reviewer checks the other screens for counts by reading (plan criterion).

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
