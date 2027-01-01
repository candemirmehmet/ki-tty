# Working rules for KI-tty

Everything the owner has asked for about how this project is built, written and reported, in one
place, so that a session on any machine works the same way. `CLAUDE.md` holds the project's hard
rules; this page adds the owner's later decisions and, where the two differ, this page is newer.

Last brought up to date: 2027-01-01.

## 1. What we build, and for whom

- A bilingual (German and Turkish) learning app for a girl of 8, in class 3, guided by the cat KI-tty.
- **What she can play is the measure.** Every run of work adds something she can see or do. Engine,
  compiler, checks and documents get no new work unless the owner asks.
- **She finds the idea herself.** A story shows the slow way first, lets her try, puts a wrong claim
  in front of her to judge, and only then names the trick. Then practice with new random numbers, in
  a normal and a steep band.
- **Push her.** Hard topics stay in when the board lets her discover the idea. She is ahead of her
  class; every story has a steeper band.
- **More picture, fewer words.** Pictures and moves carry the idea; a line says what the picture cannot.
- **Topics** come from the Swiss (Lehrplan 21) and the Turkish (MEB) primary curricula, never the US one.
- **Family in the stories:** Papa, Mama, Opa, Oma. In Turkish baba, anne, dede, babaanne, lower case
  inside sentences. No cousins.
- **No timers that press her, no scores, points, stars or counts of right answers,** anywhere.
- **The home page** is a door per category; a story sits behind exactly one door.

## 2. Child-facing text

- **Draft until a person approves it.** Agents draft; the owner approves, and a native speaker reads
  the Turkish.
- **Positive wording.** A line says what is and what to do. No "nicht X", "kein", "değil", "do not"
  contrasts. A wrong claim she must judge may be a claim (marked `// neg-ok: why` on its line); its
  correction is positive.
- **Each language at home.** German follows Swiss norms: Franken and Rappen, Swiss everyday words
  (Guetzli, Znüni, Säckli), "ss" and never "ß", "halb vier" for 3:30. Turkish follows Turkish norms:
  lira and kuruş, the full alphabet, "üç buçuk", akrep and yelkovan for the clock hands, correct
  suffixes after numbers. Never lira in German, never frank in Turkish, never one language
  translated word for word into the other.
- **No em or en dashes** in any text or document.
- A number next to a word goes through the helpers in `src/play/kit/numbers.ts`.
- A story's lines live in its own `text.ts`, both languages side by side.

## 3. Screen and interaction

- Every drag also works by click and from the keyboard. Targets are at least 48 px and do not overlap.
- Every animation has a calm form (calm mode and `prefers-reduced-motion`).
- A story's area is about 660 by 640 px; the buttons under a board stay in one row.
- **The right answer is never findable by colour or position.** Vary where it sits.
- The show-me hand points at what to do next, never at the answer.
- At most 9 steps per story. Practice is entered by "Jetzt üben" and continued by "Nochmal".
- The kit guide `src/play/kit/README.md` is binding for every story.

## 4. How work is done

- **Plan first.** A substantial change (new stories, kit changes, anything touching several stories)
  gets a written plan, stress-tested with the installed engineering skills, then the owner's review,
  then execution. The plan names the number of agents and their models.
- **At small gates take the recommended option** and report the choice. A question the owner left
  unanswered: take the pragmatic option and say so.
- **A team of role agents, wave by wave:** product owner, business analyst, teacher and child
  psychologist, UX expert, architect, engineers, scrum master. Scripts are reviewed before anything
  is built; built stories are reviewed by agents that did not build them; then a fix round.
- **Models:** Opus for coders, fix rounds, reviews and thinking. Sonnet only for mechanical runs.
  The strongest model only for really hard tasks or extensive reviews.
- **Agents' limits:** they write only in their own story folder, with the editor tools, never through
  a shell script. No git writes, no browser, no build, no `voice:cues`, no tests. The main session
  builds shared parts, runs the checks, commits, merges and pushes.
- **Checks:** `npx tsc -p tsconfig.app.json --noEmit`, `npm run text:check`, `npm run build`,
  `npx vitest run --project play`. Small tests for maths, practice generators and kit helpers only
  (`tests/play`, `npx vitest run --project play`), plus the main session's screen walk (`npm run walk`).
- **Seen on a screen** is a separate thing from reviewed. Say which of the two has happened.
- **The owner's go-ahead between waves.** After building, the next step is his playing, then hers.
- **A refused command or write is reported,** never retried in another form and never handed to
  another agent.
- **Nothing is deleted** outside a scratch folder without the owner's word. Voice files and voice
  generation files are never deleted.
- The dev server is started only when the owner asks. A script that checks the app in a browser
  plays no sound.

