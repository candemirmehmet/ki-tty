# 0022: Static scenarios and generated practice; practice speech has no numbers

| | |
|---|---|
| **Status** | accepted |
| **Date** | 2026-12-05 |
| **Deciders** | Project owner, at gate 1 of plan 0001 (decisions D1 and D2) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none (refines how ADR-0011, ADR-0015 and ADR-0019 apply to generated content) |

## Context and problem statement

The owner wants practice that is repeatable and extendable: "not always the same, not always 7 and
4". Explaining a topic can stay fixed. But KI-tty's voice is rendered before the app runs (ADR-0019),
with no AI and no network at runtime (ADR-0002), and every line she sees is reviewed by a person
(ADR-0015). Endless numbers, recorded speech and full review cannot all hold at once.

## Decision drivers

- Practice never repeats the same numbers
- KI-tty's voice stays whole recorded sentences, not choppy joins
- A person still controls what she hears and reads
- No AI and no network at runtime

## Options considered

### Option A: Build-time pools

The compiler draws a fixed pool (about 50 items) per generator and level, renders every line, and
the parent reads every item.

- **Strongest argument for:** every word she meets has been read by a person.
- **Cost:** audio and review grow with the pool.
- **Against:** not endless; numbers repeat once a pool is used up.

### Option B: Runtime draws, speech joined from number clips

- **Strongest argument for:** KI-tty can say the numbers.
- **Cost:** number clips with every Turkish suffix and German gender form, and phrase parts.
- **Against:** joins sound choppy, most of all in Turkish; not every spoken line was heard by a person.

### Option C: Runtime draws, number-free speech

Numbers are drawn in the browser. KI-tty's spoken practice lines (bubble, reactions, hints) contain
no numbers and are recorded once, like scenario lines. Numbers appear on the card and in pictures.

- **Strongest argument for:** endless practice, and KI-tty always speaks whole recorded sentences.
- **Cost:** spoken lines must be written to work without numbers.
- **Against:** what is left unread by a person is shown text built from checked templates.

## Decision

**Content comes in two kinds.** Scenarios (openers, first meetings, discovery) are static and
reviewed line by line. Practice generators produce endless items under constraints and supply every
Weg review, repeat and practice round; M1-W plays as written the first time, and later repeats come
from `m1.swap-or-not`.

**Practice speech follows Option C.** Review of practice: spoken lines line by line; templates,
bands and a fixed sample of draws by the parent; the Turkish suffix table and German number words
once by a native speaker; every draw path by the compiler's test draws and content checks
(`docs/content/schema.md` sections 4 and 6, rule 13).

## Consequences

**Positive**
- Practice is endless and reproducible by seed
- KI-tty's voice is never stitched together
- A bad generator fails the build, not in front of her

**Negative**
- The parent cannot read every practice item
- Spoken practice lines are less specific than scenario lines

**Neutral**
- Option B stays possible later for reading a practice card aloud (plan 0004)

## Revisit when

Number-free practice lines feel stilted in a playtest, or a generated item that passed every check
still confuses her.

## Links

- ADR-0002, ADR-0011, ADR-0015, ADR-0019, ADR-0021
- `docs/content/schema.md`, sections 2 and 4
- `docs/plans/0001-walking-skeleton.md`, decisions D1 and D2
