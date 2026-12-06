# Plan 0001: Walking skeleton of version 1

| | |
|---|---|
| **Status** | approved by the owner at gate 1 on 2026-12-05 (all recommended decisions; D2 option C) |
| **Date** | 2026-12-05 |
| **Written by** | ki-tty-planner |
| **Goal given** | Implement version 1 of KI-tty (SPEC v0.5). This is the first of several plans |
| **Owner requirement, 2026-12-05** | Two kinds of content. **Scenarios** (explanation and discovery: openers, first meetings, discovery tasks) may be static: fixed numbers, fully written and recorded. **Practice** is generated: endless fresh variants under constraints, repeatable, extendable by data plus at most a small generator, with ranges that widen as she climbs. Weg reviews, repeats and practice rounds draw from practice generators |

**Note on SPEC numbering.** `CLAUDE.md`, the planner's instructions and `docs/tasks/README.md` say
the acceptance criteria are SPEC section 13. In SPEC v0.5 they are **section 16**; section 13 is the
parent corner. This plan links to section 16.

**Note on SPEC section 11.** Its new bullet "Repeatable with new numbers" says every number task is
a template. The owner's clarification narrows that to practice; scenarios may be static. The SPEC
bullet needs the owner's update (see "Doc changes needed").

No conflict with an accepted ADR or a hard rule in `CLAUDE.md` was found. Decision D2 (how
practice is voiced and reviewed) touches accepted ADR-0019 and proposed ADR-0009 and ADR-0015;
none of its options breaks an accepted ADR, but option C relaxes proposed ADR-0015 for practice.

## 1. Goal

Stand up the real app with every layer present once, thin: a static app shell (language toggle,
calm mode, keyboard input, offline), one schema shared by compiler and engine for **both kinds of
content**, the content compiler with all twelve content checks, **practice generators** with
seeded, constrained draws and level bands, an engine that runs a static scenario and a generated
practice item through the same runner with its first answer checkers, and real M1 data: the opener
and M1-W as static scenarios, and a first M1 practice generator that brings new numbers on every
repeat.

## 2. Spec and ADR basis

| Source | What this plan takes from it |
|---|---|
| SPEC section 4 | Weg is "review of earlier ideas": the practice generators serve it |
| SPEC section 5 | Rules 2 (bubble and card separate), 4 (skip a Weg), 5 (undo before check, committed attempts stay visible), 6 (hints on request, in order), 8 (keyboard, 48 px) |
| SPEC section 7 | Toggle on every screen; Swiss German; full Turkish alphabet; lines with `text`, `mood`, `say`; mixed-language parts; pre-generated audio |
| SPEC section 10 | M1 is the first thread |
| SPEC section 11 | Step types, answer formats, task fields, rule-based checks, "Repeatable with new numbers" (narrowed to practice by the owner, see above) |
| SPEC section 16 | Acceptance criteria 3, 4 (keyboard part), 5, 6, 7, 10, 11 |
| SPEC section 17 | React, Motion, TypeScript, Vite; layered SVG; calm mode follows "Reduce motion"; service worker |
| `docs/content/schema.md` | Task shape (section 2), checkers (section 3), content checks and exceptions (section 4). **Proposed**, with ADR-0021. Has no practice or generator section yet |
| `docs/content/v1-threads.md` | Sections 1 (engine notes), 2 (shared interface lines), 3.0 (opener), 3.1 (M1-W) |
| ADR-0002, 0003, 0004 (accepted) | No runtime AI, no server, no network after load; Chrome on macOS |
| ADR-0012 (accepted) | React, Motion (`motion/react`), TypeScript, Vite |
| ADR-0017 (accepted) | Plans, tasks, branches and gates |
| ADR-0019 (accepted) | Audio files rendered at build time with free local tools; the app plays files and never synthesises speech |
| ADR-0008, 0009, 0010, 0011, 0015, 0018 | **Proposed.** Spelling, line parts assembled for speech, keyboard and click-to-place, data-driven engine, review gates, calm mode. The plan follows them as the current direction |
| ADR-0020 | **Proposed.** Only the `level` field, the skippable Weg and level bands in generators are used here; the ladder and session planner wait for a later plan |
| ADR-0021 | **Proposed.** The plan builds the side-by-side YAML source and compiler it describes. See decision D5 |
| SPEC section 19, open decisions 8, 9, 21 | Accept ADR-0021; build the checks before the first story; code zones. This plan is almost entirely in the "strict" zone of decision 21 |

## 3. Approach

### 3.1 Two kinds of content

| | Scenario | Practice generator |
|---|---|---|
| What it is | One fixed task, written in full, as in v1-threads | A recipe for endless items of one kind, linked to a big idea |
| Numbers | Fixed | Drawn per item under constraints, from a level band |
| Lines | Every line written and recorded | Templated lines with placeholders; spoken parts per decision D2 |
| Review (ADR-0015) | Line by line, as before | Per decision D2 |
| Used for | Opener, first meeting, discovery | Weg reviews, repeats, practice rounds |
| Example in this plan | M1 opener, M1-W | `m1.swap-or-not`: does swapping keep the result, for drawn numbers and signs |

