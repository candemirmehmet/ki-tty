# Sprint 01: She plays the M1 warm-up and endless swap practice

| | |
|---|---|
| **Plan** | [docs/plans/0001-walking-skeleton.md](../plans/0001-walking-skeleton.md) |
| **Sprint goal** | She plays the M1 opener and warm-up, then swap practice with new numbers each round, in German and Turkish, offline |
| **Status** | running (started at gate 2 of plan 0001; Light Scrum added mid-sprint, ADR-0025) |

## Stories
| Task | Story |
|---|---|
| [0001](../tasks/0001-scaffold-app-at-root.md) | As an author, I want an empty app that builds, tests and runs at the repository root, so that every later task has one place to go. |
| [0002](../tasks/0002-one-schema-for-both-kinds.md) | As an author, I want one schema for scenarios and practice, shared by compiler and engine, so that content and code cannot drift apart. |
| [0003](../tasks/0003-safe-expression-evaluator.md) | As an author, I want practice rules written as safe expressions, so that a generator can say "a minus b is not negative" without any code running from content. |
| [0004](../tasks/0004-seeded-draws-bands-and-sets.md) | As the child, I want each practice round to bring new numbers that fit my level, so that practice never goes stale; as the parent, I want any round replayable from its seed. |
| [0005](../tasks/0005-number-words-and-placeholders.md) | As the child, I want numbers in KI-tty's text written as proper German and Turkish words, so that what I read is right in both languages. |
| [0006](../tasks/0006-checkers-multi-choice-why.md) | As the child, I want my choices and my reason checked fairly, so that I learn from what I actually picked. |
| [0007](../tasks/0007-engine-task-runner.md) | As the child, I want every task to move step by step the same way, story or practice, so that I always know what comes next. |
| [0008](../tasks/0008-content-compiler-core.md) | As an author, I want to write a module in one YAML file and compile it, so that a mistake stops the build before it reaches her. |
| [0009](../tasks/0009-practice-instantiation.md) | As the child, I want a practice item to play like a story task, with numbers I have not just seen, so that repeating feels new. |
| [0010](../tasks/0010-compiler-test-draws-and-show.md) | As the parent, I want the compiler to try every generator many times and show me samples, so that a bad draw is caught before she meets it. |
| [0011](../tasks/0011-review-sheet.md) | As the parent, I want one review sheet per module with German and Turkish side by side, so that I can approve content in one sitting. |
| [0012](../tasks/0012-text-checks-1-to-7.md) | As the parent, I want spelling and tone rules checked by the build, so that my review time goes to meaning. |
| [0013](../tasks/0013-structure-checks-8-to-13.md) | As the parent, I want structural rules (why steps, Gipfel prerequisites, twins, spoken numbers) checked by the build, so that a broken story never reaches my review. |
| [0014](../tasks/0014-m1-and-interface-content.md) | As the child, I want to meet KI-tty in the M1 opener and the swap warm-up, so that I can start my first thread. |
| [0015](../tasks/0015-app-shell.md) | As the child, I want to switch between German and Turkish on every screen and turn on calm mode, so that the app works in my language at my pace. |
| [0016](../tasks/0016-kitty-bubble-and-card.md) | As the child, I want to see KI-tty speak in a bubble and my task on a quiet card, so that I know who is talking and what to do. |
| [0017](../tasks/0017-keyboard-selectable-cards.md) | As the child, I want to choose cards with the keyboard or a click on big targets, so that answering is easy. |
| [0018](../tasks/0018-audio-player.md) | As the child, I want to hear KI-tty's line and press "Nochmal hören" to hear it again, so that I do not have to read everything alone. |
| [0019](../tasks/0019-task-screen.md) | As an author, I want any compiled task to play on one task screen, so that a new task needs data, not code. |
| [0020](../tasks/0020-swap-cards-and-m1-flow.md) | As the child, I want to play the M1 warm-up and then swap practice with new numbers, so that I can practise as long as I like. |
| [0022](../tasks/0022-multi-practice-items.md) | As the child, I want swap practice to ask "which cards stay the same?" with new cards each round, so that I can practise the swap idea, not only single answers. |
| [0023](../tasks/0023-review-sheet-layout.md) | As the parent, I want the review sheet laid out in the order she meets things, with the text as she sees it, so that I can approve a module quickly and safely. |
| [0024](../tasks/0024-compiler-hardening.md) | As the parent, I want the compiler to fail loudly and precisely on every authoring mistake, so that nothing broken or misleading reaches her or my review sheet. |
| [0025](../tasks/0025-shell-look-from-d1.md) | As the child, I want the frame around every screen to look and feel the way we chose together, so that the app feels like mine. |
| [0026](../tasks/0026-cat-picker.md) | As the child, I want to choose which KI-tty is mine, and change my mind later, so that the cat feels like mine. |
| [0021](../tasks/0021-offline.md) | As the parent, I want the app to work without internet after the first visit and contact no other site, so that she can use it anywhere, safely. |

