---
id: 0015
title: App shell: data, language toggle, calm mode, draft badge
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0002, 0008]
branch: task/0015-app-shell
---

## Story
As the child, I want to switch between German and Turkish on every screen and turn on calm mode, so that the app works in my language at my pace.

## Goal
The frame every screen sits in: loading compiled data, the language toggle, `lang` attributes down to
inline parts, calm mode, and the draft badge. Rough cut item 10, part 1.


## Acceptance criteria
- [ ] First, `tests/component` and `tests/setup` get their own TypeScript project with DOM and Node types, `tsconfig.node.json` no longer includes them, and `npm run typecheck` checks all three projects, so a DOM type in `src/ui` cannot break the Node project (owner, gate 3 of task 0003).
- [ ] The app loads `/data/<module>.structure.json` and the chosen language's file, served from the compiled folder (task 0008), from its own origin only.
- [ ] The language toggle sits in the frame around every screen, is reachable with Tab, measures at least 48 by 48 px, and the choice is kept in localStorage and restored (plan criterion, first half; keeping task state is in task 0019).
- [ ] A Line component renders German with `lang="de-CH"` and Turkish with `lang="tr"`, and gives each inline part its own `lang`, in both directions (component test on a mixed line; plan criterion).
- [ ] Calm mode is on when `prefers-reduced-motion: reduce` matches, and a manual switch behind a small settings button turns it on and off; the choice is kept in localStorage. One context exposes calm mode to every component (ADR-0018).
- [ ] In calm mode the shell's transitions are fades only: no spring or bounce transition is used (component test on the Motion config).
- [ ] A draft module's screens show the "Entwurf / Taslak" badge; an approved fixture module shows none (plan criterion).
- [ ] `ui.yaml` gets its own schema shape (shared interface lines, not scenario or practice entries), added to `src/schemas/story.ts` with tests, since the module schema is strict and rejects other keys (owner, gate 3 of task 0002; moved here from task 0014 so the shell can start before the content)
- [ ] Until task 0014 writes `content/src/ui.yaml`, the shell runs on a fixture `ui` module in `content/fixtures/` with the lines it needs, marked as placeholders. All shell text comes from the compiled `ui` module: a test searches `src/ui/` for the German and Turkish words of the `ui` module and finds none.
- [ ] No timer, score, point, star, streak or count is rendered by the shell (component test).
- [ ] Visuals stay neutral (system font, plain layout, no colours beyond defaults): this task builds the shell's behaviour; the look chosen in design session D1 is applied in task 0025, so this task does not wait for D1 (split on 2026-12-06).

## Spec and ADR references
- SPEC sections 7, 16 and 17; `docs/style-guide.md` C6
- ADR-0002, ADR-0003, ADR-0008, ADR-0009, ADR-0018
- Plan 0001 section 3.7; decision D7

## Test plan
- Write first: `tests/component/LanguageToggle.test.tsx`, `tests/component/Line.test.tsx`, `tests/component/CalmMode.test.tsx`, `tests/component/DraftBadge.test.tsx`, `tests/unit/no-ui-literals.test.ts`.
- Commands: `npm test -- tests/component tests/unit/no-ui-literals.test.ts`, `npm run build`, `npm run typecheck`.

## Review gates remaining for a person
- The parent decides whether the calm mode switch may sit in the shell until the parent corner exists (plan risk "Needs the parent").

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
