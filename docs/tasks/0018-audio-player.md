---
id: 0018
title: Audio player tolerant of missing files
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0016]
branch: task/0018-audio-player
---

## Story
As the child, I want to hear KI-tty's line and press "Nochmal hören" to hear it again, so that I do not have to read everything alone.

## Goal
`src/audio/` plays a line's pre-rendered file when it exists and stays silent when it does not, and
wires "Nochmal hören" on the task card. Rough cut item 12.

## Design session
D1 in `docs/sprints/sprint-01.md`. Coding starts after it is held and the owner has approved the criteria it changes (ADR-0026).

## Acceptance criteria
- [ ] For a line, the player plays `public/audio/<lang>/<lineId>-<hash>.mp3` when that file exists (ADR-0019; the app never synthesises speech).
- [ ] With every audio file missing the app runs with no console error and no failed request, and "Nochmal hören" is hidden (plan criterion).
- [ ] With one short fixture file present, "Nochmal hören" plays it (component test with the media element stubbed; plan criterion).
- [ ] The card plays only on request; the bubble's audio may play when it appears.
- [ ] The replay of a generated practice card is hidden (ADR-0022; assembled speech is plan 0004).
- [ ] Cat sounds go through one path that is silent in calm mode (unit test); no cat sound file ships in this plan (plan criterion: calm mode plays no cat sound).
- [ ] D1 pick A, "Speaker pill": "Nochmal hören" is a pill with a speaker icon and the words; while playing it turns teal and its sound waves pulse (a steady teal fill with no pulse in calm mode); pressing it again stops playback (component test with the media element stubbed).
- [ ] On a card with no audio of its own (a generated practice card), the speaker pill stays and replays KI-tty's bubble line instead, so the control never vanishes between scenario and practice (D2 open point 1, recommended option, owner 2026-12-06; replaces hiding the replay on practice cards).

## Spec and ADR references
- SPEC sections 7 and 16; ADR-0002, ADR-0018, ADR-0019, ADR-0022
- Plan 0001 section 3.7

## Test plan
- Write first: `tests/unit/audio.test.ts`, `tests/component/ReplayButton.test.tsx`.
- Commands: `npm test -- tests/unit/audio.test.ts tests/component/ReplayButton.test.tsx`, `npm run build`, `npm run typecheck`.

## Review gates remaining for a person
- None in this task. The voice test (gate 3) comes with plan 0004.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
