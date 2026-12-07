---
id: 0016
title: KI-tty SVG, spoken bubble and task card
status: done
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0015]
branch: task/0016-kitty-bubble-and-card
---

## Story
As the child, I want to see KI-tty speak in a bubble and my task on a quiet card, so that I know who is talking and what to do.

## Goal
KI-tty as layered SVG with six moods, mined from `prototype/src/KiTty.tsx`, and the two separate text
places: the spoken bubble by KI-tty and the quiet task card. Rough cut item 10, part 2.

## Design session
D1 in `docs/sprints/sprint-01.md`. Coding starts after it is held and the owner has approved the criteria it changes (ADR-0026).

## Acceptance criteria
- [x] `src/ui/KiTty.tsx` draws KI-tty as layered SVG with the moods curious, thinking, confused, happy, proud and sleepy, chosen by a prop; it imports nothing from `prototype/` (component test per mood; search test).
- [x] Outside calm mode KI-tty blinks and breathes; in calm mode a mood change is a fade and no idle animation runs (component test).
- [x] The spoken bubble sits by KI-tty and shows the bubble line with its mood from data; the task card is a separate element with a slot for "Nochmal hören" (SPEC 16: spoken bubble and task card are separate).
- [x] Showing a task never plays the card: no play call is made on mount (test with a stubbed audio module; SPEC 16, plan criterion).
- [x] Motion 15 is tried for the KI-tty animation: if it builds, passes the tests and keeps calm mode, it replaces 14.14.0 with the result in the Log; otherwise 14.14.0 stays and the Log says why (owner, gate 3 of task 0001)
- [x] D1 pick A, "Comic and paper": the spoken bubble is white with a dark outline and a tail pointing down to KI-tty; the task card is cream paper with a teal band and a soft shadow, so the two never read as one element (component test: different roles and labels; owner's live look at gate 3).
- [x] All three D1 cats are drawn: peach, calico and lavender, each with the six moods, chosen by a `cat` prop beside the `mood` prop; she picks hers in the app (task 0026; owner, 2026-12-06), so no cat waits for a design session (component test per cat and mood). If the three cats make this task too large, split them off into their own task and say so.

## Spec and ADR references
- SPEC sections 5 (rule 2), 7, 8 and 16; ADR-0005, ADR-0018
- Plan 0001 section 3.7

## Test plan
- Write first: `tests/component/KiTty.test.tsx`, `tests/component/BubbleAndCard.test.tsx`.
- Commands: `npm test -- tests/component/KiTty.test.tsx tests/component/BubbleAndCard.test.tsx`, `npm run typecheck`.

## Review gates remaining for a person
- The SVG is a stand-in until the child picks the design (ADR-0005); a short playtest once it runs.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
- 2026-12-07 coder: KI-tty, spoken bubble and task card on `task/0016-kitty-bubble-and-card`, uncommitted.
  Tests first: `tests/component/KiTty.test.tsx` and `tests/component/BubbleAndCard.test.tsx` failed
  (modules missing, then 26 of 32 failed against empty stubs), then passed.
  - **`src/ui/KiTty.tsx`**: one rig for the three D1 cats (`cat`: peach, calico, lavender) and the six
    moods of SPEC section 8 (`mood`, `MOODS` is `Mood.options` from the schema). Mined from
    `prototype/src/KiTty.tsx` and the D1 cats (copied and renamed, never imported; the search test
    guards `src/`). Layers `tail`, `body`, `head`, `face`, `eyes` as `data-part` groups. Outside calm
    mode: blink every 2.2 to 5.2 s in the open-eyed moods, breathing, tail, ear twitch, cursor on the
    tag, the mood signs. In calm mode the drawing is still and a change of mood or cat is a 0.3 s
    opacity crossfade between two still drawings (`AnimatePresence`), nothing else moves. Accessible
    name is `APP_NAME` ("KI-tty", a name, not a sentence). The drawing has no `<text>`: "KI", ">",
    "z" and "?" are paths now, so every word she reads comes from data.
  - **`src/ui/Bubble.tsx`** (`KittySpeaks`): the bubble above KI-tty in one place, `role="status"`, named
    by `ui.bubble`, with the line's `lang`; KI-tty takes the line's `mood` (curious when none). A new
    line pops in (spring) outside calm mode and fades in calm mode. Look A: white, 3 px dark outline,
    a tail element pointing down to her.
  - **`src/ui/TaskCard.tsx`**: a `section` (region) named by `ui.taskCard`, its own `lang`, text from
    the task, a slot after the text for "Nochmal hören" (task 0018). Look A: cream paper, 12 px teal
    band, soft shadow. It never touches audio: the test stubs `HTMLMediaElement.play`, `load`,
    `Audio`, `speechSynthesis` and `fetch` and sees no call on mount, language change or new line.
  - **Styles**: each component renders its own `<style href precedence>` (React 19 hoists and
    dedupes it), so the look works in the app and in jsdom without a CSS pipeline, and the animated
    element's inline style stays opacity and transform only. Task 0025 may move them into the shell
    stylesheet.
  - **ui lines**: `bubble` and `taskCard` added to `SHELL_LINES` and the ui fixture; tests in
    `ShellData`, `ui-schema` and `ui-module` updated. `content/fixtures/compiler/good/ui.yaml` is
    unchanged (test text, never loaded by the app).
  - **Motion 15 tried, 14.14.0 stays.** `motion@15.0.1` (latest) installed: typecheck and
    `npm run build` pass, but 5 component tests fail because Motion 15 starts an entering element at
    `opacity: 0.001` instead of `0` (`CalmMode.test.tsx` 2, `KiTty.test.tsx` 1,
    `BubbleAndCard.test.tsx` 2). Calm mode itself held (still drawing, no blink). Reverted with
    `npm install motion@14.14.0 --save-exact`; `package.json` and `package-lock.json` are byte for
    byte as before. Owner: relaxing those tests to accept 0.001 would let 15 in; not done here.
  - **Not built here**: pointer-following eyes, sleep when left alone, click reactions (ADR-0018
    extras), the cat picker (0026), audio and the replay button (0018), mounting on a screen (0019).
  - **Draft strings for review (ADR-0015)**, ui fixture, both `nativeCheck`: `ui.bubble` "Sprechblase" /
    "Konuşma balonu"; `ui.taskCard` "Aufgabe" / "Görev". Screen-reader names only, not shown.
  - Checks: `npm run typecheck` exit 0; full suite 53 files, 1704 tests passed; `npm run build` passes.
- 2026-12-07 coder, fix round 1 (uncommitted). Tests first, each seen failing before its fix.
  - **Signs slide in from the left (review blocker): NOT FIXED, test added and failing.** New test in
    `tests/component/KiTty.test.tsx` ("keeps her sleepy/confused signs in their place", 6 cases) finds the
    "z" and "?" paths by their drawing and checks that their horizontal place outside calm mode stays
    where the still drawing puts it. It fails on all three cats (lavender "?" at 0.84 instead of 168).
    The fix (static x onto a plain `<g transform="translate(x 0)">`, `animate` keeps only y, opacity,
    rotate) was refused by a hook ("Could not parse a command that may remove files") when sent as one
    shell script; per the retro rule it was not retried in another form. `src/ui/KiTty.tsx` is unchanged.
  - **TaskCard slot**: `replay` is now `ReactElement | false | null` and the slot renders only for
    `isValidElement(replay)`, so false, null, undefined, "" and 0 leave no slot (and no stray "0");
    `cond && <Button/>` with a number `cond` is now a type error. Test: "has no slot at all when replay
    is ..." (5 cases; false, "" and 0 failed before).
  - **Long words**: `.kt-card-text` gets `overflow-wrap: anywhere` (also lowers min-content width for a
    narrow column). Test checks the rule (jsdom has no layout); failed before.
  - **Mutation M1** (`SHELL_LINES.slice(0, 4)` in `load.ts`): new `it.each(SHELL_LINES)` in
    `tests/component/ShellData.test.tsx` drops each line from all three files; under the mutation the
    bubble and taskCard cases fail (2 failed, 22 passed), unmutated all pass. `load.ts` restored, `cmp`
    identical to the original.
  - Not findings: "no scenario fails on a blocker" (tester note) and the E10 probe counting bug (in the
    tester's copy only).
  - No child-facing text changed.
  - Checks: `npm run typecheck` exit 0. `vitest related --run` on the changed files: 3 files, 86 passed,
    6 failed (the 6 new KiTty sign cases, blocker not fixed). `tests/unit/no-ui-literals.test.ts` 3 passed.
- 2026-12-07 owner: approved, merged into main.
