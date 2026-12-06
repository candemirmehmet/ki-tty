---
id: 0008
title: Content compiler core
status: done
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0002, 0003, 0005]
branch: task/0008-content-compiler-core
---

## Story
As an author, I want to write a module in one YAML file and compile it, so that a mistake stops the build before it reaches her.

## Goal
`tools/content/compile.ts`: read `content/src/*.yaml`, validate against the one schema, give every
line a stable id and hash, write the structure, language and voice manifest files, run registered
checks, and handle draft and approved modules. Rough cut item 5, part 1.

## Acceptance criteria
- [ ] `npm run content` reads every `content/src/*.yaml` with a YAML 1.2 parser; `no`, `yes`, `on` and `off` stay strings (fixture test; ADR-0021).
- [ ] Each module is validated with `src/schemas/story.ts` (imported, not copied), and every expression is parsed with the parser of task 0003. Every error prints file, entry id, field path and a plain message, and the process exits non-zero.
- [ ] Every line gets a stable id (entry id plus field path) and, per language, a hash of its spoken text (`sayDe` or `sayTr` when present, else the text). Editing one line changes only that line's hash (test).
- [ ] It writes into a new `build/content/<timestamp>` folder `<module>.structure.json` with no German or Turkish text, `<module>.de.json`, `<module>.tr.json`, and `voice-manifest.json` with line id, language, spoken text after `say`, mood, parts from the tokenizer of task 0005, and hash.
- [ ] Any text containing "[CHECK]" is an error naming the line and pointing to `nativeCheck: true`; `nativeCheck` is kept in the compiled data; a test searches every output file for "[CHECK]" (plan criterion).
- [ ] Checks are registered in one list, each with a code, a kind (error or warning) and a function over a module's tasks and lines. Errors print code, file, entry id, field and message and stop the build; warnings print and do not. Proved with a stub check registered only in tests (the real checks are tasks 0012 and 0013).
- [ ] Review state (D7): `npm run build` compiles the content into a new folder and builds the app from exactly that folder, including draft modules, which the app marks with the badge of task 0015. `npm run build:release` compiles with `--release`, leaves out every draft module, and fails with a plain message when no module is left. Tested with one approved and one draft fixture module.
- [ ] `--src <dir>` and `--out <dir>` let tests compile `content/fixtures/` into a temporary directory; fixtures never reach `build/content/` or `dist/`.
- [ ] `tools/content/compile.ts` runs with plain `node` (Node's own TypeScript support), with no build step.
- [ ] Duplicate entry ids in a module and duplicate why-option ids in a step are errors with their path; a scenario's `kind` key is stripped before it is validated as a `Task`; when schema refinements could not run because of earlier errors, the message says a second round may follow; the tester's 31 schema probe cases from task 0002 (`/private/tmp/claude-501/s/080274080229/scratchpad/probe/probe.ts`, if still present; otherwise re-derived from the task 0002 Test log) are added as regression tests (owner, gate 3 of task 0002)
- [ ] Expressions (owner, gate 3 of task 0003; `docs/content/schema.md` section 4.1): the parser refuses more than 256 operators in one expression as a syntax error with its position, so `evaluate` never overflows the stack; names and types on both sides of `and` and `or` are checked without drawing (whole-number parameters are numbers, `oneOf` parameters are symbols), so a mistake on a side the test draws never reach still fails the build; a parameter named like a symbol of the same module is an error.
- [ ] The module fixtures of task 0004 (`content/fixtures/practice/*.json`) move to YAML and are read by the same YAML reader as `content/src/`; verified sets stay JSON (owner, gate 3 of task 0004).
- [ ] `tests/unit/no-eval.test.ts` also finds `Function(` without `new`, `globalThis["eval"]` and a string passed to `setTimeout` or `setInterval` (owner, gate 3 of task 0003).

## Spec and ADR references
- `docs/content/schema.md` sections 1, 2 and 6; SPEC sections 11, 14 and 16 ("The content checks pass with zero errors on every story")
- ADR-0011, ADR-0015, ADR-0019, ADR-0021
- Plan 0001 section 3.5 (steps 1, 2, 5 and 7); decision D7

## Test plan
- Write first: `tests/compiler/read-validate.test.ts`, `tests/compiler/output.test.ts`, `tests/compiler/line-ids.test.ts`, `tests/compiler/check-marker.test.ts`, `tests/compiler/check-registry.test.ts`, `tests/compiler/release.test.ts`, each compiling fixtures from `content/fixtures/compiler/` into a temporary directory.
- Commands: `npm run content` (exit code 0 with no source files or the fixtures' good module), `npm run content -- --src content/fixtures/compiler/bad --out <tmp>` (non-zero), `npm run build`, `npm test -- tests/compiler`, `npm run typecheck`.

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
- 2026-12-06 coder: compiler core on `task/0008-content-compiler-core`. Tests first (6 compiler test
  files failed with the modules missing), then the code.
  - **Dependency.** `yaml` 2.9.1, pinned exactly in `devDependencies`; `package-lock.json`
    regenerated (only `yaml` added). YAML 1.2 core schema by default, so `no`, `yes`, `on` and `off`
    stay strings; no dependencies and no install scripts; actively maintained.
  - **Files.** `tools/content/compiler.ts` (new: read, validate, ids and hashes, checks, output),
    `tools/content/compile.ts` (CLI: `--src`, `--out`, `--release`), `tools/content/checks.ts`
    (the one check list, empty until tasks 0012 and 0013), `tools/content/yaml.ts` (the one YAML
    reader), `src/engine/expr/parse.ts` (256-operator cap), `src/engine/expr/typecheck.ts` (new:
    names and types on every branch), `package.json` (`build` runs `content` first, new
    `build:release`), `vite.config.ts` (a `compiler` test project), `.gitignore` (`public/data/`),
    fixtures in `content/fixtures/compiler/`, `content/fixtures/practice/*.json` replaced by `.yaml`
    with identical data (sets stay JSON), `tests/helpers/practice-fixtures.ts` reads them with the
    same YAML reader.
  - **Output.** `<module>.structure.json` (every Line replaced by `{ line: <id>, mood?, claim?,
    audio?, nativeCheck? }`), `<module>.de.json` and `.tr.json` (`{ module, lang, lines: { <id>:
    { text, hash } } }`), `modules.json` (`{ modules: [{ id, review }] }`) and
    `voice-manifest.json` (`{ lines: [{ id, lang, say, mood, parts, hash, audio? }] }`). Line id is
    `<entryId>.<field path>`; hash is the first 16 hex digits of SHA-256 of the spoken text.
  - **Tests.** `tests/compiler/` (read-validate, output, line-ids, check-marker, check-registry,
    release; 34 tests), `tests/unit/expr-static.test.ts` (cap and static types, 9),
    `tests/unit/schema-probes.test.ts` (the 31 probes of task 0002, re-derived from its tester's
    Log entry because the probe script is gone), `tests/unit/no-eval.test.ts` (wider search).
  - **Checks.** `npm run typecheck` exit 0. `npm test` 25 files, 1056 tests passed.
    `npm test -- tests/compiler` 6 files, 34 passed. `npm run content` exit 0 (no source files).
    `npm run content -- --src content/fixtures/compiler/good --out <tmp>` exit 0 (2 modules).
    `npm run content -- --src content/fixtures/compiler/bad --out <tmp>` exit 1 with file, entry
    id, field and message per error, and the second-round note. `npm run build` exit 0.
    `npm run build:release` exit 1 today, as specified: `content/src/` holds no module yet.
  - **For review:** no child-facing text; every fixture line is test text.
- 2026-12-06 reviewer: **CHANGES.** Reviewed in two parts (expressions, then compiler). `tsc --noEmit`
  on both projects exit 0; `vitest run` 25 files, 1056 passed. Probes only in the scratch directory.
  Criteria 1 to 6, 8, 9, 11, 12 and 13 met; 7 and 10 partly met.
  1. **Medium, `tools/content/compiler.ts` lines 349 to 366 (`removeStaleModules`).** It cannot leave
     `--out`: `SAFE_ID` refuses `/`, `\` and a leading dot, and the probe ids `../evil`, `..`, `a/b`,
     `/etc/passwd` and `..\evil` touched nothing outside; a symlinked `<id>.de.json` loses only the
     link. But it deletes from a generated list, which the sprint-01 retro lesson forbids, and it
     deletes files it did not write: a hand-edited `modules.json` removed hand-placed `hand.de.json`
     and `x.*.json`, and on the case-insensitive disk the id `x2` removed `X2.de.json`. It also fails
     open: with `modules.json` missing or corrupt (lines 357 and 358 swallow it), `--release` reports
     success and the draft module's three files stay in the output, so a release build would copy
     them into `dist/` (criterion 7, D7). A directory at `<id>.de.json` crashes the compiler with
     EPERM (line 364). The owner chooses the design; at least, fail closed.
  2. **Low, criterion 10, `tests/unit/schema-probes.test.ts`.** The task 0002 Log's probes also
     included the type-level cases (each inferred type exported under the same name equals `z.infer`
     of its schema, `Check["type"]` exactly the thirteen formats, a negative control); they are
     missing. Probes 17 to 19 test a bare `Step` instead of `steps.N` inside a task; probe 31 does not
     check the path `params.tr`.
  3. **Low, criterion 10, lines 110 to 114 and 184.** When a module's only schema errors are
     refinements, no second-round note prints, yet the compiler's own checks (duplicate ids,
     expressions, "[CHECK]", placeholders) never ran: a probe with a missing card and the constraint
     `a !=` reported only the card. The note should print whenever the module fails to parse and
     name these checks too.
  4. **Low, lines 312 to 319.** Two entries of one module whose ids plus paths meet (`t` with a step
     bubble, `t.steps.0` with its bubble) are caught, but the message says the id is used in the same
     file and that entry ids must be unique across modules.
  - **Owner decisions:** removal design for finding 1; line ids by array position; hash of spoken
    text only (mood and voice settings excluded, ADR-0024); `modules.json` and output shapes;
    voice manifest skips placeholder lines and includes cards and options; static typing rules
    (number `oneOf` as numbers, mixed `oneOf` an error, sets as numbers, generator entries accept
    unknown names, LIST `valid` not parsed); placeholders in scenario lines as errors; drafts
    validated in release builds; "[CHECK]" as an uncoded compiler error; `build:release` failing
    until approved content exists; `materials` and `misconception` as free strings in the structure
    file (TYPED_TR `accepted` is answer data and belongs there).
- 2026-12-06 coder, fix round (owner decisions 1 to 6). Tests first (9 tests and the new
  output-folder file failed), then the code.
  1. **No deletion.** `removeStaleModules` is gone; the compiler deletes nothing. `--out` must not
     exist: an existing folder, empty or not, is an error and stays untouched; the compiler creates
     it with a non-recursive `mkdir` (a missing parent is an error) and writes every file with flag
     `wx`, `modules.json` (now with `release: true | false`) last. By default the CLI writes into
     `build/content/<time>` (gitignored; for example `2026-12-06T10-00-01-000Z`, so names sort in
     time order); old folders stay until a person removes them. `tools/content/vite-plugin.ts`
     (new, in `vite.config.ts`) serves `/data/<file>` from the newest folder in the dev server (looked
     up per request) and copies it into `data/` of a build. Fail closed: the newest folder must hold
     a valid `modules.json` listing exactly the files present, or the build fails (an older folder is
     never used instead). `vite build --mode release` (now in `build:release`) also needs
     `release: true` in that folder and `review: approved` in every structure file. A build also
     fails if `public/data/` exists, since Vite would copy it. A normal build with no compiled folder
     at all warns and ships no `data/` (needed by `tests/unit/no-remote-hosts.test.ts` on a fresh
     checkout); a release build then fails. `.gitignore`: `build/` instead of `public/data/`.
  2. **Hash** = SHA-256 of `[VOICE_SETTINGS_VERSION, mood, spoken text]`, first 16 hex digits;
     `VOICE_SETTINGS_VERSION = "chatterbox-multilingual-lively-1"` (ADR-0024), exported with
     `lineHash`.
  3. **"[CHECK]"** is reported with the code `CHECK_MARK`.
  4. **Second-round note** prints whenever a module fails to parse (YAML or schema) and names the
     checks that did not run.
  5. **Line id collision** inside one module names the other entry and field, not other modules.
  6. **Schema probes**: the 16 inferred types equal `z.infer` of their schemas, `Check["type"]` is
     exactly the thirteen formats, two `@ts-expect-error` negative controls (checked by
     `npm run typecheck`); probes 17 to 19 at `steps.1` inside a Task; probe 31 at `params.tr`.
  - **Files.** `tools/content/compiler.ts`, `tools/content/compile.ts`,
    `tools/content/vite-plugin.ts` (new), `vite.config.ts`, `package.json`, `.gitignore`;
    tests `tests/compiler/output-folder.test.ts` (new, 14), `release.test.ts`, `output.test.ts`,
    `line-ids.test.ts`, `check-marker.test.ts`, `read-validate.test.ts`,
    `tests/unit/schema-probes.test.ts`; fixtures `cases/refine-only.yaml`,
    `cases/line-collision.yaml`. Removed `public/data/modules.json` and
    `public/data/voice-manifest.json`, written by this task's own earlier `npm run content`.
  - **Checks.** `tsc --noEmit` on both projects exit 0; `npm run typecheck` exit 0. `npm test` 26
    files, 1075 passed. `npm test -- tests/compiler` 7 files, 51 passed. `npm run content` exit 0
    (new folder under `build/content/`); the same `--out` twice: exit 1, "the output folder already
    exists". Bad fixtures exit 1 with the note. `npm run build` exit 0 (`dist/data/` from the newest
    folder). `npm run build:release` exit 1: `content/src/` holds no module yet.
- 2026-12-06 reviewer, fix round: **CHANGES.** `tsc --noEmit` on both projects exit 0; `vitest run`
  26 files, 1075 passed. Probes in a scratch copy only. Decisions 2 to 6 correct and tested (the type
  probes fail `tsc` when an equality is broken or a negative control stops failing). Criteria 1 to 6
  and 8 to 13 met; 7 partly met. The compiler deletes nothing and writes only inside its new folder;
  20 concurrent compiles into one `--out` each left one complete folder and one refusal; a build with
  `public/data/` fails. `public/` held nothing tracked at d0ac877 and was never committed.
  1. **Medium, `tools/content/vite-plugin.ts` lines 30 to 39 and 108 to 113, `tools/content/compile.ts`
     line 30.** "Newest" is the largest folder name, not the last compile. A folder whose name sorts
     later (a clock that once ran ahead, a clock moved back, or a hand-made folder) wins over every
     later compile. Probe: a `--release` compile into `build/content/2099-01-01T00-00-00-000Z` with
     `fixture-good` approved; then `fixture-good.yaml` set to `review: draft`; `npm run build:release`
     exit 0, compiled a new folder holding only `fixture-xtra`, and shipped the 2099 folder:
     `dist/data/fixture-good.*` with `"review": "approved"` while its source is a draft (criterion 7,
     D7). Normal builds and the dev server serve the stale folder silently too. The owner chooses the
     fix; options: the CLI refuses to create a default folder whose name does not sort after every
     existing one (fail closed, naming the later folder); the plugin refuses a newest folder named
     later than now; or `build` and `build:release` hand Vite the exact folder they just compiled.
  - **Owner decisions:** the normal build with no compiled folder at all (warns, ships no `data/`)
     leaks nothing and is reachable only through a bare `vite build`; the alternative is to fail
     closed always and let `tests/unit/no-remote-hosts.test.ts` opt out explicitly (for example a
     dedicated mode) or build against a fixture-compiled temporary root. Today that test also reads the
     developer's own `build/content/`, so a damaged newest folder fails it. Criteria 4 and 8 still name
     `public/data/`; their text should follow decision 1.
- 2026-12-06 coder, third fix round (owner decisions 1 to 3). Tests first (2 test files and the
  scripts test failed), then the code.
  1. **Builds never guess.** `npm run build` and `npm run build:release` are now
     `npm run typecheck && node tools/content/build.ts [--release]`. `buildSite`
     (`tools/content/site.ts`) compiles into a new folder exactly as `npm run content` does
     (`runContent`, `tools/content/cli.ts`), then runs `vite build` with that folder in
     `KI_TTY_CONTENT_DIR`, and restores the variable afterwards. In a build the plugin uses only
     that folder (or its `folder` option) and fails without one; only the dev server still looks up
     the newest folder. A plain `vite build` now fails: "a build needs the folder its own compile
     made".
  2. **Guard for the newest lookup.** A new default folder is refused, with nothing created, when
     an existing compiled folder under `build/content/` sorts at or after it; the message names that
     folder (`nextContentFolder`, `tools/content/folders.ts`, which also holds the naming, the lookup
     and the completeness check, moved out of the plugin). The reviewer's probe is a test: a
     hand-made `2099-01-01T00-00-00-000Z` release folder, `fixture-good` set back to draft beside an
     approved module, then `buildSite({ release: true })`: it fails naming the 2099 folder, the
     content folder is unchanged and no build output exists.
  3. **No compiled content is an error in every build.** The warning path is gone.
     `tests/unit/no-remote-hosts.test.ts` compiles the compiler fixtures into an OS temporary folder
     and builds against that folder through `KI_TTY_CONTENT_DIR`.
  - **Files.** `tools/content/folders.ts`, `cli.ts`, `site.ts`, `build.ts` (new);
    `tools/content/vite-plugin.ts`, `compile.ts`, `package.json`; tests
    `tests/compiler/output-folder.test.ts`, `release.test.ts`, `tests/unit/no-remote-hosts.test.ts`.
  - **Checks.** `tsc --noEmit` on both projects exit 0; `npm run typecheck` exit 0. `npm test` 26
    files, 1078 passed. `npm run content` exit 0 (new folder under `build/content/`). Bad fixtures
    exit 1. `npm run build` exit 0 (`dist/data/` from the folder that run compiled).
    `npm run build:release` exit 1: `content/src/` holds no module yet. `vite build` alone exit 1.
- 2026-12-06 reviewer, third fix round: **PASS.** `tsc --noEmit` on both projects exit 0; `vitest run`
  26 files, 1078 passed, and the run left the repo's `build/content/` unchanged. Probes in a scratch
  copy only. All 13 criteria met (7 in substance, see below). No blocking finding.
  - **Decision 1 (builds never guess): correct and tested.** `npm run build:release` with
    `KI_TTY_CONTENT_DIR` left pointing at an older release folder (absolute and relative) shipped only
    its own compile; a symlink named `2099-...`, and folders named `9999`, `zzz` and
    `2099-...Z-copy`, were ignored by the build, the guard and the newest lookup alike. `vite build`
    alone, with the variable unset or empty, exit 1 in both modes; `vite build --mode release` with
    the variable on a draft folder exit 1 ("not a release build"). `buildSite` restored the variable
    (a preset value and unset) after a compile failure, a Vite failure and a success.
  - **Decision 2 (guard): correct and tested.** With a real `2099-01-01T00-00-00-000Z` folder,
    `npm run content`, `build` and `build:release` exit 1 naming it; `build/` and `dist/` unchanged.
  - **Decision 3 (no content is an error): correct and tested.** The warning path is gone;
    `tests/unit/no-remote-hosts.test.ts` builds from a folder it compiles under the OS temp folder.
  - The compiler deletes nothing and writes only inside the folder it creates (a dangling symlink as
    `--out` is refused). The only removal left is Vite emptying its own output folder (`dist/`).
  - **Follow-ups (none blocking).** (a) `vite.config.ts` line 8 and `tests/compiler/helpers.ts` line 3
    carry comments from before this round (newest folder in a build, `public/data/`). (b)
    `tools/content/vite-plugin.ts` line 49: `decodeURIComponent` sits outside the `try`, so a
    malformed `/data/%` URL is not answered with the 404 (dev server only). (c) No test asserts that
    `buildSite` restores the variable after a failure or keeps a preset value; it does (probed).
    (d) Criterion 7 wording, with criteria 4 and 8, in the planned docs follow-up: "`npm run build`
    compiles the content into a new folder and builds the app from exactly that folder".
  - **Owner decisions:** a person who sets `KI_TTY_CONTENT_DIR` by hand and runs
    `vite build --mode release` ships that folder if it is a complete release folder, however old
    (the plugin cannot tell; `npm run build:release` never does this). A failed build leaves the
    previous `dist/` in place, so anything that publishes `dist/` must stop on a non-zero exit.
- 2026-12-06 tester: **PASS.** Not the author. No code or test changed. `tsc --noEmit` on both
  projects exit 0. Full suite (`node_modules/.bin/vitest run`) three times: 26 files, 1078 passed,
  each time, and the repo's `build/content/` was unchanged by it. Probes only in a scratch copy
  (`probe/r0008-test/`), with fixture modules as its `content/src/`.
  - **Decision 1 (no deletion, fresh folder): pass.** Every file system call of a compile recorded:
    one non-recursive `mkdir`, then only `writeFileSync` with flag `wx`, `modules.json` last, with
    `release: false` or `true`; no remove, rename or truncate call. A file planted in the new folder
    stops the compile with EEXIST and keeps its content. `--out` on an empty folder, a full folder, a
    file, a symlink to a folder and a dangling symlink: exit 1, all untouched; a missing parent: exit
    1, nothing created. With `public/data/` present, `npm run build`, `npm run build:release` and
    `vite build` exit 1 ("would be copied beside the compiled content") and `dist/` is unchanged.
  - **Decision 2 (builds never guess): pass.** `npm run build` and `build:release`: `dist/data/` is
    byte for byte the folder that run compiled, also with `KI_TTY_CONTENT_DIR` preset to an older
    folder (absolute and relative). `buildSite` restores the variable (preset or unset) after a
    success, a compile failure and a Vite failure. `vite build` alone, variable unset or empty,
    either mode: exit 1, "a build needs the folder its own compile made". The dev server serves the
    newest folder per request, with no restart after a new compile, and ignores the variable.
  - **Decision 3 (guard): pass.** With a real `2099-01-01T00-00-00-000Z` folder, `npm run content`,
    `build`, `build:release` and `compile.ts --release` exit 1 naming it; `build/content/` and `dist/`
    unchanged. Same instant and 1 ms earlier are refused, 1 ms later is allowed; other names, a file
    and a symlink named later are ignored by the guard and the lookup alike; an empty folder named
    later is refused.
  - **Decision 4 (no content is an error): pass.** `vite build` with the variable on a missing
    folder, an empty one, one without `modules.json`, one with a damaged `modules.json` and a file:
    exit 1 in both modes. `tests/unit/no-remote-hosts.test.ts` passes with a damaged newest folder
    plus a wrong variable, with no `build/` at all, and the whole suite passes (1078) with
    `build/content/` made unreadable (chmod 000).
  - **Decision 5 (release ships no draft, no stale folder): pass.** Approved plus draft source:
    `build:release` ships only the approved module; no draft id or text anywhere in `dist/`. An older
    release folder holding `fixture-good` approved, source then set to draft: `build:release` ships
    only the other approved module, also with the variable preset to the old folder. Only drafts, or
    no module: exit 1, no folder created. `vite build --mode release` refuses a normal build folder,
    a marker with `release: false`, a draft structure file, a draft marker row, stray files, a
    missing file and a subfolder.
  - **Decision 6: pass.** Hashes recomputed by hand as the first 16 hex digits of SHA-256 of
    `JSON.stringify([version, mood or null, spoken text])` match for lines with a mood, without one,
    with `sayDe` and `sayTr`; a mood change changes that line in both languages, a text change only
    that line in that language, the shown text beside a `say` nothing. "[CHECK]" in a text, a `say`,
    an option and a non-line string: `error CHECK_MARK`, exit 1, nothing written. The second-round
    note prints for a YAML syntax error, a schema error and a refinement-only error.
  - **Criteria 1 to 13: pass**, each by its test and a probe of my own: `no` and `yes` as texts and
    `on` and `off` as ids compile as strings (1); schema imported, errors with file, entry, field and
    message, exit 1 (2); ids and hashes (3); structure files hold none of the 54 source texts and no
    non-ASCII letter, manifest has id, lang, say, mood, parts, hash (4); no "[CHECK]" in any output,
    `nativeCheck` kept (5); stub warning prints and compiles, stub error stops, tasks carry no `kind`
    (6); review state as under decision 5 (7); `--src` and `--out`, no `public/` after any run (8);
    plain `node tools/content/compile.ts` on Node 26.14.0 (9); duplicate ids, note, 33 schema probe
    tests, a negative control without its mark fails `tsc` (10); operator 257 refused, 256 allowed,
    unknown name and type mistake on an undrawn side, parameter named like a symbol (11); practice
    YAML equals the JSON of d0ac877, sets stay JSON (12); `Function(`, `globalThis["eval"]` and a
    string to `setTimeout` or `setInterval` planted in `src/` and `tools/content/` each fail the
    test, an arrow function passes (13).
  - **Repo defaults.** `npm run typecheck` 0; `npm run content` 0 (0 modules); good fixtures 0, bad
    fixtures 1 with the note; `npm test -- tests/compiler` 7 files, 54 passed; `npm run build` 0;
    `npm run build:release` 1 ("there is no module at all"); `vite build` 1.
  - **Known and confirmed, not failed.** A hand-set `KI_TTY_CONTENT_DIR` with a bare
    `vite build --mode release` shipped an old complete release folder whose source is now a draft.
    `npm run build:release` exits 1 until an approved module exists.
  - **Needs a person.** (a) A failed build leaves the previous `dist/` in place; after a normal build
    that is a `dist/` with drafts, so a publish step must stop on a non-zero exit. (b) `npm run build`
    with no module exits 0 and ships an empty module list. (c) No test asserts that `buildSite`
    restores the variable; it does (probed). (d) Dev server only: `/data/%` answers 500, not 404; the
    server keeps running. (e) Criteria 4, 7 and 8 still say `public/data/` and "runs `npm run
    content` first"; the wording should follow the owner's decisions. (f) This run added two folders
    under the repo's ignored `build/content/` and rebuilt the ignored `dist/`.
- 2026-12-06 owner: approved, merged (recommended options until v1). Criteria 4, 7 and 8 reworded to the fresh-folder design. A hand-set `KI_TTY_CONTENT_DIR` with a bare release build is accepted for now and closed in task 0010, with the review follow-ups; publishing `dist/` stops on a failed build (plan 0001, later plan 0010).
