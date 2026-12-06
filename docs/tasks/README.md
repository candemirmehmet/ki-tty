# Tasks

One file per task: `NNNN-<kebab-title>.md`, written by `ki-tty-splitter` from an approved plan in
`docs/plans/`. Each plan is one sprint, listed in `docs/sprints/` (ADR-0025). Agents update the status and append to the Log; the project owner approves at the
merge gate.

## Statuses

`todo` > `in-progress` (coder) > `in-review` (reviewer) > `testing` (tester) >
`awaiting-approval` (owner) > `done`. Any task can be `blocked`, with the reason in the Log.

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
