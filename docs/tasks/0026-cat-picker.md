---
id: 0026
title: She picks her KI-tty in the app
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0015, 0016]
branch: task/0026-cat-picker
---

## Story
As the child, I want to choose which KI-tty is mine, and change my mind later, so that the cat feels like mine.

## Goal
The owner decided on 2026-12-06 that she picks her cat in the app instead of in the D1 session (ADR-0005: KI-tty's look is her choice). The three cats of D1 (peach, calico, lavender) are drawn by task 0016; this task adds the picker and remembers her choice.

## Design session
Covered by D1 (the three cats and their moods) and the frame of task 0025; the picker screen itself uses the D1 frame and card picks. The owner sees it live at gate 3 (ADR-0026).

## Acceptance criteria
- [ ] On first start, before any task, a picker shows the three cats side by side, each animated in its happy mood (fades only in calm mode); she picks one by click, Tab plus Enter or Space, and arrow keys move between them; every target is at least 48 by 48 px (component tests).
- [ ] The choice is kept in `localStorage` under `ki-tty.cat` (`peach`, `calico` or `lavender`); a read accepts only those values, and a refused or missing read shows the picker again (unit tests, same pattern as task 0015's storage).
- [ ] Her cat is used by every KI-tty on every screen, through one context (component test).
- [ ] Behind the settings button (gear) a "change my cat" entry opens the same picker; the current cat is marked as selected (component test).
- [ ] The picker has no "right" choice, no recommendation, no timer, score or count, and no default highlighted before she picks (ADR-0007).
- [ ] All picker text comes from the ui module lines of task 0014, drafts until the owner approves them; nothing is written in `src/ui/` as a literal (the no-literals test of task 0015).

## Spec and ADR references
- ADR-0005, ADR-0007, ADR-0010, ADR-0018, ADR-0026; tasks 0015, 0016, 0025

## Test plan
- Write first: component tests for the picker, storage unit tests; `npm run typecheck`.

## Review gates remaining for a person
- The owner approves the picker's lines (task 0014) and sees it live at gate 3.

## Log
- 2026-12-06 main session: written from the owner's decision "allow user to select cat".
