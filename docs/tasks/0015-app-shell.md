---
id: 0015
title: App shell: data, language toggle, calm mode, draft badge
status: done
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
- [x] First, `tests/component` and `tests/setup` get their own TypeScript project with DOM and Node types, `tsconfig.node.json` no longer includes them, and `npm run typecheck` checks all three projects, so a DOM type in `src/ui` cannot break the Node project (owner, gate 3 of task 0003).
- [x] The app loads `/data/<module>.structure.json` and the chosen language's file, served from the compiled folder (task 0008), from its own origin only.
- [x] The language toggle sits in the frame around every screen, is reachable with Tab, measures at least 48 by 48 px, and the choice is kept in localStorage and restored (plan criterion, first half; keeping task state is in task 0019).
- [x] A Line component renders German with `lang="de-CH"` and Turkish with `lang="tr"`, and gives each inline part its own `lang`, in both directions (component test on a mixed line; plan criterion).
- [x] Calm mode is on when `prefers-reduced-motion: reduce` matches, and a manual switch behind a small settings button turns it on and off; the choice is kept in localStorage. One context exposes calm mode to every component (ADR-0018).
- [x] In calm mode the shell's transitions are fades only: no spring or bounce transition is used (component test on the Motion config).
- [x] A draft module's screens show the "Entwurf / Taslak" badge; an approved fixture module shows none (plan criterion).
- [x] `ui.yaml` gets its own schema shape (shared interface lines, not scenario or practice entries), added to `src/schemas/story.ts` with tests, since the module schema is strict and rejects other keys (owner, gate 3 of task 0002; moved here from task 0014 so the shell can start before the content)
- [x] Until task 0014 writes `content/src/ui.yaml`, the shell runs on a fixture `ui` module in `content/fixtures/` with the lines it needs, marked as placeholders. All shell text comes from the compiled `ui` module: a test searches `src/ui/` for the German and Turkish words of the `ui` module and finds none.
- [x] No timer, score, point, star, streak or count is rendered by the shell (component test).
- [x] Visuals stay neutral (system font, plain layout, no colours beyond defaults): this task builds the shell's behaviour; the look chosen in design session D1 is applied in task 0025, so this task does not wait for D1 (split on 2026-12-06).

## Spec and ADR references
- SPEC sections 7, 16 and 17; `docs/style-guide.md` C6
- ADR-0002, ADR-0003, ADR-0008, ADR-0009, ADR-0018
- Plan 0001 section 3.7; decision D7

## Test plan
- Write first: `tests/component/LanguageToggle.test.tsx`, `tests/component/Line.test.tsx`, `tests/component/CalmMode.test.tsx`, `tests/component/DraftBadge.test.tsx`, `tests/unit/no-ui-literals.test.ts`.
- Commands: `npm test -- tests/component tests/unit/no-ui-literals.test.ts`, `npm run build`, `npm run typecheck`.

