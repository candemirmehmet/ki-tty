# 0012: React, Motion, TypeScript and Vite

| | |
|---|---|
| **Status** | accepted |
| **Date** | 2026-12-03 |
| **Deciders** | Project owner (parent) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none (replaces the earlier draft of this ADR, which proposed TypeScript and Vite without a framework before it was accepted) |

## Context and problem statement

KI-tty is a static web app (ADR-0003, ADR-0004) built by a parent who is learning as they go, with
AI agents writing much of the code (ADR-0017). The project owner expects the app to be visually
appealing, playful, animated, interactive and funny (ADR-0018): an animated cat character, objects
that bounce and swing, slapstick reactions. The first draft of this ADR proposed plain TypeScript
without a framework, which suited simple screens but would mean building every animation by hand.
The owner has no prior stack preference and values room to extend the app, longevity and the
amount of example code available to learn from.

## Decision drivers

- Rich animation and interaction without building it all by hand
- Open to extension; a long-lived, widely supported stack
- The most example code, tutorials and libraries to learn from
- Type checking for the data files (ADR-0011)
- Text, two languages, narration and keyboard access stay simple

## Options considered

### Option A: TypeScript and Vite, no framework (the earlier draft)

- **Strongest argument for:** fewest dependencies and concepts.
- **Cost:** every animation, transition and piece of UI state built by hand.
- **Against:** too much hand-work for an app this animated.

### Option B: Svelte, TypeScript and Vite

- **Strongest argument for:** animation tools built in, and the least code per screen. Claude's recommendation on 2026-12-03.
- **Cost:** a smaller ecosystem.
- **Against:** fewer examples and libraries to learn from and extend with.

### Option C: React, Motion, TypeScript and Vite

React for the interface, Motion (the `motion` package, formerly Framer Motion, imported from
`motion/react`) for animation: springs, gestures, drag, layout animation and exit animations.

- **Strongest argument for:** the largest ecosystem and body of examples; Motion covers springs, drag and gestures, which the stories need.
- **Cost:** more code per screen than Svelte; React concepts (components, hooks, state) to learn.
- **Against:** larger bundle than Svelte; more ways to write the same thing.

### Option D: A game engine (Phaser or PixiJS)

- **Strongest argument for:** the strongest "game feel": physics, particles, sprites.
- **Cost:** a canvas-based world with its own concepts.
- **Against:** text, two languages, narration and keyboard access become much harder.

## Decision

We use React, Motion, TypeScript and Vite. The project owner decided this on 2026-12-03, choosing
it over Svelte for room to extend, longevity and the amount of code available to learn from.

## Consequences

**Positive**
- Largest ecosystem of examples, libraries and help
- Motion's drag and gestures fit the click-to-place and drag interactions (ADR-0010)
- Type checking across code and data files

**Negative**
- More code per screen than Svelte, and React concepts to learn
- Larger download than Svelte or plain TypeScript (still small for a laptop app that works offline)
- Many ways to do the same thing: the agents need conventions so the code stays consistent

**Neutral**
- Node.js is needed on the development machine
- An Android version would still package the same web app (ADR-0004)

## Revisit when

Performance on the child's Mac suffers from animation load, or the bundle grows so large that the
first offline load is slow.

## Links

- ADR-0003, ADR-0004, ADR-0010, ADR-0011, ADR-0017, ADR-0018
- `docs/SPEC.md`, section 14
