# 0017: Five-agent pipeline with local task files and approval gates

| | |
|---|---|
| **Status** | accepted |
| **Date** | 2026-12-03 |
| **Deciders** | Project owner (parent) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

KI-tty is built with AI agents (ADR-0001). The project owner wants separate agents to plan,
split, code, review and test, in the spirit of the AI-DLC workflow: agents do the work, a person
owns each outcome, and no agent checks its own work. The repository is local, with no GitHub
remote. Three choices shape the pipeline: where tasks live, which model each agent uses, and how
the agents are started.

## Decision drivers

- No agent reviews or tests its own work
- A person approves the plan, the tasks and every merge
- Works without a GitHub repository
- Accuracy over token cost for a child-facing app

## Options considered

### Option A: GitHub issues and pull requests

Tasks as issues, code as pull requests, reviews as comments, as in a GitHub-native AI-DLC setup
pipeline.

- **Strongest argument for:** a proven pattern with a full history in issues and PRs.
- **Cost:** a new GitHub repository and tooling; outward-facing actions for every step.
- **Against:** more setup than a one-person project needs today.

### Option B: Local task files, five agents, a pipeline command

Plans in `docs/plans/`, tasks in `docs/tasks/`, a local branch per task. Five project agents
(`ki-tty-planner`, `ki-tty-splitter`, `ki-tty-coder`, `ki-tty-reviewer`, `ki-tty-tester`), all on
the session model. A `/ki-tty-build` command runs them in order and stops for approval after the
plan, after the split, and before each merge.

- **Strongest argument for:** everything stays in the repository and works offline, with the same separation of roles.
- **Cost:** highest token cost per task, since every agent runs on the session model.
- **Against:** no web view of the history; moving to GitHub later means converting task files to issues.

### Option C: Agents only, started by hand

- **Strongest argument for:** the most flexible.
- **Cost:** none extra.
- **Against:** the order and the gates depend on remembering them.

## Decision

We use Option B. The project owner chose local task files, the session model for all agents, and
agents plus a pipeline command on 2026-12-03. Agent permissions follow their roles: the planner and
splitter write only plans and tasks; the coder writes code but never commits; the reviewer is
read-only; the tester writes only tests. Commits happen only at the merge gate after the owner
approves, with no AI attribution, and nothing is pushed.

## Consequences

**Positive**
- Clear roles, with no agent checking its own work
- Three human gates: plan, tasks, merge
- Works offline, with no external accounts

**Negative**
- Every agent runs on the session model, so each task costs more tokens
- Role limits on the reviewer and tester partly rely on their instructions (the tester's Write
  tool could technically write outside `tests/`)
- No web history; a later move to GitHub needs a conversion

**Neutral**
- Plans and tasks become part of the knowledge base

## Revisit when

A second developer joins, the repository moves to GitHub, or token cost per task becomes a
problem. Then reconsider GitHub issues (Option A) or a cheaper model for the tester.

## Links

- ADR-0001, ADR-0015
- `CLAUDE.md`, `.claude/agents/`, `.claude/commands/ki-tty-build.md`, `docs/tasks/README.md`
