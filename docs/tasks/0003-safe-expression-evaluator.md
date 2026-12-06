---
id: 0003
title: Safe expression evaluator
status: done
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0001]
branch: task/0003-safe-expression-evaluator
---

## Story
As an author, I want practice rules written as safe expressions, so that a generator can say "a minus b is not negative" without any code running from content.

## Goal
`src/engine/expr/`: a small parser and evaluator for the constraint and derive expressions of practice
generators, with no `eval`. Rough cut item 3, part 1.

## Acceptance criteria
- [ ] The language has whole numbers, parameter names, bare-word symbols (`plus` in `op == plus`), `+ - * / %`, `== != < <= > >=`, `and`, `or`, `not`, parentheses and the functions `whole`, `carry`, `abs`, `min` and `max` (schema.md section 4), and nothing else. A table test fixes operator precedence.
- [ ] Parsing and evaluation are separate: `parse(source)` returns a tree or an error with the position; `evaluate(tree, params, symbols)` returns a number or a boolean. The compiler can parse every expression once and report syntax errors.
- [ ] Division is exact: for every a in 0 to 200 and b in 1 to 200, `whole(a / b)` is true exactly when b divides a (property test).
- [ ] `carry(a, b)` is true when written addition of a and b carries in some column: `carry(15, 7)` and `carry(95, 5)` are true, `carry(12, 5)` and `carry(40, 50)` are false.
- [ ] An unknown name, an unknown function, a wrong argument count or a division by zero gives a typed error naming the expression and the position; the evaluator never returns NaN or Infinity.
- [ ] A test in the suite searches `src/` and `tools/content/` for `eval(`, `new Function` and dynamic `import(` and fails on any hit (plan criterion).
- [ ] Every operator and function has at least one unit test. Nothing under `src/engine/expr/` imports React or a browser API.
- [ ] TypeScript settings are split: one config for the browser app (`src/`, DOM, no Node types) and one for Node tools and tests (`tools/`, Node types, no DOM); `src/engine/` and `src/practice/` type-check under both; `npm run typecheck` runs both (owner, gate 3 of task 0001)

## Spec and ADR references
- `docs/content/schema.md` section 4; SPEC section 11
- Plan 0001 section 3.4 and risk "The expression language is a small language"

