---
id: 0014
title: M1 and interface content
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0011, 0012, 0013, 0022, 0023]
branch: task/0014-m1-and-interface-content
---

## Story
As the child, I want to meet KI-tty in the M1 opener and the swap warm-up, so that I can start my first thread.

## Goal
The first real content, all `review: draft`: the M1 opener and M1-W as static scenarios (decision D1
A, ADR-0022), the practice generator `m1.swap-or-not` with number-free spoken lines (D2 C), and the
shared interface lines. All compile with zero errors. Rough cut item 14, part 1.

## Acceptance criteria
- [ ] `content/src/m1.yaml` has `review: draft` and holds the M1 opener (v1-threads section 3.0) and M1-W (section 3.1) as `kind: scenario`, transcribed word for word.
- [ ] M1-W: level warmup, channel screen, not away, purpose training, tool VE, production false, metaMoment none; a `swap-cards` step with the three cards of the task card and MULTI with the plus and times cards correct; right and gentle reactions; a why step with its two options and reactions; three hints; `sayDe` and `sayTr` on every spoken line with a symbol.
- [ ] Every [CHECK] mark of v1-threads sections 2, 3.0 and 3.1 becomes `nativeCheck: true` on that line (a test lists the expected line ids). The reviewer note of M1-W's Turkish right reaction ("kere or çarpı") stays as a YAML comment, not in the text.
- [ ] `m1.swap-or-not` is `kind: practice`, bigIdea `m1.swap`, widget `swap-cards`, checker MULTI, with the bands and constraints of `schema.md` section 4. It draws three or four cards with numbers and signs; derives the answer, the swapped results and the slips (at least "chose the minus card", each with its own reaction); has three hints; and its spoken lines carry no number (for example "Neue Zahlen. Wo bleibt es gleich?"). All new lines carry `nativeCheck: true`.
- [ ] `tests/oracles/m1.swap-or-not.ts` recomputes the answer independently, and the property test of task 0010 passes for both bands (plan criterion).
- [ ] Across the test draws of the `climb` band some numbers lie outside 2 to 12 and none outside 2 to 20 (plan criterion).
- [ ] `content/src/ui.yaml` has `review: draft` and holds every line of v1-threads section 2, plus the new lines this plan needs: the calm offer of another round with new numbers and the way to stop, the "Entwurf / Taslak" badge, the calm mode switch and the language toggle. New lines carry `nativeCheck: true`.
- [ ] `npm run content` compiles both modules with zero errors (SPEC 16: no "ß", no ASCII stand-ins for Turkish letters, no em or en dashes); no compiled file contains "[CHECK]"; the review sheets list every `nativeCheck` line (plan criteria).
- [ ] `npm run content -- --show m1.swap-or-not --band warmup --seed 1` prints that item in both languages (plan criterion).
- [ ] Unit tests run M1-W and at least five `m1.swap-or-not` items through the runner of task 0007: swap, select, undo before "Prüfen", commit, right and gentle reactions, a slip reaction, the why step, hints in order strategy, picture, first step and never a fourth (plan criterion).
- [ ] `content/src/ui.yaml` follows the `ui` schema shape of task 0015 and replaces the fixture `ui` module the shell ran on; the search test of task 0015 runs against the real `ui.yaml` (parallel tracks, 2026-12-06).
- [ ] `m1.swap-or-not` uses the MULTI item shape of task 0022: a `cards` block with `face-cards`, the section 4 constraints as card constraints, `belongs` per face; the "chose the minus card" slip is written as `face == minus` alone, so items without a minus card stay possible, and its oracle reads each card's face from the item (owner, gate 3 of task 0022).
- [ ] `ui.yaml` holds the cat picker's lines for task 0026 (a heading asking her to choose her KI-tty, and the settings entry to change it), as drafts for the owner's approval (owner, 2026-12-06).
- [ ] D2 (owner, 2026-12-06): a swap round shows at most three calculation cards, and divide stays out of the warm-up band until its swapped view is designed; `ui.yaml` holds the D2 interface strings as drafts for approval: "Weiter" / "Devam", "Nochmal schauen" / "Bir daha bakalım", "Wähle zuerst eine Karte." / "Önce bir kart seç.", "bleibt gleich" / "aynı kalıyor", "gleich" / "aynı", "nicht gleich" / "aynı değil", "Tauschen" / "Değiştir", "3 unter null" / "sıfırın altında 3", the "Zurück" / "Geri al" undo label and the swap live-region templates.

## Spec and ADR references
- `docs/content/v1-threads.md` sections 1, 2, 3.0 and 3.1; `docs/content/schema.md` sections 2 to 6; `docs/style-guide.md`
- SPEC sections 7, 10, 11, 14 and 16; ADR-0008, ADR-0015, ADR-0021, ADR-0022
- Plan 0001 section 3.8; decisions D1, D2, D7

## Test plan
- Write first: `tests/oracles/m1.swap-or-not.ts`, `tests/content/m1-native-check.test.ts`, `tests/content/m1-bands.test.ts`, `tests/engine/m1-runner.test.ts`.
- Commands: `npm run content`, `npm run content -- --show m1.swap-or-not --band warmup --seed 1`, `npm test -- tests/content tests/engine tests/property`, `grep -r "\[CHECK\]" public/data` (no output), `npm run typecheck`.

## Review gates remaining for a person
- Gate 1: native-speaker review of every `nativeCheck` line in `m1.yaml` and `ui.yaml`, including the new practice and interface lines.
- Gate 2: parent approval of both modules in both languages, including the practice templates, bands, constraints and the sample of draws in the review sheet.
- Gate 3: voice test on her Mac, once plan 0004 renders audio.
- Gate 4: curriculum check with the teacher for the below-zero thermometer, if the owner counts it as ahead of school.
- Both modules stay `review: draft` in this plan.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
