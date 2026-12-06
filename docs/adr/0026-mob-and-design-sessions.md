# 0026: Design sessions before screen work, and live sessions at the plan and merge gates

| | |
|---|---|
| **Status** | accepted |
| **Date** | 2026-12-06 |
| **Deciders** | Project owner (asked for mob sessions and made design sessions mandatory because the interface matters); session format chosen by the main session under the owner's "take the recommended way until v1" instruction |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none (adds to ADR-0017 and ADR-0025; their gates stay) |

## Context and problem statement

AWS's AI-Driven Development Lifecycle (AI-DLC) has the people who decide work with the AI in one
live sitting ("mob elaboration" while the work is being shaped, "mob construction" while it is
built), instead of answering one question at a time. KI-tty's pipeline (ADR-0017) asks the owner
at gates, one decision per message, and the coder builds a screen from written criteria alone.

For logic that works: the tests say whether it is right. For the interface it does not. Whether a
bubble, a card or KI-tty's face works for an 8-year-old is seen, not read, and ADR-0005 gives the
child the choice of KI-tty's design. Tasks 0015 to 0020 build the first real screens, so the
look has to be settled before they are coded, not discovered at the sprint review.

## Decision drivers

- What she sees is decided by people looking at it, before code is written against it
- The child's choices stay hers (ADR-0005), in short sittings (co-design guide)
- One sitting replaces many single questions where that saves the owner time
- No session that does not change the work

## Options considered

### Option A: No sessions

The coder builds screens from criteria and ADR-0018; the owner sees them at gate 3 and the child
at the sprint review.

- **Strongest argument for:** no extra sittings.
- **Against:** a screen she does not like is found after it is built and merged, and fixing it
  costs a task; the child's choice of KI-tty's look has no moment.

### Option B: A design session before every screen task

- **Strongest argument for:** every screen is settled right before it is built.
- **Cost:** six sessions in sprint 01 alone, most of them on details of one shared look.
- **Against:** the shell, KI-tty, the card and the cards are one picture; deciding them apart
  gives a screen that does not hang together.

### Option C: Grouped design sessions, plus live sittings at gate 1 and gate 3

- **Design session**, mandatory: before the first task of a group of screen tasks, the owner and
  the main session settle that group's look in one sitting. The main session brings two or three
  variants built in `prototype/` from the tasks' criteria, ADR-0018 and the SPEC; the owner picks
  and adjusts on screen; the child joins for the choices that are hers, for at most fifteen
  minutes (`docs/guides/co-design-with-children.md`). The result goes into the affected tasks'
  acceptance criteria, which the owner approves, and a record in the sprint file.
- **Mob elaboration** at gate 1: the planner's decisions needed are answered in one live sitting,
  with the main session drafting each answer on the spot.
- **Live look** at gate 3 for a screen task: the owner and the main session run the app
  (`npm run dev`) together before the merge; what they find goes to the coder as one fix round.

- **Strongest argument for:** the look is decided once per group, by people looking at it, and
  the child decides what is hers.
- **Cost:** two design sessions in sprint 01, one longer gate 1 per plan, a few minutes at each
  screen task's gate 3.
- **Against:** a session needs the owner present for longer than a gate answer.

## Decision

We use Option C, because the interface is judged by looking, and grouping keeps one picture per
sitting. A task that changes what she sees on screen has a `## Design session` section naming its
session; the coder does not start it until the sprint file records that session as held and the
owner has approved the criteria it changed. Sprint 01 has two: D1 (screen frame, KI-tty, bubble,
card, selectable cards, "Nochmal hören"; before task 0015) and D2 (task screen and swap cards;
before task 0019). Mob elaboration starts with plan 0002; until v1 the main session takes the
recommended option at gate 1, as the owner asked. "Bolts" in place of sprints are not adopted.

## Consequences

**Positive**
- Screens are built to a look the owner chose and the child had a say in
- Fewer fix rounds on screen tasks, because the criteria carry the look
- Gate 1 takes one sitting instead of a string of questions

**Negative**
- Screen tasks wait for a session, so the owner's time can block the pipeline
- `prototype/` grows variants that are thrown away
- The child's sittings add to the playtest at each sprint review

**Neutral**
- Logic tasks are unchanged
- The variants stay in `prototype/`; the real app never imports from it (task 0016)

## Revisit when

After sprint 02, or when a screen task needs a second fix round over its look despite a session.

## Links

- ADR-0005, ADR-0017, ADR-0018, ADR-0025
- `docs/guides/co-design-with-children.md`, `docs/sprints/`, `docs/tasks/README.md`,
  `.claude/commands/ki-tty-build.md`
- AWS, "AI-Driven Development Life Cycle" (AI-DLC), introduced on the AWS DevOps blog in 2025 (link not yet checked)
