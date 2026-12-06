---
id: 0004
title: Seeded draws, bands, verified sets and named generators
status: todo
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
