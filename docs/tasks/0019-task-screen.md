---
id: 0019
title: Task screen for any compiled task
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0009, 0016, 0017, 0018, 0025]
branch: task/0019-task-screen
---

## Story
As an author, I want any compiled task to play on one task screen, so that a new task needs data, not code.

## Goal
One task screen that plays any compiled task through the runner, with a widget registry and a first
generic widget, so a new task that uses existing widgets and checkers needs no code. Rough cut
item 14, part 2.

## Design session
D2 in `docs/sprints/sprint-01.md`. Coding starts after it is held and the owner has approved the criteria it changes (ADR-0026).

## Acceptance criteria
- [ ] `src/ui/TaskScreen` shows KI-tty with the bubble, the card, the step's widget from `src/ui/widgets/index.ts`, "Prüfen", "Zurück", "Tipp", the reactions, the committed path, the why step and the end, all driven by the runner of task 0007.
- [ ] The first widget, `select-cards`, built on task 0017, serves MULTI, CHOICE and the why step. Widget actions are typed as plain data (JSON values only: no Date, Map, function or cycle), since the runner's view copies them (owner, gate 3 of task 0007).
- [ ] Hints appear only after "Tipp", in order, at most three; nothing appears by itself.
- [ ] Committed attempts stay visible as steps on the path after later attempts, with no tally anywhere: no count of right, slip or gentle attempts (ADR-0007; owner, gate 3 of task 0007).
- [ ] A warmup task shows "Ich bin schon warm" / "Ben zaten ısındım"; skipping ends the task with no comment (plan criterion).
- [ ] Switching language mid-task keeps her selection, the task state and, for a practice item, the numbers (component test with a fixture scenario and a fixture practice item; plan criterion).
- [ ] No timer, score, point, star, streak or count is rendered in any state: no element with the role timer, progressbar or meter, and no digit outside the task's own text (component test; plan criterion).
- [ ] A fixture scenario in `content/fixtures/scenarios/` that uses only `select-cards` and CHOICE plays after `npm run content`, with no change under `src/`: its id appears nowhere under `src/` (plan criterion).
- [ ] A browser test completes the fixture scenario with the keyboard alone, and every interactive target measures at least 48 by 48 px.
- [ ] An answer step without an opening line goes straight to `working`, so a practice item's claim scene is not followed by an empty bubble and a second "Weiter"; whether the claim keeps its own "Weiter" is decided in design session D2 (owner, gate 3 of task 0009).
- [ ] Story modules are loaded at start, every module `modules.json` lists, through the loader of task 0015 and its cross-file checks, so no request happens after load (ADR-0003; review of task 0015).
- [ ] Decisions of D2 (owner, 2026-12-06: decided from industry best practice by the main session's design workflow; full text with sources kept outside the repo as `ki-tty-d2-task-screen-design.md`): the criteria below. Open points decided with the recommended option: at most three calculation cards a round; path chips wrap under KI-tty and the cat shrinks first, never a scroll or a number; the content as written stands (one tick before Prüfen, both results visible before Prüfen); KI-tty still during work, no outcome tones and no spring on the swap, the playtest may revisit. The practice claim keeps its own "Weiter" by default; a merged variant (claim, card and live widget together) sits behind a development switch for the playtest, and the playtest decides.
- [ ] The task screen keeps the D1 scene grid under frame A: left zone KI-tty with the bubble and under her the path; right zone, in DOM order, the card, the widget, the action row and the cue slot, with no element between card and widget; the top bar gains no control (`tests/component/TaskScreen.test.tsx`).
- [ ] At a 1280x600 viewport the task screen has no vertical or horizontal scroll in German and in Turkish, for the fixture scenario and for M1-W; the fallbacks are a compact card (19 px text) and then a smaller cat, and no interactive target is smaller than 48 by 48 px in any fallback (`tests/e2e/fixture-scenario.spec.ts`).
- [ ] The bottom line holds, in DOM and Tab order: "Ich bin schon warm" (warm-up only, bottom left), "Zurück" with an undo icon, "Tipp", then the slot button at the right end; the slot button's bounding box is the same on every step, every widget and every phase (`tests/component/TaskScreen.test.tsx`).
- [ ] "Prüfen" follows the runner's `canCheck`. When not ready it has `aria-disabled="true"`, never the `disabled` attribute, stays in the Tab order, and a click, Enter or Space commits nothing, adds nothing to the path, plays no sound and shows the cue "Wähle zuerst eine Karte." / "Önce bir kart seç." in the cue slot, linked with `aria-describedby`; the cue does not appear on focus alone and clears on her next action; the cue slot's height is reserved so nothing shifts (`tests/component/TaskScreen.test.tsx`).
- [ ] "Zurück" / "Geri al" undoes the last action through the runner's `undo`, one step per press; Cmd+Z does the same; with nothing to undo it is `aria-disabled` and still readable; before "Prüfen" no action plays a sound, changes KI-tty's mood or adds a chip (`tests/component/TaskScreen.test.tsx`).
- [ ] No key commits an answer unless "Prüfen" has focus: Enter and Space pressed with focus on the page body or on another control never dispatch `check`; nothing is focused when the screen loads (`tests/component/TaskScreen.test.tsx`).
- [ ] The reaction is rendered in the page flow: the bubble is a `role="status"` region with `lang`, no dialog or overlay element exists, and the focused button is never covered; the widget is `aria-disabled` during every reaction (`tests/component/TaskScreen.test.tsx`, `tests/e2e/fixture-scenario.spec.ts`).
- [ ] After a right reaction the slot shows "Weiter" / "Devam"; after a slip or gentle reaction it shows "Nochmal schauen" / "Bir daha bakalım"; each differs from "Prüfen" by icon and word as well as colour; focus moves to it when the reaction shows (`tests/component/TaskScreen.test.tsx`).
- [ ] The reaction stays until she presses the slot button: with fake timers advanced by ten minutes the phase is unchanged; the slot button ignores a keydown with `event.repeat` and a click with `event.detail > 1` (`tests/component/TaskScreen.test.tsx`).
- [ ] After "Nochmal schauen" her selection and widget actions are kept, the widget is live, the last slip or gentle line stays in the bubble until the next "Prüfen", and focus goes to the widget control she used last; after "Weiter" focus goes to the task card container (`tabindex="-1"`), never to the page body (`tests/component/TaskScreen.test.tsx`).
- [ ] A gentle or slip reaction marks no single option or card: every option carries the same classes and attributes as every other apart from her own selection, and no element says which pick was off (`tests/component/TaskScreen.test.tsx`).
- [ ] No audio plays on "Prüfen" or in a reaction except KI-tty's recorded line: the player is called with line files only, and no cat sound or tone file is requested in a right, slip or gentle reaction (`tests/component/TaskScreen.test.tsx` with the media element stubbed).
- [ ] The path renders one neutral chip per committed attempt, each showing what she committed, with identical classes for right, slip and gentle; consecutive attempts with the identical answer render as one chip; chips are not focusable and carry no number or mark (`tests/component/TaskScreen.test.tsx`; refines the existing path criterion).
- [ ] A step whose line has `claim: true` shows the detective hat and the label "KI-tty behauptet" / "KI-tty iddia ediyor"; a practice claim scene keeps its own "Weiter"; during the working state of the answer step that follows, the claim line, hat and label stay in the bubble; there is never an empty bubble and never a second "Weiter" before the work (`tests/component/TaskScreen.test.tsx`; D2 decides the open half of the existing claim criterion, and the merged alternative is tried in the prototype first).
- [ ] After a right reaction to a claim with `kittyWrong: true` the hat is off and the claim is still readable above the reaction line; after a right reaction to a true claim the hat stays on; in both the slot shows "Weiter" (`tests/component/TaskScreen.test.tsx`).
- [ ] While the phase is `working`, KI-tty has no pointer-following and no animation beyond blink and breathing, and in calm mode none at all (`tests/component/TaskScreen.test.tsx`).
- [ ] Every text node on the task screen, including the cue, the status region and button labels, has `lang="de-CH"` or `lang="tr"`, and only one language is shown at a time (`tests/component/TaskScreen.test.tsx`).
- [ ] The new interface strings (list in D2 open point 4) are in the interface content file and pass the content checks; they stay behind the review gates until the native check and the parent's approval (`npm run content`; review gate for a person).

## Spec and ADR references
- SPEC sections 5 (rules 4 to 8), 11 and 16; ADR-0007, ADR-0010, ADR-0011
- Plan 0001 sections 3.6 and 3.7

## Test plan
- Write first: `tests/component/TaskScreen.test.tsx` (states, hints, path, skip, language switch, no counts), `tests/e2e/fixture-scenario.spec.ts` (keyboard only, 48 px).
- Commands: `npm test -- tests/component/TaskScreen.test.tsx`, `npm run e2e -- tests/e2e/fixture-scenario.spec.ts`, `npm run typecheck`.

## Review gates remaining for a person
- The owner approves the new interface strings of D2 (ADR-0015) and the Turkish native check; the owner sees the screen live at gate 3 (ADR-0026).

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
