# 0008: Swiss Standard German spelling and the full Turkish alphabet

| | |
|---|---|
| **Status** | proposed |
| **Date** | 2026-12-03 |
| **Deciders** | Proposed by Claude (spec v0.3); awaiting project owner |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

The child goes to school in Switzerland. Swiss Standard German does not use "ß" and has its own
words (Velo, Trottoir, Billett). Turkish uses letters that ASCII text often drops (ç, ğ, ı, ö, ş,
ü), and dropping one can make a different word (sıra and sira). The app should match what she sees
at school and at home.

## Decision drivers

- Match the spelling she learns at school
- Correct Turkish, as her family writes it
- Avoid confusing her with two spelling systems

## Options considered

### Option A: Swiss Standard German, full Turkish alphabet

German uses "ss" everywhere, never "ß"; Swiss vocabulary where natural. Turkish always uses its
full alphabet.

- **Strongest argument for:** matches her school and her family exactly.
- **Cost:** content must be checked for "ß" and for missing Turkish letters (easy to automate).
- **Against:** Swiss words may be unfamiliar to relatives in Germany; text-to-speech voices are German-German.

### Option B: Germany-standard German

- **Strongest argument for:** the most common written German, and what the German voices are built for.
- **Cost:** none extra.
- **Against:** differs from what her Swiss school teaches.

## Decision

Proposed: we use Option A, because the app should reinforce what she learns at school. Automated
checks for both rules are part of the acceptance criteria.

## Consequences

**Positive**
- Consistent with school and home
- Both rules can be checked automatically

**Negative**
- The German voice (Anna) is German-German and may pronounce Swiss words or French loans oddly; may need `say` fields (ADR-0009)
- Some Swiss vocabulary needs a native check before use

**Neutral**
- Adds two checks to the content review (ADR-0015)

## Revisit when

Her teacher or textbook uses different conventions, or a Swiss Standard German voice becomes
available on her Mac.

## Links

- ADR-0009, ADR-0015
- `docs/SPEC.md`, section 5