## 5. Git and the repository

- The repository is **public**: `github.com/candemirmehmet/ki-tty`. It is a personal project.
- **No trace of an employer or of any client** in files, commit messages, branch names or commit
  authors. Sweep before every push.
- Commits are authored with the GitHub private address of the repository's owner (set in the
  repo's git config); never a work address.
- **No AI attribution in commits or pull requests:** no co-author trailer, no "generated with" line.
- Commit, merge to `main` and push are wanted once the checks pass; `main` is what gets hosted.
- No secret in the repo or in a chat. Keys live in the operating system's credential store.
- No new proposal files in the repo. Plans and reports stay outside it; this page, the spec, the
  catalogue and the ADRs are the sources agents read.

## 6. Voice

- One generator for both machines, with the same reference voices: `scripts/voice/` (ADR-0027).
- **The voice is lively, human and motivating; quality first, but a full run takes hours, not days.**
  Every take is checked by ear with Whisper and made again when it has a ghost, a garble or a doubled
  word; takes still flagged are listed in `scripts/voice/.local-cache/flagged.json` for a person to hear.
- **A new or reworded line gets no recording by default.** It gets a copy of the placeholder clip
  under its own file name, and the app reads it with the device voice until it is recorded.
- **The Mac codes, the Windows PC records.** The PC writes only recordings and the record of what
  each was made from; the Mac writes everything else. See `scripts/voice/windows/README.md` and the
  project skill `ki-tty-voices`.
- After lines change: `npm run voice:cues`, placeholder files, `npm run voice:queue`, one commit.
- A recording's path is always `public/audio/kitty/<de or tr>/<cueId>.mp3`.

## 7. Skills, agents and scripts

What a Claude Code session needs on a new machine, beyond a clone of this repo:

| What | Where it comes from | Used for |
|---|---|---|
| `mattpocock-skills` plugin (`grilling`, `codebase-design`, `code-review`) | the official plugin marketplace; `.claude/settings.json` in this repo enables it, or install by hand: `/plugin install mattpocock-skills@claude-plugins-official` | stress-testing a plan before the owner sees it, module design, review after a build |
| Workflow tool and its `workflow-authoring` reference | built into Claude Code | running the role agents of a wave |
| `ki-tty-voices` skill | this repo, `.claude/skills/` | the voice routine on both machines |
| `ki-tty-*` agents and `/ki-tty-build` | this repo, `.claude/agents/` and `.claude/commands/` | the older plan, split, code, review pipeline |
| Wave workflow scripts | this repo, `tools/workflows/` | examples to copy for the next wave |

Nothing else is needed. The app itself needs Node.js; recording needs Python 3.11 (3.12 also works).

## 8. How to report to the owner

- **The answer first,** then the reasons. Short paragraphs, plain words, full sentences.
- Say what was done, what was checked and how, and what was not checked. "Written but never run" is
  never reported as verified.
- After a run of agents: how many agents, how many minutes, how many tokens.
- Name every decision taken for the owner, and every open decision that is his.
- Report mistakes and refusals plainly, with what was done about them.
- When a request can be read two ways and the difference matters, ask one short question with a
  recommendation.

## 9. Open points on 2027-01-01

- All child-facing text is draft; the Turkish needs its native reading.
- The 19 newest stories are reviewed in code but not yet played by the owner or the child.
- Every line is recorded with the checked generator (13,658 files, 2027-01-01). 57 takes are still
  flagged after all tries and wait for a person to hear them (`scripts/voice/.local-cache/flagged.json`,
  on the Windows PC, not in git). One of them is the Turkish "on" (`tr/num.n10`), spoken as "Onnn!":
  Whisper flags it because it compares against that spelling.
- Found in review, not yet fixed: on the hosted site, a failed background preload of a story chunk
  reloads the whole page and uses up the one reload allowed until a story next loads
  (`src/play/kit/lazy-story.ts`, `preloadStory`, then `begin`, then `reloadOnce`); a stale take
  whose remake comes out byte for byte the same stays stale for good (`scripts/voice/takes.ts`).
- 44 files have no line any more, 22 per language: 20 older recordings and the placeholder clips
  `clock_day.t.card_oma9` and `twice_as_big.taken_spot`. The app's index leaves them out, so they are
  never played. They stay until the owner says otherwise.
- Hosting on Cloudflare Pages is prepared (`docs/hosting.md`), not yet set up.
- Waves 3 to 6 of the story plan and the livelier KI-tty (`docs/tasks/0031-livelier-ki-tty.md`)
  wait for the playtest.
- Three weaknesses of the shared clock are worked around inside stories: hands that stand close
  together are hard to tap apart, the knob can cover the 12, and a new spoken line cuts a running count.
