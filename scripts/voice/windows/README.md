# Recording KI-tty's voice on Windows

The Windows PC with the NVIDIA card records the lines that have no recording yet. It runs the same
generator as the Mac (`scripts/voice/generate-voices-local.py`, Chatterbox Multilingual) with the
same reference voices, so new files sound like the ones already recorded.

**Status: written on the Mac, not yet run on Windows.** The first run is the test. If setup or a
run fails, the message says what to do; anything else, bring the log to a session.

## How the two machines share the work

| | Mac | Windows PC |
|---|---|---|
| Does | code, text, the list of lines, placeholder files, the queue, the app's index | recordings |
| Writes | everything except the two items on the right | `public/audio/kitty/**/*.mp3`, `scripts/voice/.local-cache/made.json` |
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

Needs: Git, Python 3.11 (python.org, with the `py` launcher) and a current NVIDIA driver. Nothing else.

```powershell
git clone https://github.com/candemirmehmet/ki-tty.git
cd ki-tty
powershell -ExecutionPolicy Bypass -File scripts\voice\windows\setup.ps1
```

Setup builds `scripts\voice\.venv`, installs torch 2.6.0 with CUDA and the pinned voice packages,
and stops with a message if torch cannot see the card or a reference voice is missing. The first
run downloads the model (a few GB) into the Hugging Face cache of your user folder.

Record on `main`: the Mac merges finished work there.

## Each time: record

```powershell
powershell -ExecutionPolicy Bypass -File scripts\voice\windows\run.ps1
```

It pulls, records in batches of 100, commits the recordings and pushes. Stop it with Ctrl+C at any time: finished files stay, and the next run goes on where it
stopped. Options:

| Option | Effect |
|---|---|
| `-Lang de` | only German (or `tr`) |
| `-Max 300` | stop after 300 files |
| `-Batch 50` | smaller batches, if the card runs out of memory |
| `-NoPush` | commit, leave the push to you |
| `-NoCommit` | record only |
| `-NoPull` | skip the pull at the start |

A try-out before the first long run: `run.ps1 -Max 10 -NoCommit`, then listen to the ten files.

## Where every file goes

| What | Path (from the repo root) |
|---|---|
| A recording | `public/audio/kitty/<de or tr>/<cueId>.mp3` |
| What each recording was made from | `scripts/voice/.local-cache/made.json` |
| The run log (stays on this PC) | `scripts/voice/.local-cache/run-windows.log` |

The generator builds every path from its own location, so it writes to the same places from any
folder. It never deletes a file.

## After a run, on the Mac

`git pull`. The app looks a recording up in `src/play/kit/voice-index.ts`; every build rebuilds it
(`npm run build` starts with `npm run voice:cues`), so the hosted site is right without any further
step. For the dev server, run `npm run voice:cues` once after the pull, then `npm run voice:queue`,
and commit the two refreshed files.

## If something goes wrong

- **"torch cannot see the graphics card"**: update the NVIDIA driver and run setup again.
- **Out of memory on the card**: close games and browsers that use the card, run with `-Batch 50`.
- **Thousands of files queued where a few hundred were expected**: stop. Something makes recorded
  files look stale (a changed reference voice or package version). Do not let it run.
- **The push is refused**: the recordings are committed locally and nothing is lost. Run
  `git pull --rebase`, then `git push`.
- **One line fails every time**: the run skips it and goes on; it stays in the queue.
