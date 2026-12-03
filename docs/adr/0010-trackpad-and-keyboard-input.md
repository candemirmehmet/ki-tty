# 0010: Every drag also works as click-to-place, and everything works from the keyboard

| | |
|---|---|
| **Status** | proposed |
| **Date** | 2026-12-03 |
| **Deciders** | Proposed by Claude (spec v0.3); awaiting project owner |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

The child uses a macOS laptop with a trackpad (ADR-0004). Most interactions move objects: apples
into a basket, coins onto a table. Dragging with a trackpad (press, hold, move) is hard for
8-year-old hands.

## Decision drivers

- Usable by a child on a trackpad
- No frustration from failed drags
- Keyboard access as a fallback

## Options considered

### Option A: Drag only

- **Strongest argument for:** the most natural metaphor for moving objects.
- **Cost:** lowest build cost.
- **Against:** hard on a trackpad; failed drags frustrate a child.

### Option B: Drag plus click-to-place plus keyboard

Every drag can also be done by clicking an object and then clicking its destination. Every action
also works with arrow keys, Space and Enter.

- **Strongest argument for:** works for any hand and any input device.
- **Cost:** each interaction is built two or three ways.
- **Against:** more code and more testing per interaction.

## Decision

Proposed: we use Option B, because a child who cannot complete a drag cannot learn from the story.

## Consequences

**Positive**
- Works on a trackpad, a mouse or the keyboard
- Already works on touch if an Android version comes later

**Negative**
- Every new interaction type costs more to build and test
- The acceptance criteria must check all three ways for every interaction

**Neutral**
- Click targets are at least 48 px

## Revisit when

The child moves to a touch device as her main device, or testing shows she never uses one of the methods.

## Links

- ADR-0004
- `docs/SPEC.md`, sections 4 and 13
