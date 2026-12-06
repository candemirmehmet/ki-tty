# Tasks

One file per task: `NNNN-<kebab-title>.md`, written by `ki-tty-splitter` from an approved plan in
`docs/plans/`. Each plan is one sprint, listed in `docs/sprints/` (ADR-0025). Agents update the status and append to the Log; the project owner approves at the
merge gate.

## Statuses

`todo` > `in-progress` (coder) > `in-review` (reviewer) > `testing` (tester) >
`awaiting-approval` (owner) > `done`. Any task can be `blocked`, with the reason in the Log.

A task with a `## Design session` section stays `todo` until the sprint file records that session
as held and the owner has approved the criteria it changed (ADR-0026).

## Format

```markdown
---
id: 0001
title: Short title
status: todo
plan: docs/plans/0001-<plan>.md
depends_on: []
branch: task/0001-short-title
---

## Story
As <the child / the parent / an author>, I want <what>, so that <why>. One line.

## Goal
One or two sentences.

## Design session
(Only for a task that changes what she sees on screen.) Session D<n> in docs/sprints/sprint-NN.md.

## Acceptance criteria
- [ ] Testable statement (SPEC section 16 reference if any)

## Spec and ADR references
- SPEC section N, ADR-NNNN

## Test plan
- Tests the coder writes first
- Commands that prove each criterion

## Review gates remaining for a person
- (content tasks) native-speaker review, parent approval, voice test

## Log
- YYYY-MM-DD coder: ...
- YYYY-MM-DD review: PASS / CHANGES ...
- YYYY-MM-DD test: PASS / FAIL ...
- YYYY-MM-DD owner: approved, merged
```