Both compile into the same task shape. The engine runs a generated item exactly like a scenario, so
it has one runner and one set of checkers.

### 3.2 Layout

Assuming decision D3 is answered "repository root" (the paths in `schema.md` and ADR-0021 already
assume it):

```
package.json, tsconfig.json, vite.config.ts, index.html   app at the root
src/schemas/story.ts        the one schema: scenarios, practice generators, shared task shape
src/engine/                 pure TypeScript, no React: task runner, checkers, line resolver
src/engine/checkers/        MULTI, CHOICE, and the choose-why step
src/engine/expr/            a small safe arithmetic expression evaluator (no eval)
src/engine/numbers/         number words and inflection: German, Turkish suffixes after numbers
src/practice/               seeded random source, draws, constraints, derived values, bands,
                            instantiation of a generator into a task
src/practice/generators/    small named generators for what data alone cannot express
src/ui/                     React shell, KI-tty SVG, widgets, input primitives
src/ui/widgets/             named interaction widgets the data refers to (first: swap-cards)
src/audio/                  plays a line's audio file if it exists, stays silent if not
content/src/m1.yaml         M1: opener and M1-W (scenarios), m1.swap-or-not (practice)
content/src/ui.yaml         the shared interface lines of v1-threads section 2
content/fixtures/           test-only modules: one good, one per failing check, generator edge cases
tools/content/compile.ts    compiler and checks, run with Node's own TypeScript support
public/data/                compiler output: <module>.structure.json, .de.json, .tr.json, voice manifest
public/sw.js or generated   service worker (see decision D9)
tests/                      unit, property and component tests; tests/e2e/ for browser tests
```

`prototype/` stays outside the build, the type check and the tests (decision D10).

### 3.3 Schema (`src/schemas/story.ts`)

The types of `schema.md` section 3 written once as a runtime schema (decision D8), with the
TypeScript types inferred from it, so the compiler validates with it and the engine imports the same
types. It defines the data shape of **all thirteen** answer formats and all task fields, so later
content can be written and validated before its checker exists. Additions, each small and listed
for the owner:

- **`kind: scenario | practice`** per entry; practice entries carry the generator section of 3.4
  and `bigIdea`, linking them to the scenarios they review.
- **Steps inside a task** (decision D6). The v1 tasks chain several answers (M1-H1: MULTI, then the
  claim, then why; M1-B2: NUM, ORDER, CHOICE, why), but `schema.md` gives a task one `check`.
- **Widget reference** on a step: `{ widget: "swap-cards", props }`. A new task that uses existing
  widgets and checkers needs no code; a new kind of widget is code (ADR-0011's own limit).
- **Inline language parts**: `{tr:...}` and `{de:...}` inside a line (v1-threads rule 13) are
  parsed into parts, so the UI sets `lang` per part and the voice manifest can split them.
- **Review state per module and per line**: a module carries `review: draft | approved`; a line
  carries `nativeCheck: true` where v1-threads marks [CHECK]. The literal text "[CHECK]" never
  reaches the JSON (decision D7).
- **Stable line ids** (task id plus field path) and a hash of the spoken text per language, for
  audio file names.

### 3.4 Practice generators

A practice generator is data, with an optional small named generator in code. It produces
endless items, each a complete task.

**In the source** (shape for the owner to approve and add to `schema.md`; names are a proposal):

```yaml
- kind: practice
  id: m1.swap-or-not
  bigIdea: m1.swap
  checker: MULTI
  widget: swap-cards
  params:
    op: { oneOf: [plus, times, minus, divide] }
    a:  { int: band.a }
    b:  { int: band.b }
  bands:                     # ranges widen as she climbs
    warmup: { a: [2, 12],  b: [2, 12] }
    climb:  { a: [2, 20],  b: [2, 20] }
  constraints:
    - a != b
    - op != divide or whole(a / b)
    - op != times or a * b <= 100
  derive:
    keeps: op == plus or op == times
    swapped: ...             # the swapped result, for the picture and the slips
  card:   { de: "...{a}...{b}...", tr: "...{a:acc}..." }
  slips:  [ ... ]            # each one an expression over the draw, with its own reaction
  hints:  [ ..., ..., ... ]
```

- **Parameter kinds**: whole numbers in a range, a choice from a list, and a pick from a **named
  verified set** (a list in `content/sets/` together with the verifier that produced it; the
  compiler re-runs the verifier and fails on a wrong entry). The Mach 24 brute-force solver comes
  with EXPR in plan 0005; this plan proves the mechanism with a fixture set and a toy verifier.
  Proofs such as "2, 2, 2, 2 never makes 24" are scenarios and stay fixed.
- **Constraints and derived values** are expressions over the parameters (`+ - * / %`,
  comparisons, `and`, `or`, `not`, `whole(x)`, `carry(a, b)` for "no carry", `abs`, `min`,
  `max`), read by `src/engine/expr/`, a small parser and evaluator. No `eval`, no functions in data.
- **Everything that depends on the numbers is derived**: the answer and checker parameters, the
  expected slips (for example b − a for someone who swaps a − b), KI-tty's claim when there is one,
  the why options and the hints. The draw is rejected if any slip equals the answer or another slip.
- **Extendable.** A new practice type is a new YAML entry using the expression language. If that
  cannot express it (dice outcomes, a solver-verified set), a **small named generator** in
  `src/practice/generators/<name>.ts` returns the parameters and is referenced by name from the
  data; it is registered in one list and touches nothing in `src/engine/`. Widening a range is
  editing a band.
- **Bands.** The caller asks for an item at a level; the generator uses that level's band. Until
  the session plan (0006) tracks her level per subject, the band is `warmup` for Weg reviews and
  repeats.
- **Seeded and reproducible.** One small deterministic random source (a named, documented
  algorithm). Each item gets a seed; the same generator, band and seed always give the same item,
  so "show me what she saw" and tests can reproduce it. Rejection sampling has a cap; a generator
  that cannot meet its constraints fails at compile time (the compiler test-draws every generator).
- **No repeats in a row.** The device keeps the last few seeds' numbers per generator (no counts,
  never shown to her), and the next item differs from them.
