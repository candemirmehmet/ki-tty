# 0025: Light Scrum on top of the agent pipeline: stories, sprints, review by playtest, retro

| | |
|---|---|
| **Status** | accepted |
| **Date** | 2026-12-06 |
| **Deciders** | Project owner (chose "Light Scrum" over full Scrum and no change) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none (adds to ADR-0017; its pipeline and gates stay as they are) |

## Context and problem statement

The owner asked why the agents do not work like a Scrum team: user stories as in Jira, planned
sprints and ceremonies. ADR-0017's pipeline has plans, tasks and three gates, but a task says what
to build, not who it is for; a plan has no moment where she plays the result; and a lesson learned
during a task (a stale lockfile, a validator that dropped unknown keys) lives only in that task's
Log, so the next agent repeats it.

## Decision drivers

- Every task traceable to something the child, the parent or an author gains
- A playable result at the end of each plan, judged by the child
- Lessons from one plan change how agents work in the next
- No ceremony that costs the owner time without changing the work

## Options considered

### Option A: No change

- **Strongest argument for:** nothing to learn or maintain.
- **Against:** lessons stay buried in task Logs; nothing ties a plan to a moment with the child.

### Option B: Full Scrum

Stand-ups, story points, velocity, a board in Jira.

- **Strongest argument for:** familiar to anyone who has worked in Scrum.
- **Cost:** a ceremony per day and a tool to keep in sync.
- **Against:** agents carry no state between days, so a stand-up has nothing to report; points and
  velocity measure the team, not her learning; a family project does not belong in an employer's Jira.

### Option C: Light Scrum

The parts that change the work, mapped onto ADR-0017:

| Scrum part | Here |
|---|---|
| User story | A one-line **Story** in every task file |
| Sprint | One approved plan; its **sprint goal** says what she can do at the end |
| Sprint planning | Gates 1 and 2 of ADR-0017, unchanged |
| Sprint review | A **playtest with the child** of the sprint goal, logged in the sprint file |
| Retrospective | A short **retro** in the sprint file; each lesson goes into an agent's instructions or `CLAUDE.md` |

- **Strongest argument for:** every Scrum part that changes the work, none that only reports on it.
- **Cost:** one sprint file per plan, one playtest per plan, a retro the owner approves.
- **Against:** some plans end with little she can play.

## Decision

We use Option C. No stand-ups, story points, velocity or Jira. Sprints live in `docs/sprints/`.
The main session drafts the retro from the task Logs; the owner approves each instruction change
before it is made.

## Consequences

**Positive**
- Each task says who it serves, so scope creep is easier to spot at review
- The child judges each plan's result, not only the tests
- Repeated mistakes become rules

**Negative**
- One playtest per plan takes the child's time and the parent's
- Instruction files grow with every retro and need pruning
- Plan 0001 is playable only near its end (tasks 0019 to 0021)

**Neutral**
- Story lines are written by the splitter like the rest of the task, and reviewed at gate 2
- Open decision 7 (playtest as a sixth review gate) stays open; the sprint review is a playtest of
  the plan's result, not of every new kind of feature

## Revisit when

After three sprints, or if a retro finds a ceremony nobody used.

## Links

- ADR-0017, ADR-0015
- `docs/sprints/`, `docs/tasks/README.md`, `.claude/commands/ki-tty-build.md`
- `docs/guides/co-design-with-children.md` (how to run a playtest)