## Review gates remaining for a person
- Decided on 2026-12-06 (owner, gate 3): the calm mode switch may sit behind the settings button in the shell until the parent corner exists.
- The draft child-facing lines listed in the Log.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
- 2026-12-06 coder: shell behaviour on `task/0015-app-shell`, neutral look. Baseline before any change:
  37 files, 1307 tests passed; both tsc projects exit 0. Tests first: the new schema, compiler and
  component tests failed (modules missing); `no-ui-literals` first failed on a comment of mine
  naming the badge words, then passed.
  - **TypeScript split.** New `tsconfig.component.json` (`tests/component`, `tests/setup`; lib ES2023 +
    DOM, types `node` and `vite/client`). `tsconfig.node.json` keeps its include and adds
    `"exclude": ["tests/component", "tests/setup"]`; nothing else moved. `tsconfig.json` references
    the third project; `typecheck` runs all three. Probe: the old Node include now fails on
    `window`, `MediaQueryList` and `document` in `src/ui/`; the split passes.
  - **`ui` shape** (`src/schemas/story.ts`, appended): `UiModule = { id: "ui", review, lines: {
    <camelCase name>: Line } }`, strict, at least one line; `__proto__`, `constructor`, `prototype`
    refused (`namedRecord` takes the key schema as an optional second argument, default unchanged).
    Also appended: the compiled-file schemas the app validates with (`CompiledId`, `ModulesFile`,
    `LanguageFile`, `LineRef`, `UiStructureFile`); they live here because of the one-schema test.
  - **Compiler** (`tools/content/compiler.ts`): a file whose id is `ui` goes to `compileUiFile`
    (one dispatch line in `compileFile`); line ids `ui.<name>`; "[CHECK]", line syntax (no
    placeholders) and the content checks run over its lines with an empty entry list.
    `ui.structure.json` is `{ id, review, lines: { <name>: { line, ...marks } } }`. Its lines also go
    into the voice manifest, like every other line.
  - **Fixture** `content/fixtures/ui/ui.yaml`, `review: draft`, marked as placeholders until task
    0014. Run the dev server on it with `npm run content -- --src content/fixtures/ui`, then `npm run dev`.
  - **App** (`src/ui/`): `data/load.ts` loads once at start (started in `main.tsx`, so StrictMode
    does not fetch twice) `modules.json`, `ui.structure.json`, `ui.de.json`, `ui.tr.json` from
    `/data/` on the page's origin with `redirect: "error"` and `credentials: "same-origin"`;
    every file validated; review, module, language and line sets cross-checked; every shell line
    must exist and render with no number. Toggling makes no request. `Line.tsx` (React text only,
    other-language parts in their own `lang` element), `language.tsx`, `calm.tsx` (one context,
    `MotionConfig` with `reducedMotion: "always"` and a tween in calm mode, `shellTransition`),
    `storage.ts` (reads accept only listed values, refused reads and writes are ignored),
    `LanguageToggle.tsx`, `Settings.tsx`, `DraftBadge.tsx`, `Shell.tsx`, `target.ts` (48 px minimum).
  - **Tests.** `tests/unit/ui-schema.test.ts` (13), `tests/compiler/ui-module.test.ts` (8),
    `tests/unit/no-ui-literals.test.ts` (3), `tests/component/ShellData.test.tsx` (16),
    `Line.test.tsx` (4), `LanguageToggle.test.tsx` (10), `DraftBadge.test.tsx` (3),
    `CalmMode.test.tsx` (13), `App.test.tsx` (3, replaces the old 1), helper `shell-fixture.ts`.
  - **Checks.** `vitest run` 45 files, 1380 passed. `npm run typecheck` exit 0 (three projects).
    `npm run build` exit 0 (0 modules from the empty `content/src/`; two new ignored folders under
    `build/content/`). The app bundle is now 475 kB (149 kB gzip): Zod and Motion are in it for
    the first time.
  - **Choices the task left open.** (1) System reduced motion always wins: the switch is then on
    and disabled; the stored choice applies only without it. (2) The badge shows when the `ui`
    module or the shown module is a draft (`Shell` prop `moduleReview`). (3) German until she
    chooses. (4) One toggle button that names the other language in that language, written as a
    language part (`{tr:Türkçe}`). (5) The calm switch is a native checkbox with `role="switch"`.
    (6) A failed load shows only the heading (no text exists without the `ui` module) and logs the
    error. (7) Only `ui` is loaded; story modules are loaded by task 0019 through the same loader.
    (8) Storage keys `ki-tty.lang` (`de`, `tr`) and `ki-tty.calm` (`on`, `off`).
  - **Not measured in a browser.** The 48 px minimum is checked on the computed style in jsdom;
    no browser test measures layout yet.
  - **For human review (draft child-facing text, fixture only, never approved):**
    `ui.languageToggle` de `{tr:Türkçe}`, tr `{de:Deutsch}`; `ui.settings` de `Einstellungen`,
    tr `Ayarlar`; `ui.calmMode` de `Ruhiger Modus`, tr `Sakin mod` (`nativeCheck: true`);
    `ui.draft` de `Entwurf`, tr `Taslak`. Plus the parent gate on the calm switch placement.
- 2026-12-06 coder, fix round after gate 3 (review approved with fixes; main merged in at cef380d).
  Before any change: 46 files, 1 failed (`ui-module.test.ts:17`, the new `review` folder), 1401 passed.
  Each new test failed once before its fix (B1, B2, S1, S3), or was shown able to fail by a mutation
  in a scratch copy (S4, nits).
  - **B1.** `TARGET_LABEL` in `src/ui/target.ts` (`display: inline-flex`, `alignItems: center`, the
    48 px minimums); the calm switch's label uses it. The target tests assert computed `display` is
    not `inline`.
  - **B2.** The ui fixture's expected file list has `review`. The review sheet has a ui branch: after
    the summary, "## Interface lines" with a table of every ui line (Line, Deutsch, Türkçe, Marks),
    no scenario or generator sections; a draft ui sheet says a release stops until it is approved.
    The task 0011 snapshot did not change.
  - **S1.** A release build that keeps any module fails when `ui` is missing or a draft, with a
    message naming which. Consequence: `content/fixtures/compiler/good/` gets an approved `ui.yaml`
    (test text only, same words as the shell fixture), and the expected file and module lists in
    `output.test.ts`, `release.test.ts`, `review-sheet.test.ts` and the buildSite source in
    `output-folder.test.ts` include it. `tests/property/generators.test.ts` skips a ui module (it
    parsed every yaml as a story module and would also break once task 0014 adds `content/src/ui.yaml`).
  - **S2.** `docs/content/schema.md` section 2.1, the ui module.
  - **S3.** The loader requires `line === "ui." + name` for every structure line and refuses a module
    listed twice in `modules.json`.
  - **S4.** Settings panel's first style checked in and out of calm mode, through `aria-controls`;
    `calmMode` dropped from all three files; `lang` asserted on the frame element; `aria-busy` while
    loading and after an error; under system reduced motion the switch is checked and disabled, a
    click changes nothing, a stored `off` survives and applies once the system setting goes; the
    stored calm values are near misses of `on` (`ON`, ` on`, `"on"`, `1`, `true`...).
  - **Nits.** `index.html` `lang="de-CH"`; load.ts comment says placeholders; the ui parse note
    names only the checks a ui module has; the compiler takes `COMPILED_ID_PATTERN` from
    `src/schemas/story.ts`.
  - **Mutations** (scratch copy): all 15 killed, including the five the reviewer saw survive
    (panel spring, shell-line loop, frame `lang`, `aria-controls`, `aria-busy`).
  - **Checks.** `vitest run` 46 files, 1414 passed. `npm run typecheck` exit 0 (three projects).
    `npm run build` exit 0.
  - **For human review:** no new child-facing text. The approved compiler fixture `good/ui.yaml`
    is test fiction, not an approval of those lines.
