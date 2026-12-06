---
id: 0023
title: Review sheet layout and MULTI cards
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0011, 0022]
branch: task/0023-review-sheet-layout
---

## Story
As the parent, I want the review sheet laid out in the order she meets things, with the text as she sees it, so that I can approve a module quickly and safely.

## Goal
The layout half of the task 0011 review (owner, gate 3), split off to keep task 0011 within one sitting, plus the sheet's MULTI part once task 0022 is merged.

## Acceptance criteria
- [ ] Practice lines appear in play order: bubble, card, prompt, claim, hints, slip reactions (each beside its slip, one numbering), right and gentle reaction, then the why block.
- [ ] Samples are one table per band, one row per seed (labelled "warmup 1 of 5", seed in its own column), with the drawn values, the cards (right ones bold), whether the claim holds, the right why reason, and the card text in German and Turkish.
- [ ] Under an entry heading, rows show the field (`hints.0`) instead of the full line id.
- [ ] A number cell equal in both languages is shown once.
- [ ] Scenario lines are rendered as the child sees them (inline language parts and suffixes filled), with the source text under them only where it differs; practice templates keep the source text, with a one-line legend for `{tr:...}` and the suffix forms.
- [ ] The `--show` hint includes `--src`: the source folder relative to the repository when inside it, else the text `<source folder>`, so the sheet stays byte-identical across machines.
- [ ] `npm run content` prints one line per sheet path.
- [ ] A MULTI generator's `cards` block (faces with text, `belongs` and props, card constraints) appears in the template section, and a sheet snapshot covers a MULTI generator.
- [ ] The sheet stays byte-identical for the same source, passes the `DASH` rule, and never reaches `dist/`.
- [ ] From the task 0011 round-2 review (owner, gate 3): the sheet shows each task's metadata (scenario: `tool`, `production`, `metaMoment`, `callbackTo`; generator: `purpose`, `tool`, `production`, `metaMoment`), so the parent can check one meta moment per task; slips and why reasons in the answer key carry their German text, not only the option id; an empty `misconception` prints nothing; materials are a list, one per line; a COMPARE check is shown in words, not JSON; a range cell's word list has an upper limit with a count of the rest; a MULTI test uses two right cards.
- [ ] `nativeCheck` says which language needs the native check: `de`, `tr` or `both` (strict), in `src/schemas/story.ts`, the compiler, the sheet's summary and marks, and `docs/content/schema.md`; existing fixtures migrate. Done before task 0014, while there is little content to migrate (owner, gate 3 of task 0011).
- [ ] The `aboutWord` mark of a line is shown on the sheet beside the other marks (review of task 0012).

## Spec and ADR references
- ADR-0015 (gate 2), ADR-0021, ADR-0022; task 0011 Log (review round 1, parent's-eye findings)

## Test plan
- Write first: layout and MULTI cases in `tests/compiler/review-sheet.test.ts`; update the snapshot only after the cases fail and then pass.
- Commands: `npm test -- tests/compiler/review-sheet.test.ts`, `npm run typecheck`.

## Review gates remaining for a person
- None: parent-facing wording only; the parent judges the snapshot at gate 3.

## Log
- 2026-12-06 main session: split from task 0011 at its fix round (owner's standing instruction: recommended option until v1).
