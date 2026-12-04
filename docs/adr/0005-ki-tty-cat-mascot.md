# 0005: KI-tty the cat is the mascot, with an original design the child chooses

| | |
|---|---|
| **Status** | accepted |
| **Date** | 2026-12-03 |
| **Deciders** | Project owner (parent) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

An 8-year-old engages more with a character than with a plain interface. The project owner
proposed the name KI-tty: KI is German for AI, "tty" is a nod to terminals, and together it reads
as "kitty". The character has to work in German and Turkish and must not copy any existing cat
character.

## Decision drivers

- Engagement for an 8-year-old
- A name that works in German and Turkish
- An original character, not a copy of an existing one
- The child should feel the character is hers

## Options considered

### Option A: A character mascot (KI-tty the cat)

KI-tty guides every story, speaks through a speech bubble and narration, and shows moods.

- **Strongest argument for:** a friend to help, correct and talk about makes learning feel like play.
- **Cost:** artwork for several moods; a consistent personality in two languages.
- **Against:** more content to write; the character must stay consistent.

### Option B: No mascot

A neutral interface with instructions.

- **Strongest argument for:** less to design and write.
- **Cost:** none extra.
- **Against:** less engaging; loses the "correct the cat" learning idea (ADR-0007).

## Decision

We use KI-tty the cat as the mascot. The project owner proposed and decided this on 2026-12-03.
The design is original SVG artwork; 2 or 3 options are drawn and the child picks one. Moods:
curious, thinking, confused, happy, sleepy.

## Consequences

**Positive**
- A character the child can relate to and correct
- Letting the child choose the design gives her ownership from the start

**Negative**
- Artwork for every mood must be drawn and kept consistent
- KI-tty's voice and personality must match in both languages (style guide in `docs/archive/proposals/language-modules.md`, Part C)
- If the app is ever published beyond the family, the name and look need a check against existing cat characters

**Neutral**
- The name implies AI, which version 1 does not use at runtime (ADR-0002)

## Revisit when

The child does not connect with the cat in the first test sessions, or the app is to be published
beyond the family.

## Links

- ADR-0002, ADR-0007
- `docs/SPEC.md`, section 6
