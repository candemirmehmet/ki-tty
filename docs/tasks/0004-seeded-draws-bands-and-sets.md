---
id: 0004
title: Seeded draws, bands, verified sets and named generators
status: done
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0002, 0003]
branch: task/0004-seeded-draws-bands-and-sets
---

## Story
As the child, I want each practice round to bring new numbers that fit my level, so that practice never goes stale; as the parent, I want any round replayable from its seed.

## Goal
`src/practice/`: one seeded random source, parameter draws from a level band, constraints with a
rejection cap, derived values, named verified sets that are re-verified on load, and the
named-generator registry. Rough cut item 3, part 2.

## Acceptance criteria
- [ ] One deterministic random source: a named, documented algorithm (name and reference in a code comment), seeded with a 32-bit integer. A test pins its first ten outputs for seed 1.
- [ ] `draw(entry, band, seed)` returns parameter values and derived values. The same entry, band and seed give the same values, also in a fresh Node process (the test runs `node` on a small script and compares).
- [ ] A property test over 1,000 seeds per band of a fixture generator: every whole number lies in the band's range, every `oneOf` value is from its list, and every constraint holds.
- [ ] Rejection sampling stops after a cap (a named constant) and throws an error naming the generator id, the band and the constraint that rejected most draws. A fixture whose constraints cannot be met (for example `a > 20` with a band of 2 to 12) hits it and does not loop.
- [ ] Verified sets: a set file in `content/sets/` names its verifier; verifiers are registered by name in one list; loading a set re-runs the verifier on every entry and fails naming the set and its first wrong entry. A toy verifier registered only in tests, one good fixture set and one with a single wrong entry prove it (the Mach 24 solver is plan 0005).
- [ ] Named generators: `src/practice/generators/index.ts` holds one list. A practice entry with `generator: <name>` gets its parameters from that function, given the random source and the band. An unknown name is an error naming the entry.
- [ ] Nothing under `src/practice/` imports from `src/ui/`, and nothing under `src/engine/` imports from `src/practice/generators/` (search test).

## Spec and ADR references
- `docs/content/schema.md` section 4; SPEC section 11; ADR-0022
- Plan 0001 section 3.4

## Test plan
- Write first: `tests/unit/random.test.ts`, `tests/unit/draw.test.ts`, `tests/property/draw-bands.test.ts`, `tests/unit/verified-sets.test.ts`, `tests/unit/generator-registry.test.ts`, `tests/unit/draw-fresh-process.test.ts`.
- Fixtures: `content/fixtures/practice/` (a good generator, one with unmeetable constraints), `content/fixtures/sets/` (a good and a broken set).
- Commands: `npm test -- tests/unit tests/property`, `npm run typecheck`.

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
- 2026-12-06 coder: added `src/practice/` (`random.ts` Mulberry32, `draw.ts` with `MAX_DRAW_ATTEMPTS = 10_000`, `sets.ts`, `error.ts`, `types.ts`, `index.ts`), the one lists `src/practice/generators/index.ts` and `src/practice/verifiers/index.ts` (both empty; test-only toy generator and verifier live in `tests/helpers/practice-fixtures.ts`), and `SetEntry` and `SetFile` in `src/schemas/story.ts`. Fixtures are JSON (no YAML parser yet; task 0008 adds it): `content/fixtures/practice/draw-good.json`, `draw-unmeetable.json`, `content/fixtures/sets/toy-good.json`, `toy-broken.json`. Tests written first and seen failing: the six files of the test plan, the import-boundary search in `generator-registry.test.ts`, fresh-process helper `tests/helpers/draw-in-fresh-process.ts`. `npm test -- tests/unit tests/property`: 12 files, 270 tests passed. `npm test`: 13 files, 271 passed. `npm run typecheck`: clean. No child-facing text.
- 2026-12-06 reviewer: **PASS**. Status set to `testing`. All seven acceptance criteria are met; no
  hard-rule violation; no correctness bug against the contract. Scope is the listed files plus
  `SetEntry` and `SetFile` in `src/schemas/story.ts`; `package.json` unchanged.
  - **Commands.** `tsc -p tsconfig.app.json` and `tsc -p tsconfig.node.json` exit 0 (both noEmit);
    `vitest run` 13 files, 271 tests passed. Probe (scratchpad, not in the repo): `createRandom`
    equals the published Mulberry32 for 200,000 steps at seeds 0, 1, 12345, 2^31 - 1 and 2^32 - 1;
    `draw-good` accepts 50 to 59 percent of draws per band; the unmeetable fixture hits the cap in
    about 20 ms.
  - **Non-blocking notes for the owner and later tasks.** (a) A derived value can be a fraction as
    a float (`derive: { q: "a / b" }` gives 0.7142857142857143 for 5 and 7); decide whether draw
    refuses non-whole derived values. (b) A word from a set or a named generator cannot be compared
    with a literal (`shape == circle` is `unknown-name`), because symbols come only from `oneOf`.
    (c) Generator output names are not checked against `ParamName` (`de`, `tr`, `a-b` pass). (d) A
    set may mix numbers, words and lists. (e) The rejection-cap message names only the worst
    constraint; with `a < 5` and `a > 20` it names `a < 5`. (f) Task 0009 must count slip
    collisions toward this cap, and `draw` has no hook for an extra rejection test yet. (g) The
    fresh-process test requires empty stderr and has no `spawnSync` timeout: an inherited
    `NODE_OPTIONS=--inspect` ("Debugger attached.") or a new runtime warning fails it, and a hang
    would block the worker; gating on `status` with stderr in the message plus a timeout is sturdier.
    Only Node 26 was available, so Node 22 and 24 were not run.
