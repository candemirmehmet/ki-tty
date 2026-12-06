---
id: 0012
title: Content checks 1 to 7 (text)
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0010]
branch: task/0012-text-checks-1-to-7
---

## Story
As the parent, I want spelling and tone rules checked by the build, so that my review time goes to meaning.

## Goal
Checks 1 to 7 of `docs/content/schema.md` section 6, with the allowed exceptions of section 6.1, run
on every scenario line and on every test-drawn practice item. Rough cut item 6.

## Acceptance criteria
- [ ] `DE_ESZETT`, `DASH`, `TR_ASCII`, `TONE`, `CAST`, `TTS_SYMBOL` and `LONG_BUBBLE` are registered in the check list of task 0008 with the kind given in the table of section 6.
- [ ] Each has a fixture in `content/fixtures/checks/` that triggers it and one that passes; compiling a failing fixture exits non-zero and prints the code, compiling a passing one exits 0 (plan criterion).
- [ ] A German line or card that starts with a word placeholder (`{a:word.m}`, `{a:word.f}`) is an error naming the line, since the word would stay lower case at the start of a sentence (owner, gate 3 of task 0005).
- [ ] `DASH`: the minus sign U+2212 and the hyphen pass; U+2013 and U+2014 fail (plan criterion).
- [ ] `TR_ASCII`: the blocklist holds every word listed in rule 3 and lives in one list.
- [ ] `TONE` reads the avoid table of `docs/style-guide.md` C5 at compile time and matches whole words in child-facing text. A test copies `style-guide.md` with one added word to a temporary path, points the check at it, and the word is flagged with no code change (plan criterion).
- [ ] `CAST` uses the names of rule 5; the owner's list of real friends' names lives in one data file, empty until the owner fills it.
- [ ] `TTS_SYMBOL`: a spoken line with a symbol of rule 6 and no `sayDe` or `sayTr` fails; with it, it passes.
- [ ] `LONG_BUBBLE`: fixtures at the limits give a warning at 11 German or 9 Turkish words at warmup and climb, nothing at 10 or 8, and an error at 23 German or 19 Turkish words at any level.
- [ ] Each exception of section 6.1 has a fixture that is allowed: "Mein Fehler!" and "Benim hatam!"; "Fair-Test" in the X1 module name; "aferin" as a warning, not an error; "Kleine Schwester" and "Küçük kardeş" as the KS tool name; a relative's word inside a language task about that word. Each exception sits in code with a comment naming `docs/content/schema.md` section 6.1 as its reason (plan criterion).
- [ ] A generator fixture that breaks a check only for some draws (for example a `oneOf` list where one value contains "ß") is caught by the test draws, and the message names a seed (plan criterion).
- [ ] The text checks cover the practice entry's new child-facing lines from task 0009: `claim.line`, `why.*` and `channels[].prompt` (owner, gate 3 of task 0009).
- [ ] Compiler follow-ups of task 0010 (owner, gate 3): `fixture-*` generators are allowed only for sources under `content/fixtures/` (real paths compared, rule in an exported function with a unit test), so `--src content/SRC` or a symlink cannot bypass it; a check that throws becomes an error naming the check, entry, band and seed instead of escaping `compileContent`; findings for earlier seeds are printed before a band stops on a seed that cannot be built; the property test globs all of `content/fixtures/` minus `draw`, `compiler/cases` and `compiler/bad`, and passes verified sets; a comment or test keeps the build config of `tools/content/site.ts` from drifting from the default export of `vite.config.ts`; the dev server's 404 body does not echo the requested name.
- [ ] Test gaps of task 0010 (owner, gate 3; the code was right, the tests did not prove it): tests, written first, fail when test-drawn items are checked without their filled `sayDe` or `sayTr`, when only the first registered check runs on items, and when `NARROW_BAND` fires at `RECENT_DRAWS` instead of below `RECENT_DRAWS + 1` distinct draws (try exactly 3). The tester's draft, `/private/tmp/claude-501/s/080274080229/scratchpad/probe/r0010-test/proposed/test-draws-spoken.test.ts`, may serve as a reference if it still exists.
- [ ] Text checks from the task 0011 review (owner, gate 3): a URL (`https://`, `www.`) or an e-mail address in any child-facing text, invisible or direction characters (U+200B to U+200F, U+202A to U+202E, U+2066 to U+2069), a whitespace-only text and runs of two or more spaces are errors.
- [ ] Compiler follow-ups of task 0022 (owner, gate 3): a parameter or derived value named `face`, and a face named like a parameter, are refused by the schema as well as the compiler (one rule, matching `schema.md` section 4); a `cards` range above the face count or missing is a static error naming `bands.<band>.cards`; the static face-text check refuses `{face}` and yes/no derived names; `TEXT_LANG` in `tools/content/test-draws.ts` reuses `LINE_TEXTS`.
- [ ] Warnings reach the review sheet without a machine path and with the entry's own field, never an item path (`steps.N...`); a test holds both for a per-item check (owner, gate 3 of task 0011).

## Spec and ADR references
- `docs/content/schema.md` sections 6 and 6.1; `docs/style-guide.md` C5 and C6
- SPEC sections 5 (rule 2), 9, 14 and 16 (no "ß", no ASCII stand-ins, no em or en dashes); ADR-0008, ADR-0021
- Plan 0001 section 3.5 (step 4) and risk "False positives in TONE and CAST"

## Test plan
- Write first: `tests/checks/text-checks.test.ts`, one case per fixture pair, one per exception, plus the TONE table test and the some-draws generator test.
- Commands: `npm test -- tests/checks/text-checks.test.ts`, `npm run content -- --src content/fixtures/checks/<fixture> --out <tmp>` for a failing and a passing fixture, `npm run typecheck`.

## Review gates remaining for a person
- None: fixture text only.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
