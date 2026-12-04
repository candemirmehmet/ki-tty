# 0013: Curriculum of four subjects, with a small version 1

| | |
|---|---|
| **Status** | proposed |
| **Date** | 2026-12-03 |
| **Deciders** | Proposed by Claude from three agents' proposals; v1 scope awaits project owner |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

The project owner wants math, science, German and Turkish. Three agents proposed 22 modules with
144 scenarios: math 66 (8 modules), thinking 10 (2), science 32 (6), language 36 (6). Every story
must be reviewed in two languages before release (ADR-0015). One parent cannot review all of that
before the child sees anything, and the first real test with the child will change what comes next.

## Decision drivers

- Get something in front of the child early and learn from it
- Review load on one parent
- Keep the full curriculum as a roadmap

## Options considered

### Option A: Module 1 only (15 stories)

- **Strongest argument for:** smallest review load; fastest test with the child.
- **Cost:** 15 stories through all review gates.
- **Against:** only one kind of story (`compare`) is tested.

### Option B: Module 1 plus T1 Muster-Detektiv (about 21 stories)

- **Strongest argument for:** tests a second story type (`pattern`) with little extra work; adds variety.
- **Cost:** about 6 more stories and the `pattern` type in the engine.
- **Against:** delays the first test somewhat.

### Option C: All 144 scenarios

- **Strongest argument for:** complete from day one.
- **Cost:** months of writing and review.
- **Against:** the child sees nothing for months, and the content is not shaped by how she actually uses it.

## Decision

Proposed: we keep all four subjects as the roadmap and ship a small version 1. Later modules are
ordered with the child after she has tried version 1.

**Update 2026-12-04 (owner decision):** neither A nor B. Version 1 is **three threads**, each climbing
one idea from Weg to Gipfel in several ways of learning: math M1, one thinking or data thread (D1
recommended) and one language thread (L1 recommended), about 15 to 18 tasks (spec v0.4 section 10,
`docs/content/v1-threads.md`). The reason: the far-ahead child needs steeper content than M1's 15
single-level stories, and three threads test the whole engine with a small review load. D1 and L1
were confirmed the same day.

## Consequences

**Positive**
- Early feedback from the real user
- Manageable review load

**Negative**
- Most of the catalogue waits; parts may never ship if she prefers other topics
- The curriculum fit (Lehrplan 21) is unverified until her teacher confirms class level and textbook

**Neutral**
- The catalogue stays in `docs/archive/proposals/` until each module is chosen

## Revisit when

After 2 to 3 weeks of use of version 1, or when her teacher confirms her class level and textbook.

## Links

- ADR-0011, ADR-0015
- `docs/SPEC.md`, sections 7 and 16
- `docs/archive/proposals/math-modules.md`, `docs/archive/proposals/science-and-thinking.md`, `docs/archive/proposals/language-modules.md`
