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
- [ ] Text checks from the task 0011 review (owner, gate 3): a URL (`https://`, `www.`) or an e-mail address in any child-facing text, invisible or direction characters (U+200B to U+200F, U+202A to U+202E, U+2066 to U+2069), a whitespace-only text and runs of two or more spaces are errors.
- [ ] Merge with task 0013 (review of 0013, 2026-12-06): the DASH test "finds a dash anywhere in an entry" puts the dash in `misconception`, which 0013 makes kebab-case, so the schema refuses it before DASH runs; whoever merges second moves the dash to another non-Line string field. The registry is `[...textChecks, ...structureChecks]`, and `vite.config.ts` keeps one `checks` project.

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
