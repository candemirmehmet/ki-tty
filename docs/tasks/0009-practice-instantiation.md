---
id: 0009
title: Practice instantiation and recent-draw avoidance
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0004, 0005, 0007, 0008]
branch: task/0009-practice-instantiation
---

## Story
As the child, I want a practice item to play like a story task, with numbers I have not just seen, so that repeating feels new.

## Goal
Turn a practice entry, a band and a seed into a complete task that the runner plays exactly like a
scenario, and keep the next item's numbers different from the last few. Rough cut item 8, part 2.

## Acceptance criteria
- [ ] `instantiate(entry, band, seed)` in `src/practice/` returns a task that passes the schema plus its drawn values: draw and derived values (task 0004), card lines kept as templates with placeholders and filled in per language on screen by `renderLine` of task 0005 from the values passed to the runner as `start(task, { seed, values })` (owner, gate 3 of task 0007), checker parameters, expected slips with their reactions, the claim when there is one, why options and hints, all from the draw. The item records generator id, band and seed.
- [ ] A draw where a slip's answer equals the answer or another slip's answer is rejected and counts toward the rejection cap of task 0004.
- [ ] The same entry, band and seed give a deep-equal task in a fresh Node process (plan criterion).
- [ ] Recent draws: a store keeps the parameter values of the last N items per generator (N a named constant), with a memory and a localStorage implementation behind one interface. `nextItem(entry, band, seedSource, store)` skips seeds whose values equal any of the last N. It stores no counts and nothing of it reaches the UI view.
- [ ] With a fixed seed source, ten items in a row from a fixture generator never repeat the previous item's numbers (pure-level test; the component test is in task 0020).
- [ ] Two fixture generators in `content/fixtures/practice/`: one written in YAML only, and one that uses a named generator, `src/practice/generators/fixture-pairs.ts`, added to the registry with one line.
- [ ] `draw` of task 0004 gains a hook for an extra rejection test, so slip collisions count toward the same cap and appear in its rejection list (owner, gate 3 of task 0004).
- [ ] A named generator output called `__proto__`, `constructor` or `prototype` is a `generator-output` error, and `params` is built so no output name can change its prototype; tests pin a constraint that rejected nothing listed with 0, and the band in the `derived-not-whole` message (owner, gate 3 of task 0004).
- [ ] Placeholder values accept the list values of verified sets where a card shows them, and `turkishSuffixAfter` is no longer exported from `src/engine/numbers/` (it is right only for number words) (owner, gate 3 of task 0005).
- [ ] Three items of each fixture generator play through the runner of task 0007 to `done`, reaching the right, a slip and the gentle reaction; the runner receives an item through the same function as a scenario.

## Spec and ADR references
- `docs/content/schema.md` section 4; SPEC section 11; ADR-0011, ADR-0022
- Plan 0001 sections 3.4 and 3.6

## Test plan
- Write first: `tests/unit/instantiate.test.ts`, `tests/unit/instantiate-fresh-process.test.ts`, `tests/unit/recent-draws.test.ts`, `tests/unit/practice-through-runner.test.ts`.
- Commands: `npm test -- tests/unit/instantiate.test.ts tests/unit/instantiate-fresh-process.test.ts tests/unit/recent-draws.test.ts tests/unit/practice-through-runner.test.ts`, `npm run typecheck`.

## Review gates remaining for a person
- None: fixture text only, never shipped to her.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
