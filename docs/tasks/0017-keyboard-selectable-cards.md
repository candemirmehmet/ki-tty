---
id: 0017
title: Keyboard selectable cards
status: done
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
- [x] `SelectableCards` renders as a group of checkboxes for MULTI and of radio buttons for CHOICE and why, with the matching roles.
- [x] Tab moves into the group, arrow keys move between cards, Space or Enter toggles; focus is always visible (component test with keyboard events).
- [x] Selection is controlled from outside, so the runner's working state and undo drive it.
- [x] Every card and button has a minimum size of 48 by 48 px in its styles; the measured size is checked in the browser tests of tasks 0019 and 0020.
- [x] The component receives no `correct` mark.
- [x] D1 pick B, "Box tiles", at 72 px: cream tiles 72 px high with a visible box at the left for MULTI and a dot for CHOICE and why; the selected state turns mint and fills the box or dot; keyboard focus is a yellow and dark double ring visible on every background (component tests for box versus dot, selected state and focus style).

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
- 2026-12-07 coder: built `src/ui/SelectableCards.tsx` and `tests/component/SelectableCards.test.tsx` (21 tests).
  One controlled component: `multiple` gives a `group` of `checkbox` cards (MULTI), otherwise a
  `radiogroup` of `radio` cards (CHOICE and why). One Tab stop (the last focused or clicked card,
  else the chosen radio, else the first); arrows and Home, End move focus and wrap, never select;
  Space or Enter chooses, a click too. It shows only `selected` and asks through `onSelect` and
  `onDeselect`, so the runner and undo decide. Props and options carry no `correct` (type test plus
  a run-time probe). Look follows D1 pick B as in the D1 prototype: cream tiles 72 px high and at
  least 72 px wide, a 30 px box (MULTI, tick on fill) or dot (CHOICE, why) at the left, mint tint and
  border with a mint fill when chosen, focus a 5 px yellow ring inside an 8 px dark one. Choices:
  styles are inline from one `BOX_TILES` table (the app has no stylesheet for cards yet), so the
  ring is drawn from state like `:focus-visible` (keyboard and Tab-in show it, a pointer press does
  not), with a transparent outline kept for forced colours; the mark pops with a spring and only
  fades in calm mode (ADR-0018); a `layout` prop stacks long why sentences in a column. The
  component writes no text: the group label and card texts come from the caller (content), shown
  through `Line`. Red step shown with a stub of the same exports: 19 tests failed at run time and the
  type test failed in `tsc`; a later test (Tab back in after a click elsewhere shows the ring) failed
  before its fix. Left for later: click-to-place and drag (plan 0003); the measured 48 px size in the
  browser tests of 0019 and 0020; wiring into MULTI, CHOICE and why screens (0019, 0020).
  Checks: `npm run typecheck` pass; `vitest run --maxWorkers=4` 52 files, 1669 tests pass;
  `npm run build` pass. New draft strings: none.
- 2026-12-07 coder, fix round 1: four confirmed issues (review and tester B8 / E2) fixed in
  `src/ui/SelectableCards.tsx`, 10 new tests (31 in the file). (1, 4) The press latch now holds the
  pressed card's id and ends on a key on any card, on `pointercancel`, and when the pressed card
  loses focus (a press on another card blurs the focused one first, so only the card's own press
  ends there); so a press on the focused card that ends with no click (drag off, right-click) or a
  cancelled press no longer hides the ring at the next keyboard focus. Not cleared on `pointerup`
  or `pointerleave` as the review suggested: on touch both come before the focus a tap gives, so
  the tapped card would get the ring. (3) A held Space or Enter chooses once: repeats still
  prevent the default but do not toggle. (2) New tests hold three behaviours no test held: a radio
  group's arrows, Home and End move focus without selecting; the rendered mark gets the calm
  transition (calm on: fade, no scale; off: scale(0)); arrows, Home, End and Enter prevent the
  default. Red step: 4 new tests failed before the fix (repeat, arrow after press, Tab back after
  press, Tab in after cancel). Mutations, each run on the file's 31 tests, all killed: radio
  selects on arrow, `Mark calm={false}`, arrow returns before `preventDefault`, repeats toggle,
  no reset on key, no reset on cancel, no reset on blur, blur ends any press. Checks:
  `npm run typecheck` pass; `vitest related --run` on the two changed files: 1 file, 31 tests
  pass (motion logs its reduced-motion notice for the calm render test). Not rerun in Chrome
  (B8); the tester's run decides. New draft strings: none.
- 2026-12-07 owner: approved, merged into main.
