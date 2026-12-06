---
id: 0024
title: Compiler hardening from the reviews of tasks 0010, 0011 and 0022
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0011, 0012, 0022]
branch: task/0024-compiler-hardening
---

## Story
As the parent, I want the compiler to fail loudly and precisely on every authoring mistake, so that nothing broken or misleading reaches her or my review sheet.

## Goal
The compiler follow-ups collected at gate 3 of tasks 0010, 0011 and 0022, split from task 0012 on 2026-12-06 so the text checks can start in parallel while those tasks merge.

## Acceptance criteria
- [ ] Compiler follow-ups of task 0010 (owner, gate 3): `fixture-*` generators are allowed only for sources under `content/fixtures/` (real paths compared, rule in an exported function with a unit test), so `--src content/SRC` or a symlink cannot bypass it; a check that throws becomes an error naming the check, entry, band and seed instead of escaping `compileContent`; findings for earlier seeds are printed before a band stops on a seed that cannot be built; the property test globs all of `content/fixtures/` minus `draw`, `compiler/cases` and `compiler/bad`, and passes verified sets; a comment or test keeps the build config of `tools/content/site.ts` from drifting from the default export of `vite.config.ts`; the dev server's 404 body does not echo the requested name.
- [ ] Test gaps of task 0010 (owner, gate 3; the code was right, the tests did not prove it): tests, written first, fail when test-drawn items are checked without their filled `sayDe` or `sayTr`, when only the first registered check runs on items, and when `NARROW_BAND` fires at `RECENT_DRAWS` instead of below `RECENT_DRAWS + 1` distinct draws (try exactly 3). The tester's draft, `/private/tmp/claude-501/s/080274080229/scratchpad/probe/r0010-test/proposed/test-draws-spoken.test.ts`, may serve as a reference if it still exists.
- [ ] Compiler follow-ups of task 0022 (owner, gate 3): a parameter or derived value named `face`, and a face named like a parameter, are refused by the schema as well as the compiler (one rule, matching `schema.md` section 4); a `cards` range above the face count or missing is a static error naming `bands.<band>.cards`; the static face-text check refuses `{face}` and yes/no derived names; `TEXT_LANG` in `tools/content/test-draws.ts` reuses `LINE_TEXTS`.
- [ ] Warnings reach the review sheet without a machine path and with the entry's own field, never an item path (`steps.N...`); a test holds both for a per-item check (owner, gate 3 of task 0011).
- [ ] Follow-ups from the test run of task 0022: `instantiate` and `face-cards` give a typed error, never a raw `TypeError`, for `cards: null`, a list with a hole and a BigInt card value; card values read through a getter are read once and checked; a `cards` list has a schema maximum that keeps the worst-case draw under one second (10,000 cards took about 112 s); a missing `cards` block is reported as `cards: is missing` before the slips' unknown-name error; `tools/content/test-draws.ts` uses the shared `TEXT_LANG`; markup in a face text (`<b>`) is refused by a text check.
- [ ] Follow-ups from the review of task 0013: `readYaml` (`tools/content/yaml.ts`) refuses anchors and aliases as a `YamlError` with line and column (today an alias bomb, an unresolved alias such as `a: *nope`, or 100 aliases of one Line throw a raw `ReferenceError` from `toJS` and the CLI dies with a stack trace and no file name; refusing aliases also closes the META alias bypass); a `check.source` hook that throws becomes an error like any other check; one central clip bounds every content value echoed in an error field or message (today a 200,000-character key or a 100,000-character slip id is echoed whole); a slip equal to the correct answer is an error for every checker; NUM slips must be numbers, as the schema comment promises.
- [ ] Follow-ups from the test run of task 0011: the dev server refuses to serve `build/`, `content/` and `tools/` by path (`server.fs.deny`, plus a test that `/build/content/<folder>/review/<id>.md` and `/@fs/...` give 403 or 404 while `/data/...` still works); tests that kill the surviving mutations G01 to G11 listed in the 0011 test plan (write order and flags, the approval gate for release sheets, the empty-folder cleanup after a throwing sheet, newline and code-span escaping, warnings in the summary).
- [ ] Follow-up from the fix round of task 0022: a card value named like a face (for example `plus`) hides that face word in card expressions, because `src/engine/expr/evaluate.ts` looks a name up as a value before taking it as a word; the compiler and the draw refuse a card value named like a face (no shipped card generator declares values today, so nothing triggers it yet).
- [ ] Follow-ups from the review of task 0012: the test-draw grouping key includes the finding's kind, so an error on 999 seeds is not reported as the warning of the first seed (`tools/content/test-draws.ts`, key `[code, entryId, field]`); text that is not NFC is refused at read (it also changes line hashes); `Line` strings have a maximum length; INVISIBLE_CHAR also covers U+00AD, U+061C, U+180E, U+2028, U+2029, U+FE0F, tag characters and control characters such as NUL and ESC; tabs, double newlines and leading or trailing spaces are refused; LINK also finds bare domains ("kitty.ch", "bit.ly/x"); the "fails only for some draws" criterion of task 0012 is shown once words come from draws (task 0022); later, as warnings: TONE inflected forms ("falsche", "Fehlern", "puanlar", "hatalı") and the remaining style guide C7 symbols ("x", "/", "÷").
- [ ] Follow-ups from the review of task 0015: factor the check-running block shared by `compileUiFile` and `compileFile`; replace the fake `Module` with `entries: []` used for the ui module by a real kind.
- [ ] Follow-ups from the second review of task 0022: `CompileOptions` and `TestDrawOptions` take a `cardGenerators` option (as `verifiers` does), passed to `instantiate` by the test draws, the review sheet and `--show`, so tests pass their own list and both shipped generator lists can be frozen (replaces the try/finally registration in `tests/compiler/multi-types.test.ts`); a `null` face in an entry that skipped the schema gives a typed error in `checkNames`, not a raw `TypeError`.
- [ ] Follow-ups from the test run of task 0012: tests that kill the surviving mutations V01 to V08 of its plan (one DASH finding per non-line string, not one per draw; the memo store stays bounded; an avoid term overlapping half of an allowed phrase; each of the 13 extra TR_ASCII words by name; German draft names with endings such as "Mias"; "SFr. 8" decided and tested; "3://x" is clean; a short bubble with a long `sayDe` is clean); DE_WORD_START also catches a sentence start after a colon, after a space plus an opening quotation mark, and after a Turkish part; TONE catches Turkish words typed in capitals with ASCII I ("AFERIN"); DASH walks an entry without recursion, so a deeply nested entry cannot overflow the stack; the "Fair-Test" exception matches only that spelling, as schema.md 6.1 says; compile-based tests get limits that hold when several worktrees run at once (they time out at 5 s under load 20 or more); CAST false positives for the native reviewer to settle ("Oman", "Emre amade", lower-case "elif", "ablak", "dayın") and BLANK_TEXT without a second DOUBLE_SPACE error on a text of spaces.

## Spec and ADR references
- `docs/content/schema.md` sections 3, 4, 4.1 and 6; ADR-0021, ADR-0022
- Logs of tasks 0010, 0011 and 0022

## Test plan
- Write first: one failing test per criterion, in `tests/compiler/` and `tests/unit/`.
- Commands: `npm test -- tests/compiler tests/unit`, `npm run typecheck`.

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-06 main session: split from task 0012 to run the text checks in parallel (owner asked for more parallel work; recommended option until v1).
