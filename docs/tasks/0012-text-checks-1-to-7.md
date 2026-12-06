---
id: 0012
title: Content checks 1 to 7 (text)
status: done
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
- [x] `DE_ESZETT`, `DASH`, `TR_ASCII`, `TONE`, `CAST`, `TTS_SYMBOL` and `LONG_BUBBLE` are registered in the check list of task 0008 with the kind given in the table of section 6.
- [x] Each has a fixture in `content/fixtures/checks/` that triggers it and one that passes; compiling a failing fixture exits non-zero and prints the code, compiling a passing one exits 0 (plan criterion).
- [x] A German line or card that starts with a word placeholder (`{a:word.m}`, `{a:word.f}`) is an error naming the line, since the word would stay lower case at the start of a sentence (owner, gate 3 of task 0005).
- [x] `DASH`: the minus sign U+2212 and the hyphen pass; U+2013 and U+2014 fail (plan criterion).
- [x] `TR_ASCII`: the blocklist holds every word listed in rule 3 and lives in one list.
- [x] `TONE` reads the avoid table of `docs/style-guide.md` C5 at compile time and matches whole words in child-facing text. A test copies `style-guide.md` with one added word to a temporary path, points the check at it, and the word is flagged with no code change (plan criterion).
- [x] `CAST` uses the names of rule 5; the owner's list of real friends' names lives in one data file, empty until the owner fills it.
- [x] `TTS_SYMBOL`: a spoken line with a symbol of rule 6 and no `sayDe` or `sayTr` fails; with it, it passes.
- [x] `LONG_BUBBLE`: fixtures at the limits give a warning at 11 German or 9 Turkish words at warmup and climb, nothing at 10 or 8, and an error at 23 German or 19 Turkish words at any level.
- [x] Each exception of section 6.1 has a fixture that is allowed: "Mein Fehler!" and "Benim hatam!"; "Fair-Test" in the X1 module name; "aferin" as a warning, not an error; "Kleine Schwester" and "Küçük kardeş" as the KS tool name; a relative's word inside a language task about that word. Each exception sits in code with a comment naming `docs/content/schema.md` section 6.1 as its reason (plan criterion).
- [ ] A generator fixture that breaks a check only for some draws (for example a `oneOf` list where one value contains "ß") is caught by the test draws, and the message names a seed (plan criterion).
- [x] The text checks cover the practice entry's new child-facing lines from task 0009: `claim.line`, `why.*` and `channels[].prompt` (owner, gate 3 of task 0009).
- [x] Text checks from the task 0011 review (owner, gate 3): a URL (`https://`, `www.`) or an e-mail address in any child-facing text, invisible or direction characters (U+200B to U+200F, U+202A to U+202E, U+2066 to U+2069), a whitespace-only text and runs of two or more spaces are errors.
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
- 2026-12-06 coder: baseline before any change: `node_modules/.bin/vitest run` 37 files, 1307 passed; both `tsc` projects exit 0. Tests first: `tests/checks/text-checks.test.ts` and the fixtures; the first run failed on the missing modules, and a run with the text checks taken out of the registry failed 46 of 65 tests; then the code.
  - **Checks** in `tools/content/text-checks/`, one module each (the four text form checks share `text-form.ts`), shared helpers in `text.ts`, registered through `textChecks` in `tools/content/checks.ts` (`checks = [...textChecks]`; task 0013 adds its own). `Finding` gains an optional `kind`, so one check gives both kinds (LONG_BUBBLE errors; TONE's "aferin" warning); compiler and test draws already spread it over the check's kind. Each check gives at most one finding per text, so the test draws' key (code, entry, field) cannot hide an error behind a warning.
  - Every check reads every text of a line (`de`, `tr`, `sayDe`, `sayTr`), each language part (`{tr:...}`) by its own language, on module lines and on every test-drawn item. DASH also reads every other string of an entry. LONG_BUBBLE counts the shown text of `bubble` fields of tasks (a practice bubble on its items, level = band). DE_WORD_START reads German templates of the module only. Texts repeat across the 1,000 draws of a band, so TONE, CAST, TR_ASCII and the word split are remembered per text (bounded store).
  - **TONE** parses the C5 table of `docs/style-guide.md` at compile time (`toneCheck(path)`; a missing section or table is an error naming the file): comma lists, quoted phrases, notes in parentheses dropped, "as a reaction" limits a word to reaction fields, "as address" is dropped (the word counts everywhere), the Character row is skipped (checks 1 and 3). Exceptions in code, each with `docs/content/schema.md section 6.1` as reason: "mein Fehler", "benim hatam", "Fair-Test", "aferin" as warning.
  - **CAST**: the relatives of rule 5 (German endings, Turkish suffixes), plus the friend names of earlier drafts (Lena, Emre, Noa, Mia, Elif, from the catalogue's name fixes) unless `content/friends.json` lists them (new, `{ "friends": [] }`, schema `FriendsFile` in `story.ts`). Exceptions: the KS tool name; a line with the new `Line` flag `aboutWord: true`.
  - **Further checks** (schema.md new section 6.2): `DE_WORD_START` (also at a later sentence start and in `sayDe`), `LINK`, `INVISIBLE_CHAR` (the ranges of the criterion plus U+2060 to U+2064 and U+FEFF), `BLANK_TEXT`, `DOUBLE_SPACE` (spaces and no-break spaces).
  - **Shared files**: `story.ts` (`Line.aboutWord`, `FriendsFile`), `checks.ts` (registry line, `Finding.kind`), `schema.md` (section 3 Line row, how the checks read, section 6.2), `vite.config.ts` (a `checks` test project for `tests/checks/`; task 0013 needs the same block).
  - **Unticked**: the some-draws criterion. On main only whole numbers fill a practice line (`renderLine` refuses a word value as `not-a-number`) and German number words are written with "ss", so no text check can fail for only some draws yet; a `oneOf` value with "ß" in a line is an unbuildable item, not DE_ESZETT. It needs word text from draws (task 0022's face cards). The test draws do run every text check and name band and seed (LONG_BUBBLE test on a practice bubble).
  - **Checks**: `npm run typecheck` exit 0. `node_modules/.bin/vitest run`: 38 files, 1372 passed (33.9 s under a load average of 18 from parallel worktrees). `npm test -- tests/checks/text-checks.test.ts`: 65 passed. `npm run content -- --src content/fixtures/checks/dash-fail --out <tmp>`: exit 1, `error DASH ...` twice; `dash-pass`: exit 0; `long-bubble-warn` and `tone-exception-aferin`: exit 0 with the warnings.
  - About 430 lines of code under `tools/content/text-checks/` (comments and blank lines left out), above the guideline.
  - **For review:** fixture text only, all drafts. The owner should confirm: the extra TR_ASCII words, the draft-name list in CAST, "as address" words flagged everywhere, the `aboutWord` flag as the language-task marker, and the colon rule of TTS_SYMBOL.
- 2026-12-06 coder, fix round after gate 3 (reviewer approved with fixes; owner rule until v1: the recommended option). Tests first: 11 new tests failed before their fixes (LINK took 7.7 s on 80,000 letters), the mutation-killing tests passed and were shown failing under each mutation.
  - **Merge failures (17):** one cause, TONE on "yanlış" in the draft option text "Deneme seçenek yanlış" of `content/fixtures/practice/review-sheet.yaml` (task 0011); every review-sheet, read-validate and `--show` test compiles that folder. Not a false positive: C5 lists "yanlış". The fixture text is now "Deneme seçenek tutmuyor" (also in the edit of `tests/compiler/review-sheet.test.ts` that removes the options); the snapshot changes in that one row.
  - **Fixes:** DASH reads `input.lines` always and walks entries only for the strings that are not line texts (S1); `wordsOf` normalises to NFC (S2); the KS exception matches "Kleine Schwester" and "Küçük kardeş" only as written, with the capital (S3); LINK is a linear scan, each test only where its marker (`://`, `www.`, `mailto:`, `@`) stands (S4); `aboutWord` skips the relatives only (S5); TONE words marked "as address" in C5 are a warning everywhere, new fixture `tone-exception-address` and one line in schema.md section 6.1; CAST takes "hala" only with a suffix of the aunt (Halat, Halay, "Hala burada mısın" pass; "halayı" stays flagged, it is also the aunt's accusative) and knows Brüder and Grossväter; TTS_SYMBOL treats a hyphen between numbers or placeholders as a minus, and "Schritt 2: 3 Karten" as punctuation. schema.md "how the text checks read" updated to match.
  - **Mutations** (`mut.sh` after the reviewer's, on an rsync copy with `/build`, `/dist`, `/.git` excluded): all 9 killed (REACTIONS, draft names, INVISIBLE_CHAR endpoints, DOUBLE_SPACE without U+00A0, TR_ASCII on German, DE_WORD_START on items, Character row, LONG_BUBBLE raw count, German endings).
  - **Checks:** both `tsc --noEmit` projects exit 0; `node_modules/.bin/vitest run`: 39 files, 1426 passed; `tests/checks/text-checks.test.ts`: 97 passed.
  - **For review:** draft text only: "Deneme seçenek tutmuyor" (review-sheet fixture) and the address fixture "Das Häschen frisst 3 Rüebli." / "Tavşan yavrusu 3 havuç yiyor.". The owner may confirm the "hala" suffix list and that "7-3" without spaces also counts as a minus.
- 2026-12-06 tester (workflow: Fable wrote the plan, Sonnet ran it): PASS. Both typechecks clean; all 14 criteria shown (AC11 some draws and AC14 merge with 0013 known and deferred); 21 fixture folders through the CLI; about 40 real M1 and interface lines pass every check; no prototype pollution, no check over 1,000 ms on 744 long-input shapes; 37 of 37 required mutations killed, 8 predicted survivors (V01 to V08, follow-up in task 0024). Full-suite failures were all timeouts under machine load 20 to 44 from parallel worktrees; each file passes alone at lower load (follow-up in task 0024: longer limits for compile-based tests).
- 2026-12-06 main session: gate 5 passed with the recommended option; merged.
