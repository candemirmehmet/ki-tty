# KI-tty's recorded voice

KI-tty's fixed lines play from recordings; a line without one is read by the device voice. The voice
is Chatterbox Multilingual speaking through two reference voices, recorded ahead on the Windows PC
and checked in, every take checked by ear with Whisper (ADR-0027). Lively, human and motivating is the target.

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
generator version changed since it was made (`made.json` holds a signature per file), or that
`voice:cues` marked stale. Lines with no voice yet come first, remakes after. For each line:

- It speaks the line through `reference-de.wav` or `reference-tr.wav`, with the settings of the line's
  emotion. Lines under 15 characters get less randomness (temperature 0.5). Numbers and maths signs are
  said as words, and a line without an end mark gets a full stop: without one Chatterbox often keeps talking.
- **Each take is checked by ear** (`voice_check.py`): Whisper `large-v3-turbo` transcribes it. A take is
  flagged when more than a quarter of its letters are wrong or extra (CER over 0.25), or when more than
  1 second of sound is covered by no word. A flagged take is made again: up to 3 takes, 5 for short lines.
  A take whose only fault is sound after the line is cut after the line.
- The Whisper model stays at full precision. Cast to half precision it failed on every take
  ("expected scalar type Float but found Half").
- The take is seeded and kept from 0.15 s before its first heard word to 0.25 s after its last, with
  short fades. Everything below 80 Hz goes, silence under -45 dB is trimmed at both ends, loudness is
  evened out to -16 LUFS and peaks stay at 0.89 (-1 dBFS). It is written as a 64 kbps MP3.
- That is `GENERATOR_VERSION` 3. A Whisper scan flagged 289 of the 3,638 version 1 files (about 7.9%). The ghosts heard: murmuring
  tails, a sonar-like tone (about 446 Hz) after the speech, 200 ms of static at 7 to 8 kHz, a growl in a
  1.3 s tail. Version 2 still kept quiet tones, hiss and rumble after the speech.
- A line still flagged after the last take keeps its cleanest take and is listed in
  `.local-cache/flagged.json`. Listen to those; Whisper mishears some clean one-word clips.

Options: `--dry-run` (count only, loads nothing), `--limit N`, `--lang de|tr`, `--only <cueId prefix>`,
`--force` (make again even if unchanged), `--tries N`, `--no-check` (no Whisper, one take).

To scan recordings already made: `python scripts/voice/voice_check.py` writes
`.local-cache/check-report.csv` with every file and marks the flagged ones.

Recording runs on the Windows PC: `scripts/voice/windows/README.md`, which also gives the speed.
Only one machine records at a time.

## Good to know

- Lines made by functions contain numbers that change (`counted(n)`, practice rounds). They cannot be
  recorded ahead and keep the device voice. `voice:cues` prints how many per story.
- "KI-tty" is spoken as "Kitty"; `<laugh>` style tags are dropped.
- The same line under two cue ids plays the first cue's file.
- The check does not catch everything. Cloning sometimes blends two speakers, so a take sounds like two
  people talking at once. Whisper still hears the right words, so only a person hears it.
- Numbers (`num.*`) are separate files, each spoken with a full stop, so each ends with a falling tone.
  Joined into a sentence they may sound abrupt: worth a listen.
- A reworded line keeps its old file, which says the old words. `voice:cues` marks that take `stale:` in
  `voice-cues.json` (`takes`), leaves it out of the index (the device voice reads the new words) and lists it;
  the generator makes it again, and the new take clears the mark. The generator counts a stale take as
  done as soon as the file on disk differs from the marked one, so a run never remakes the same lines
  while it waits for the next `voice:cues`. Open: a remake that comes out byte for byte the same (only
  tags, quotes or the end mark changed, so same words and same seed) stays stale and is made on every run.
- The voice model can return no audio at all for some words as written: the take fails with
  `max(): Expected reduction dim 1 to have non-zero size`, and a failed take ends that file at once, so
  no other seed is tried in that run. Seen for the Turkish "on" (ten):
  "on", "On.", "On!" and "On…" all failed; "Onnn!", "Ooon!" and "Sayı on." worked.
  `SAY_INSTEAD` in the generator gives the voice other words for that one file ("Onnn!"); the app's text
  stays the same. It is code, so the Mac adds an entry and pushes; the PC pulls and records it. (The
  entry for `tr/num.n10` was made on the PC at the owner's request, 2027-01-01.) Whisper then flags the take, because it compares against that spelling: check the
  kept take against the real word.
- To check a finished mp3 with Whisper on Windows (no ffmpeg there): read it with
  `soundfile.read(path, dtype="float32")`, load `numbers_as_words` from `generate-voices-local.py` with
  importlib (as `voice_check.main` does), then `Checker(numbers_as_words, "cuda").check(audio, sr, text, lang)`.
- A changed reference voice, setting or `GENERATOR_VERSION` makes every file again. That is a run of
  hours: check the `--dry-run` count first.
- Never delete a recording or a reference voice.
