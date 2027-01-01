# Recording KI-tty's voice on Windows

The Windows PC with the NVIDIA card records every line that has no current recording: new lines,
reworded lines, and every file after a generator change. It runs `scripts/voice/generate-voices-local.py`
(Chatterbox Multilingual) with the two reference voices, so every file sounds alike. Every take is checked by
ear with Whisper and made again when it has a ghost or a garble (`scripts/voice/README.md`).

**Status on 2027-01-01:** every line is recorded, 13,658 files in both languages. The takes still
flagged and other open points: `docs/working-rules.md`, section 9. If setup or a run fails, the
message says what to do; anything else, bring the log to a session.

## How the two machines share the work

| | Mac | Windows PC |
|---|---|---|
| Does | code, text, the list of lines, placeholder files, the queue, the app's index | recordings |
| Writes | everything except the items on the right | `public/audio/kitty/**/*.mp3`, `scripts/voice/.local-cache/made.json`, `flagged.json` (local only) |
| Routine | push when lines changed; `git pull` to get recordings | `run.ps1`: pull, record, commit, push |

Each machine writes its own files only, so a pull never meets a clash. On the PC one command does
everything; on the Mac a `git pull` brings the new recordings, and the next build rebuilds the app's
index by itself.

## What is waiting

`scripts/voice/queue.json` lists every file to record as of the Mac's last push: its path, language,
cue id, the text as it will be spoken, and why (`new`: the file is the placeholder clip; `reworded`:
the line changed since its recording). `run.ps1` prints the live count when it starts.

The queue is information for you. The generator works out what to make by itself each time, from
`voice-cues.json`, the files in `public/audio/kitty/` and `scripts/voice/.local-cache/made.json`.

## Once: setup

Needs: Git, Python 3.11 (`winget install --id Python.Python.3.11 -e`) and a current NVIDIA driver.
Nothing else. If `py` opens an "Open with" dialog, an empty file `C:\Windows\System32\py` shadows the
launcher: delete it from an administrator PowerShell.

```powershell
git clone https://github.com/candemirmehmet/ki-tty.git
cd ki-tty
powershell -ExecutionPolicy Bypass -File scripts\voice\windows\setup.ps1
```

Setup builds `scripts\voice\.venv`, installs torch 2.6.0 with CUDA and the pinned voice packages,
and stops with a message if torch cannot see the card or a reference voice is missing. The first
run downloads the voice model (a few GB) into the Hugging Face cache of your user folder and the
Whisper model (1.5 GB) into `%USERPROFILE%\.cache\whisper`.

Record on `main`: the Mac merges finished work there.

## Each time: record

Three commands, run from the repo folder. Nothing else needs to stay open:

```powershell
scripts\voice\windows\voice.cmd start      # records every line left, batches of 50, in the background
scripts\voice\windows\voice.cmd status     # made and left, words an hour, about when it is done
scripts\voice\windows\voice.cmd stop       # finishes the current file, commits, pushes, ends
```

Also `voice.cmd stop-now` (ends at once; the next start commits what was made) and `voice.cmd log`
(the last 30 lines of the log). Starting again goes on where it stopped: `made.json` and `flagged.json`
are saved after every file, so nothing finished is lost. The run keeps the PC awake. When it starts it
pulls the newest lines and commits and pushes what a stopped run left. It commits after every batch and
pushes every 10 batches and at the end. It sets its own git pull options, so a global `pull.rebase`
setting does not stop it, and it writes the log in UTF-8, so Turkish letters read right.

Progress is counted in words, not files: a file holds 1 to 59 words.

To run in a window instead, with options:
`powershell -ExecutionPolicy Bypass -File scripts\voice\windows\run.ps1`

| Option | Effect |
|---|---|
| `-Batch 50` | files per batch; each batch starts with fresh memory |
| `-PushEvery 10` | push after this many batches (every batch is committed) |
| `-Lang de` | only German (or `tr`) |
| `-Max 300` | stop after 300 files |
| `-NoPush` | commit, leave the push to you |
| `-NoCommit` | record only |
| `-NoPull` | skip the pull at the start |

## Speed

One run at a time: two recording processes overflow the card's 10 GB into shared memory, and both slow
down about sixfold. The card is the limit. A faster CPU or more RAM does not help, a 48 kbps MP3 gives
no speed, and the RTX 3080's LHR lock does not matter here.

Measured on the RTX 3080: about 3,400 to 5,600 words an hour. The full remake of 7,676 files took
about 16 hours (2026-12-15 to 2026-12-16); 1,690 new files took about 4 hours (2027-01-01).
`voice.cmd status` shows the live speed.

## Where every file goes

| What | Path (from the repo root) |
|---|---|
| A recording | `public/audio/kitty/<de or tr>/<cueId>.mp3` |
| What each recording was made from | `scripts/voice/.local-cache/made.json` |
| Takes still flagged after the last try, to listen to | `scripts/voice/.local-cache/flagged.json` |
| The run log (stays on this PC) | `scripts/voice/.local-cache/run-windows.log` |
| Asks a running run to stop | `scripts/voice/.local-cache/stop` |

The generator builds every path from its own location, so it writes to the same places from any
folder. It never deletes a file.

## After a run, on the Mac

`git pull`. The app looks a recording up in `src/play/kit/voice-index-de.ts` and `voice-index-tr.ts`;
every build rebuilds them
(`npm run build` starts with `npm run voice:cues`), so the hosted site is right without any further
step. For the dev server, run `npm run voice:cues` once after the pull, then `npm run voice:queue`,
and commit the refreshed files.

## If something goes wrong

- **"torch cannot see the graphics card"**: update the NVIDIA driver and run setup again.
- **Out of memory on the card**: close games and browsers that use the card, and make sure no second run is recording.
- **Thousands of files queued where a few hundred were expected**: stop, unless `GENERATOR_VERSION`,
  a setting or a reference voice was changed on purpose. Something else makes recorded files look
  stale. Do not let it run.
- **The push is refused**: the recordings are committed locally and nothing is lost. Run
  `git pull --rebase --autostash`, then `git push`.
- **"two batches in a row made no files. Stopping"**: a line that fails every time is skipped and the
  run goes on, so every other line gets recorded. Once only such lines are left, two batches make nothing
  and the run stops, then commits and pushes what it made. The log shows the file on the line before
  each `failed, skipped: ...`. For the empty-audio error `max(): Expected reduction dim 1 to have
  non-zero size`, the voice needs other words for it in `SAY_INSTEAD` in the generator (a code change
  for the Mac; see `scripts/voice/README.md`); then pull and `voice.cmd start` again.
- **Playing a game while it records**: the run held about 8.5 of the card's 10 GB (nvidia-smi,
  2027-01-01). A game at medium settings slows the run; nothing breaks, and every take is still checked
  by Whisper. `voice.cmd status` shows the speed after a few minutes; `voice.cmd stop` first for full settings.