- 2026-12-06 tester: **PASS**. Status set to `awaiting-approval`. All seven acceptance criteria
  hold; no repo file written except this Log and the status. Probes ran from the scratchpad only.
  - **Checks.** `tsc -p tsconfig.app.json --noEmit` and `tsc -p tsconfig.node.json --noEmit` exit 0;
    `vitest run` 13 files, 271 passed; `vitest run tests/unit tests/property` 12 files, 270 passed.
  - **Criteria.** (1) An independent Mulberry32 from the published reference gives the pinned ten
    outputs for seed 1 and equals `createRandom` for 100,000 steps at seeds 0, 1, 7, 123456789, 2^31,
    2^32 - 1; test `random.test.ts > pins the first ten outputs for seed 1`. (2) `draw-fresh-process.test.ts`
    passes; two separate `node tests/helpers/draw-in-fresh-process.ts draw-good steep 0 7 4294967295`
    runs print identical JSON. (3) `draw-bands.test.ts` passes; an independent re-check over 1,000 seeds
    per band finds 0 violations and every op and every whole number of each range drawn. (4)
    `MAX_DRAW_ATTEMPTS = 10000`; `draw-unmeetable` throws `rejection-cap` naming
    `fixture.draw-unmeetable`, `warmup` and `a > 20` (9,032 of 10,000) in 16 ms. (5) `verified-sets.test.ts`
    passes; `toy-broken` fails with set `toy-broken`, index 2, entry `[3,6]`; the verifier runs once per
    entry; a verifier that returns `1` or throws counts as wrong. (6) `generator-registry.test.ts` passes;
    the generator gets the band's ranges and the draw's own random source; an unknown name, and
    `__proto__` or `constructor`, give `unknown-generator` naming the entry. (7) The import-boundary tests
    pass and an independent grep finds no import of `src/ui/` in `src/practice/` and none of
    `src/practice/` in `src/engine/`. No `ß`, em or en dash, timer or score word, or network call in the
    task's files.
  - **Reviewer notes reproduced (none blocks a criterion).** (a) `derive: { q: "a / b" }` gives 2.5 for
    10 and 4; 169 of 200 seeds give a non-whole value. (b) `shape == circle` with `shape` from a named
    generator or from a set of words is `expression` / `Unknown name "circle"`, in constraints and in
    derive. (c) A generator returning `de`, `tr`, `a-b`, `1x` and the empty name is accepted.
    (d) `loadSet` and `SetFile` accept `[1, "two", [3, 4]]`. (e) With `a < 5` and `a > 20` the cap names
    only `a < 5` (7,175 rejections). (g) With `NODE_OPTIONS` requiring a script that writes one line to
    stderr in the child, all three fresh-process tests fail on `expect(run.stderr).toBe("")`; with one that
    keeps the child alive 8 s, each test blocks 8.1 s and only then reports a 5,000 ms timeout, so a real
    hang blocks the worker. `--inspect-publish-uid=stderr` alone prints nothing and the tests pass.
  - **Also seen.** The boundary search reads static imports only; `await import("../ui/x.ts")` is not
    matched (none exists today). `content/sets/` does not exist yet; sets are proven with
    `content/fixtures/sets/`, as the test plan says. Only Node 26.14.0 was run.
