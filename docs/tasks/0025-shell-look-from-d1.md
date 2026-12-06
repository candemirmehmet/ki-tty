---
id: 0025
title: Shell look from design session D1
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0015]
branch: task/0025-shell-look-from-d1
---

## Story
As the child, I want the frame around every screen to look and feel the way we chose together, so that the app feels like mine.

## Goal
Apply the frame look chosen in design session D1 to the working shell of task 0015: layout of the frame, the language toggle, the calm mode switch behind the settings button, the draft badge. Split from task 0015 on 2026-12-06 so the shell's behaviour need not wait for D1.

## Design session
D1 in `docs/sprints/sprint-01.md`. Coding starts after it is held and the owner has approved the criteria it changes (ADR-0026).

## Acceptance criteria
- [ ] The frame, toggle, settings button and draft badge match the D1 picks recorded in the sprint file (below).
- [ ] Every target stays at least 48 by 48 px and reachable with Tab; calm mode and `prefers-reduced-motion` give fades only (component tests of task 0015 still pass).
- [ ] No timer, score, point, star, streak or count appears.
- [ ] D1 pick A, "Top bar": the logo, the draft badge as a pill and the controls sit in one bar at the top; the language toggle is a DE|TR pill whose highlight slides to the chosen language (a fade in calm mode); the settings button (gear) opens a small popover holding the calm mode switch, closed by Escape and by a click outside, with focus returning to the gear (component tests). Reference: variant A of tab 1 in the D1 prototype (`prototype/src/d1/frame.tsx`), redrawn in `src/ui/`, nothing imported from `prototype/`.
- [ ] A wordless fallback for the loading and failed-load states (a KI-tty picture, no text), since no interface text exists before the ui module loads (review of task 0015).
- [ ] Once a browser is installed for tests, a bounding-box test checks every target is at least 48 by 48 px (review of task 0015).
- [ ] Follow-ups from the last gate of task 0015: Escape closes the settings panel and puts focus back on the gear; under the system reduced-motion setting the calm switch is not silently skipped by Tab (prefer `aria-disabled` plus a short line from the ui module saying why it is locked; the line needs approval); a click on the locked switch never writes `ki-tty.calm`; the load started in `main.tsx` gets a catch, so a failed load is logged once and not also reported as an unhandled rejection; a test asserts the loaded shell's `main` landmark holds the child.

## Spec and ADR references
- ADR-0018, ADR-0026; task 0015

## Test plan
- Extend the component tests of task 0015 with the D1 picks; `npm run typecheck`.

## Review gates remaining for a person
- Live look with the owner at gate 3 (ADR-0026).

## Log
- 2026-12-06 main session: split from task 0015 (owner asked for more parallel work; recommended option until v1).
