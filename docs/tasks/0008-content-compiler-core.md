---
id: 0008
title: Content compiler core
status: todo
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
- [ ] It writes `public/data/<module>.structure.json` with no German or Turkish text, `<module>.de.json`, `<module>.tr.json`, and `public/data/voice-manifest.json` with line id, language, spoken text after `say`, mood, parts from the tokenizer of task 0005, and hash.
- [ ] Any text containing "[CHECK]" is an error naming the line and pointing to `nativeCheck: true`; `nativeCheck` is kept in the compiled data; a test searches every output file for "[CHECK]" (plan criterion).
- [ ] Checks are registered in one list, each with a code, a kind (error or warning) and a function over a module's tasks and lines. Errors print code, file, entry id, field and message and stop the build; warnings print and do not. Proved with a stub check registered only in tests (the real checks are tasks 0012 and 0013).
- [ ] Review state (D7): `npm run build` runs `npm run content` first and includes draft modules, which the app marks with the badge of task 0015. `npm run build:release` compiles with `--release`, leaves out every draft module, and fails with a plain message when no module is left. Tested with one approved and one draft fixture module.
- [ ] `--src <dir>` and `--out <dir>` let tests compile `content/fixtures/` into a temporary directory; fixtures never reach `public/data/`.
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
