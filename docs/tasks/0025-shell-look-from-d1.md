---
id: 0025
title: Shell look from design session D1
status: done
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
- 2026-12-07 coder: built D1 pick A in `src/ui/`, tests first (each new component and e2e test seen failing, then passing).
  - Frame (`Shell.tsx`, new `frame.css`): one top bar with the logo (`KI-tty` with a CSS cursor that blinks, still in calm mode and under reduced motion, hidden from screen readers), the draft badge as a dashed pill, then the controls at the end; sky to sand background with the hill; the screen's content in `main`. Tests: `tests/component/Frame.test.tsx`.
  - DE|TR pill (`LanguageToggle.tsx`): two buttons with `aria-pressed`, 64 by 48 px; the codes are shown and hidden from screen readers, which read each language's name in that language (from the existing `ui.languageToggle` line, which in one language names the other). Outside calm mode one highlight slides (shared layout id, spring); in calm mode each half holds one and only its opacity changes. Tests: `tests/component/LanguageToggle.test.tsx`.
  - Gear and popover (`Settings.tsx`, `calm.tsx`): gear picture with the name from `ui.settings` in hidden text; the popover grows from the gear (fade in calm mode); Escape and a press outside close it and put focus on the gear (a press on another control focuses that control); the switch is a `button role=switch` with the D1 turtle and track. Under reduced motion the switch keeps its tab stop, is `aria-disabled`, and is described by the new `ui.calmLocked` line; a click or key never writes `ki-tty.calm` (guard in the switch and in `setCalm`). Tests: `tests/component/CalmMode.test.tsx`.
  - Wordless fallback (`App.tsx`, new `KiTtyPicture.tsx`): a plain still cat, waiting while loading, asleep (closed eyes, drawn "z" shapes, no text element) after a failed load; the fallback frame knows calm mode. Tests: `tests/component/App.test.tsx`.
  - `main.tsx`: asks for the load's outcome at once (`outcomeOf`, one per load), so a failed load is logged once and is never an unhandled rejection. Test: `tests/component/main-failed.test.tsx`.
  - Browser test `tests/e2e/targets.spec.ts` (`npm run e2e`): every button and the switch at least 48 by 48 px at 1280x800 and 1280x600, with and without reduced motion, Tab order, Escape, press outside. The build has no ui module yet (task 0014), so the test serves the compiled fixture ui module through `page.route`.
  - No timer, score or count: the App test now also covers the locked state with its line shown.
  - Choices: chosen-language text is ink on the D1 teal, not white (white on #2ec4b6 is 2.2:1, ink is 7.5:1); the popover does not move focus into itself on open (the switch is the next Tab stop after the gear); codes DE and TR come from the language ids, not the ui module; logo orange kept from D1 (2.5:1 on the sky, with its white shadow), for the owner at gate 3.
  - Left for later: the fixture ui module stays the source until task 0014 writes `content/src/ui.yaml`, which needs `calmLocked` too; the two press-outside e2e tests were added after the code, so their failing run was not seen.
  - New draft string for review (ADR-0015, native check): `ui.calmLocked` DE "Das hat der Computer eingeschaltet." / TR "Bunu bilgisayar açtı." (in `content/fixtures/ui/ui.yaml`; test text in `content/fixtures/compiler/good/ui.yaml`).
  - Checks: `npm run typecheck` pass; `npm run e2e` 10 passed; `npm run build` and the full suite: see the coder's report.
- 2026-12-07 coder, fix round 1:
  - Pill highlight after calm mode goes off (review blocker): the chosen half kept its highlight at opacity 0, because the same Motion element changed from the calm fade props to the slide props and Motion returned it to its mount opacity. `LanguageToggle.tsx` now gives the highlight `key={calm ? "fade" : "slide"}`, so a change of mode mounts a new one. Test first: `tests/e2e/targets.spec.ts` "after calm mode goes off (switch|system) the chosen half still shows its highlight" (calm on, choose TR, calm off, the TR highlight at opacity 1 and none in DE); both seen failing (opacity stayed "0"), then passing.
  - Surviving mutation M4 (no `if (system) return;` in `setCalm`): new test in `tests/component/CalmMode.test.tsx` "under the system setting setCalm from any component changes nothing and writes nothing" calls `setCalm` from a component in the context. With the guard removed it fails (`ki-tty.calm` written), with it back it passes; `calm.tsx` is byte for byte as before.
  - M1, M2 and M3 were killed; nothing to change.
  - No child-facing text changed.
  - Checks: `npm run typecheck` pass; `vitest related` on the changed files 7 files, 69 tests passed; `playwright test tests/e2e/targets.spec.ts` 11 passed.
- 2026-12-07 owner: approved, merged into main.
