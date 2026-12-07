# KI-tty: project rules for every session and agent

KI-tty is a bilingual (German/Turkish) learning web app for an 8-year-old, guided by KI-tty the
cat. Personal project, not client work.

## Read before acting

1. `docs/README.md`: knowledge base map
2. `docs/SPEC.md`: what we build; section 16 is the acceptance criteria
3. For content: `docs/catalogue.md`, `docs/content/` and `docs/style-guide.md`. `docs/archive/` is history; read it
   only where the catalogue points to a task's full text.
4. `docs/adr/README.md`: every decision and its status. Only **accepted** ADRs are binding;
   **proposed** ones are the current direction but may change.

## Reading files

- **Code you will not edit**: `rtk read <file> -l aggressive` (signatures only) or `rtk grep`.
  Read the full body (`cat -n <file>`) only for a file you are about to change or must quote.
- **Long documents** (`docs/SPEC.md`, `docs/catalogue.md`, a scenarios file, a long task): read
  the sections you were pointed to, not the whole file. `rtk grep -n '^#' <file>` lists the
  headings; `sed -n '<from>,<to>p' <file>` reads the range.
- **Read a file once per session.** Read it again only after you changed it, and then only the
  changed range.

## Stack

React, Motion (`motion/react`), TypeScript and Vite (ADR-0012). KI-tty is layered SVG animated
in code. Respect calm mode and `prefers-reduced-motion` in every animation (ADR-0018).

## Hard rules

- **No AI at runtime, no server, no network requests after load** (ADR-0002, ADR-0003).
- **No timers, scores, points, stars or leaderboards** anywhere in the interface (ADR-0007).
- **German text: Swiss Standard spelling, never "ß". Turkish text: full alphabet (ç, ğ, ı, ö, ş, ü)** (ADR-0008).
- Every drag also works as click-to-place and from the keyboard; click targets at least 48 px (ADR-0010).
- Stories live in data files; adding a story needs no code change (ADR-0011).
- Never edit an accepted ADR's decision; write a new ADR that supersedes it.
- Child-facing text is never final until a person has approved it (ADR-0015). Agents draft only.
- **Commits happen only after the project owner approves**, at the merge gate. No pushes.
- **No Claude/AI attribution in commits**: no Co-Authored-By trailer, no "Generated with" line.
- No em or en dashes in any document or child-facing text.
- **No new proposal files.** New ideas go into the spec, the catalogue or an ADR, so agents read one source.

## Agent pipeline (ADR-0017)

`/ki-tty-build <goal>` runs plan, split, code, review, test, with approval gates.
Agents: `ki-tty-planner`, `ki-tty-splitter`, `ki-tty-coder`, `ki-tty-reviewer`, `ki-tty-tester`.
Plans live in `docs/plans/`, tasks in `docs/tasks/` (format in `docs/tasks/README.md`).
No agent reviews or tests its own work.
Light Scrum (ADR-0025): every task has a Story; each plan is a sprint in `docs/sprints/`, reviewed
by a playtest with the child and closed by a retro whose lessons go into these instructions.
Screen work (ADR-0026): a task that changes what she sees waits for its design session, held with
the owner (and the child for her choices) before the group's first task.

## Working order until the first playable version (owner, 2026-12-07)

After four days nothing was playable: most code and tests guarded content that did not exist yet,
and each small task went through review, scenarios, mutation probes and fix rounds. Until she can
play module 1:

- **Playable first.** Build vertical slices she can click: a screen, the minimum content for it and
  its flow in one task. Compiler, check and review-sheet work waits unless the slice cannot ship without it.
- **The gate is CI plus one review:** typecheck, the test suite, one reviewer. No scenario plans and
  no mutation probes for screen work; for compiler or checker logic only when the owner asks.
- **Harden for the real users:** a child, a parent who writes the content, an offline app. No tests
  and no follow-ups for attacker inputs (alias bombs, huge keys, prototype keys).
- **Test what she or the author can see.** One test per behaviour, not one per review remark.
- **Tasks that edit the same files run one after the other**, not in parallel worktrees
  (`content/fixtures/ui/ui.yaml`, `SHELL_LINES`, the review sheet).
- **Follow-ups go to the parked list**, never into the running task. Parked until after the first
  playtest: 0024 compiler hardening, 0018 audio, 0026 cat picker, 0021 offline.
- **Work runs through Workflow pipelines** (task file, worktree, coder, one review, test run); the
  main session merges and reports.
- **Models:** Opus for coders and their fix rounds. Sonnet for test runs and the review of a small
  task. Fable only for a really difficult task or an extensive review, named as such in the
  workflow script.

## Lessons from retros

- If `package.json` changes, regenerate `package-lock.json` in the same task.
- Schemas and validators reject unknown keys.
- If npm fails with EACCES on its cache, pass `--cache` with a temporary directory; never sudo.
- **A refused command or write is reported, never retried in another form**, and never handed to
  another agent to run.
