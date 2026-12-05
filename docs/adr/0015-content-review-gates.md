# 0015: Every story passes five review gates before the child sees it

| | |
|---|---|
| **Status** | proposed |
| **Date** | 2026-12-03 |
| **Deciders** | Proposed by Claude (spec v0.3); awaiting project owner |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

**Update 2026-12-05:** generated practice (ADR-0022) is reviewed differently: its spoken lines
line by line as here; its templates, bands and a fixed sample of draws by the parent; every draw
path by the compiler's test draws and content checks.

## Context and problem statement

AI agents draft the content. The language agent marked 21 phrases it was unsure about with
[CHECK]. Curriculum fit (Lehrplan 21) is unverified, some stories rely on physical facts (coin
sizes, which coins are magnetic), and the voices may misread lines. The reader is a child, so
mistakes reach someone who cannot spot them.

## Decision drivers

- A child cannot detect wrong content
- AI drafts are confident even where they are uncertain
- Two languages need native judgment
- The review must be doable by one parent

## Options considered

### Option A: Trust the AI drafts

- **Strongest argument for:** fastest; drafts are generally good.
- **Cost:** none.
- **Against:** unchecked language errors, wrong facts and odd pronunciation reach the child.

### Option B: Five gates per story

1. Native-speaker review of every [CHECK] phrase
2. Parent approval of every story in both languages
3. Voice test with Anna and Yelda on the child's Mac
4. Curriculum check with the class teacher
5. Facts tried once at home

- **Strongest argument for:** catches each kind of mistake where it can actually be caught.
- **Cost:** parent time per story; one conversation with the teacher.
- **Against:** slows releases; depends on parent availability.

## Decision

Proposed: we use Option B, because the reader cannot catch our mistakes. A person approves every
story, in the same way a person approves every merge in the AI-DLC workflow (ADR-0001).

## Consequences

**Positive**
- Language, facts, pronunciation and curriculum are each checked
- The parent knows everything the child will see

**Negative**
- Review becomes the release bottleneck
- Depends on the parent's time and on a native speaker for each language

**Neutral**
- Automated checks ("ß", missing Turkish letters, no scores or timers) run before human review

## Revisit when

Review blocks a ready module for more than two weeks. Then split modules into smaller releases
rather than skip gates.

## Links

- ADR-0001, ADR-0008, ADR-0009, ADR-0014
- `docs/SPEC.md`, section 11
