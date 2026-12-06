---
id: 0005
title: Number words, Turkish suffixes, placeholders and language parts
status: todo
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
