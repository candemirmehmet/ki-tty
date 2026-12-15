# 0024: KI-tty's voice is Chatterbox Multilingual's built-in voice, lively, in both languages

| | |
|---|---|
| **Status** | accepted; its voice and settings superseded by ADR-0027 on 2026-12-15 |
| **Date** | 2026-12-06 |
| **Deciders** | Project owner, by listening test (`prototype/voice-samples/index.html`) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | ADR-0019, its choice of engine only (Option D); rendering at build time with free, local tools stays |

## Context and problem statement

ADR-0019 chose Piper and the Mac's voices, shifted to one pitch, because a large local engine did not
fit on the disk. The owner listened to those voices, the Mac's Premium and Enhanced voices and the
pitch-shifted versions, and found none of them natural: robotic, with the wrong pitch. Disk space
was freed, which is ADR-0019's first revisit trigger, so Chatterbox Multilingual was rendered for
the same lines and moods at three expressiveness levels.

## Decision drivers

- KI-tty sounds natural and like one cat in German and Turkish
- Free, local, offline at runtime; no cloud service (ADR-0002, ADR-0019)
- Every line can be rendered again by a script, with the same result

## Options considered

### Option A: Keep ADR-0019's Option D (Piper and Mac voices, pitch-shifted)

- **Strongest argument for:** small, fast, already built.
- **Cost:** none.
- **Against:** the owner rejected every voice in the listening test as not natural.

### Option B: Chatterbox Multilingual, built-in voice

- **Strongest argument for:** one expressive voice that speaks both German and Turkish, MIT
  licensed, runs locally.
- **Cost:** about 4.3 GB on the development machine (1.3 GB Python environment, 3.0 GB model
  cache, measured 2026-12-06).
- **Against:** a heavier toolchain than Piper.

### Option C: ElevenLabs

- **Strongest argument for:** the most expressive voices.
- **Against:** not allowed on this machine (ADR-0019); text leaves the machine.

## Decision

We use Option B. The owner picked the built-in voice at the **lively** level for both German and
Turkish on 2026-12-06: `exaggeration` 0.8, `cfg_weight` 0.35, seed 7 for each line, the voice's
own pitch (no pitch shift), loudness normalised to -16 LUFS. The settings live in
`tools/voice/chatterbox_samples.py`; plan 0004 (Voice) builds the renderer for the voice manifest
on them.

## Consequences

**Positive**
- One voice for both languages, judged natural by the owner
- No pitch shifting, so no vowel artefacts from it
- Seeded renders: the same text gives the same audio

**Negative**
- About 4.3 GB of tools and models on the development machine (not committed)
- The environment needs Python 3.12, PyTorch and `setuptools<81`, or the watermarker fails to load
- Speech is sampled, so an odd take needs a listen and a render with another seed

**Neutral**
- Chatterbox adds an inaudible watermark to every clip it renders
- The models are downloaded once at setup; the app itself still plays only files
- The pitch target of 230 Hz (`KITTY_F0`) no longer applies to KI-tty's voice
- Every mood uses the lively setting for now; per-mood settings are possible later

## Revisit when

The child finds the voice off-putting, a Turkish or German line is mispronounced in a way a new
seed does not fix, or ElevenLabs becomes allowed on a development machine.

## Links

- ADR-0002, ADR-0019, ADR-0022
- `tools/voice/chatterbox_samples.py`, `prototype/voice-samples/index.html`
- `docs/plans/0001-walking-skeleton.md`, later plan 0004 (Voice)
