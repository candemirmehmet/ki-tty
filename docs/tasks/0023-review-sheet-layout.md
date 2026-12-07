---
id: 0023
title: Review sheet layout and MULTI cards
status: done
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0011, 0022]
branch: task/0023-review-sheet-layout
---

## Story
As the parent, I want the review sheet laid out in the order she meets things, with the text as she sees it, so that I can approve a module quickly and safely.

## Goal
The layout half of the task 0011 review (owner, gate 3), split off to keep task 0011 within one sitting, plus the sheet's MULTI part once task 0022 is merged.

## Acceptance criteria
- [x] Practice lines appear in play order: bubble, card, prompt, claim, hints, slip reactions (each beside its slip, one numbering), right and gentle reaction, then the why block.
- [x] Samples are one table per band, one row per seed (labelled "warmup 1 of 5", seed in its own column), with the drawn values, the cards (right ones bold), whether the claim holds, the right why reason, and the card text in German and Turkish.
- [x] Under an entry heading, rows show the field (`hints.0`) instead of the full line id.
- [x] A number cell equal in both languages is shown once.
- [x] Scenario lines are rendered as the child sees them (inline language parts and suffixes filled), with the source text under them only where it differs; practice templates keep the source text, with a one-line legend for `{tr:...}` and the suffix forms.
- [x] The `--show` hint includes `--src`: the source folder relative to the repository when inside it, else the text `<source folder>`, so the sheet stays byte-identical across machines.
- [x] `npm run content` prints one line per sheet path.
- [x] A MULTI generator's `cards` block (faces with text, `belongs` and props, card constraints) appears in the template section, and a sheet snapshot covers a MULTI generator.
- [x] The sheet stays byte-identical for the same source, passes the `DASH` rule, and never reaches `dist/`.
- [x] From the task 0011 round-2 review (owner, gate 3): the sheet shows each task's metadata (scenario: `tool`, `production`, `metaMoment`, `callbackTo`; generator: `purpose`, `tool`, `production`, `metaMoment`), so the parent can check one meta moment per task; slips and why reasons in the answer key carry their German text, not only the option id; an empty `misconception` prints nothing; materials are a list, one per line; a COMPARE check is shown in words, not JSON; a range cell's word list has an upper limit with a count of the rest; a MULTI test uses two right cards.
- [x] `nativeCheck` says which language needs the native check: `de`, `tr` or `both` (strict), in `src/schemas/story.ts`, the compiler, the sheet's summary and marks, and `docs/content/schema.md`; existing fixtures migrate. Done before task 0014, while there is little content to migrate (owner, gate 3 of task 0011).
- [x] The `aboutWord` mark of a line is shown on the sheet beside the other marks (review of task 0012).

