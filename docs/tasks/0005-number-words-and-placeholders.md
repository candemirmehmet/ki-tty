---
id: 0005
title: Number words, Turkish suffixes, placeholders and language parts
status: done
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0002]
branch: task/0005-number-words-and-placeholders
---

## Story
As the child, I want numbers in KI-tty's text written as proper German and Turkish words, so that what I read is right in both languages.

## Goal
`src/engine/numbers/` and the line text renderer: German number words 0 to 100 with eins, ein and
eine; Turkish number words 0 to 100 with the case suffixes after a written number; number
placeholders; and the inline language parts `{tr:...}` and `{de:...}`, parsed by one tokenizer.
Rough cut item 4, plus the line parts of item 2.

## Acceptance criteria
- [ ] German: number words 0 to 100 in Swiss spelling (no "ß": "dreissig"); 1 is "eins" on its own, "ein" before a masculine or neuter noun and "eine" before a feminine one. Every value matches `tests/numbers/de-reference` (plan criterion).
- [ ] Turkish: number words 0 to 100 and the suffix after a written number for accusative, dative, locative and ablative, chosen by the last vowel and last sound of the spoken word (7'yi, 4'e, 4'ü, 6'ya, 3'ten). All 101 numbers times four cases match `tests/numbers/tr-reference` (plan criterion).
- [ ] Each reference table starts with a line saying it awaits one native-speaker check, with fields for who and when left empty.
- [ ] Placeholders: `{a}` writes the digits; `{a:word.m}` and `{a:word.f}` the German word by gender; `{a:acc}`, `{a:dat}`, `{a:loc}` and `{a:abl}` the Turkish suffix form. A German form in a Turkish line or the reverse, an unknown form, or an unknown name is an error naming the placeholder.
- [ ] Inline parts: one tokenizer splits a line into parts `{ lang, text }`. `{tr:...}` inside a German line and `{de:...}` inside a Turkish line become parts in the other language; unclosed or nested braces are errors. The tokenizer tells parts from placeholders because `de` and `tr` cannot be parameter names (task 0002).
- [ ] Pure functions with no React and no browser API; a unit test for each case above.

## Spec and ADR references
- `docs/content/schema.md` section 4 ("Numbers in text"); SPEC section 7; `docs/style-guide.md` C6 and C7
- ADR-0008, ADR-0009, ADR-0022
- Plan 0001 section 3.4 ("Number language") and risk "Turkish suffixes after numbers need a native speaker"

## Test plan
- Write first: the two reference tables, then `tests/unit/numbers-de.test.ts`, `tests/unit/numbers-tr.test.ts`, `tests/unit/placeholders.test.ts`, `tests/unit/line-parts.test.ts`.
- Commands: `npm test -- tests/unit/numbers-de.test.ts tests/unit/numbers-tr.test.ts tests/unit/placeholders.test.ts tests/unit/line-parts.test.ts`, `npm run typecheck`.

## Review gates remaining for a person
- Native-speaker check of the Turkish suffix table and the German number words, once (ADR-0022). It does not block the merge; it blocks any generated line reaching her.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
- 2026-12-06 coder: number words, suffixes, placeholders and line parts on
  `task/0005-number-words-and-placeholders`. Tests first: the two tables, then the four test files
  failed (modules missing), then the code.
  - **Files.** `tests/numbers/de-reference.tsv` and `tests/numbers/tr-reference.tsv` (new; each
    starts with "AWAITS ONE NATIVE-SPEAKER CHECK" and empty `checked by:` and `checked on:` lines);
    `src/engine/numbers/` (new: `de.ts`, `tr.ts`, `range.ts`, `index.ts`); `src/engine/line/` (new:
    `tokenize.ts`, `render.ts`, `error.ts`, `index.ts`); `tests/unit/numbers-de.test.ts`,
    `tests/unit/numbers-tr.test.ts`, `tests/unit/placeholders.test.ts`,
    `tests/unit/line-parts.test.ts` (new, 687 tests).
  - **Shape.** `germanNumberWord(n, gender?)`: 1 is "eins" alone, "ein" with `m` (masculine and
    neuter), "eine" with `f`. `turkishNumberWord(n)`, `turkishSuffixAfter(spoken, case)` (the rule:
    last vowel of the last word picks the vowel, a final vowel adds the buffer y, a final voiceless
    consonant turns d into t) and `turkishNumberWithSuffix(n, case)` ("7'yi"). Both refuse anything
    but whole numbers 0 to 100 with a RangeError. `tokenizeLine(line, lang)` returns text, part and
    placeholder tokens; `renderLine(line, lang, values = {})` returns `{ lang, text }[]` with
    neighbouring text of one language joined and no empty part. Errors are a `LineError` with a
    kind, the line, the position and, for placeholder errors, the placeholder as written
    (`{a:acc}`) in both a field and the message.
  - **Choices the task did not settle, for the owner.** (1) The line tokenizer lives in
    `src/engine/line/`, not in `src/engine/numbers/`, since scenario lines with no numbers use it
    too. (2) The tables are `.tsv` files. (3) A part in the line's own language (`{de:...}` in a
    German line) is an error, and so is an empty part (`{tr:}`, `{tr: }`). (4) A placeholder inside
    a part (`{tr:{a:acc}}`) is a nested-brace error, so a part cannot carry a number. (5) `{a}`
    writes any whole number 0 or above as plain digits with no separator; negatives, fractions,
    symbols and truth values are an error (`not-a-number`); word and suffix forms above 100 are
    `out-of-range`. (6) There is no `{a:word}` for the bare word ("eins", "yedi"); it is an unknown
    form, as the criterion lists only `word.m` and `word.f`. (7) The apostrophe is ASCII `'`, as
    in the style guide's "İsviçre'de". (8) 100 is "hundert" and "yüz", not "einhundert" or "bir
    yüz". (9) Turkish compounds are separate words (TDK: "on bir", "kırk dört").
  - **Tension with style-guide C7.** C7 says a Turkish number with a suffix is written as a word
    ("beşe", never "3'ü") because Yelda may misread the apostrophe form. This task follows the
    criterion and plan section 3.4 (digits, apostrophe, suffix). Under ADR-0022 option C cards are
    not narrated now, so it bites only when card replay arrives (plan 0004); the owner may want C7
    reworded or a spoken form added then.
  - **Not covered, for later.** German case after the number ("einen Franken", "mit einem Apfel")
    and noun plurals after 1 ("ein Grad" versus "zwei Grad"); only the nominative is built.
  - **For review (child-facing text, draft).** Every word in `tests/numbers/de-reference.tsv`
    (101 rows; Swiss "dreissig", "sechzehn", "siebzehn", "hundert") and in
    `tests/numbers/tr-reference.tsv` (101 words and 404 suffix forms, among them "0'ı", "4'ü",
    "40'ı", "40'ta", "60'ta", "70'te", "100'ü"), once by a native speaker each (ADR-0022), then
    the `checked by:` and `checked on:` lines filled in. The Turkish table was written from a
    hand list per final word, separate from the rule in `tr.ts`, so the tests compare two sources.
  - **Checks.** `npm test -- tests/unit/numbers-de.test.ts tests/unit/numbers-tr.test.ts
    tests/unit/placeholders.test.ts tests/unit/line-parts.test.ts` failed first (4 files, modules
    missing), then 4 files, 687 tests passed. `npm run typecheck` pass. `npm test` pass (11 files,
    902 tests). `npm run build` exit 0. `npm run content` exit 0. Plain `node` imports
    `src/engine/line/index.ts`. No "ß", em or en dash in the new files (the one "ß" is the test's
    own regex).