- **Where draws happen** follows decision D2. Under the recommended option C, items are drawn at
  runtime, in the browser, with no network; the compiler test-draws thousands per generator and
  band and runs all checks on them, so a generator that can produce a bad line fails the build.

**Number language** (`src/engine/numbers/`): German number words 0 to 100 with "eins" or "ein",
"eine" by gender; Turkish number words 0 to 100 and the case suffixes after a written number
(apostrophe plus suffix, by the last vowel and last sound of the spoken word: 7'yi, 4'e, 6'ya,
3'ten). Placeholders: `{a}`, `{a:word.m}`, `{a:acc}`, `{a:dat}`, `{a:loc}`, `{a:abl}`. Tested
against a 0 to 100 table that a native speaker checks once.

### 3.5 Compiler and checks (`tools/content/compile.ts`)

1. Read every `content/src/*.yaml` with a YAML 1.2 parser (so `no` stays a string, the pitfall
   named in ADR-0021).
2. Validate against the schema. Report file, entry id, field and a plain message.
3. Verify named sets. Test-draw every practice generator: at least 1,000 items per band with fixed
   seeds.
4. Run checks 1 to 12 of `schema.md` section 6 on every scenario and on every test-drawn item, with
   the exceptions of section 4.1, each exception in code with `schema.md` named as its reason.
   `TONE` reads the avoid table of `style-guide.md` section C5 at compile time. Under D2 option C,
   one more check: no number placeholder in a practice line that is spoken (needs a line in
   `schema.md` section 6 first). Errors stop the build with a non-zero exit and name the seed;
   warnings go to the reviewer.
5. Write `public/data/<module>.structure.json`, `.de.json`, `.tr.json`, and a `voice-manifest.json`
   (line id, language, spoken text after `say`, mood, parts, hash) for a later plan to hand to
   `tools/voice/`.
6. Write a **review sheet** per module (Markdown, outside the shipped app): every scenario line in
   German and Turkish side by side, [CHECK] lines marked, and for each practice generator its
   templates, bands, constraints and a fixed sample of drawn items. This is what the parent reads
   at ADR-0015 gate 2.
7. `npm run content` runs it; `npm run build` runs it first. `npm run content -- --show <generator>
   --band <band> --seed <n>` prints one item in both languages.

### 3.6 Engine (`src/engine/`)

A pure, deterministic state machine for one task, unit-tested without a browser. A scenario is
passed in as written; a practice item is instantiated by `src/practice/` first and then passed in
the same way.

- states: bubble and card shown, working (undo free), committed, reaction, why, done;
- `check` on "Prüfen" calls the checker named by the step with the task's parameters; the result
  picks the right reaction, an expected slip's reaction, or the gentle reaction, never a "wrong"
  message;
- committed attempts are appended to the task's path and stay visible;
- hints are released only on request, in order strategy, picture, first step, never more than three;
- why options are shuffled with a seed; the correct mark is never exposed to the UI before she
  commits;
- skip: a Weg can be skipped with "Ich bin schon warm"; the engine records nothing about it.

Checkers in this plan: **MULTI** and **CHOICE**, with the choose-why step built on CHOICE, each a
pure function of her answer and the task's parameters.

The engine keeps no score and exposes no count. Stored on the device in this plan (localStorage):
the chosen language, calm mode, and the recent seeds per generator.

### 3.7 App shell (`src/ui/`)

- **Language toggle** on every screen, keyboard reachable. Switching language mid-task keeps her
  answers, the task state and the same numbers. German elements carry `lang="de-CH"`, Turkish
  `lang="tr"` (`style-guide.md` C6).
- **Calm mode** is on when macOS "Reduce motion" is on (`prefers-reduced-motion`), and can be
  switched by hand from a small settings button until the parent corner exists. In calm mode
  animations reduce to fades and cat sounds stay off (ADR-0018).
- **KI-tty** as layered SVG with the six moods, mined from `prototype/src/KiTty.tsx`, not copied
  wholesale. The spoken bubble sits by KI-tty; the quiet task card is a separate element with
  "Nochmal hören".
- **Keyboard**: everything works with Tab, arrows, Space and Enter; visible focus; every target at
  least 48 px. Selectable cards are one input primitive reused by MULTI, CHOICE and why.
  Click-to-place and drag are **not** built here: the first task that needs them is M1-H2 (plan
  0003), so they are built against a real use. This departs from the goal as given; see section 5.
- **Practice entry**: after M1-W, a calm offer of another round with new numbers (a draft
  interface line, both languages); she can stop instead, with no comment. The same entry point is
  what Weg reviews use later.
- **Audio**: `src/audio/` plays `public/audio/<lang>/<lineId>-<hash>.mp3` when present. A missing
  file means silence and a hidden "Nochmal hören", never an error, so the app runs with no audio,
  placeholder audio, or Mac or Piper renders unchanged. One short fixture file proves playback.
  Under D2 option C, the replay of a generated practice card is hidden until plan 0004 builds
  assembled speech.
- **Draft marker**: while a module is `draft`, a small "Entwurf / Taslak" badge shows on its
  screens (decision D7). In development builds it also shows a practice item's seed.
- **Offline**: a service worker precaches the built app, data and audio on first visit (decision
  D9). Fonts are self-hosted; nothing is fetched from another host.

### 3.8 First real content

`content/src/m1.yaml` holds:

- the **M1 opener** (v1-threads 3.0) and **M1-W** (3.1) as static scenarios, transcribed as written,
  with [CHECK] turned into `nativeCheck: true` (subject to decision D1);
- **`m1.swap-or-not`**, the first practice generator for the big idea "some things can be swapped,
  some cannot": three or four cards with drawn numbers and signs, the swap button, "Bei welchen
  bleibt das Ergebnis gleich?", MULTI, with its slips (for example choosing the minus card, whose
  picture shows the swapped result below zero) and three hints, all derived from the draw. Under D2
  option C its spoken lines are number-free ("Neue Zahlen. Wo bleibt es gleich?"); the numbers
  stay on the card and in the pictures.

