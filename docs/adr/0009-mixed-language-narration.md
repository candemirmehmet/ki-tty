# 0009: Narration: text and say fields, and each language read by its own voice

| | |
|---|---|
| **Status** | proposed |
| **Date** | 2026-12-03 |
| **Deciders** | Proposed by the language agent and Claude (spec v0.3); awaiting project owner |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

Narration uses the browser's speech synthesis with the Mac's voices (ADR-0003): Anna for German,
Yelda for Turkish. Many lines mix the languages ("KI-tty sagt Apfel, aber Oma sagt elma"). If the
German voice reads "elma", it sounds wrong, which is a real problem in modules about how the two
languages sound. Voices also misread some written forms (abbreviations, symbols, Swiss words).

## Decision drivers

- Correct pronunciation in both languages, including inside mixed lines
- Fix individual misread lines without changing what is shown
- Stay within free, on-device speech

## Options considered

### Option A: One voice per line

Each line is read in the currently selected language's voice.

- **Strongest argument for:** simple to build.
- **Cost:** none extra.
- **Against:** foreign words in a line are mispronounced, breaking the language modules.

### Option B: Language-tagged parts and a say field

Each line has `text` (shown) and an optional `say` (spoken). Parts of a line are tagged by
language and spoken by that language's voice, one after another.

- **Strongest argument for:** every word is pronounced by the right voice; misread lines can be fixed individually.
- **Cost:** more structure in the data files; switching voices mid-sentence needs testing.
- **Against:** voice switches may sound choppy.

### Option C: Pre-recorded audio

A person records every line.

- **Strongest argument for:** the most natural sound.
- **Cost:** recording time for 144 scenarios in two languages, and re-recording after every edit.
- **Against:** far too much work for a spare-time project.

## Decision

Proposed: we use Option B, because correct pronunciation inside mixed lines is essential to the
language modules.

## Consequences

**Positive**
- Correct pronunciation in mixed-language lines
- Individual fixes through `say` without touching what is shown

**Negative**
- Data files are more complex to write
- Voice switching mid-sentence may sound choppy; must be tested on her Mac
- Still depends on which voices are installed on her Mac

**Neutral**
- The voice test becomes a review gate (ADR-0015)

## Revisit when

Testing shows voice switching is too choppy to use, or a needed voice is missing on her Mac.

## Links

- ADR-0003, ADR-0008, ADR-0015
- `docs/SPEC.md`, section 5
- `docs/archive/proposals/language-modules.md`, Part C (speech notes)
