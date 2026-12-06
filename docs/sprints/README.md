# Sprints

One sprint is one approved plan (ADR-0025). One file per sprint: `sprint-NN.md`.

```markdown
# Sprint NN: <sprint goal>

| | |
|---|---|
| **Plan** | docs/plans/NNNN-<plan>.md |
| **Sprint goal** | What she can do at the end that she cannot do today |
| **Status** | running / in review / closed |

## Stories
| Task | Story |
|---|---|
| [NNNN](../tasks/NNNN-....md) | As ..., I want ..., so that ... |

## Design sessions
One per group of screen tasks, held before the group's first task (ADR-0026).

| Session | Covers tasks | Before | Held (date, who) | Decided, and the criteria it changed |
|---|---|---|---|---|
| D1 | NNNN, NNNN | NNNN | | |

## Sprint review (playtest with the child)
Date, what she played, what she said and did, what the parent noticed. Protocol:
`docs/guides/co-design-with-children.md`.

## Retro
| What happened | Lesson | Where it went (file) | Owner approved |
|---|---|---|---|
```

Task status lives in the task files only; the sprint file links to them.
