---
id: 0011
title: Review sheet per module
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0010]
branch: task/0011-review-sheet
---

## Story
As the parent, I want one review sheet per module with German and Turkish side by side, so that I can approve content in one sitting.

## Goal
The compiler writes one review sheet per module, the document the parent reads at ADR-0015 gate 2:
scenario lines side by side, and for each practice generator its templates, bands, constraints and a
fixed sample of drawn items. Rough cut item 5, part 3.

## Acceptance criteria
- [ ] `npm run content` writes `content/review/<module>.md` for every module, outside `public/` and outside the shipped app.
- [ ] The sheet starts with the module id and its review state (draft or approved).
- [ ] Scenario lines appear in task and step order, German and Turkish side by side, with line id, mood, and `sayDe` or `sayTr` when present. Lines with `nativeCheck: true` are marked (plan criterion: the review sheet shows them).
- [ ] For each practice generator: its card templates, spoken lines, bands, constraints, derived values, and a fixed sample of drawn items (a named number of seeds per band) rendered in both languages, each with its seed.
- [ ] The same source gives a byte-identical sheet (test), so a diff of the sheet shows exactly what changed.
- [ ] The sheet itself passes the `DASH` rule (no em or en dash written by the compiler).

## Spec and ADR references
- SPEC section 14; ADR-0015, ADR-0022; `docs/content/schema.md` section 2
- Plan 0001 section 3.5 (step 6)

## Test plan
- Write first: `tests/compiler/review-sheet.test.ts` with a snapshot of the sheet for a fixture module holding one scenario and one generator.
- Commands: `npm test -- tests/compiler/review-sheet.test.ts`, `npm run content -- --src content/fixtures/practice --out <tmp>` and read the sheet.

## Review gates remaining for a person
- None for this task. The sheet is the tool for gate 2 of content tasks.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
