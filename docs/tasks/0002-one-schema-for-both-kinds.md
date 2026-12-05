---
id: 0002
title: One schema for scenarios and practice
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0001]
branch: task/0002-one-schema-for-both-kinds
---

## Goal
Write `src/schemas/story.ts` once, with Zod (decision D8): the task shape of `docs/content/schema.md`
section 3 with steps (D6) and widget references, the data shape of all thirteen answer formats of
section 5, the practice generator section of section 4, and review state (D7). The TypeScript types
are inferred from it. Rough cut item 2 (inline language parts move to task 0005, which parses them
together with number placeholders).

## Acceptance criteria
- [ ] `src/schemas/story.ts` exports Zod schemas and inferred types (`z.infer`) for Lang, Level, Channel, Purpose, ToolId, Mood, MetaMoment, Line, ChannelOption, WhyOption, Check, Step, Task, ScenarioEntry, PracticeEntry and Module.
- [ ] `Check` is a union discriminated by `type` covering all thirteen formats of schema.md section 5 (EXPR as in 5.1), so later content validates before its checker exists.
- [ ] A module requires `id` and `review: draft | approved`; every entry requires `kind: scenario | practice` (schema.md section 2).
- [ ] `Line` accepts `de`, `tr`, `sayDe`, `sayTr`, `mood`, `claim`, `audio` and `nativeCheck`, and rejects any other key, so a typo cannot pass silently.
- [ ] A task holds an ordered, non-empty list of `steps`. Each step names its step type (SPEC section 11), its widget (`{ widget, props? }`), its check, its expected slips, `rightReaction` and `gentleReaction`; a `why` step carries a prompt and at least two why options. Level, purpose, tool, production, metaMoment, channels, hints and a practice item's draw sit on the task, shared by all steps.
- [ ] A `scene` step carries no check; a task whose steps are all `scene` (the M1 opener) needs no hints and no reactions.
- [ ] `metaMoment` is one value of the four allowed; a list is rejected (SPEC 16: at most one meta moment per task).
- [ ] `hints` has two or three entries, never four; `channels` has at least one entry.
- [ ] A practice entry requires `id`, `bigIdea`, `widget`, `checker`, `params`, `bands` (with at least `warmup`, each range `[min, max]` with min not above max), `constraints`, `derive`, `card`, `slips` and `hints`. A parameter is `{ int: band.<name> }`, `{ oneOf: [...] }` or `{ set: <name> }`, or the entry names `generator: <name>` instead. Expressions are kept as strings here (parsed by task 0003's parser in the compiler).
- [ ] The parameter names `de` and `tr` are rejected, so `{tr:...}` language parts and `{a:acc}` placeholders cannot collide (task 0005).
- [ ] Unit tests: a valid scenario, a valid practice entry and a valid module parse; one invalid example per rule above fails with the expected field path.
- [ ] `npm run build` runs the type check before `vite build` and fails on a type error (owner, gate 3 of task 0001)

## Spec and ADR references
- `docs/content/schema.md` sections 2, 3, 4 and 5
- SPEC sections 11 and 16; ADR-0011, ADR-0021, ADR-0022
- Plan 0001 section 3.3; decisions D6, D7, D8

## Test plan
- Write first: `tests/unit/schema.test.ts` with the valid examples and one failing example per criterion.
- Commands: `npm test -- tests/unit/schema.test.ts`, `npm run typecheck`.

## Review gates remaining for a person
- None: no child-facing text. The owner reads the schema additions (`gentleReaction`, scene-only tasks, step fields) at the merge gate, since `schema.md` section 3 does not list them yet.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
