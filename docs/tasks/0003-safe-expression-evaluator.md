---
id: 0003
title: Safe expression evaluator
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0001]
branch: task/0003-safe-expression-evaluator
---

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
