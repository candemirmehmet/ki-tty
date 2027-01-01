---
name: ki-tty-voices
description: Record KI-tty's missing voice lines, or bring the voice queue up to date. Use when stories or lines were added or reworded, when asked what is left to record, or when asked to run or fix the voice generation on the Mac or the Windows PC.
---

# KI-tty voices

One generator for both machines: `scripts/voice/generate-voices-local.py` (Chatterbox Multilingual,
reference voices `scripts/voice/reference-{de,tr}.wav`, ADR-0027). It works out what to make from
`voice-cues.json`, the files in `public/audio/kitty/` and `scripts/voice/.local-cache/made.json`.
Every take is checked with Whisper (`scripts/voice/voice_check.py`) and made again when it has a
ghost, a garble or a doubled word. The full method: `scripts/voice/README.md`.

## Where files go (never anywhere else)

- Recording: `public/audio/kitty/<de|tr>/<cueId>.mp3`
- What is left: `scripts/voice/queue.json`
- What each recording was made from: `scripts/voice/.local-cache/made.json` (ignored by git but
  tracked: commit it with `git add -f`)
- The app's index: `src/play/kit/voice-index-de.ts` and `voice-index-tr.ts` (written by `npm run voice:cues`, never by hand; `voice-index.ts` loads them)
- Takes still flagged after the last try: `scripts/voice/.local-cache/flagged.json` (local; report
  them to the owner to listen to)

## After lines changed (any machine)

1. `npm run voice:cues` rebuilds `voice-cues.json` and the index.
2. Give every cue without a file a copy of `scripts/voice/placeholder/todo.mp3` under its own name
   in both language folders. Never record unless the owner asked for a voice run.
3. `npm run voice:queue` rebuilds `scripts/voice/queue.json`.
4. Commit the cues, the index, the queue and the placeholder files together.

Keep a kit line's cue id stable: a second export in `src/play/kit/text.ts` renames every kit cue and
orphans its recordings. Check that the count of files to make moved by what you expected.

## Who writes what

The Windows PC writes only recordings (`public/audio/kitty/**/*.mp3`) and `made.json`. The Mac writes
everything else: cues, index, queue, placeholder files. Keep it that way and a pull never clashes.
After pulling recordings on the Mac: `npm run voice:cues`, `npm run voice:queue`, commit both.

## Recording

- Windows PC (RTX 3080), where recording runs: `scripts/voice/windows/README.md`. `voice.cmd start /
  status / stop` runs `run.ps1` in the background: it pulls, records in batches of 50, commits after
  every batch, and pushes every 10 batches and at the end. `voice.cmd stop` finishes the file it is on,
  commits and pushes; nothing finished is lost.
- Mac, only as a fallback (the Mac codes, the PC records):
  `scripts/voice/.venv/bin/python scripts/voice/generate-voices-local.py --limit 100`, batch by batch;
  the Mac runs short of memory on long runs.
- `--dry-run` prints the count and loads nothing. If the count is thousands above the queue, stop:
  recorded files look stale, and a run would make them all again.

## Rules

- The generator and the scripts play no sound. Scripts that check the app in a browser must not either.
- Never delete a recording, a reference voice or a voice generation file.
- Report after a run: files made, files left, files still flagged. Count flagged from `flagged.json`
  at the end of the run, not from an earlier status.
- A run that ends with "two batches in a row made no files" stopped because only lines that always
  fail were left; the log shows each on the line before `failed, skipped`. Empty audio from the model
  (`max(): Expected reduction dim 1 ...`) means it cannot say those words as written (seen for the
  Turkish "on"): on the Mac, add the file to `SAY_INSTEAD` in the generator and push; on the PC, pull
  and record it (`--only <cueId> --lang <lang>`, or `voice.cmd start`). Check the kept take against the
  real word, since Whisper compares against the `SAY_INSTEAD` spelling.
- Only one recording process at a time, on one machine; pull before, push after. Two do not fit on
  the card and both slow down (`scripts/voice/windows/README.md`, Speed).
