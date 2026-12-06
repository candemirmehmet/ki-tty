---
id: 0010
title: Compiler test draws, generator property tests and --show
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0008, 0009]
branch: task/0010-compiler-test-draws-and-show
---

## Story
As the parent, I want the compiler to try every generator many times and show me samples, so that a bad draw is caught before she meets it.

## Goal
Make the compiler test-draw every practice generator and run every check on each item, add the
property test that covers every generator, and add `--show`. Rough cut item 5, part 2.

## Acceptance criteria
- [ ] For every practice entry the compiler instantiates at least 1,000 items per band with fixed seeds (the seed list a named constant) and runs every registered check on each item's German and Turkish text, shown and spoken. A failure names file, entry id, band, seed and check code.
- [ ] A generator whose constraints cannot be met, or a verified set with one wrong entry, makes `npm run content` exit non-zero with a message naming the entry, within a test timeout, instead of looping or passing (plan criterion).
- [ ] `tests/property/generators.test.ts` finds every practice entry in `content/src/` and `content/fixtures/` by glob, draws at least 1,000 items per band, and checks each: every constraint holds and the numbers lie in the band; the named checker returns `right` for the derived answer; the answer equals the one computed by the generator's oracle in `tests/oracles/<generator-id>.ts`; every expected slip differs from the answer and from every other slip; a claim, if present, has the truth value the generator states. A generator without an oracle fails the test. Oracles exist for both fixture generators of task 0009 (plan criterion; the content checks on each item run in the compiler above).
- [ ] `npm run content -- --show <generator> --band <band> --seed <n>` prints that item in German and Turkish (card, spoken lines, answer, slips); running it twice prints the same text. Tested on a fixture generator.
- [ ] Follow-ups of task 0008 (owner, gate 3): a hand-set `KI_TTY_CONTENT_DIR` with a bare `vite build --mode release` cannot ship any release folder other than the one `npm run build:release` just compiled (the coder picks the mechanism, the reviewer probes it); a test proves `buildSite` restores the variable, preset or unset, after a compile failure, a Vite failure and a success; the dev server answers a malformed `/data/%` URL with 404; a failed compile leaves no new empty `build/content/`; `no-remote-hosts.test.ts` removes the temporary folder it made; the comments at `vite.config.ts` line 8 and `tests/compiler/helpers.ts` line 3 describe the fresh-folder design.
- [ ] `tests/unit/one-schema.test.ts`: Zod object schemas and the types Task, Line and Check are defined only in `src/schemas/story.ts`, and both `tools/content/` and `src/engine/` import from it (plan criterion).
- [ ] Follow-ups of task 0009 (owner, gate 3): a `derive` name equal to a parameter name, and `__proto__`, `constructor` or `prototype` as a parameter, derive or generator output name, are errors under one shared rule in the schema and at draw time; every entry in `content/src/` must have the fields `instantiate` needs (no `incomplete-entry` can reach a build); an entry in `content/src/` naming a `fixture-*` generator is an error; the draw-only fixtures of task 0004 move to `content/fixtures/draw/` with module ids equal to their file names, so `content/fixtures/practice/` holds only playable entries and compiles; every test draw renders its card and spoken lines in both languages, so an unknown placeholder fails the build; a band with fewer than `RECENT_DRAWS + 1` distinct draws is a warning; `docs/content/schema.md` section 4 describes the practice entry keys of task 0009 (which are required to instantiate), the CHOICE item shape, the two extra rejections, the new error kinds, `RECENT_DRAWS` and the try limit, and section 4.1 the expressions that see derived values, yes/no included.

## Spec and ADR references
- `docs/content/schema.md` sections 4 and 6; SPEC sections 11 and 16; ADR-0021, ADR-0022
- Plan 0001 sections 3.4 and 3.5 (steps 3, 4 and 7)

## Test plan
- Write first: `tests/property/generators.test.ts`, `tests/compiler/test-draws.test.ts` (with a stub check that fails for some seeds only), `tests/compiler/unmeetable.test.ts`, `tests/compiler/show.test.ts`, `tests/unit/one-schema.test.ts`.
- Commands: `npm test -- tests/property tests/compiler tests/unit/one-schema.test.ts`, `npm run content -- --src content/fixtures/practice --out <tmp> --show fixture-pairs --band warmup --seed 1`, `npm run typecheck`.

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
