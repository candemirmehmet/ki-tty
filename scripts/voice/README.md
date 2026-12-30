# KI-tty's recorded voice

KI-tty's fixed lines play from recordings; a line without one is read by the device voice. The voice
is Chatterbox Multilingual speaking through two reference voices, made on this machine at build
time, every take checked by ear with Whisper (ADR-0027). Lively, human and motivating is the target.

## The contract

The voice script, `scripts/voice/voice-cues.json`, is the one source both sides work from. It is
checked in.

- **Each cue** has a `cueId`, the German line (`primaryText`), the Turkish line (`secondaryText`),
  an `emotion` (it sets the voice's settings) and a `styleDirection` (how the line should sound, for a
  person reviewing it).
- **The naming rule:** `cueId` is `<kit or story>.<key path>` from the line's place in its `text.ts`,
  in lower case with dots and underscores only, for example `rows.ex.choco.intro`.
- **The folder:** a cue's recordings are `public/audio/kitty/de/<cueId>.mp3` and
  `public/audio/kitty/tr/<cueId>.mp3`. Nothing else is needed for the app to find them.

| Who | Writes |
|---|---|
| The owner | the lines in `src/play/**/text.ts`; emotion and style edits in `voice-cues.json` |
| `npm run voice:cues` | `voice-cues.json` and the app's index, `src/play/kit/voice-index-de.ts` and `voice-index-tr.ts` |
| `generate-voices-local.py` | the MP3 files, `.local-cache/made.json`, `.local-cache/flagged.json`; with `--write-queue`, `queue.json` |

The app reads only the index: exact line to `cueId` and the file's signature (the start of its
SHA-1), per language. The app asks for `<cueId>.mp3?v=<signature>`, so a new recording under the
same name is a new address and no cache keeps the old one. Each language's index is loaded when
first needed, not with the app. A line whose file is the placeholder clip is left out of the index
and read by the device voice, so code and recordings can arrive in any order.

## After lines change

1. `npm run voice:cues` rewrites the script and the index. New lines get an emotion and style
   suggested from their key name; fields a person already set stay.
2. Review the emotion of new lines in `voice-cues.json`. Change wording only in `text.ts`.
3. Give every cue without a file a copy of `scripts/voice/placeholder/todo.mp3` under its own name.
4. `npm run voice:queue` rebuilds `queue.json`, the list of what is left to record.

## Recording

`scripts/voice/generate-voices-local.py` makes every file that is the placeholder, or whose line or
generator version changed since it was made (`made.json` holds a signature per file). For each line:

- It speaks the line through `reference-de.wav` or `reference-tr.wav`, with the settings of the line's
  emotion. Lines under 15 characters get less randomness. Numbers and maths signs are said as words,
  and a line without an end mark gets a full stop, which helps the model stop.
- **Each take is checked by ear** (`voice_check.py`): Whisper transcribes it. A take with wrong or extra
  words, or a second of murmuring no word covers, is made again: up to 3 takes, 5 for short lines.
  A take whose only fault is sound after the line is cut after the line.
- The take is seeded, trimmed of silence and evened out to -16 LUFS, then written as a 64 kbps MP3.
- A line still flagged after the last take keeps its cleanest take and is listed in
  `.local-cache/flagged.json`. Listen to those; Whisper mishears some clean one-word clips.

Options: `--dry-run` (count only, loads nothing), `--limit N`, `--lang de|tr`, `--only <cueId prefix>`,
`--force` (make again even if unchanged), `--tries N`, `--no-check` (no Whisper, one take).

To scan recordings already made: `python scripts/voice/voice_check.py` writes
`.local-cache/check-report.csv` with every file and marks the flagged ones.

Recording runs on the Windows PC: `scripts/voice/windows/README.md`. On the Mac:
`scripts/voice/.venv/bin/python scripts/voice/generate-voices-local.py --limit 100`, batch by batch.

## Good to know

- Lines made by functions contain numbers that change (`counted(n)`, practice rounds). They cannot be
  recorded ahead and keep the device voice. `voice:cues` prints how many per story.
- "KI-tty" is spoken as "Kitty"; `<laugh>` style tags are dropped.
- The same line under two cue ids plays the first cue's file.
- A reworded line keeps its old file, which says the old words. `voice:cues` marks that take `stale:` in
  `voice-cues.json` (`takes`), leaves it out of the index (the device voice reads the new words) and lists it;
  the generator makes it again, and the new take clears the mark.
- A changed reference voice, setting or `GENERATOR_VERSION` makes every file again. That is a run of
  hours: check the `--dry-run` count first.
- Never delete a recording or a reference voice.
