---
id: 0017
title: Keyboard selectable cards
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0015]
branch: task/0017-keyboard-selectable-cards
---

## Story
As the child, I want to choose cards with the keyboard or a click on big targets, so that answering is easy.

## Goal
One input primitive for selectable cards, reused by MULTI, CHOICE and the why step: keyboard first,
visible focus, at least 48 px. Click-to-place and drag are not built here (plan 0003). Rough cut
item 11.

## Design session
D1 in `docs/sprints/sprint-01.md`. Coding starts after it is held and the owner has approved the criteria it changes (ADR-0026).

## Acceptance criteria
- [ ] `SelectableCards` renders as a group of checkboxes for MULTI and of radio buttons for CHOICE and why, with the matching roles.
- [ ] Tab moves into the group, arrow keys move between cards, Space or Enter toggles; focus is always visible (component test with keyboard events).
- [ ] Selection is controlled from outside, so the runner's working state and undo drive it.
- [ ] Every card and button has a minimum size of 48 by 48 px in its styles; the measured size is checked in the browser tests of tasks 0019 and 0020.
- [ ] The component receives no `correct` mark.
- [ ] D1 pick B, "Box tiles", at 72 px: cream tiles 72 px high with a visible box at the left for MULTI and a dot for CHOICE and why; the selected state turns mint and fills the box or dot; keyboard focus is a yellow and dark double ring visible on every background (component tests for box versus dot, selected state and focus style).

## Spec and ADR references
- SPEC sections 5 (rule 8) and 16 (keyboard part); ADR-0010
- Plan 0001 section 3.7 and section 5 (click-to-place moved to plan 0003)

## Test plan
- Write first: `tests/component/SelectableCards.test.tsx`.
- Commands: `npm test -- tests/component/SelectableCards.test.tsx`, `npm run typecheck`.

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
