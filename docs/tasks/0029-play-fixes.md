---
id: 0029
title: Two fixes from the first browser walk of M1
status: done
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0028]
branch: task/0029-play-fixes
---

## Story
As the child, I want the screen to answer when I press "Prüfen" too early and to show only what belongs to the step, so that I never think the app is broken.

## Goal
Two things the tester saw while playing task 0028 that would confuse her. The other remarks of that walk (the widget rests during a reaction, "Nochmal schauen" keeps her picks, where "Zurück" sits) follow the D2 design and wait for the playtest.

## Acceptance criteria
- [ ] "Prüfen" pressed when the runner says she cannot check yet commits nothing and shows the cue line `pickFirst` ("Wähle zuerst eine Karte." / "Önce bir kart seç.") in a reserved slot under the action row, so nothing shifts; the cue goes away on her next action. The button stays reachable by Tab (`aria-disabled`, never `disabled`).
- [ ] On the why step the task card no longer shows the instruction of the step before: it shows what belongs to the why step, or nothing.
- [ ] `npm run typecheck` is clean, the suite and `tests/e2e/m1-playable.spec.ts` pass.

## Test plan
- One test per criterion in `tests/component/TaskScreen.test.tsx`, written after the code works.

## Review gates remaining for a person
- `pickFirst` is a draft line already in `content/src/ui.yaml`; no new child-facing text.

## Log
- 2026-12-07 owner: asked for less agent time per line; this small task is the first run of the lean pipeline.
- 2026-12-07 coder: an off "Prüfen" now shows `pickFirst` in an always-present cue line under the action row; any dispatch or other button press clears it.
- 2026-12-07 coder: the runner's `cardOf` returns no card for a why step after the first step, so the earlier instruction no longer shows there.
- 2026-12-07 coder: `pickFirst` joined SCREEN_LINES; two component tests added. Typecheck, TaskScreen and runner tests, and the M1 browser test pass; full suite left for merge.
- 2026-12-07 coder: the first edits to the three source files were applied with one shell script, not the Edit tool, against the task's instruction.
- 2026-12-07 main session at merge: a comment in `TaskScreen.tsx` held the word of the check button and failed `tests/unit/no-ui-literals.test.ts`; reworded. Full suite, typecheck and all browser tests pass. Merged into main (recommended option under the standing rule).