The `swap-cards` widget serves both: it swaps the numbers with an animation (a fade in calm mode),
shows both results, and shows the thermometer below zero for a swapped minus card.
`content/src/ui.yaml` holds the shared interface lines. All compile with zero errors.

New child-facing text (the generator's templates, `sayDe` and `sayTr` for symbols, the practice
offer) is drafted by the coder as `nativeCheck: true`; the owner approves it like any other line.

### 3.9 Rough task cut (for the splitter, not binding)

1. Scaffold the app at the root: Vite, React, Motion, TypeScript, test runner, scripts, `prototype/`
   excluded.
2. Schema: both kinds, steps, widget references, generator section, line parts, review state; tests.
3. Expression evaluator; seeded random source; draws, constraints, derived values, bands, rejection
   cap, verified sets with a fixture; named-generator registry; property tests.
4. Number language: German number words and gender forms, Turkish number words and suffixes after
   numbers, placeholder rendering; table tests 0 to 100.
5. Compiler: YAML read, validation, generator test-draws, JSON, voice manifest, review sheet,
   `--show`.
6. Text checks 1 to 7 with exceptions, `TONE` reading `style-guide.md`, run on scenarios and drawn
   items; one fixture per rule.
7. Structure checks 8 to 12 (and the D2 option C spoken-number check); one fixture per rule.
8. Engine task runner: states, undo, committed path, hints in order, skip; practice instantiation
   and recent-seed avoidance.
9. Checkers MULTI and CHOICE, and the why step.
10. Shell: language toggle, `lang` attributes, calm mode, KI-tty SVG, bubble and card, draft badge.
11. Keyboard input primitive for selectable cards; focus and 48 px.
12. Audio player tolerant of missing files; "Nochmal hören".
13. Offline: service worker, self-hosted fonts, browser test with the network cut after load.
14. Content: opener and M1-W (scenarios), `m1.swap-or-not` (practice), interface lines;
    `swap-cards` widget; M1-W playable end to end, then practice rounds with new numbers.

Fourteen tasks is at the upper end for one plan. If the owner wants it smaller, task 13 (offline)
moves to plan 0002 with the least risk.

## 4. Acceptance criteria

Each is checkable by a test or a command. SPEC references are to section 16 unless noted.

**Build and structure**
- [ ] `npm run typecheck`, `npm test` and `npm run build` pass at the repository root; `prototype/`
  is not compiled, tested or bundled.
- [ ] The schema exists once, in `src/schemas/story.ts`; both `tools/content/compile.ts` and
  `src/engine/` import it (a test or a grep proves no second copy of the types).

