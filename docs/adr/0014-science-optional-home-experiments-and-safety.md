# 0014: Science: optional home experiments under fixed safety rules

| | |
|---|---|
| **Status** | proposed |
| **Date** | 2026-12-03 |
| **Deciders** | Proposed by the science agent and Claude (spec v0.3); awaiting project owner |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

Science works best when a child predicts, tries and explains (Predict-Observe-Explain, White and
Gunstone, 1992). Real experiments at home teach that the world is messy, but they involve water,
food, magnets and sometimes sharp tools, and the app cannot see what happens. A parent may not
always have time or materials.

## Decision drivers

- Child safety first
- Real experiments where possible
- Never blocked when an experiment is not possible
- No timers, even for waiting

## Options considered

### Option A: Screen simulations only

- **Strongest argument for:** zero risk; always available.
- **Cost:** a simulation per scenario.
- **Against:** loses hands-on discovery and real-world messiness.

### Option B: Home experiments required

- **Strongest argument for:** the most authentic science.
- **Cost:** materials and parent time for every scenario.
- **Against:** blocks the child when the parent is unavailable; more risk.

### Option C: Choice per scenario, with fixed safety rules

"We try it at home" shows a parent-facing experiment card; "Show me on screen" runs a simulation.
House rules: no heat beyond warm tap water, no chemicals beyond salt, oil, honey and food colouring,
sharp things only as an adult step, large magnets only (never small strong magnets), never test on
pets. Each card shows a safety level in words and icon: Together or Grown-up step.

- **Strongest argument for:** real experiments when possible, never blocked when not, always within the rules.
- **Cost:** both a card and a simulation per scenario.
- **Against:** the most content per scenario.

## Decision

Proposed: we use Option C, because it keeps hands-on science without making it a requirement or a
risk. **Bread mould: screen-only** (owner decision 2026-12-04, after the outside review): growing unknown
moulds in a warm cupboard is an avoidable risk even with sealed bags. The compass uses a straightened
paperclip, not a sewing needle.

## Consequences

**Positive**
- Real experiments within fixed safety rules
- The child is never blocked
- Mismatched results become a lesson ("what might have changed?")

**Negative**
- Two artefacts per scenario (card and simulation)
- Safety depends on the parent following the card; the app cannot enforce it
- Some facts must be tested at home before release (for example which coins a magnet picks up)

**Neutral**
- Experiment cards are listed in the parent corner for preparation

## Revisit when

Any incident or near miss with a home experiment (stop that experiment immediately), or younger
children start visiting the home (review the magnet and small-parts rules).

## Links

- ADR-0007, ADR-0015
- `docs/SPEC.md`, section 9
- `docs/archive/proposals/science-and-thinking.md`, section 2 (full rules)
