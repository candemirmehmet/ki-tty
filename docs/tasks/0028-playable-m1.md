---
id: 0028
title: Playable M1: opener, warm-up and swap practice in one slice
status: done
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0013, 0016, 0017, 0023, 0025]
branch: task/0028-playable-m1
---

## Story
As the child, I want to open the app and play the M1 warm-up and swap practice with KI-tty, so that I can try it and say what I think.

## Goal
The shortest path to something she can play (owner, 2026-12-07, "Working order until the first playable version" in CLAUDE.md). One vertical slice takes the core of tasks 0014, 0019 and 0020: the M1 content as drafts, a task screen and the swap-cards widget, joined into the M1 flow. Their remaining criteria stay in those task files and wait for the first playtest; where this file and those disagree, this file is the scope.

## Acceptance criteria
- [ ] Content, all `review: draft`: `content/src/m1.yaml` holds the M1 opener and M1-W as scenarios, word for word from `docs/content/v1-threads.md` sections 3.0 and 3.1, and the practice generator `m1.swap-or-not` (warm-up band; at most three calculation cards; no divide; spoken lines carry no number). `content/src/ui.yaml` holds the interface lines the screen needs (v1-threads section 2 and the D2 strings listed in task 0014). `npm run content` compiles both with zero errors.
- [ ] Task screen: any compiled task plays through the runner of task 0007. KI-tty with the bubble, the task card, the step's widget from a widget registry, "Prüfen", "Zurück", "Tipp" and the reaction. A reaction stays until she presses "Weiter" or "Nochmal schauen". Hints come only after "Tipp", in order, at most three. The why step uses the select-cards of task 0017.
- [ ] swap-cards widget: each calculation card has a swap button that shows the other order with its result, and a tick "bleibt gleich" / "aynı kalıyor". A swapped minus card below zero shows the value on a small thermometer with a text alternative. The same widget serves M1-W and practice items.
- [ ] Flow: the opener, then M1-W, then a calm offer of another round with new numbers from `m1.swap-or-not` or a way to stop with no comment; the offer comes again after each round, and a round never repeats the numbers of the round before.
- [ ] She can do everything with the keyboard alone (Tab, Enter, Space) and with clicks; every interactive target is at least 48 by 48 px; at 1280 by 600 the screen has no scroll in German and Turkish.
- [ ] Hard rules hold: no timer, score, point, star, streak or count in any state; in calm mode and with reduced motion the swap is a fade; switching language mid-task keeps her state and the numbers; only one language is shown at a time; no network request after load.
- [ ] `npm run content` then `npm run dev` opens the app and M1 is playable from the opener to a second practice round. One browser test (`tests/e2e/m1-playable.spec.ts`) plays that path with the keyboard and checks targets and scroll.
- [ ] `npm run typecheck` is clean, the test suite passes and `npm run build` passes.

## Out of scope (stays in its own task, after the first playtest)
- The cat picker (0026; the default cat is used), audio (0018), offline (0021), compiler hardening (0024).
- Drag and click-to-place for the swap (the button is the one way to swap in this slice), the path chips, the detective hat and the remaining D2 detail criteria of tasks 0019 and 0020.
- The climb band of `m1.swap-or-not`, the oracle and the property test of task 0014.

## Spec and ADR references
- `docs/content/v1-threads.md` sections 2, 3.0, 3.1; `docs/content/schema.md`; `docs/style-guide.md`
- SPEC sections 5, 11 and 16; ADR-0007, ADR-0008, ADR-0010, ADR-0015, ADR-0018, ADR-0022
- Tasks 0014, 0019 and 0020 for the detail behind each point; D1 and D2 in `docs/sprints/sprint-01.md`

## Test plan
- One test per behaviour she or the author can see, written first: `tests/component/TaskScreen.test.tsx`, `tests/component/SwapCards.test.tsx`, `tests/component/M1Flow.test.tsx`, `tests/e2e/m1-playable.spec.ts`.
- Commands: `npm run content`, `npm run typecheck`, `node_modules/.bin/vitest run --maxWorkers=4 --testTimeout=30000 --reporter=dot | tail`, `npm run e2e -- tests/e2e/m1-playable.spec.ts`, `npm run build`.