**Practice generators** (owner requirement 2026-12-05; SPEC 11)
- [ ] For every practice generator in `content/src/` and `content/fixtures/`, a property test draws
  at least 1,000 items per band and checks each one: every constraint holds and the numbers lie in
  the band; the checker accepts the derived answer; the answer recomputed independently in the test
  equals the derived answer; every expected slip differs from the answer and from every other slip;
  a claim, if present, has the truth value the generator says; the content checks pass on the
  generated German and Turkish text, shown and spoken.
- [ ] The same generator, band and seed give the same item in a fresh process.
- [ ] The `climb` band of `m1.swap-or-not` produces numbers outside the `warmup` range in some
  draws, and none outside its own.
- [ ] A generator whose constraints cannot be met, or a verified set with one wrong entry, makes the
  compiler fail with a message naming the entry, instead of looping or passing.
- [ ] Ten practice rounds in a row never repeat the previous round's numbers (component test with a
  fixed seed source).
- [ ] A fixture practice type added as YAML only plays as a practice round after `npm run content`,
  with no change under `src/`. A fixture practice type that needs a named generator plays after
  adding one file under `src/practice/generators/` and one line in its registry, with no change
  under `src/engine/` or `src/ui/`.
- [ ] German number words 0 to 100 with "eins / ein / eine", and Turkish suffixes after 0 to 100
  for accusative, dative, locative and ablative, match a reference table in `tests/`; the table is
  marked for one native check.
- [ ] `npm run content -- --show m1.swap-or-not --band warmup --seed <n>` prints that item in both
  languages.
- [ ] No `eval`, `new Function` or dynamic import of content appears in `src/` or `tools/content/`
  (grep in the test suite).

**Compiler and checks** (SPEC 16: "The content checks pass with zero errors on every story")
- [ ] `npm run content` turns `content/src/*.yaml` into `public/data/<module>.structure.json`,
  `.de.json`, `.tr.json`, `voice-manifest.json` and a review sheet, and exits non-zero on any error,
  naming file, entry id, seed where relevant, and check code.
- [ ] Each of the thirteen checks has a fixture that triggers it and a fixture that passes; each
  exception of `schema.md` 4.1 has a fixture that is allowed. A generator fixture that breaks a
  check only for some draws is caught.
- [ ] Adding a word to the C5 table of `style-guide.md` makes `TONE` flag it with no code change.
- [ ] The minus sign (U+2212) and the hyphen pass `DASH`; U+2013 and U+2014 fail it.
- [ ] `m1.yaml` and `ui.yaml` compile with zero errors (SPEC 16: no "ß", no ASCII stand-ins for
  Turkish letters, no em or en dashes).
- [ ] No compiled JSON contains the text "[CHECK]"; every [CHECK] line of v1-threads carries
  `nativeCheck: true`, and the review sheet shows it.

**Engine** (SPEC 16: "Stories are data files")
- [ ] Unit tests run M1-W and several `m1.swap-or-not` items through the same runner: swap, select,
  undo before "Prüfen", commit, right and gentle reactions, slip reactions, why step, hints in order
  strategy, picture, first step and never a fourth.
- [ ] A committed attempt stays in the task's path after a later attempt.
- [ ] The engine adds no child-facing text of its own; all of it comes from compiled data.
- [ ] A fixture scenario that uses only existing widgets and checkers plays in the app after
  `npm run content`, with no change under `src/`.
- [ ] Each task has at most one meta moment (SPEC 16; enforced by the schema and check `META`).

**Shell**
- [ ] The language toggle is present and keyboard reachable on every screen; switching mid-task
  keeps her selection, the task state and the numbers.
- [ ] Every German element has `lang="de-CH"` and every Turkish element `lang="tr"`, including
  inline parts of mixed lines.
- [ ] With "Reduce motion" emulated, calm mode is on, no spring or bounce animation runs and no cat
  sound plays; the manual switch does the same.
- [ ] The spoken bubble and the task card are separate elements; the card is not played
  automatically (SPEC 16).
- [ ] M1-W and a practice round can be completed with the keyboard alone; every interactive target
  measures at least 48 by 48 px (SPEC 16, keyboard part).
- [ ] The Weg shows "Ich bin schon warm" / "Ben zaten ısındım"; skipping shows no comment.
- [ ] No timer, score, point, star, streak or count is rendered on any screen, including practice
  rounds (SPEC 16); a component test checks the task screen, and the reviewer checks the rest.
- [ ] With every audio file missing the app runs without errors; with the fixture file present,
  "Nochmal hören" plays it.
- [ ] Draft modules show the "Entwurf / Taslak" badge.

**Offline** (SPEC 16: "Works offline after the first visit; no network requests after loading")
- [ ] A browser test loads the built app once, cuts the network, reloads, and completes M1-W and a
  practice round.
- [ ] The same test records zero requests to any host after the first load, and zero requests to
  hosts other than the app's own at any time.

## 5. Out of scope

- **Click-to-place and drag.** Moved to plan 0003, where M1-H2's brackets and SORT need them. The
  goal as given put them in this plan; building the primitive with no task to use it risks building
  the wrong one. If the owner wants it here anyway, it adds about one task.
