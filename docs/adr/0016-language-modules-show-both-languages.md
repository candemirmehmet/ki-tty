# 0016: Language modules show both languages at once

| | |
|---|---|
| **Status** | proposed |
| **Date** | 2026-12-03 |
| **Deciders** | Proposed by the language agent (spec v0.3); awaiting project owner (spec section 16, decision 2) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

The spec puts a German/Turkish toggle on every screen: the child sees one language at a time. The
language modules teach by comparing the languages (elma/elmalar against Apfel/Äpfel, compound
words, word order). Comparison needs both on screen.

## Decision drivers

- Comparison is the point of the language modules
- Keep the toggle's meaning simple everywhere else

## Options considered

### Option A: Toggle everywhere, one language at a time

- **Strongest argument for:** one rule for the whole app.
- **Cost:** none.
- **Against:** the child cannot compare what she cannot see side by side.

### Option B: Both languages on language-module comparison screens

The word cards being compared always show both languages, each read by its own voice (ADR-0009).
The toggle sets the language KI-tty speaks and asks in.

- **Strongest argument for:** makes comparison possible, which is the whole module.
- **Cost:** a second layout for comparison screens.
- **Against:** the toggle means something slightly different in these modules.

## Decision

Proposed: we use Option B, because the language modules cannot work without it.

## Consequences

**Positive**
- The language modules can do what they are designed for
- Reinforces both languages together

**Negative**
- An exception to a global rule, which must be explained in the parent corner
- An extra layout to build and test

**Neutral**
- Math, thinking and science screens are unchanged

## Revisit when

Testing shows both-language screens confuse the child.

## Links

- ADR-0009
- `docs/SPEC.md`, section 5
- `docs/archive/proposals/language-modules.md`, section A0
