# 0011: One story engine, four story types, content in data files

| | |
|---|---|
| **Status** | proposed |
| **Date** | 2026-12-03 |
| **Deciders** | Proposed by Claude, from the three agents' proposals (spec v0.3); awaiting project owner |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

**Update 2026-12-04:** proposed ADR-0021 changes what authors edit: one side-by-side German and
Turkish source file per module, compiled into the structure and language files this record
describes. The engine side of this decision is unchanged.

## Context and problem statement

The agents proposed 144 scenarios in 22 modules across math, thinking, science and language. They
share a shape but differ in detail: Module 1 decides "same or different", later math modules
choose between numbers, science predicts and experiments, the thinking modules find rules, and
every module ends with "your turn". Text exists in two languages. The parent should be able to add
stories without programming.

## Decision drivers

- 144 scenarios must not mean 144 pieces of code
- New stories added without code changes
- Two languages with the same structure
- "Your turn" responses without AI (ADR-0002)

## Options considered

### Option A: Each story coded by hand

- **Strongest argument for:** total freedom per story; quickest for the first one.
- **Cost:** code grows with every story.
- **Against:** 144 scenarios become unmaintainable; text and code are tangled; the parent cannot add stories.

### Option B: One engine, story types, data files

Four story types: `compare`, `predict-try-explain`, `pattern`, `your-turn`. The Decide step is a
general choice (2 or 3 options, one correct), with "same or different" as one case. Each module has
one structure file plus one text file per language, keyed by story and line id. "Your turn"
responses use rule matching on tags in the data.

- **Strongest argument for:** adding a story is editing data; both languages share one structure.
- **Cost:** designing the engine and data format before the first story is visible.
- **Against:** a story that does not fit a type needs an engine change.

## Decision

Proposed: we use Option B, because the number of scenarios makes hand-coding unmaintainable and
because adding a story should not need a developer.

## Consequences

**Positive**
- New stories without code changes
- Both languages stay structurally in step
- The engine can be tested once for all stories

**Negative**
- Slower to the first visible story
- Locked into four story types until the engine is extended
- KI-tty's "your turn" reactions are limited to what tags can express

**Neutral**
- The content catalogue (`docs/catalogue.md`) is the source for the data files

## Revisit when

Three stories in a row cannot be expressed with the existing types, or the data format becomes
harder to edit than code.

## Links

- ADR-0002, ADR-0007, ADR-0012, ADR-0021
- `docs/SPEC.md`, section 11