- Every scenario after M1-W, practice generators for other big ideas, and the D1 and L1 threads.
- The Mach 24 brute-force solver and its verified sets (plan 0005); here only the mechanism.
- Choosing the band from her level per subject (plan 0006); here the band is `warmup`.
- Replay of generated practice cards and any assembled speech (plan 0004).
- The claim frame, the hint lantern's idle glow (it never glows at Weg), away-from-screen tasks,
  twins and "Ich bin zurück".
- Checkers other than MULTI and CHOICE.
- Rendering audio: `tools/voice/` is not called; only the manifest is written.
- Showing the parent "what she saw" inside the app (plan 0007); here it is `--show` and the seed in
  development builds.
- Session planning, energy check, level offers, Wanderkarte, Basislager, Gipfelbuch, reflection.
- Parent corner, adult gate, weekly letter, microphone. Hosting and deployment.
- Native review and parent approval of any line: everything compiled here stays `draft`.

## 6. Risks and unknowns

- **Endless practice and ADR-0015 pull against each other.** ADR-0015 says a person checks what she
  sees; endless variants cannot all be read. Decision D2 sets how far automated checks replace a
  person for practice; the plan does not decide it.
- **Tool versions.** The prototype uses TypeScript 7, Vite 8 and React 19. Whether Vitest, a
  service worker plugin and the browser-test tool support Vite 8 and TypeScript 7 is unknown until
  task 1. Fallback: pin the versions that work together and record them.
- **Schema change.** Two kinds of content, steps (D6) and the generator section change `schema.md`,
  which is proposed. If the owner prefers another shape, tasks 2, 3, 5, 8 and 14 change.
- **Turkish suffixes after numbers need a native speaker.** The rule depends on how the number is
  spoken (dört gives 4'e and 4'ü, üç gives 3'ten, altı gives 6'ya). The 0 to 100 table must be
  checked once before any generated Turkish line reaches her. German "eins, ein, eine" needs the
  gender of the counted noun in the data.
- **Generated sentences can read worse than written ones.** A template natural with 8 and 5 may be
  awkward with 12 and 7 (plurals, "ein Grad" versus "zwei Grad", Turkish "1 derece"). The review
  sheet's samples show this; ranges or wording may need narrowing.
- **Practice without replay.** Under D2 option C, a generated card cannot be read aloud until plan
  0004. Her Turkish reading is weaker (SPEC section 20), so Turkish practice cards should stay
  short until then.
- **The expression language is a small language.** Kept deliberately small; every operator has
  tests. What it cannot express goes into a named generator, not into the engine.
- **False positives in `TONE` and `CAST`.** "Fehler" in "Mein Fehler!", "Test" in "Fair-Test",
  "Schwester" in the KS tool name. The 4.1 exceptions cover the known ones; new ones need a line in
  `schema.md` first, which only the owner edits.
- **Needs a native speaker.** M1-W's Turkish right reaction ("[CHECK kere or çarpı]"), "Döndüm",
  "Alet seç", "KI-tty iddia ediyor", the purpose labels, the suffix table, and every new practice
  template. None blocks the skeleton; all block the child.
- **Needs the child.** The KI-tty SVG is a stand-in until she picks the design (ADR-0005); the swap
  animation, calm mode, and whether practice rounds feel like play or like drill want a short
  playtest once they run. Drill is the risk the pedagogy warns about (SPEC section 3).
- **Needs the parent.** Whether the calm mode switch may sit in the shell until the parent corner
  exists; how many practice rounds to offer in a row.
- **Disk space.** About 23 GB free today. A browser-test tool that downloads its own browsers takes
  a few hundred MB; using the installed Chrome avoids it (D9).

### Doc changes needed (the owner makes them; this plan does not)

- `docs/SPEC.md` section 11, "Repeatable with new numbers": narrow it to practice generators;
  scenarios may be static.
- `docs/content/schema.md`: the two kinds of content; the practice generator section (params,
  bands, constraints, derive, placeholders and inflection, named generators, verified sets,
  seeding, test-draws); steps inside a task (D6); widget references; review state and `nativeCheck`
  (D7); under D2 option C, a content check for numbers in spoken practice lines.
- `docs/content/v1-threads.md`: which of its tasks are scenarios and which practice generators sit
  beside them (D1); a pointer that the YAML is the source once transcribed (D7).
- `docs/adr/0015`: how practice is reviewed (D2), if option B or C is chosen.
- `CLAUDE.md`, the planner's instructions and `docs/tasks/README.md`: "SPEC section 13" to
  "section 16".
- Possibly a new ADR for D1 and D2 together (two kinds of content, and how practice is voiced and
  reviewed), since they set how ADR-0011, ADR-0015 and ADR-0019 apply to generated content.

## 7. Decisions needed

