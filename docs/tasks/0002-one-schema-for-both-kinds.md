---
id: 0002
title: One schema for scenarios and practice
status: done
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0001]
branch: task/0002-one-schema-for-both-kinds
---

## Story
As an author, I want one schema for scenarios and practice, shared by compiler and engine, so that content and code cannot drift apart.

## Goal
Write `src/schemas/story.ts` once, with Zod (decision D8): the task shape of `docs/content/schema.md`
section 3 with steps (D6) and widget references, the data shape of all thirteen answer formats of
section 5, the practice generator section of section 4, and review state (D7). The TypeScript types
are inferred from it. Rough cut item 2 (inline language parts move to task 0005, which parses them
together with number placeholders).

## Acceptance criteria
- [ ] `src/schemas/story.ts` exports Zod schemas and inferred types (`z.infer`) for Lang, Level, Channel, Purpose, ToolId, Mood, MetaMoment, Line, ChannelOption, WhyOption, Check, Step, Task, ScenarioEntry, PracticeEntry and Module.
- [ ] `Check` is a union discriminated by `type` covering all thirteen formats of schema.md section 5 (EXPR as in 5.1), so later content validates before its checker exists.
- [ ] A module requires `id` and `review: draft | approved`; every entry requires `kind: scenario | practice` (schema.md section 2).
- [ ] `Line` accepts `de`, `tr`, `sayDe`, `sayTr`, `mood`, `claim`, `audio` and `nativeCheck`, and rejects any other key, so a typo cannot pass silently.
- [ ] A task holds an ordered, non-empty list of `steps`. Each step names its step type (SPEC section 11), its widget (`{ widget, props? }`), its check, its expected slips, `rightReaction` and `gentleReaction`; a `why` step carries a prompt and at least two why options. Level, purpose, tool, production, metaMoment, channels, hints and a practice item's draw sit on the task, shared by all steps.
- [ ] A `scene` step carries no check; a task whose steps are all `scene` (the M1 opener) needs no hints and no reactions.
- [ ] `metaMoment` is one value of the four allowed; a list is rejected (SPEC 16: at most one meta moment per task).
- [ ] `hints` has two or three entries, never four; `channels` has at least one entry.
- [ ] A practice entry requires `id`, `bigIdea`, `widget`, `checker`, `params`, `bands` (with at least `warmup`, each range `[min, max]` with min not above max), `constraints`, `derive`, `card`, `slips` and `hints`. A parameter is `{ int: band.<name> }`, `{ oneOf: [...] }` or `{ set: <name> }`, or the entry names `generator: <name>` instead. Expressions are kept as strings here (parsed by task 0003's parser in the compiler).
- [ ] The parameter names `de` and `tr` are rejected, so `{tr:...}` language parts and `{a:acc}` placeholders cannot collide (task 0005).
- [ ] Unit tests: a valid scenario, a valid practice entry and a valid module parse; one invalid example per rule above fails with the expected field path.
- [ ] `npm run build` runs the type check before `vite build` and fails on a type error (owner, gate 3 of task 0001)

## Spec and ADR references
- `docs/content/schema.md` sections 2, 3, 4 and 5
- SPEC sections 11 and 16; ADR-0011, ADR-0021, ADR-0022
- Plan 0001 section 3.3; decisions D6, D7, D8

## Test plan
- Write first: `tests/unit/schema.test.ts` with the valid examples and one failing example per criterion.
- Commands: `npm test -- tests/unit/schema.test.ts`, `npm run typecheck`.

## Review gates remaining for a person
- None: no child-facing text. The owner reads the schema additions (`gentleReaction`, scene-only tasks, step fields) at the merge gate, since `schema.md` section 3 does not list them yet.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
- 2026-12-05 coder: schema written on `task/0002-one-schema-for-both-kinds`.
  - **Files.** `src/schemas/story.ts` (new), `tests/unit/schema.test.ts` (new, 79 tests),
    `package.json` (zod 4.6.7 pinned exactly in `dependencies`, since D8 lets the practice
    instantiation validate at runtime; `build` is now `npm run typecheck && vite build`),
    `package-lock.json` (zod added).
  - **Shape.** A module is `{ id, review, entries }`; an entry is a union on `kind`. A scenario entry
    is the task shape plus `kind: scenario`; `Task` is the same shape without `kind`. A step is a
    union on `kind`: `scene` (lines, optional widget, no check), `why` (widget, prompt, two or more
    options, exactly one `correct`, reactions) and the eight other SPEC 11 step types (widget,
    props, check, expectedSlips, rightReaction, gentleReaction, kittyWrong). `Check` is a union on
    `type` over all thirteen formats. Only `Line`, `Bands` and the three parameter forms are strict
    objects; elsewhere unknown keys are dropped, as Zod does by default.
  - **For the owner (additions not in `schema.md` section 3 yet).** On a step: optional `bubble` and
    `card` (a chained task needs a line per step, and rule 12 needs a place for the claim line);
    `gentleReaction`; `kittyWrong`. `expectedSlips` stays optional; a slip's `answer` is a string, a
    number or a list of ids (MULTI compares sets). A task's `hints` are optional only when every
    step is a scene; its `bubble` and `card` stay required even for a scene-only opener. A why step
    needs a `widget` like every answer step. A practice entry needs `params`, `generator` or both;
    each `{ int: band.x }` must name a range present in every band given; `de` and `tr` are also
    rejected as `derive` names, since derived values fill the same braces. It has optional `bubble`,
    `rightReaction` and `gentleReaction`; purpose, production, metaMoment, channels and a why step
    for practice items are left to task 0009. Check data shapes beyond EXPR (NUM `exact | range |
    consistentWith`, CHOICE `correct`, MULTI `correct[]`, ORDER `accepted[][]`, SORT `groups`, BUILD
    `property, target`, GRID `rule`, LIST `valid, sameIfSwapped, full`, PROOF `needed,
    distractors`, TYPED_TR `accepted[]`, MYWAY nothing, COMPARE `ways[{ by, text }]`) are a first
    cut. Card texts for CHOICE and MULTI live in the widget's untyped `props` for now.
  - **Checks.** `npm test -- tests/unit/schema.test.ts` failed first (module missing), then 79
    passed. `npm run typecheck` pass. `npm test` pass (4 files, 85 tests). `npm run build` pass, and
    runs `tsc -p .` first. With a probe file `src/zz-type-error-probe.ts` holding a type error,
    `npm run build` stopped at TS2322 with exit 1 before `vite build`; the probe was removed.
    `npm run content` exit 0. `node` imports `src/schemas/story.ts` directly (24 exports).
  - **For review:** no child-facing text; the test lines are placeholders.
- 2026-12-05 reviewer: **CHANGES**. All eleven acceptance criteria are met; `npm run typecheck`,
  `npm test` (4 files, 85 tests; the schema file 79), `npm run build` and `npm run content` all
  exit 0. No hard-rule violation in the change. One finding blocks, two need the owner:
  1. **High, strictness** (`src/schemas/story.ts` lines 46, 56, 95 to 125, 131, 152, 160, 173,
     194, 265, 311). Only `Line`, `Bands` and the parameter forms are strict, so a misspelt optional
     key is dropped without an error. Probed: `kittywrong: true` on a step parses and the flag is
     gone, so check 12 (`CLAIM`) can never fire for it; `expectedSlip`, `prop`, `reportback`,
     `lifebridge`, `materail`, LIST `sameifSwapped`, PROOF `distractor`, a practice `generater` and
     a module `reveiw` all parse and vanish. That defeats ADR-0021's driver "rule breaks are caught
     before a person spends time reviewing" and the reason the task gives for a strict `Line`. Fix:
     `z.strictObject` for every content object (task, steps, options, checks, slips, practice
     entry, module); a scene step then also rejects reactions instead of dropping them.
  2. **Medium, owner or planner: card texts in untyped `props`** (lines 138 to 141). v1-threads
     has bilingual CHOICE cards ("Die 6 kommt seltener", "Hat KI-tty recht?"). In `props` they are
     not `Line`s: no strict keys, no `nativeCheck`, invisible to checks 1 to 7, and task 0008 cannot
     split them out of `structure.json` or into the voice manifest. Needs a typed place (for example
     `options: { id, text: Line }[]` on CHOICE and MULTI steps) before tasks 0008 and 0014.
  3. **Medium, owner: a scene-only opener still requires `bubble`, `card` and a channel**
     (lines 203 to 205). The card is "replayed on return from an away task", which an opener does
     not have, so authors must draft child-facing text with no use. Recommended: `card` optional
     when every step is a scene, like `hints`.
  4. **Low** (lines 34 and 35): `de: ""` and `tr: ""` pass; `.min(1)` would stop an empty twin.
  5. **Low** (lines 131 to 135, 167): a slip's `answer` is not tied to the step's check type; a
     list answer on a CHOICE step and a slip equal to the correct answer both pass.
  6. **Low** (lines 214 to 226, 285 to 302): the hints and params refinements run only once the
     rest parses, so an author fixes errors in two rounds. Not a bug; worth a line in 0008's messages.
  7. **Note for 0008**: duplicate entry ids and duplicate why option ids pass; `ui.yaml`
     (task 0014) has no shape yet and the owner should say whether 0008 or 0014 adds it.
  Coder choices judged right: per-step `bubble`, `card`, `gentleReaction`, `kittyWrong`; optional
  `expectedSlips`; widget and exactly one correct option on a why step; `params`, `generator` or
  both; every `{ int: band.x }` present in every band; `de` and `tr` refused as param and derive
  names; zod 4.6.7 pinned in `dependencies` (D8); `build` as `npm run typecheck && vite build`
  (met by construction; the type error probe was not repeated, as it needs a file in `src/`).
- 2026-12-05 coder (review fix, owner approved all recommendations): tests first (44 new tests
  failed), then the schema.
  - **Strict everywhere.** Every content object in `src/schemas/story.ts` is a `z.strictObject`:
    module, entries, task, the three step forms, channel and why options, answer options, every
    check, expected and practice slips, COMPARE ways, bands and parameters. A widget's `props` is
    the one open object. Tests name each probe of the review (`kittywrong`, `expectedSlip`, `prop`,
    `reportback`, `lifebridge`, `materail`, LIST `sameifSwapped`, PROOF `distractor`, practice
    `generater`, module `reveiw`) plus one misspelt key per check type and per object, each failing
    as an unrecognized key at its object's path. A scene step now rejects `rightReaction` and
    `gentleReaction`.
  - **Typed answer cards.** A CHOICE or MULTI step needs `options: { id, text: Line }[]`; ids are
    unique within the step, and CHOICE `correct` and every MULTI `correct` id must be an option id
    (paths `steps.N.check.correct` and `steps.N.check.correct.I`). Other check types reject
    `options` for now. `props` is commented as layout only, never child-facing text.
  - **Scene-only opener.** `card` is optional when every step is a scene, like `hints`; `bubble`
    stays required.
  - **No empty text.** `de`, `tr`, `sayDe` and `sayTr` need at least one character.
  - **Left for later.** A slip answer tied to the step's check type (a list answer on a CHOICE step,
    a slip equal to the correct answer); duplicate entry ids and duplicate why option ids (task
    0008); the `ui.yaml` shape (task 0014). The hints, card, options and params refinements run only
    once the rest of the object parses, so an author may fix errors in two rounds (worth a line in
    task 0008's messages).
  - **Checks.** `npm test -- tests/unit/schema.test.ts` 127 passed. `npm run typecheck` pass.
    `npm test` pass (4 files, 133 tests). `npm run build` pass (type check, then `vite build`).
    `npm run content` exit 0.
- 2026-12-05 reviewer, second round: **PASS**. Status set to `testing`.
  - **Commands.** `npm run typecheck` exit 0; `npm test` 4 files, 133 tests passed (127 in
    `tests/unit/schema.test.ts`); `npm run build` exit 0 (type check first); `npm run content` exit 0.
  - **Finding 1 (strictness) fixed.** Every content object in `src/schemas/story.ts` is a
    `z.strictObject`; only a widget's `props` stays open (line 142, with its comment). The misspelt
    key probe of round one now fails each case at its object's path: `kittywrong`, `expectedSlip`,
    `prop`, `reportback`, `lifebridge`, `materail`, LIST `sameifSwapped`, PROOF `distractor`,
    `generater`, `reveiw`; a scene step with `rightReaction` or `hints` is rejected, not stripped;
    a practice entry carrying a scenario key (`level`) is rejected.
  - **Finding 2 fixed for CHOICE and MULTI** (lines 145 to 209). Probed: options are required, ids
    unique (`steps.0.options.1.id`), CHOICE `correct` and each MULTI id must be an option id
    (`steps.0.check.correct`, `steps.0.check.correct.1`), option text is a strict `Line`.
  - **Findings 3 and 4 fixed.** `card` is optional only when every step is a scene (lines 251 to
    260); an answer task without it fails at `card`. Empty `de`, `tr`, `sayDe`, `sayTr` fail.
  - **Open, for the owner (not blocking this plan).** Rejecting `options` on every check type other
    than CHOICE and MULTI (lines 182 to 186) leaves ORDER, SORT and PROOF without a typed home for
    their card texts, while the `props` comment forbids text there. v1-threads has such texts
    ("die Hälfte / yarısı" for ORDER, the SORT word tiles, the PROOF statement cards). None is in
    plan 0001, so nothing breaks now. Recommended: when the plan that brings ORDER, SORT and PROOF
    (plan 0001 section on later plans, lines 585 and 593) is written, allow `options` on those
    types too and tie `accepted`, `groups`, `needed` and `distractors` to option ids.
  - **Still deferred, as logged:** slip answers tied to check type (a list slip on a CHOICE step and
    a slip equal to the correct answer still pass); duplicate entry ids and why option ids (task
    0008); `ui.yaml` shape (task 0014).
- 2026-12-05 tester: **PASS**, all twelve acceptance criteria. Status set to `awaiting-approval`.
  - **Suite.** `npm run typecheck` exit 0. `npm test` 4 files, 133 tests passed. `npm test --
    tests/unit/schema.test.ts` 127 passed. `npm run build` exit 0 (`tsc -p .`, then `vite build`).
    `npm run content` exit 0 ("nothing to compile yet"). `npm run check` does not exist yet.
  - **Build stops on a type error.** Probe `src/zz-tester-type-error-probe.ts` holding
    `export const probe: number = "not a number";`, `dist/` removed first: `npm run build` exit 1 at
    `error TS2322: Type 'string' is not assignable to type 'number'`, `vite build` never ran (no
    `dist/`). Probe deleted; `npm run build` exit 0 again.
  - **Criteria the coder's tests do not prove directly, probed from outside the repo** (a script
    importing `src/schemas/story.ts`; no file in the repo added or changed): all 16 named schemas are
    exported Zod schemas, and `tsc` confirms each inferred type is exported under the same name and
    equals `z.infer` of its schema, `Check["type"]` being exactly the thirteen formats (a negative
    control fails as it should). An answer, why or scene step refuses `level`, `purpose`, `tool`,
    `production`, `metaMoment`, `channels` and `hints` as unrecognized keys at `steps.N`; a why step
    requires `widget`, `rightReaction` and `gentleReaction`; steps keep their order and own checks; a
    practice entry without `kind` in a module fails at `entries.0.kind`; the compiled `Task` rejects
    a `metaMoment` list, four hints and empty channels; a parameter in two forms fails at `params.a`;
    a band `[5, 4]` fails and `[3, 3]` passes; `tr` as a parameter name fails beside a generator too.
    31 probes, all as expected.
  - **Spec checks on the task's files.** No "ß" or "ẞ", no em or en dash (`grep` exit 1). No timer,
    score, points or stars wording. `tests/unit/no-remote-hosts.test.ts` 3 passed. The one ASCII
    Turkish word, `sira`, is the deliberate misspelt-key probe at `tests/unit/schema.test.ts` line
    679, not content.
  - **Notes, not failures.** A module with zero entries parses. `DE` (upper case) is accepted as a
    parameter name; only `de` and `tr` are reserved, which matches the criterion. The compiled `Task`
    rejects a `kind` key, so the compiler must strip `kind` before validating a scenario as a `Task`.
    Still deferred as logged: slip answers tied to check type, duplicate ids (task 0008), `ui.yaml`
    (task 0014), typed card texts for ORDER, SORT and PROOF.
  - **Needs a person.** None for child-facing text (all test lines are placeholders). The owner reads
    the schema additions not yet in `schema.md` section 3 at the merge gate, as the task says.
- 2026-12-06 owner: approved at gate 3 (merge). Follow-ups: schema.md section 3 updated to match; duplicate ids, `kind` stripping, two-round error note and the tester's 31 probe cases go to task 0008; `ui.yaml` shape to task 0014; ORDER, SORT and PROOF typed cards noted in schema.md.