## Design sessions
Mandatory before screen work (ADR-0026). The main session brings two or three variants built in
`prototype/`; the owner picks and adjusts; the child joins for her choices, at most fifteen minutes.

| Session | Covers tasks | Before | Held (date, who) | Decided, and the criteria it changed |
|---|---|---|---|---|
| D1: screen frame and KI-tty | 0025, 0016, 0017, 0018 | 0025 | 2026-12-06, owner (main session's recommended variants); KI-tty's look: she picks it in the app (task 0026, owner 2026-12-06) | Frame A "Top bar" (task 0025); bubble and card A "Comic and paper" (0016); cards B "Box tiles" at 72 px (0017); "Nochmal hören" A "Speaker pill" (0018); the calm mode switch stays behind the gear in the shell until the parent corner exists (gate of task 0015). KI-tty's look: all three cats are drawn (0016) and she picks hers in the app (0026) |
| D2: task screen and swap cards | 0019, 0020 | 0019 | 2026-12-06, owner delegated to industry best practice (research, three designs, judge panel); she tries the swap cards and the two claim variants at the playtest | KI-tty with bubble and path left, card then widget then action row right on the D1 grid, no scroll at 1280x600 (0019); Prüfen at the right end under the widget, ready on `canCheck`, not-ready explains itself on press, "Zurück" with icon plus Cmd+Z as undo (0019); reaction in the bubble and on the cards, no outcome tones, stays until she presses "Weiter" or "Nochmal schauen" in Prüfen's slot, gentle line stays for the retry, identical recommits show one chip (0019); the practice claim keeps its own "Weiter" and stays pinned while she works, merged variant tried with her first (0019); swap cards with a swap button as the main path, click-to-place and drag as extras, plain Tab keyboard, 72 px number tiles and tick tile, word chips "gleich / nicht gleich" only after a right answer, fade in calm mode (0020). Criteria changed: 0019 (layout, Prüfen, reaction, claim, new strings need review) and 0020 (widget states, three swap paths, 1280x600). Also 0018 (speaker pill replays the bubble on cards without audio) and 0014 (three cards at most, D2 strings). |

## Sprint review (playtest with the child)
Not yet: after task 0021 is merged. Protocol: `docs/guides/co-design-with-children.md`.

## Retro
Lessons so far, from tasks 0001 to 0003. The owner approves each row at the end of the sprint;
rows marked "applied" were added to the instructions when Light Scrum was introduced.

| What happened | Lesson | Where it went | Owner approved |
|---|---|---|---|
| Task 0001: `package.json` changed, `package-lock.json` stayed stale; two review rounds | Regenerate the lockfile in the same task whenever `package.json` changes | `ki-tty-coder.md`, `ki-tty-reviewer.md` | applied |
| Task 0002: the schema dropped unknown keys silently | Schemas and validators reject unknown keys | `ki-tty-coder.md`, `ki-tty-reviewer.md` | applied |
| npm's own cache had files the user could not write | On EACCES from the npm cache, pass `--cache` with a temporary directory; never sudo | `CLAUDE.md` | applied |
| A tester's write was refused; an agent rephrased refused commands | A refused command or write is reported, never retried in another form or handed to another agent | `CLAUDE.md` | applied |
| Task 0003: a tester probe ran `tsc` with a config that emits and wrote six `.js` files into `src/` | Probe configs set `noEmit` and live outside the repo; testers write nothing in the repo outside `tests/` and the task Log | `ki-tty-tester.md` | proposed |
| The main session restored an older `.gitignore`, then deleted every untracked file under `tools/voice`, removing the Chatterbox Python environment (rebuilt) | Delete only paths named explicitly, never a generated file list | `CLAUDE.md` | proposed |
