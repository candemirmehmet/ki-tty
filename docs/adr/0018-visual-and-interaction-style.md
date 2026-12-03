# 0018: Visual and interaction style: playful, animated and funny, with a calm mode

| | |
|---|---|
| **Status** | proposed |
| **Date** | 2026-12-03 |
| **Deciders** | Proposed by Claude; awaiting project owner |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

The project owner expects KI-tty to be visually appealing, playful, animated, interactive and
funny. The app teaches without scores or rewards (ADR-0007), so delight has to come from the
experience itself: a character who feels alive, objects with physical feel, humour. Animation and
sound can also overwhelm a tired child, and AI agents build most of the app, so whatever is chosen
must be something the agents can write and change.

## Decision drivers

- Joy and humour without scores or rewards (ADR-0007)
- KI-tty feels alive
- Agents can create and change every visual (ADR-0017)
- The child is never overwhelmed
- Works offline and costs nothing (ADR-0003)

## Options considered

### Option A: Static illustrations with simple transitions

- **Strongest argument for:** quickest to build; calm.
- **Cost:** low.
- **Against:** not what the owner asked for; KI-tty feels like a picture, not a friend.

### Option B: Character animation made in a design tool (Rive or Lottie)

- **Strongest argument for:** the smoothest, most expressive character animation.
- **Cost:** a person working in a separate design tool for every change.
- **Against:** the agents cannot author or change these files well, so every change waits for a designer.

### Option C: Layered vector art animated in code

KI-tty as layered SVG (ears, eyes, tail, paws) animated with Motion (ADR-0012). Ingredients:
- **KI-tty is alive**: blinks, breathes, flicks her tail, eyes follow the pointer, falls asleep when left alone
- **Physical feel**: springy bounce for apples, chairs that swing when rotated, clinking coins
- **Slapstick when KI-tty is wrong**: her stack of apples tumbles and she peeks out from under it
- **Celebration without scores**: a happy dance, a purr, floating hearts; nothing to count or lose
- **Hidden surprises**: click KI-tty three times and she sneezes; stroke her and she purrs
- **Sound**: meows, pops and boings, synthesized in the browser or taken from CC0 libraries
- **Humour written per language**: gags and wordplay written separately in German and Turkish, not translated
- **Calm mode**: less motion and sound; switched on automatically by the Mac's "Reduce motion" setting

- **Strongest argument for:** the agents can create and change everything, and it fits the stack.
- **Cost:** animation work on every story; a library of sounds.
- **Against:** less fluid than hand-made design-tool animation; consistency needs a small style guide.

## Decision

Proposed: we use Option C, because it delivers the playful, animated feel the owner asked for while
keeping every visual within reach of the agents. A throwaway prototype of story 1 is suggested to
judge the look and feel before the real build.

## Consequences

**Positive**
- KI-tty feels like a friend, and mistakes become the funny moment
- Every visual can be changed through the agent pipeline
- Calm mode respects tired evenings and the system's motion setting

**Negative**
- Every story needs animation and sound work, on top of text in two languages
- Humour must be written twice, once per language, and checked by native speakers
- Heavy animation could slow older machines; must be tested on the child's Mac
- Sound files from libraries need their licences recorded (CC0 only)

**Neutral**
- Adds visual and sound checks to the content review (ADR-0015)

## Revisit when

The prototype or first tests show the child is distracted rather than delighted, animation is slow
on her Mac, or code-drawn KI-tty looks too stiff and a designer becomes available.

## Links

- ADR-0003, ADR-0007, ADR-0012, ADR-0015, ADR-0017
