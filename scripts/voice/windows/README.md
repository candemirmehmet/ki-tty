# Recording KI-tty's voice on Windows

The Windows PC with the NVIDIA card records the lines that have no recording yet. It runs the same
generator as the Mac (`scripts/voice/generate-voices-local.py`, Chatterbox Multilingual) with the
same reference voices, so new files sound like the ones already recorded. Every take is checked by
ear with Whisper and made again when it has a ghost or a garble (`scripts/voice/README.md`).

**Status:** setup and a trial run worked on the RTX 3080 on 2026-12-15. If setup or a run fails,
the message says what to do; anything else, bring the log to a session.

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
scripts\voice\windows\voice.cmd status     # made, left, files an hour, about when it is done
scripts\voice\windows\voice.cmd stop       # finishes the current file, commits, pushes, ends
```

Also `voice.cmd stop-now` (ends at once; the next start commits what was made) and `voice.cmd log`
(the last 30 lines of the log). Starting again goes on where it stopped. The run keeps the PC awake,
commits and pushes every 10 batches and at the end, and pulls the newest lines when it starts.

To run in a window instead, with options:
`powershell -ExecutionPolicy Bypass -File scripts\voice\windows\run.ps1`

| Option | Effect |
|---|---|
| `-Batch 50` | files per batch; each batch starts with fresh memory |
| `-PushEvery 10` | commit and push after this many batches |
| `-Lang de` | only German (or `tr`) |
| `-Max 300` | stop after 300 files |
| `-NoPush` | commit, leave the push to you |
| `-NoCommit` | record only |
| `-NoPull` | skip the pull at the start |

One run at a time: two recording processes do not fit in the card's 10 GB and both slow to a crawl.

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
- **Out of memory on the card**: close games and browsers that use the card, run with `-Batch 50`.
- **Thousands of files queued where a few hundred were expected**: stop, unless `GENERATOR_VERSION`,
  a setting or a reference voice was changed on purpose. Something else makes recorded files look
  stale. Do not let it run.
- **The push is refused**: the recordings are committed locally and nothing is lost. Run
  `git pull --rebase`, then `git push`.
- **One line fails every time**: the run skips it and goes on; it stays in the queue.
