# 0007: Pedagogy: discover first, KI-tty sometimes wrong, always ask why, no pressure

| | |
|---|---|
| **Status** | proposed |
| **Date** | 2026-12-03 |
| **Deciders** | Proposed by Claude (spec v0.3); awaiting project owner |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

The project owner's goal: teach math, science, German and Turkish "not like machines", through
life realities and analogies, so the child learns to think, detect patterns and connect life with
math. Their own examples: 2 apples from Dad and 3 from Mum against 3 and 2; why 2+4 equals 4+2 but
5-2 does not equal 2-5. Most learning apps for this age use drills, points and timers instead.

## Decision drivers

- Understanding and pattern-finding over speed and memorisation
- Real-life situations the child knows
- Learning should feel like play, without pressure
- The child explains and creates, not only answers

## Options considered

### Option A: Drill and reward

Exercises with points, stars, streaks and timers.

- **Strongest argument for:** proven to keep children coming back; easy to build and measure.
- **Cost:** low content cost per exercise.
- **Against:** trains speed and answers, not thinking; adds pressure; the opposite of the owner's stated goal.

### Option B: Discover-first stories

Concrete, then picture, then symbol (the approach behind Singapore math). The child acts a story
out, compares two versions, decides and explains why. KI-tty is sometimes confidently wrong, always
on a real misconception for this age, and the child corrects her: children learn well by
explaining to someone else. Modules end with "your turn", where the child creates her own example.
No timers, scores, points or stars; mistakes get a gentle, concrete retry.

- **Strongest argument for:** matches the owner's goal exactly; builds explanation and pattern-finding.
- **Cost:** every story needs a scene, wrong-answer reactions and plausible misconceptions, in two languages.
- **Against:** no game-style hooks to keep her coming back; harder to measure progress.

## Decision

Proposed: we use Option B, because it is what the project owner described as the goal. It becomes
accepted when spec v0.3 is approved.

## Consequences

**Positive**
- Teaches thinking and explaining, not only answers
- Correcting KI-tty turns mistakes into play
- The child's own creations extend the content

**Negative**
- Much more writing per story than a drill (misconceptions, gentle reactions, two languages)
- Without rewards, motivation depends on the stories being genuinely interesting
- Progress is harder to show to the parent

**Neutral**
- Progress is shown as "stories done" in the parent corner, not as a score

## Revisit when

After 2 to 3 weeks of use, the child stops returning on her own. Then consider a non-competitive
progress view (for example a map of visited stories) before anything score-like.

## Links

- ADR-0005, ADR-0011
- `docs/SPEC.md`, section 3
- `docs/archive/proposals/` (all scenarios follow this approach)