## Test plan
- Write first: `tests/unit/expr.test.ts` (precedence table, every operator, every error), `tests/property/expr-division.test.ts`, `tests/unit/no-eval.test.ts`.
- Commands: `npm test -- tests/unit/expr.test.ts tests/property/expr-division.test.ts tests/unit/no-eval.test.ts`, `npm run typecheck`.

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
- 2026-12-06 coder: evaluator and split TypeScript config on `task/0003-safe-expression-evaluator`.
  - **Files.** New: `src/engine/expr/` (`error.ts`, `parse.ts`, `rational.ts`, `evaluate.ts`,
    `index.ts`), `tests/unit/expr.test.ts` (78 tests), `tests/property/expr-division.test.ts` (2),
    `tests/unit/no-eval.test.ts` (2), `tsconfig.base.json`, `tsconfig.app.json`,
    `tsconfig.node.json`. Changed: `tsconfig.json` (now only references the two projects, for
    editors), `package.json` (`typecheck` is `tsc -p tsconfig.app.json && tsc -p tsconfig.node.json`),
    `vite.config.ts` (a Vitest project `property` for `tests/property/`). No new dependency.
  - **API.** `parse(source)` returns `{ ok: true, tree }` or `{ ok: false, error }` and never runs
    anything; `evaluate(tree, params, symbols)` returns a number or a boolean and throws
    `ExprError`. `ExprError` has `kind` (`syntax`, `unknown-function`, `argument-count`,
    `unknown-name`, `division-by-zero`, `type`, `too-large`), `expression`, `position` (offset
    from 0) and a message naming both. Unknown functions and wrong argument counts are found by
    `parse`, so the compiler reports them with the syntax errors; unknown names need the parameters
    and are found by `evaluate`.
  - **Language choices** (schema.md section 4 does not fix them): precedence, lowest first, `or`,
    `and`, `not`, comparisons, `+ -`, `* / %`; one level groups from the left. Comparisons do not
    chain (`a < b < c` is a syntax error). No unary minus, no decimal literals, no `true`/`false`
    literals. `whole` and `abs` take one argument, `carry`, `min` and `max` exactly two. Numbers are
    exact fractions (bigint), so `1 / 3 * 3 == 1`; `%` needs whole numbers and keeps the sign of
    the left side; `carry` needs whole numbers from 0 up. Values beyond the safe integer range are
    a `too-large` error, so no NaN or Infinity. `and` and `or` stop early, so
    `b == 0 or whole(a / b)` never divides by zero (and a type error on the unread side goes
    unnoticed for that draw). A parameter shadows a symbol of the same name; a symbol result
    (`op` alone) is a type error, as the result must be a number or a boolean; names are looked up
    with `Object.hasOwn`, so `toString` is an unknown name. Nesting deeper than 64 is a syntax error.
  - **TypeScript split.** `tsconfig.app.json`: `src/`, lib ES2023 and DOM, types `vite/client`.
    `tsconfig.node.json`: `tools/content`, `tests`, `src/engine`, `src/practice`, the Vite and
    Playwright configs; lib ES2023 only, types `node`. `--listFilesOnly` shows no `lib.dom` file in
    the Node program, no `@types/node` file in the app program, none from `prototype/` in either,
    and the five `src/engine/expr/` files in both. Probes (removed after): `document` in
    `src/engine/` and in `tools/content/` fails `npm run typecheck` (TS2584); `process` in
    `src/practice/` fails it (TS2591).
  - **No eval.** `tests/unit/no-eval.test.ts` searches every file under `src/` and `tools/content/`
    for `eval(`, `new Function` and `import(`, with a self-test of the patterns; a probe file with
    an `eval` call in `src/engine/` made it fail naming the file, then was removed.
  - **Checks.** The three new test files failed first (module missing). `npm test --
    tests/unit/expr.test.ts tests/property/expr-division.test.ts tests/unit/no-eval.test.ts`: 3
    files, 82 tests passed. `npm run typecheck` pass (both projects). `npm test` pass (7 files, 215
    tests). `npm run build` pass. `npm run content` exit 0. `npm run check` does not exist yet.
  - **For the owner.** `tests/component/` runs in jsdom but is now type-checked in the Node project
    without DOM types, as the task says for `tests/`; it passes today (React's types need no DOM)
    and pulls `src/ui/App.tsx` into that program. A component test that names `document` would
    fail the type check; then those tests would move to the app project or a third one.
  - **For review:** no child-facing text.
- 2026-12-06 reviewer: **PASS**. Status set to `testing`. All eight acceptance criteria are met; no
  hard-rule violation; scope is the listed files (the voice changes are separate and untouched).
  - **Commands.** `npm run typecheck` exit 0 (both projects); `npm test` 7 files, 215 tests passed;
    the task's three files 82 tests passed; `vitest list --project property` shows both property
    tests; `npm run build` exit 0; `npm run content` exit 0. `package-lock.json` is unchanged and
    its root `dependencies` and `devDependencies` equal `package.json`'s; only a script changed, so
    the lockfile is current.
  - **Probed.** No NaN or Infinity: every arithmetic result is checked against the safe range,
    denominators included (`1 / 9007199254740991 / 9007199254740991` and a 40-term sum of unit
    fractions give `too-large`). No hang: a 1,000,000-digit literal is refused at 0 in 13 ms, 5 MB
    of spaces parse in 31 ms, `carry` loops once per digit. `carry` is correct: the lowest column
    whose digits add to 10 or more always carries, so the no-carry-in shortcut is exact.
  - **Low, robustness** (`src/engine/expr/parse.ts` lines 150 to 212, `evaluate.ts` line 82).
    `MAX_DEPTH` counts only `not`, parentheses and calls. A flat chain is parsed in a loop into a
    left-deep tree that `walk` recurses through, so `1+1+...` with more than about 2,190 terms (2,500
    for `a < 1 or ...`) throws a `RangeError`, not an `ExprError`, from `evaluate`. Loud, not a hang,
    and far beyond real content. Fix if wanted: count operators per expression in the parser (for
    example at most 256) and give a `syntax` error.
  - **Low** (`tests/unit/no-eval.test.ts` lines 9 to 13): `Function("...")` without `new` also
    builds code and is not searched. The criterion names only the three forms it checks.
  - **For the owner.**
    1. Short-circuit `and`/`or`: keep it (it is what makes `b == 0 or whole(a / b)` safe), but do
       not rely on test draws to find mistakes on the unread side. Draws run on the device, and a
       branch the 1,000 compiler draws never reach (a narrow band, a rare `oneOf` value) keeps an
       unknown name or a type error until she hits it. Every name and almost every type is known
       statically (int parameters are numbers, `oneOf` parameters are symbols), so task 0008, which
       already parses every expression, can check names and kinds on both sides without drawing.
       Recommended: add that to task 0008's criteria.
    2. Component tests type-checked without DOM: today it passes, but `tests/component/App.test.tsx`
       pulls `src/ui/App.tsx` into the Node program, so the first DOM type in the UI (an event type
       such as `HTMLButtonElement`, `matchMedia` for calm mode) fails `npm run typecheck` falsely.
       Recommended: a third config for `tests/component` and `tests/setup` with DOM and Node types,
       before task 0015.
    3. Language choices (precedence `or` < `and` < `not` < comparisons < `+ -` < `* / %`, no
       chained comparisons, no unary minus, decimals or `true`/`false`, fixed arities, `%` signed
       like the left side so `(3 - 10) % 3` is -1, a parameter shadowing a symbol, a symbol result
       refused): all sound and tested. They live only in `parse.ts`'s header; authors read
       `schema.md`, so section 4 should carry them (owner edits it). Consider having the compiler
       refuse a parameter named like a symbol rather than relying on shadowing.
- 2026-12-06 tester: **PASS**. Status set to `awaiting-approval`. All eight acceptance criteria are
  met; no test added (each criterion already has one); no code changed. Probes ran outside the repo,
  but one malformed probe run of `tsc` emitted six untracked JavaScript files into the repo:
  `src/engine/expr/{error,evaluate,index,parse,rational}.js` and `src/schemas/story.js` (10:15).
  They are not part of the task and must be deleted before the commit; the tester's `rm` was
  stopped by an interactive confirmation and not retried. Checks still pass with them present.
  - **Commands.** `npm run typecheck` exit 0 (`tsc -p tsconfig.app.json && tsc -p tsconfig.node.json`);
    `npm test -- tests/unit/expr.test.ts tests/property/expr-division.test.ts tests/unit/no-eval.test.ts`
    exit 0, 3 files, 82 tests passed; `npm test` exit 0, 7 files, 215 tests passed;
    `vitest list --project property` lists both division tests; `npm run build` exit 0;
    `npm run content` exit 0 ("nothing to compile yet"). `npm run check` does not exist yet.
  - **Criteria.** (1) language and precedence: `operator precedence` table (23 rows) and the
    chained-comparison test; a 200,000-case random token fuzz found nothing outside the language
    accepted. (2) separate parse and evaluate: `parse and evaluate are separate`; parse never threw
    in the fuzz, every error had a position inside the source. (3) exact division:
    `tests/property/expr-division.test.ts`, 40,200 pairs. (4) carry: the four named cases pass, and a
    probe matched `carry` against a column-by-column simulation for every a and b in 0 to 999 (0
    mismatches). (5) typed errors: `typed errors` block; probes gave `unknown-name` at 17 for
    `whole(a / b) and zz`, `unknown-function` at 7 for `max(1, sqrt(2))`, `argument-count` at 0,
    `division-by-zero` at 6 for `1 + 2 / (a - a)`; extreme parameters (plus or minus
    9007199254740991) give a value or `too-large`, never NaN or Infinity. (6) no eval:
    `tests/unit/no-eval.test.ts` passes; on a copy of `src/` and `tools/content/` with an `eval(`
    and a `new Function` file added it failed naming both files. (7) every operator and function
    tested; `src/engine/expr/ stays plain` passes and a grep finds only `./*.ts` imports. (8) split
    configs: `tsc --listFilesOnly` shows no `lib.dom` in the Node program, no `@types/node` in the
    app program, nothing from `prototype/`, the five `src/engine/expr/` files in both; `document`
    fails the Node config (TS2584), `process` fails the app config (TS2591), a file importing the
    evaluator passes both.
  - **Reviewer's two low findings, both reproduced.** A flat `1+1+...` chain makes `evaluate` throw
    a plain `RangeError` (maximum call stack), not an `ExprError`: in a fresh Node 26 process 1,800
    terms pass and 2,000 fail; `a < 1 or ...` fails from about 2,000 to 2,500 terms. `parse` itself
    takes 200,000 terms. The no-eval search misses `Function("...")` without `new` (also
    `globalThis["eval"](...)` and `setTimeout` with a string); none of these occurs in `src/` or
    `tools/content/` today. Neither breaks a criterion as written; both are left for the owner.
  - **Spec checks.** No "ß", em or en dash in the changed files; no timer, score, points or stars
    wording in `src/`; no network API in `src/engine/expr/`. No child-facing text, so nothing needs
    a person.
- 2026-12-06 owner: approved at gate 3; the tester's six stray compiled .js files deleted before the commit; merged. Follow-ups into tasks 0008 and 0015 and schema.md section 4