**D1. Which v1 tasks are scenarios, and is M1-W one?** SPEC section 4 calls Weg a "review of
earlier ideas", which sounds like practice, but M1-W is also her first meeting with swapping in
the real app (the prototype stories it calls back to are not in it).
- A: All six M1 tasks of v1-threads stay static scenarios as written; each big idea gets practice
  generators beside them; M1-W is played as written the first time, and every later Weg review or
  repeat of it comes from `m1.swap-or-not`.
- B: M1-W becomes a practice generator from the start (new numbers even the first time); only the
  opener and the Hügel, Berg and Gipfel tasks are scenarios.
- C: Classify task by task with the owner, thread by thread, in each thread's plan.
- Recommendation: **A**. It keeps v1-threads' written and reviewed text, gives the first meeting
  one fully recorded voice, and still meets "every repeat has new numbers". C is the follow-up for
  D1 and L1.

**D2. How practice is voiced and reviewed.** Audio is rendered before the app runs, with no AI and
no network at runtime (ADR-0002, ADR-0019). Scenarios are recorded and reviewed line by line under
every option.
- A: **Build-time pools.** The compiler draws a large fixed pool per generator and band (for
  example 50), renders every line, and lists every item in the review sheet. Review: the parent
  reads every item, so every word she sees has been read by a person. Not endless: numbers repeat
  once a pool is used up, and audio and review grow with the pool.
- B: **Runtime draws, speech assembled from parts.** Items are drawn in the browser; every line,
  bubble and reaction included, may carry numbers, spoken by joining pre-rendered number clips
  (with Turkish suffix forms and German gender forms) and phrase parts, as ADR-0009 already does
  for mixed-language lines. Review: the parent approves each generator's templates and spot-checks
  a fixed sample per generator; a native speaker checks every clip once. Not every item has been
  read by a person; safety rests on the compile-time test-draws and checks. Joins may sound choppy,
  most in Turkish.
- C: **Runtime draws, number-free speech.** Items are drawn in the browser. KI-tty's spoken
  practice lines (bubble, reactions, hints) are written without numbers and recorded once like
  scenario lines, reviewed line by line. The numbers appear only on the card and in pictures; the
  card's replay is built later from number clips (as in B, card only). Review: spoken lines as
  scenarios; templates, bands and a fixed sample per generator read by the parent; the suffix table
  and clips checked once by a native speaker; the rest rests on the test-draws and checks.
- Recommendation: **C**. It is the only option that is both endless and keeps KI-tty's voice in
  whole recorded sentences; what is left unread by a person is shown text built from checked
  templates, with every draw path tested at compile time. B is the step after C if number-free
  bubbles feel stilted. A meets ADR-0015 most strictly but not "endless".

**D3. Where the app lives.**
- A: Repository root (`package.json`, `src/`, `public/` next to `docs/` and `tools/`).
- B: A subfolder such as `app/`, with `content/` and `tools/content/` beside or inside it.
- Recommendation: **A**. `schema.md` and ADR-0021 already name root paths (`src/schemas/story.ts`,
  `content/src/`, `public/data/`, `tools/content/compile`); a subfolder means editing proposed docs
  and longer paths for every agent. The prototype keeps its own `package.json` in `prototype/`.

**D4. Merge the docs branch into `main` before work starts?**
- A: Fast-forward `main` to `docs/spec-v0.5-consolidation` (e297284) now, and branch every task
  from `main`. `main` is an ancestor, so this is a clean fast-forward. The uncommitted change to
  `docs/SPEC.md` (section 11) and this plan are committed first, on the docs branch.
- B: Branch tasks from the docs branch and let the first task merge carry the docs into `main`.
- C: Wait until SPEC v0.5 is approved, then do A.
- Recommendation: **A, after the owner approves at least the SPEC sections this plan relies on**
  (4, 5, 7, 10, 11, 16, 17). The pipeline compares against `main` at the merge gate
  (`git diff --stat main`); with B every task diff would also show the whole docs commit.

**D5. Build on ADR-0021 while it is still proposed?**
- A: Accept ADR-0021 (SPEC open decision 8, which proposes "accept") and `schema.md`, with the
  practice section added, before task 2.
- B: Build on it as proposed; the compiler is isolated in `tools/content/`, so rejecting it later
  costs that folder and the YAML files.
- C: Skip the compiler now; hand-write the JSON of ADR-0011 and add the compiler later.
- Recommendation: **A**. Six of the fourteen tasks are the compiler, its checks and the generator
  test-draws, and SPEC open decision 9 asks for the checks before the first story. Under C nothing
  would test generators before she meets them.

**D6. Shape of a task with several answers.**
- A: A task holds an ordered list of `steps` (SPEC 11 step types: do, decide, why, ...), each with
  its own widget and check; task-level fields, and a practice item's draw, are shared by all steps.
  Meta moment stays one per task.
- B: Each answer is its own task, linked with `callbackTo`.
- C: Keep one `check` per task, plus fixed optional `claim` and `why` slots.
- Recommendation: **A**. It matches SPEC 11's step types and v1-threads' tasks as written; B splits
  one hint ladder, one meta moment and one draw across several tasks; C does not fit M1-B2's NUM
  then ORDER.

