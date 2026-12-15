# KI-tty's recorded voice

KI-tty's fixed lines can be played from recordings instead of the computer's voice. Making them
runs apart from coding: the owner or the `ki-tty-voiceover` agent (`.claude/agents/ki-tty-voiceover.md`)
does it whenever the script changes.

## The contract

The voice script, `scripts/voice/voice-cues.json`, is the one source both sides work from. It is
checked in.

- **Each cue** has a `cueId`, the German line (`primaryText`), the Turkish line (`secondaryText`),
  an `emotion`, a `voiceRole` (`playful` or `mentor`), a `styleDirection` and optionally a
  `voiceOverride` (a Gemini voice name).
- **The naming rule:** `cueId` is `<kit or story>.<key path>` from the line's place in its `text.ts`,
  in lower case with dots and underscores only, for example `rows.ex.choco.intro`.
- **The folder:** a cue's recordings are `public/audio/kitty/de/<cueId>.mp3` and
  `public/audio/kitty/tr/<cueId>.mp3`. Nothing else is needed for the app to find them.

Who writes what:

| Who | Writes | Never touches |
|---|---|---|
| The owner | the lines in `src/play/**/text.ts`; emotion and style edits in `voice-cues.json` | |
| `npm run voice:cues` (coding side) | `voice-cues.json` and the app's index `src/play/kit/voice-index.ts` | recordings |
| `npm run voice:make` (voice-over side) | the MP3 files and `public/audio/kitty/voice-manifest.json` | code, text, the script |
| The app | nothing | the manifest (it never reads it) |

The app reads only the index: exact line to `cueId`, per language. For a line in the index it plays
`/audio/kitty/<lang>/<cueId>.mp3`, assuming the file is there. If it is missing or fails to load, the
line is spoken by the browser voice, with nothing on screen or in the app's console (the browser's own
network panel may still list the failed request). So code and recordings can arrive in any order.

The manifest is the generator's own record: which files it made, from which text and how long they are.

## The three steps

1. `npm run voice:cues` reads every `text.ts` and rewrites the script and the index. Lines that
   are new get an emotion and style suggested from their key name (an opening, a question, KI-tty
   wrong on purpose, a gentle line after a miss, counting help, the big idea, a cheer). Fields a person
   already set stay as they are; delete a field to get the suggestion back. The texts are always
   refreshed from `text.ts`.
2. Review `voice-cues.json`: the emotion and style of each line. Change wording only in `text.ts`.
3. `npm run voice:make` makes the files that are missing, or whose line changed since they were
   made. `--dry-run` lists them and the characters that would be sent, and sends nothing.
   `--only rows.` limits a run to cue ids starting with `rows.`; `--force` remakes them even if
   unchanged. A line that fails is reported and skipped; the run goes on.

The generator sends every line's text, and its style direction, to Google's Gemini API. It reads the
key only from the `GEMINI_API_KEY` environment variable; keep the key in the Keychain and pass it
without writing it to a file:

```bash
GEMINI_API_KEY=$(security find-generic-password -s ki-tty-gemini -a api_key -w) npm run voice:make
```

## Good to know

- Lines made by functions contain numbers that change (`counted(n)`, practice rounds). They cannot be
  recorded ahead and keep the browser voice. `voice:cues` prints how many per story.
- "KI-tty" in a line is sent for speaking as "Kitty", so it is not spelled out.
- The same line under two cue ids plays the first cue's file.
- The sound switch, the "wait for her first click" rule and queued lines work the same for
  recordings as for the browser voice.

## Recording on the Windows PC

The lines without a recording are recorded on the Windows PC with the NVIDIA card:
`scripts/voice/windows/README.md`. What is waiting is listed in `scripts/voice/queue.json`
(`npm run voice:queue` rebuilds it; do that after `npm run voice:cues` whenever lines change).
A line without a recording holds a copy of `scripts/voice/placeholder/todo.mp3` under its own file
name; the app leaves such a line out of its index and reads it with the device voice.