- 2026-12-06 coder (fix round approved by the owner): (1) a derived value that is not a whole number is a `PracticeError` (`derived-not-whole`) naming entry, derived name, value and seed; fixture `content/fixtures/practice/draw-fraction.json` (`q: a / b` = 2.5). (2) `SetFile` in `src/schemas/story.ts`: entries all whole numbers or all non-empty lists of whole numbers; words and mixes refused (`tests/unit/schema.test.ts`, `tests/unit/verified-sets.test.ts`). (3) generator output names checked with `ParamName`: `de`, `tr`, `a-b`, `1x` and the empty name are errors naming the generator and the name. (4) the cap error lists every constraint's rejection count, worst first (`PracticeError.rejections` and the message). (5) fresh-process test: `expect(run.status, run.stderr).toBe(0)` and `timeout: 30_000`. (6) one sentence at `MAX_DRAW_ATTEMPTS` on why 10,000. (7) sets and fixtures stay JSON. New tests written first and seen failing (13 failed). `npm run typecheck`: clean. `npm test -- tests/unit tests/property`: 294 passed. `npm test`: 295 passed.
- 2026-12-06 reviewer (after the fix round): **PASS**. Status set to `testing`. All seven acceptance
  criteria still hold and the seven owner decisions are in place and tested; no hard-rule violation; no
  correctness bug. Scope: the fix round touched only the task's files; `package.json` unchanged.
  - **Commands.** `tsc -p tsconfig.app.json --noEmit` and `tsc -p tsconfig.node.json --noEmit` exit 0;
    `vitest run` 13 files, 295 passed; `vitest run tests/unit tests/property` 294 passed.
  - **Decisions.** (1) `derivedValue` in `draw.ts` throws `derived-not-whole`; the message names entry,
    band, seed, name and value (probe: `2.5`, `-2.5`; `a / b * b` and `whole(a / b)` pass). The float
    check is sound: a non-whole safe rational never rounds to a whole double. (2) `SetFile` takes all
    whole numbers or all non-empty lists of them; words, mixes, `[[]]`, `true`, fractions and 2^53 are
    `set-file`. (3) `de`, `tr`, `a-b`, `1x`, the empty name, `" a"` and `"a\n"` are `generator-output`
    naming the generator and the name; values unchanged (a word and a list still pass). (4) The cap
    message and `rejections` list every count, worst first, zeros included (probe: `"a > 20" 10000,
    "a != b" 0`). (5) `expect(run.status, run.stderr).toBe(0)` and `timeout: 30_000`; a preload that
    writes to stderr now passes, and a child that exits 3 fails with its stderr as the message.
    (6) The comment's arithmetic is right (0.999^10000 is about 4.5e-5). (7) Sets and fixtures are JSON.
  - **Non-blocking notes.** (a) `draw.test.ts` line 98, "lists a constraint that rejected nothing with
    0", asserts only the order, and neither constraint there rejects 0; the zero case works (probe) but
    no test pins it. (b) The `derived-not-whole` test does not assert the band. (c) A generator output
    named `__proto__` passes `ParamName` and is dropped silently from `params`. (d) Decisions 1 and 2
    live only in code comments and this Log; `docs/content/schema.md` section 4 does not say that a
    derived value is whole or that a set holds one kind; the owner may want them there for task 0008.
    Only Node 26.14.0 was run.
