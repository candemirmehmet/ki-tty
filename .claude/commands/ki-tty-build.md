---
description: Run the KI-tty agent pipeline (plan, split, code, review, test) for a goal, with approval gates
argument-hint: <goal, e.g. "set up the empty app with language toggle and narration">
---

Run the KI-tty pipeline for this goal: **$ARGUMENTS**

Follow ADR-0017 and `CLAUDE.md`. Use the project agents by name. The project owner approves at
every gate; never treat silence or an agent's report as approval.

## 1. Plan
Launch `ki-tty-planner` with the goal. Show the owner the plan's path, summary, **sprint goal**
and the **decisions needed**.
**Gate 1: stop and ask the owner to approve the plan** (and to answer its decisions). Do not
continue until they approve. Offer to take the decisions in one live sitting (mob elaboration,
ADR-0026), drafting each answer on the spot.

## 2. Split
Launch `ki-tty-splitter` with the approved plan's path. Show the task table with its stories.
**Gate 2: stop and ask the owner to approve the tasks.** On approval, write
`docs/sprints/sprint-NN.md` from the template in `docs/sprints/README.md` (ADR-0025), with the
design sessions the splitter listed.

## 3. For each task, in dependency order
0. **Design session** (only for a task with a `## Design session` section, ADR-0026): if the
   sprint file does not record its session as held, stop and ask the owner to hold it. Prepare
   two or three variants in `prototype/` first. After the session, write the decisions into the
   affected tasks' acceptance criteria and the sprint file; the owner approves the changed
   criteria before any of those tasks is coded.
a. **Code**: launch `ki-tty-coder` with the task path.
   If it stops after 3 failed attempts, show the failure and ask the owner how to proceed.
b. **Review**: launch `ki-tty-reviewer` with the task path. Append its verdict to the task's Log.
   On PASS, set the task status to `testing`.
   On CHANGES, send the findings to `ki-tty-coder` for one fix round, then review again.
   After 2 rounds of CHANGES, stop and show the owner the findings.
c. **Test**: launch `ki-tty-tester` with the task path.
   On FAIL, send the failures to `ki-tty-coder`, then review and test again (at most 2 rounds,
   then stop and ask the owner).
d. **Gate 3, merge**: show the owner the diff summary (`git diff --stat main`), the review
   verdict, the test results, and what still needs a person (for example native-speaker review).
   For a screen task, first look at the running app (`npm run dev`) together with the owner (live
   look, ADR-0026); what you find goes to the coder as one fix round.
   **Only after the owner approves:**
   - commit on the task branch with a plain message describing the change and **no Claude/AI
     attribution of any kind**
   - `git switch main && git merge --no-ff task/...`
   - set the task status to `done`
   Never push.

## 4. Finish the sprint
Summarise: tasks done, tasks blocked, and anything waiting for a person. Then:

a. **Sprint review**: ask the owner to playtest the sprint goal with the child
   (`docs/guides/co-design-with-children.md`) and record what they report in the sprint file.
   Never write a playtest result the owner did not give.
b. **Retro**: from the task Logs (review rounds, test failures, blocks, owner corrections), draft
   the retro table: what happened, the lesson, which instruction file it belongs in.
   **Gate 4: the owner approves each lesson**; then make those edits and set the sprint `closed`.
   Commit them like any change, only after approval.
