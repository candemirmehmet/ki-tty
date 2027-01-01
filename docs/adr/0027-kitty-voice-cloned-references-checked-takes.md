# 0027: KI-tty's voice is cloned from two reference voices, and every take is checked by ear

| | |
|---|---|
| **Status** | accepted |
| **Date** | 2026-12-15 |
| **Deciders** | Project owner |
| **Engagement** | Personal project, not client work |
| **Supersedes** | ADR-0024, its choice of voice and settings; Chatterbox Multilingual, local and at build time, stays |

## Context and problem statement

ADR-0024 chose Chatterbox's built-in voice at the lively setting. In use the owner found the built-in
voice too machine-like. From 2026-12-10 the generator spoke through two reference voices instead, with
settings per emotion, and recorded 1,819 lines in each language that way; no ADR recorded the change.

On 2026-12-15 the owner heard a "ghost" in a recording: after the line, quiet murmuring and a garbled
word. A Whisper check of 300 recordings flagged about 7%: 1% of full sentences, 40% of short labels.
Chatterbox samples every sound, and without a clear end it can keep talking. ADR-0024 foresaw that an
odd take would need a listen and another seed, but nothing listened.

## Decision drivers

- KI-tty sounds lively, human and motivating, in German and Turkish
- No ghost, garble or doubled word reaches the child
- Free and local, at build time; the app only plays files (ADR-0002, ADR-0019)
- A full re-recording takes hours on the Windows PC, not days

## Decision

- **Voice:** Chatterbox Multilingual speaking through `scripts/voice/reference-de.wav` (a woman's voice)
  and `scripts/voice/reference-tr.wav` (lower, a man's voice), voices first generated with Gemini that
  the owner chose by listening over the built-in voice. The two files are kept in the repository; a changed reference
  makes every recording again.
- **Settings per emotion**, as reviewed in `voice-cues.json` (`EMOTION_PARAMS` in the generator).
  Lines under 15 characters are sampled with less randomness (temperature 0.5) and up to 5 takes.
- **Every take is checked by ear** (`scripts/voice/voice_check.py`): Whisper transcribes it; a take
  with more than 25% wrong characters, or more than one second of sound no heard word covers, is made
  again, up to 3 takes (5 for short lines). A take whose only fault is extra sound after the line is
  cut after the line. The cleanest take is kept; one still flagged is listed in
  `scripts/voice/.local-cache/flagged.json` for a person to listen to.
- **Every take is seeded** from its line and take number, trimmed of silence at both ends and evened
  out to -16 LUFS.
- Spoken text ends with a full stop when the line has no end mark; the shown text is unchanged.
- The Gemini cloud generator and the built-in, Piper and Mac voice trials are removed.

## Consequences

**Positive**
- Ghosts are caught before a file is committed, not by the child
- Lines play at one loudness; a run can be repeated take for take
- One generator and one record of how the voice is made

**Negative**
- Whisper adds about 1.5 GB of model and some seconds per take
- Whisper mishears some clean one-word clips; those come back as flagged and need a listen
- All recordings were made again once, for generator version 3 (2026-12-15 to 2026-12-16)

**Neutral**
- Generator version 3 (2026-12-15) also cuts each take just after its last heard word and drops
  everything below 80 Hz; version 2 kept quiet tones, hiss and rumble after the speech
  (`scripts/voice/README.md`)
- The reference voices' first source clips were not kept; the two reference files are the voice now

## Revisit when

The child or the owner finds the voice flat or off-putting, flagged files stay above a few percent
after a run, or a better local voice model appears.

## Links

- ADR-0019, ADR-0024
- `scripts/voice/README.md`, `scripts/voice/generate-voices-local.py`, `scripts/voice/voice_check.py`