- 2026-12-06 tester (after the fix round): **PASS**. Status set to `awaiting-approval`. All seven
  acceptance criteria hold and owner decisions 1 to 5 hold, each by a probe of my own (scratchpad, not
  in the repo); no repo file written except this Log and the status.
  - **Checks.** `tsc -p tsconfig.app.json --noEmit` and `tsc -p tsconfig.node.json --noEmit` exit 0;
    `vitest run` 13 files, 295 passed; `vitest run tests/unit tests/property` 12 files, 294 passed.
  - **Criteria.** (1) An independent Mulberry32 gives the pinned ten outputs for seed 1 and equals
    `createRandom` for 100,000 steps at seeds 0, 1, 2, 99, 2^31 - 1, 2^31, 2^32 - 1 (0 mismatches).
    (2) The repo helper, run twice in fresh `node` processes per band over six seeds, prints identical
    JSON equal to the in-process draws. (3) Plain-JS re-check (not the repo evaluator) over 1,000 seeds
    per band: 0 range, `oneOf` or constraint violations, every whole number of every range and all four
    ops drawn, derived values right. (4) `MAX_DRAW_ATTEMPTS = 10000`; `draw-unmeetable` throws
    `rejection-cap` naming `fixture.draw-unmeetable`, `warmup`, `a > 20` in 17 ms. (5) `toy-good` loads
    with 5 verifier calls; `toy-broken` fails with set `toy-broken`, index 2, entry `[3,6]`. (6) An unknown
    name, `__proto__`, `constructor` and `hasOwnProperty` give `unknown-generator` naming the entry; the
    generator gets the band's ranges and the random source; same seed, same draw. (7) grep for static,
    dynamic and `require` imports finds no `src/ui/` import in `src/practice/` and no `src/practice/`
    import in `src/engine/`. No `ß`, em or en dash, timer or score word, or network call in the task's
    files.
  - **Decisions.** (1) `q: a / b` is `derived-not-whole`: "fixture.draw-fraction, band warmup, seed 4242:
    the derived value q is 2.5, not a whole number"; `-2.5` likewise; `a / b * 3` with 1 and 3 gives 1;
    whole and yes/no values pass. (2) `SetFile` and `loadSet` accept all whole numbers (incl. 2^53 - 1
    and negatives) or all non-empty lists of them; words, a word among numbers, numbers and lists mixed
    either way, a word in a list, nested lists, `[]`, fractions, 2^53, NaN, Infinity, `true`, `null`, an
    object and no entries are `set-file` naming the set. (3) `de`, `tr`, `a-b`, `1x`, the empty name,
    `" a"`, `"a\n"`, `é`, `a.b` are `generator-output` naming the generator and the name; `a_1`, `_x`,
    `A` pass. (4) Three constraints `a < 5`, `b > 30`, `a > 20`: message lists `7287, 2713, 0`, worst first,
    sum 10,000; `rejections` matches; the unmeetable fixture's counts are 9032 + 968. (5) With
    `NODE_OPTIONS=--require` a preload writing one line to stderr (seen in the child, status 0) the three
    fresh-process tests pass; with a preload that hangs only the child, each test fails at 30.0 s with
    `expected null to be +0` (91 s in all), so a hang is bounded.
  - **Notes, none blocks a criterion or decision.** (a) A generator output named `__proto__` passes
    `ParamName` and is not a parameter: a number is dropped silently, and a list value becomes the
    prototype of the `params` object (`Object.getPrototypeOf(params)` is the array). The owner may want
    `__proto__` refused. (b) The test "lists a constraint that rejected nothing with 0" asserts only the
    order and neither constraint there rejects 0 (`a != b` rejects 968); the zero case works by probe but
    no test pins it. (c) The `derived-not-whole` test does not assert the band; the message has it.
    (d) On a timeout the fresh-process failure reads `expected null to be +0` with empty stderr; it does
    not say the child timed out. (e) `content/sets/` does not exist yet; sets are proven with
    `content/fixtures/sets/`, as the test plan says. Only Node 26.14.0 was run.
- 2026-12-06 owner: approved at gate 3 after one fix round (derived values whole or yes/no, one kind per set, generator output names checked, every rejection count listed, sturdier fresh-process test); merged. The `__proto__` output name and two test pins go to task 0009