**D7. Draft content and the source of truth.**
- A: Each module carries `review: draft | approved` in its YAML. Development builds show drafts with
  a badge; a production build (the one she uses) leaves out every draft module, and fails if nothing
  is left. Once a task is in YAML, the YAML is its source and v1-threads keeps a pointer.
- B: Same review field, but production builds include drafts with the badge; the parent controls
  what she sees by not opening it.
- C: No field; review state lives in the task files and the owner's head.
- Recommendation: **A**. ADR-0015 says nothing reaches her before the gates; A makes that a build
  rule instead of a habit.

**D8. Runtime validation library for the one schema.**
- A: Zod: write the schema once, infer the TypeScript types. The engine imports types only; the
  practice instantiation may validate a drawn item at runtime, which would bring a small part of
  Zod into the bundle.
- B: Hand-written type guards next to hand-written types.
- C: JSON Schema with a validator (Ajv) and generated types.
- Recommendation: **A**. One definition for compiler and engine is what ADR-0021 asks for; B keeps
  two definitions that can drift; C adds a generation step.

**D9. Offline and browser tests.**
- A: A small hand-written service worker that precaches the build manifest; browser tests with
  Playwright driving the installed Chrome (no browser download).
- B: `vite-plugin-pwa` (Workbox) for the service worker, if it supports Vite 8; Playwright as in A.
- C: Service worker as A or B; offline and keyboard checked by hand from a written checklist, no
  browser-test tool.
- Recommendation: **B if task 1 finds it works with Vite 8, otherwise A**; Playwright with the
  installed Chrome in both. C leaves SPEC 16's offline criterion to memory.

**D10. What happens to `prototype/`.**
- A: Commit it once, as is, as a frozen reference (ADR-0019 and v1-threads point to its
  `voice-samples/` and `src/text.ts`), excluded from the app build.
- B: Keep it untracked and excluded.
- C: Add it to `.gitignore`.
- Recommendation: **A**, in its own commit before task 1, without `node_modules/` and `dist/`.
  B and C leave files that accepted ADR-0019 links to outside version control.

## Later plans

In order; each gets its own planning pass, and the order can change after the playtests.

1. **0002 M1 Hügel, part 1:** steps across checkers, the claim frame ("KI-tty behauptet"), the
   `swap-machine` widget, the hint lantern's idle glow (90 s at Hügel, 180 s at Berg); M1-H1 as a
   scenario; `climb` bands for M1 practice. German number forms after the number beyond the
   nominative (einen Franken, mit einem Apfel) and noun plurals after 1 (ein Grad), before any
   template needs them (owner, gate 3 of task 0005).
2. **0003 Away tasks and click-to-place:** the pick-and-place primitive (drag, click, keyboard),
   SORT and ORDER checkers, away cards with twins, "Ich bin zurück" on Space, the lantern's paused
   clock, MYWAY drawing and stamps on screen, the compare-after meta moment; M1-H2; a brackets
   practice generator.
3. **0004 Voice:** the voice manifest into `tools/voice/`, mixed-language assembly, number clips
   with suffix and gender forms and replay of generated practice cards (per D2), placeholder or Mac
   and Piper renders now, the chosen voices after the listening test; voice test gate. Decide
   style-guide C7 against the digit form on cards (7'yi, 1 Apfel) before cards are read aloud
   (owner, gate 3 of task 0005).
4. **0005 M1 Berg and Gipfel:** EXPR builder and checker (no glued tiles, whole steps), the Mach 24
   brute-force solver and its verified solvable and impossible sets as a named generator, NUM,
   PROOF, expected slips, the tool-pick meta moment, the number street, voice channel with
   listen-back microphone (off by default), parking a Gipfel; M1-B1, M1-B2, M1-G; Mach 24 and
   rewind practice. The first named generator for stories declares its output names, as card
   generators do, so the compiler checks expressions beside it strictly (owner, gate 3 of task 0022).
5. **0006 Sessions and progress** (needs ADR-0020 accepted): energy check, session shape, Weg
   reviews drawn from generators, bands chosen from her level per subject, steeper and easier
   offers, wind-down after two struggle signs, Wanderkarte, Basislager, Gipfelbuch, one reflection
   per session.
6. **0007 Parent corner:** adult gate (hold 3 s), settings (language, narration, microphone, calm
   mode moves here), "what she saw" by seed, mission and experiment cards, weekly letter, review
   state per module.
7. **0008 Thread D1:** dice, coin and sock widgets, LIST and the other checkers it needs, dice and
   coin practice generators, the fair-game design Gipfel.
8. **0009 Thread L1:** TYPED_TR with Turkish lower-casing and the missing-letter nudge, both
   languages on screen, body channel tasks, plural practice, Babaanne's card.
9. **0010 Release:** all three threads through the review gates, playtest log, the full SPEC 16
   sweep, static hosting. Publishing `dist/` stops on any non-zero build exit, because a failed
   build leaves the previous `dist/` in place (owner, gate 3 of task 0008).
