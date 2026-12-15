# Recording KI-tty's voice on Windows

The Windows PC with the NVIDIA card records the lines that have no recording yet. It runs the same
generator as the Mac (`scripts/voice/generate-voices-local.py`, Chatterbox Multilingual) with the
same reference voices, so new files sound like the ones already recorded.

**Status: written on the Mac, not yet run on Windows.** The first run is the test. If setup or a
run fails, the message says what to do; anything else, bring the log to a session.

## What is waiting

`scripts/voice/queue.json` lists every file to record: its path, language, cue id, the text as it
will be spoken, and why (`new`: the file is the placeholder clip; `reworded`: the line changed since
its recording). Its `summary` has the totals. The queue is rebuilt with `npm run voice:queue` on the
Mac whenever stories change, and by `run.ps1` at the end of each run.

The queue is information for you. The generator works out what to make by itself each time, from
`voice-cues.json`, the files in `public/audio/kitty/` and `scripts/voice/.local-cache/made.json`.

## Once: setup

Needs: Git, Python 3.11 (python.org, with the `py` launcher), a current NVIDIA driver. Node.js is
optional (see "After a run").

```powershell
git clone https://github.com/candemirmehmet/ki-tty.git
cd ki-tty
git switch task/0030-play-app
powershell -ExecutionPolicy Bypass -File scripts\voice\windows\setup.ps1
```

Setup builds `scripts\voice\.venv`, installs torch 2.6.0 with CUDA and the pinned voice packages,
and stops with a message if torch cannot see the card or a reference voice is missing. The first
run downloads the model (a few GB) into the Hugging Face cache of your user folder.

Use the branch that holds the newest stories. Today that is `task/0030-play-app`; once it is merged,
`main`.

## Each time: record

```powershell
powershell -ExecutionPolicy Bypass -File scripts\voice\windows\run.ps1
```

It pulls, records in batches of 100, rebuilds the queue and the app's recording index, commits and
pushes. Stop it with Ctrl+C at any time: finished files stay, and the next run goes on where it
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
| What is left | `scripts/voice/queue.json` |
| The app's index of recordings | `src/play/kit/voice-index.ts` |
| The run log (stays on this PC) | `scripts/voice/.local-cache/run-windows.log` |

The generator builds every path from its own location, so it writes to the same places from any
folder. It never deletes a file.

## After a run

The app looks a recording up in `src/play/kit/voice-index.ts`; a line whose file is still the
placeholder clip is left out and read by the device voice. With Node.js on the PC, `run.ps1`
rebuilds the index. Without it, run `npm run voice:cues` on the Mac after `git pull` and commit the
index there.

## If something goes wrong

- **"torch cannot see the graphics card"**: update the NVIDIA driver and run setup again.
- **Out of memory on the card**: close games and browsers that use the card, run with `-Batch 50`.
- **Thousands of files queued where a few hundred were expected**: stop. Something makes recorded
  files look stale (a changed reference voice or package version). Do not let it run.
- **The push is refused**: the Mac pushed in the meantime and both sides changed the same file. The
  recordings are committed locally; nothing is lost.
- **One line fails every time**: the run skips it and goes on; it stays in the queue.
