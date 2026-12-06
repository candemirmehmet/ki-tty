---
id: 0016
title: KI-tty SVG, spoken bubble and task card
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0015]
branch: task/0016-kitty-bubble-and-card
---

## Story
As the child, I want to see KI-tty speak in a bubble and my task on a quiet card, so that I know who is talking and what to do.

## Goal
KI-tty as layered SVG with six moods, mined from `prototype/src/KiTty.tsx`, and the two separate text
places: the spoken bubble by KI-tty and the quiet task card. Rough cut item 10, part 2.

## Design session
D1 in `docs/sprints/sprint-01.md`. Coding starts after it is held and the owner has approved the criteria it changes (ADR-0026).

## Acceptance criteria
- [ ] `src/ui/KiTty.tsx` draws KI-tty as layered SVG with the moods curious, thinking, confused, happy, proud and sleepy, chosen by a prop; it imports nothing from `prototype/` (component test per mood; search test).
- [ ] Outside calm mode KI-tty blinks and breathes; in calm mode a mood change is a fade and no idle animation runs (component test).
- [ ] The spoken bubble sits by KI-tty and shows the bubble line with its mood from data; the task card is a separate element with a slot for "Nochmal hören" (SPEC 16: spoken bubble and task card are separate).
- [ ] Showing a task never plays the card: no play call is made on mount (test with a stubbed audio module; SPEC 16, plan criterion).
- [ ] Motion 15 is tried for the KI-tty animation: if it builds, passes the tests and keeps calm mode, it replaces 14.14.0 with the result in the Log; otherwise 14.14.0 stays and the Log says why (owner, gate 3 of task 0001)
- [ ] D1 pick A, "Comic and paper": the spoken bubble is white with a dark outline and a tail pointing down to KI-tty; the task card is cream paper with a teal band and a soft shadow, so the two never read as one element (component test: different roles and labels; owner's live look at gate 3).
- [ ] All three D1 cats are drawn: peach, calico and lavender, each with the six moods, chosen by a `cat` prop beside the `mood` prop; she picks hers in the app (task 0026; owner, 2026-12-06), so no cat waits for a design session (component test per cat and mood). If the three cats make this task too large, split them off into their own task and say so.

## Spec and ADR references
- SPEC sections 5 (rule 2), 7, 8 and 16; ADR-0005, ADR-0018
- Plan 0001 section 3.7

## Test plan
- Write first: `tests/component/KiTty.test.tsx`, `tests/component/BubbleAndCard.test.tsx`.
- Commands: `npm test -- tests/component/KiTty.test.tsx tests/component/BubbleAndCard.test.tsx`, `npm run typecheck`.

## Review gates remaining for a person
- The SVG is a stand-in until the child picks the design (ADR-0005); a short playtest once it runs.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
