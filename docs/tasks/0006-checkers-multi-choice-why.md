---
id: 0006
title: Checkers MULTI and CHOICE and the why step
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0002]
branch: task/0006-checkers-multi-choice-why
---

## Story
As the child, I want my choices and my reason checked fairly, so that I learn from what I actually picked.

## Goal
`src/engine/checkers/`: MULTI and CHOICE, and the choose-why step built on CHOICE, each a pure
function of her answer and the task's parameters, found by name in one registry. Rough cut item 9.

## Acceptance criteria
- [ ] MULTI returns `right` exactly when her selected ids equal the expected set (order and repeats ignored), `slip` with the slip's index when her set equals an expected slip's answer, and `gentle` otherwise. The result type has no "wrong" member.
- [ ] CHOICE does the same for one correct id.
- [ ] The why step uses CHOICE over the why options and returns the chosen option's reaction. The view of the options handed to the UI has no `correct` field, so the correct mark is never exposed before she commits.
- [ ] A registry maps checker names to functions; an unknown name is an error naming it.
- [ ] Checkers import types only from `src/schemas/story.ts`; no React.

## Spec and ADR references
- `docs/content/schema.md` section 5; SPEC sections 5 and 11; ADR-0007, ADR-0011
- Plan 0001 section 3.6

## Test plan
- Write first: `tests/unit/checkers.test.ts` with right, slip and gentle cases for MULTI and CHOICE, the why step, and the registry error.
- Commands: `npm test -- tests/unit/checkers.test.ts`, `npm run typecheck`.

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