- 2026-12-06 reviewer: **PASS**. Status set to `testing`. All six acceptance criteria are met; no
  hard-rule violation; scope is the listed files (only the task file is modified, the rest is new;
  `package.json` unchanged).
  - **Commands.** `vitest run`: 11 files, 902 tests passed. `tsc -p tsconfig.app.json --noEmit` and
    `tsc -p tsconfig.node.json --noEmit` exit 0. No "ß", em or en dash in the new files (the one "ß"
    is the test's regex); no React, browser or Node API under `src/engine/numbers/` or
    `src/engine/line/` (`Lang` is a type-only import).
  - **Tables.** Every row of both tables checked: de-reference 101 rows, tr-reference 101 words and
    404 suffix forms, no wrong row. A third source written by the reviewer (a hand list of the four
    forms after each of the 20 final words, without reading `tr.ts`) matches all 505 Turkish cells
    and all 303 German cells. The table (literal strings) and `tr.ts` (a vowel-harmony and
    hardening rule) are independent in mechanism; both come from one author, so the native-speaker
    check stays the real gate (ADR-0022).
  - **Not blocking, for the owner.** (a) Style guide C6 says "Apostrophes only after proper nouns",
    which literally forbids "7'yi"; TDK also puts the apostrophe after digits, so C6 needs "and after
    digits". (b) C7 asks for a Turkish suffixed number as a word and German "ein / eine" instead of
    "1"; `{a:acc}` gives "7'yi" and `{a}` with 1 gives "1 Apfel". Harmless while cards are not
    spoken (ADR-0022 option C); decide before card replay (plan 0004) or add a content check. (c) A
    word placeholder at the start of a German line stays lower case ("ein Apfel"); a content check
    or a capitalising form is needed before such a template is written. (d) `turkishSuffixAfter`
    is exported but is only right for number words (loanwords such as "saat" give "saatta"); keep it
    internal or say so in its comment.
- 2026-12-06 tester: **PASS**. Status set to `awaiting-approval`. All six acceptance criteria
  pass. No code, content or test file changed; probes only in the scratchpad
  (`probe/probe0005.ts`, run with plain `node`).
  - **Full checks.** `tsc -p tsconfig.app.json --noEmit` exit 0; `tsc -p tsconfig.node.json
    --noEmit` exit 0; `node_modules/.bin/vitest run`: 11 files, 902 tests passed.
  - **German (criterion 1).** An independent list written by the tester (small words, units with
    "ein" before "und", tens with "dreissig", 100 "hundert") matches `germanNumberWord` alone, with
    `m` and with `f`, every row of `de-reference.tsv`, and `renderLine` with `{a:word.m}` and
    `{a:word.f}`, for 0 to 100. No "ß" in the table or `de.ts`.
  - **Turkish (criterion 2).** An independent list of the four forms after each of the 20 final
    words (sıfır, bir, iki, üç, dört, beş, altı, yedi, sekiz, dokuz, on, yirmi, otuz, kırk, elli,
    altmış, yetmiş, seksen, doksan, yüz) matches `turkishNumberWord`, `turkishNumberWithSuffix`,
    every cell of `tr-reference.tsv` and `renderLine` with `{a:acc}` to `{a:abl}`, for 0 to 100.
    Probe total: 823 checks, 0 failures. No ASCII stand-ins (sifir, dort, alti, kirk, altmis,
    yetmis, yuz) in the table.
  - **Table headers (criterion 3).** Both tables start with "AWAITS ONE NATIVE-SPEAKER CHECK",
    then `# checked by:` and `# checked on:`, both empty.
  - **Placeholders (criterion 4).** `{a:word.m}`/`{a:word.f}` in a Turkish line and `{a:acc}`,
    `{b:abl}` in a German line are `wrong-language`; `{a:gen}`, `{a:word}`, `{a:}`, `{a:ACC}` are
    `unknown-form`; `{b}`, `{b:acc}`, `{__proto__}`, `{constructor:word.m}` are `unknown-name`.
    Every one names the placeholder in the message and in `placeholder`. Values: negative, 2.5, NaN,
    Infinity, 2^53, 1e21, `true`, the string "7" are `not-a-number` in all three forms; 101 and 1000
    with a word or suffix form are `out-of-range`; `{a}` with 12345 and 2^53 - 1 gives the digits.
    The number functions throw a RangeError for -1, 2.5, -0.5, NaN, Infinity and 101.
  - **Parts (criterion 5).** "Ich esse {tr:elma} und {a:word.f} Birne." gives de, tr, de parts with
    "eine"; "{de:Apfel} yedim, {a:acc} aldım." gives de, tr with "7'yi". Unclosed (`{a`,
    `{tr:elma`), nested (`{tr:x {a} y}`, `{{a}}`), unmatched (`a}`), empty part (`{tr:}`,
    `{de:   }`) and same-language part are errors with position.
  - **Pure (criterion 6).** The only imports under `src/engine/numbers/` and `src/engine/line/` are
    local files and the type-only `Lang`; no React, browser or Node API. A unit test exists for each
    case (the four test files).
  - **Reviewer notes, reproduced.** (c) `renderLine("{a:word.m} Apfel liegt da.", "de", { a: 1 })`
    gives "ein Apfel liegt da.", lower case. (d) `turkishSuffixAfter` on "saat" gives saatı, saata,
    saatta, saattan (right: saati, saate, saatte, saatten); it also misses consonant softening and
    front-vowel loanwords: "kitap" gives kitapı, "harf" harfı, "gol" golu; an upper-case "İKİ" is
    refused as having no vowel. Right for every number word, so not a criterion failure. (e) `{a}`
    with the symbol "plus" is `not-a-number`, as choice (5) says.
  - **Minor.** A value above the safe integer range is reported as "not a whole number 0 or above",
    not as too large.
  - **Branch point.** `main` has moved to 4f1bf95 (task 0004) since this branch was cut at 618ba4e,
    so `git diff main` also lists task 0004's files as deletions; `git diff 618ba4e` shows only this
    task file. Task 0004 only adds to `schema.md` and `src/schemas/story.ts` (`Lang` unchanged), but
    the suite has not been run on 0004 and 0005 together. Task 0004 allows set entries that are lists
    of whole numbers, which `PlaceholderValues` does not type; task 0009 meets that.
  - **Needs a person.** The native-speaker check of both tables (ADR-0022), then the `checked by:`
    and `checked on:` lines; the owner's choices (1) to (9) and the C6/C7 tensions above.
- 2026-12-06 owner: approved at gate 3; merged. Follow-ups: C6 allows an apostrophe after digits; C7 waits for card replay (plan 0004); line-start capital check to task 0012; list values and an internal-only turkishSuffixAfter to task 0009; German case forms beyond the nominative to a later plan. Both tables still await the native-speaker check