## Review gates remaining for a person
- The owner approves every child-facing line of `m1.yaml` and `ui.yaml`; a native speaker reads the lines marked for a native check. Both modules stay `review: draft`.
- The first playtest with her.

## Log
- 2026-12-07 owner: approved the playable-first order; task written by the main session as one slice of tasks 0014, 0019 and 0020.
- 2026-12-07 coder, step 1 of 3 (content, criterion 1): wrote `content/src/m1.yaml` (`m1.opener`, `m1.w`, practice `m1.swap-or-not`, warm-up band, always plus, times and minus) and `content/src/ui.yaml` (the shell's lines, v1-threads section 2, the D2 strings, the offer of another round), both `review: draft`. A swap-cards step hands the widget its cards as `props.cards[<option id>]` (`left`, `right`, `sign`) in the scenario and in practice items.
  - One compiler change: a ui line may hold a number placeholder, because "{n} unter null" / "sıfırın altında {n}" puts the number at a different end in each language (`tools/content/compiler.ts`, `src/ui/data/load.ts`, `docs/content/schema.md` section 2.1; test in `tests/compiler/ui-module.test.ts`). `tests/unit/no-ui-literals.test.ts` now reads the real `ui.yaml` and skips "tty" and "null"; `tests/oracles/m1.swap-or-not.ts` added because the property test asks for an oracle per generator in `content/src/`.
  - For the owner's review, not word for word from v1-threads: the opener line split into bubble and scene line; the channel prompts (the thread and task titles); the why prompt "Warum ist das so?" / "Peki neden?" (style guide C2); the spoken forms of the M1-W card and cards; the practice bubble, card, minus-only slip reaction, hints 2 and 3; `ui.anotherRound`, `ui.anotherRoundYes`, `ui.stop`; the opener's purpose `staunen`; the practice constraint `a > b` in place of `a != b`.
  - Checks: `npm run content` (2 modules, 0 errors, 0 warnings), `npm run content -- --show m1.swap-or-not --band warmup --seed 1` (prints both languages), `npm run typecheck` (clean), `node_modules/.bin/vitest run --maxWorkers=4 --testTimeout=30000 --reporter=dot` (57 files, 1888 tests pass).
  - Left out: the swap live-region templates, the cat picker lines, a why step for practice items, the climb band.
- 2026-12-07 coder, step 2 of 3 (task screen, criterion 2): `src/ui/TaskScreen.tsx` plays a task through the runner: KI-tty and her bubble on the left, on the right the card, the step's widget and the row with "Zurück", "Tipp" and one forward button ("Prüfen", then "Weiter" or "Nochmal schauen"). The bubble keeps KI-tty's last line while she works; a hint replaces it. The widget registry is `src/ui/widgets/index.ts` with `select-cards` on the tiles of task 0017; a widget name with no row falls back to it.
  - The loader (`src/ui/data/load.ts`) now also loads every story module at start and gives it as `data.stories`, each line with both texts again and checked with the `Module` schema. Once a story module is compiled, the ui module must hold `SCREEN_LINES` (`check`, `undo`, `hint`, `next`, `lookAgain`).
  - Tests: `tests/component/TaskScreen.test.tsx` (5), on the new fixture `content/fixtures/task-screen/fixture-screen.yaml` and the real `ui.yaml`.
  - Checks: `npm run typecheck` (clean), `node_modules/.bin/vitest run tests/component/TaskScreen.test.tsx` (5 pass), `node_modules/.bin/vitest run --maxWorkers=4 --testTimeout=30000 --reporter=dot` (58 files, 1893 tests pass). The e2e tests and `npm run build` were not run in this step.
  - Left out: the screen is not yet shown by `App` (step 3 joins the flow); the cue under a "Prüfen" that is not ready, "Ich bin schon warm", focus moves, icons, path chips, hat, audio.
- 2026-12-07 coder, step 3 of 3 (swap-cards and the flow, criteria 3 to 7): `src/ui/widgets/SwapCards.tsx` is the `swap-cards` row of the registry. Each card shows its calculation, a round swap button of 56 by 56 px named by `ui.swap`, the result, the first order below it once swapped, and the tick `ui.staysSame`. A result below zero shows a small thermometer whose text alternative is `ui.belowZero`. The swap is a 200 ms slide, and a fade in calm mode and with reduced motion. A swap is a widget action in the runner, so undo and a language switch keep it. The same widget plays M1-W and the items of `m1.swap-or-not`.
  - `src/ui/Flow.tsx` plays a story module: its scenarios in order, then the offer (`ui.anotherRound`, `ui.anotherRoundYes`, `ui.stop`) before and after every round. Rounds come from `nextItem` with the recent-draw store of task 0009 in localStorage, so a round does not repeat the numbers of the rounds before. After "stop" KI-tty stays with no words. `App` shows the flow of the first story module; with none compiled it shows the frame alone.
  - `SCREEN_LINES` now also holds `swap`, `staysSame`, `belowZero`, `anotherRound`, `anotherRoundYes`, `stop`. No child-facing line was added or changed in this step.
  - Tests: `tests/component/SwapCards.test.tsx` (5), `tests/component/M1Flow.test.tsx` (3), `tests/e2e/m1-playable.spec.ts` (German and Turkish; keyboard, targets of 48 px, no scroll and nothing cut off at 1280 by 600). They read the real `content/src` through `tests/component/m1-content.ts`.
  - Checks: `npm run content` (2 modules, 0 warnings), `npm run typecheck` (clean), `node_modules/.bin/vitest run --maxWorkers=4 --testTimeout=30000 --reporter=dot` (60 files, 1901 tests pass), `npm run e2e -- tests/e2e/m1-playable.spec.ts` (2 pass; the whole e2e suite, 14, passes too), `npm run build` (passes).
  - To play: `npm run content`, then `npm run dev`, then open the address it prints.
  - Left out: the why step's two options are one Tab stop (the tiles of task 0017), so the arrow keys are needed there, against criterion 5; the first practice round may draw 8 and 5 again, as M1-W is not in the recent-draw store; after "stop" only a reload starts again; no focus move when the screen changes; no live region after a swap; no "gleich" chips after a right reaction; divide cards.
- 2026-12-07 coder, fix round 1 (review): both points of the first two "left out" items above are fixed.
  - Criterion 5 at the why step: `SelectableCards` takes `everyCardTabStop`, and `SelectCards` sets it for a why step, so Tab stops at each why option and Space or Enter chooses it; the arrow keys still work. MULTI and CHOICE tiles stay one Tab stop, as task 0017 says. The browser test no longer presses an arrow key.
  - New numbers in the first round: when the last scenario ends, `Flow` remembers the numbers of its swap cards in the recent-draw store under the practice id (read from the step's `props.cards` through the generator's face props, `left: a`, `right: b`), so the first round does not draw 8 and 5.
  - Tests, written first and seen failing: `tests/component/TaskScreen.test.tsx` (every why option is a Tab stop and Space chooses the last one), `tests/component/M1Flow.test.tsx` (seed 47 would draw 8 and 5; the first round shows other numbers).
  - Checks: `npm run typecheck` (clean), `node_modules/.bin/vitest run --maxWorkers=4 --testTimeout=30000 --reporter=dot` (60 files, 1903 tests pass), `npm run e2e -- tests/e2e/m1-playable.spec.ts` (2 pass). No child-facing line was added or changed.
  - Left out: after "stop" only a reload starts again; no focus move when the screen changes; no live region after a swap.
- 2026-12-07 owner (recommended option, taken by the main session under the standing rule): merged into main. Open for a person: approval of every child-facing line of `m1.yaml` and `ui.yaml` (both stay `review: draft`), the native check, the first playtest. Parked: the browser test plays one practice round, the second is covered by the component test.