- 2026-12-06 coder, fix round 1 after test (status stays in-review). Before any change: `vitest run`
  46 files, one run 1 failed and 1413 passed, a rerun all 1414 passed (a load timeout, as the tester saw);
  `npm run typecheck` exit 0. Each new test failed once: the two release tests before the fix, the
  others against their mutation in a scratch copy.
  - **Release rule (D7).** The ui module no longer counts as the module a release keeps: with an
    approved ui and only draft stories, or the ui alone, `--release` fails with "no approved story
    module is left for a release build (the ui module does not count)", ending "every story module is
    a draft" or "there is no story module at all". Two new tests in `release.test.ts` (in-process and
    CLI); the existing test's pattern now reads `no approved story module`. `schema.md` 2.1 says so;
    the `compile.ts` usage comment too.
  - **Mutations that survived, now killed** (scratch copy, each file restored and compared equal):
    M43 by a ui-module test on the draft ui sheet's "Review state" line (plus the approved sheet's line,
    no note); P1 by "works without window.matchMedia" (CalmMode); P2, P9 and the same change on the
    settings button by "the frame's controls" (LanguageToggle: two `type="button"` buttons and the
    switch, in that DOM order, the panel after its button); P3 by "with window.localStorage blocked
    from the first import" (fresh module import while the getter throws); P5 by asserting the logged
    error in `App.test.tsx`; P6 and P7 by the new `tests/unit/project-config.test.ts` (`<html lang>`
    equals `HTML_LANG.de`; the typecheck script is exactly `tsc -p` on each project `tsconfig.json`
    references, in order). P4 stays with the e2e smoke test, P8 is equivalent, P10 was already killed.
  - **Checks.** `npm run typecheck` exit 0 (three projects). `vitest run` 47 files, 1422 passed.
  - **For human review:** no new child-facing text.
- 2026-12-06 coder, fix round 2 after test (status stays in-review). New `tests/component/main.test.tsx`
  checks that the entry point loads the data once from `/data/` on the page's own origin; it kills P4
  (and a fixed origin, a double load, a load started in the render). `fakeFetch` in `shell-fixture.ts`
  takes an `origin`. P8 stays equivalent, even with the page at `/start/`, because the URL base is the
  origin. Checks: `npm run typecheck` exit 0 (three projects); `vitest run` 48 files, 1423 passed.
- 2026-12-06 gate loop, round 3 (workflow: two Fable reviewers, Fable scenarios, Sonnet run): run PASS
  (three full runs of 48 files and 1423 tests, `npm run build` and `npm run e2e` exit 0; 58 of 60
  mutations killed, P7 closed by `project-config.test.ts`, P8 equivalent). Both reviewers: approve with
  fixes, no blocker.
- 2026-12-06 main session, fixes from round 3: this Log entry for fix round 2 (both reviewers); the
  language test now checks `lang` on the settings and calm mode lines in Turkish and back in German
  (ADR-0009); the calm mode Motion test asserts the exact fade, so a repeating fade cannot pass;
  `.vitest/` ignored (a test wrapper writes a report there). Nits moved to task 0024 (pin that the
  test-only `good/ui.yaml` cannot reach a build, `mood` on ui lines shown on the sheet or refused, one
  release run naming both draft errors, CLI release tests under load) and task 0025 (Escape closes the
  panel, the locked switch explained instead of skipped by Tab, a guard against a click on the disabled
  switch writing storage, a catch where the load starts, the loaded shell's `main` landmark asserted).
  Gate 5 passed with the recommended option; merged.