## Spec and ADR references
- ADR-0015 (gate 2), ADR-0021, ADR-0022; task 0011 Log (review round 1, parent's-eye findings)

## Test plan
- Write first: layout and MULTI cases in `tests/compiler/review-sheet.test.ts`; update the snapshot only after the cases fail and then pass.
- Commands: `npm test -- tests/compiler/review-sheet.test.ts`, `npm run typecheck`.

## Review gates remaining for a person
- None: parent-facing wording only; the parent judges the snapshot at gate 3.

## Log
- 2026-12-06 main session: split from task 0011 at its fix round (owner's standing instruction: recommended option until v1).
- 2026-12-07 coder: built on `task/0023-review-sheet-layout`. Nothing is committed.
  - **Tests first.** The task's cases in `tests/compiler/review-sheet.test.ts` were already in the working tree from an earlier run of this task that was interrupted (file dated 2026-12-06 23:02). I took them over, checked them against the criteria and ran them on the old code: 23 failed, 8 passed. I corrected three lines that were wrong. The opener has 4 lines, not more than 4. A check for "no `{`" contradicted the expected source line. A check for `steps.N.gentleReaction` now looks only at the generator, because scenario fields really are called that. Other new tests also failed before the code: `nativeCheck` takes `de`, `tr` or `both` and nothing else (`tests/unit/schema.test.ts`), and the migrated values in `check-marker`, `output` and `ui-module`. A MULTI slip that only leaves out right cards failed with that branch removed and passed with it in place. I updated the snapshots with `-u` only after the cases passed: `__snapshots__/review-sheet.md` changed, `__snapshots__/review-sheet-multi.md` is new. The full suite then showed that the five sheet tests of task 0022 in `tests/compiler/multi-types.test.ts` read the old layout. I rewrote them for the new one and kept every check they made: a dropped slip has no reaction row, each slip is named by its source index, and a slip index with two digits is matched.
  - **Sheet** (`tools/content/review-sheet.ts`).
    - Under an entry heading, rows show the field, not the full line id.
    - Scenario lines are shown as she sees them (`renderLine`). `*source:*` and `*spoken source:*` lines follow only where the source text differs.
    - Practice templates keep the source text, with one legend line under "Templates". Lines are in play order. A slip's reaction cell says `after slip <expression>`.
    - A MULTI entry's cards are in Templates: a face table (text, belongs, props, marks), then the card constraints. Derived values points to them.
    - Slips have one numbering everywhere (Templates, Derived values, Ranges, Samples): `slips.0`.
    - Samples are one table per band, one row per seed. Columns: Sample (`warmup 1 of 5`), Seed, Drawn, Cards (the right ones bold, `de / tr` only where the two differ), KI-tty's claim holds (only for an entry with a claim), Right why reason (only for an entry with a why block), and the card in German and in Turkish. A second table per band (Sample, Line, Deutsch, Türkçe) holds the other lines that depend on the draw.
    - Metadata: a scenario shows tool, production, meta moment and callback; a generator shows purpose, tool, production and meta moment, or "not set" where a field is left out.
    - The answer key gives the German text of each slip and why reason, and shows a COMPARE check in words.
    - An empty or blank misconception prints nothing.
    - Materials are listed one per line; a blank one shows as `*(blank)*`.
    - A range cell lists 8 words, then "and N more".
    - Marks show `native check: <language>`, claim, audio and `about the word`.
  - **`--src`**: `sourceFolderLabel` gives the folder relative to the repository with `/`, or `<source folder>` for a folder outside it, and the compiler passes it to the sheet. **`npm run content`** prints `KI-tty content: review sheet <path>` for each sheet, after the summary line (`tools/content/cli.ts`).
  - **`nativeCheck: de | tr | both`** (strict) in `src/schemas/story.ts`, the compiler's `[CHECK]` message, the sheet's summary and marks, and `docs/content/schema.md` (Line row, ui example; the review sheet paragraph is rewritten for the new layout). Migrated fixtures: `compiler/good/fixture-good.yaml` and the scene line of `practice/review-sheet.yaml` to `tr` (the German text holds a Turkish part), `ui/ui.yaml` `calmMode` to `tr`, the `gentleReaction` of `review-sheet.yaml` to `both`. There is no `content/src/` yet, so no real content needed migrating.
  - **Choices for the owner.**
    1. Only scenario lines are rendered as she sees them. Interface lines on the ui sheet keep their source text (`{tr:Türkçe}`), as before. Rendering them too is a small change if wanted.
    2. In a MULTI sample, a slip is named on the cards it adds to the right ones. A slip that adds no card is named as `left out in slip slips.N` on the right cards it leaves out.
    3. The claim and why columns are left out for an entry without a claim or a why block.
    4. The DASH test and the `--show` hint test now allow 30 s, like the other compile-heavy tests in the file. Each takes about 2.5 s alone but went over 5 s under parallel load.
  - **Left for a later task:** nothing from this task's criteria. The task 0011 follow-ups about a warning carrying a path or an item field stay with tasks 0012 and 0024.
  - **Draft strings for review:** no child-facing text; all new lines are fixture text. New parent-facing English, readable in the two snapshots: the legend line; "Tool ..., production ..., meta moment ..., callback to ..."; "Purpose ..., tool ..."; "after slip"; "Cards from the card generator ...; a card is right when its face's belongs holds."; "Card constraints:"; "Answer: every card whose face's belongs holds (see the cards above)"; "COMPARE, she compares the ways by ..."; "left out in slip"; "*source:*" and "*spoken source:*"; "native check: German / Turkish / German and Turkish"; "about the word"; "and N more"; "*(blank)*"; "review sheet <path>".
  - **Checks:** `npm run typecheck` exit 0; `npm run build` exit 0; full suite `node_modules/.bin/vitest run --maxWorkers=4 --testTimeout=30000`: 51 files, 1662 tests passed. `tests/compiler/review-sheet.test.ts` alone: 32 passed. No U+2013 or U+2014 in the touched files or the snapshots, outside the test's own DASHES pattern.
  - **Environment:** the worktree had no `node_modules`, so I ran `npm ci` (lockfile unchanged). One command was refused by a hook ("Could not parse a command that may remove files"), a heredoc Python edit of this file that removes nothing. It was not retried; I wrote this file with the editor instead. A `cp` used to restore a probe asked before overwriting and hung; I stopped it and put the one probe line back with the editor, and the file then matched the saved copy byte for byte.
- 2026-12-07 coder, fix round 1 (review and mutation findings). Nothing is committed; status stays in-review.
  - **Tests first**, in `tests/compiler/review-sheet.test.ts`. Before the fix 9 failed and 28 passed: the new spoken-card, legend and why-text tests, and the existing tests whose expectations now carry the why reason's German text (generator part, samples, escapes, empty misconception, ranges). After the fix only the two snapshots differed; I updated them with `-u` and read the diff: the legend, the why texts and the new spoken-card rows, nothing else.
  - **Spoken cards** (review should-fix 1): each drawn card with a spoken form (a MULTI face) gets a row in the second table of its band, at the card's place in play order: `card 1 of 3`, the written text and the filled spoken form in German and Turkish. A number card has none, so the CHOICE samples are unchanged. Test: the MULTI fixture's warmup 1 of 5 shows `5 plus 2` and `5 artı 2`, and with `sayTr: "{a:dat} artı {b}"` every sample's plus card shows the filled suffix. Two tests that took every row starting with a sample label now take only the rows with a seed, since the second table can hold card rows.
  - **Why reason text** (review should-fix 2): wherever the sheet names a generator's why reason it gives the German text beside the id: the source text in Derived values and Ranges, the filled text in the sample column. Test with a placeholder in the reason text.
  - **Legend** (review should-fix 3): the examples are now one per form, in order: `(7'yi, 4'e, 6'da, 3'ten)`. A test reads the forms and the examples from the legend and checks each example against `renderLine`.
  - **Mutation M3** killed: a word list of exactly 8 words lists all 8 with no count. It failed on the mutant (`and 0 more`) and passes on the code. **Mutation M4** killed: a misconception of three spaces prints nothing, in the scenario answer key and the generator's derived values. It failed on the mutant and passes on the code. Both mutants were put back with the editor and the lines checked.
  - **Docs:** the review sheet paragraph of `docs/content/schema.md` names the spoken-card rows and the why reason's German text.
  - **Draft strings for review:** no child-facing text. New parent-facing English: `card N of M` as a row label; the legend's example `6'da`.
  - **Checks:** `npm run typecheck` exit 0. `node_modules/.bin/vitest related --run --reporter=dot tools/content/review-sheet.ts tests/compiler/review-sheet.test.ts`: 21 files, 311 tests passed. The tests that read `docs/content/schema.md` from disk (`tests/unit/schema.test.ts`, `tests/unit/draw.test.ts`, `tests/unit/schema-probes.test.ts`, `tests/checks/text-checks.test.ts`): 4 files, 307 tests passed. No U+2013 or U+2014 in the touched files outside the test's DASHES pattern. The full suite was not run (the tester runs it).
  - **Environment:** a heredoc command that wrote and ran a Python script for the test edits was refused by a hook ("Could not parse a command that may remove files"). It was not retried; I made the edits with the editor. The editor dropped a trailing space in the legend once; the snapshot diff showed it and I put it back before the final snapshot update.
- 2026-12-07 owner: approved, merged into main.
