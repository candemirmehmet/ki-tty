---
id: 0027
title: Faster compiler tests: compile each fixture once
status: done
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0013, 0016, 0017, 0023, 0025]
branch: task/0027-faster-compiler-tests
---

## Story
As the parent, I want the test suite to finish fast, so that every task spends its time on the app and not on waiting for gates.

## Goal
Five test files take about three quarters of all test time, because nearly every test recompiles the same fixture from scratch. Each distinct compile runs once per file and its result is shared; no test is removed and no assertion is weakened.

Measured on main at 75eee84 (2026-12-07, 4 workers, summed test time 211 s of which these five take 157 s):

| File | Tests | Time |
|---|---|---|
| `tests/compiler/review-sheet.test.ts` | 36 | 67 s |
| `tests/compiler/show.test.ts` | 3 | 38 s |
| `tests/compiler/output-folder.test.ts` | 21 | 20 s |
| `tests/checks/structure-checks.test.ts` | 85 | 18 s |
| `tests/compiler/multi-types.test.ts` | 23 | 15 s |

## Acceptance criteria
- [ ] In each of the five files, a compile with the same source and the same options runs once per file run, not once per test (a memo keyed by the edits and options, or a `beforeAll`); a test that needs its own compile (it writes, deletes or races on the output folder, or spawns the CLI on purpose) keeps it, with a one-line comment saying why.
- [ ] A shared result cannot leak between tests: no test mutates a shared result, or the helper hands out a frozen or fresh copy.
- [ ] The same tests run with the same names and the same assertions as before: `vitest list` of the five files is unchanged, and no `expect` is removed or loosened.
- [ ] The tests still catch faults: three hand mutations in `tools/content/review-sheet.ts` and `tools/content/compiler.ts` (chosen by the tester) each fail at least one test of these files.
- [ ] The summed test time of the five files falls by at least half on the same machine and worker count; the Log records before and after per file.
- [ ] `npm run typecheck` is clean and the full suite passes with the same test count as main (1886).

## Spec and ADR references
- ADR-0017 (pipeline), speed plan of 2026-12-07 (owner)

## Test plan
- No new product behaviour, so no test-first step: the existing tests are the contract.
- Commands: `npm run typecheck`; `node_modules/.bin/vitest run --maxWorkers=4 --testTimeout=30000 --reporter=dot | tail`; per-file times from `--reporter=json`.

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-07 owner: asked for faster tests; task written by the main session from the measurement above.
- 2026-12-07 coder: test files and `tests/compiler/helpers.ts` only; nothing under `src/` or `tools/`. Uncommitted on the branch.
  - **Not met: the halving.** Summed test time of the five files fell from 137.8 s to 106.0 s (23 %) in the final run, full suite, 4 workers, same machine. Two earlier runs of the same sharing gave 94.0 s and 103.8 s; the machine was busy with other work (load average about 8 on 8 cores), so one run moves by 10 to 20 s. Every repeated compile is now shared; what is left are compiles that differ from each other and command-line runs kept on purpose. Getting to half needs a decision outside this task (see "Left for the owner").
  - Depends-on note: tasks 0013, 0016, 0017, 0023 and 0025 read `in-review`, not `done`, in their task files, though all five are merged on main (75eee84). The work was done because the workflow assigned it; the owner may want the statuses set.
  - Helper (`tests/compiler/helpers.ts`): `compileOnce(src, options)` and `compileFromOnce(files, options)` keep one result per test file, keyed by the source folder or the edits plus `release`, `allowFixtureGenerators` and the check codes (the only options they take). The result is deep-frozen and its folder made read-only, so a test that changes a shared result fails (checked by hand: push to diagnostics, assign `ok`, overwrite a file and add a file are all refused). `compiledCopy(src, out, options)` hands out a fresh writable copy under a name of the test's choosing.
  - Where the time went, and what changed, per file (before and after from the full suite, `--maxWorkers=4`, summed test time):

    | File | Before | After | Where the time went | Change |
    |---|---|---|---|---|
    | `review-sheet.test.ts` | 63.7 s | 35.4 s | One compile per test, about 0.6 s idle and 1.0 to 1.5 s under 4 workers, most of it test draws, plus 2 command-line runs | `fixtureSheet` and `swapSheet` memoised by edits; `compile(good)` (8 times), its release twin and the practice folder (3 times) compiled once; the two identical command-line runs are one run. Left: about 22 compiles that differ, one second compile of the unedited fixture on purpose (byte-identical test), one command-line run, two Vite builds |
    | `show.test.ts` | 30.7 s | 34.5 s | 12 new Node processes, 8 of them a full compile of four modules (2.5 s each idle) | Comment only. No two runs are the same but the repeat the first test is about, so nothing can be shared |
    | `output-folder.test.ts` | 15.8 s | 9.9 s | About 25 compiles of the good fixture into named folders, then Vite builds and `buildSite` | `contentRoot` copies the one normal or release compile instead of compiling again; the tests damage these folders, so each gets its own copy. Kept: the compiles of "a fresh output folder" (the compile's own writing is the subject), the newer compile the dev server picks up, `buildSite` and `runContent` |
    | `structure-checks.test.ts` | 15.7 s | 15.3 s | 12 command-line runs (about 9 s); the in-process compiles of scenario fixtures take milliseconds | `compile` and `compileEdited` go through the shared helpers (the check fixtures were compiled twice each). The command-line runs stay, each a different fixture |
    | `multi-types.test.ts` | 11.9 s | 11.0 s | Compiles with test draws, each with edits or options of its own | The unedited swap-multi fixture, compiled by two tests, is compiled once. The rest differ; the test that adds a card generator to the registry keeps its own compile |
    | Sum | 137.8 s | 106.0 s | | Whole suite: 195.3 s to 164.3 s summed, 63.8 s to 50.5 s wall |

  - Tried and taken out: starting a test's command-line runs together. Over two full runs it gave 94.0 s and 113.0 s against 103.8 s in sequence, so no gain that holds on this machine; the processes compete for the same cores as the 4 workers.
  - Contract kept: test names of the five files are identical before and after (compared from the JSON reports); `expect(` counts are unchanged (148, 22, 62, 89, 54); no test removed, renamed, skipped or merged.
  - Checks: `rtk tsc --noEmit -p .` and `-p tsconfig.node.json` (the project that holds the tests): no errors. Full suite `node_modules/.bin/vitest run --maxWorkers=4 --testTimeout=30000 --reporter=dot`: 57 files, 1886 passed.
  - Not done here: the three hand mutations of acceptance criterion 4 are the tester's.
  - Left for the owner: half is out of reach by sharing alone. What would get there, each a decision: (1) an option in `tools/content/` that lets a test compile with fewer test draws where the draws are not the subject (changes `tools/`); (2) `show.test.ts` and the command-line pair tests calling `runContent` and the show function in-process and keeping one real process per behaviour (fewer runs "on purpose"); (3) one compile for several edits that do not touch each other in `review-sheet.test.ts` (changes what each test compiles).
- 2026-12-07 coder, fix round 1: no test file or helper changed in this round; only this Log entry. Status stays in-review. Each of the six issues, and why:
  - Halving (review blocker and the tester's failure): **still not met, and not fixable inside "test files and helpers only, weaken nothing"**. A CPU profile of one command-line run (`--src content/fixtures/practice --show fixture-pairs`, 2.5 s idle) shows Node start at 0.26 s and the rest inside `testDraws` (1000 seeds per band). So a compile costs what its test draws cost, in a process or in the test's own; calling `runContent` or the show function in-process saves nothing unless the compile is also taken away from the test. Every compile left in the five files differs from the others in source or options, or is a command-line run kept on purpose. What is left is the owner's choice between rewording criterion 5 and one of the three options above. Rough size of each, from the per-test times of the run below: option 2 in `show.test.ts` (one compile, then `findPractice` and `showItem` called directly for 4 of the 6 compiling runs) about 15 of 28 s; option 2 for the 12 runs in `structure-checks.test.ts` about 8 of 14 s, but those tests assert the exit status, which only a real process has, so an `expect` would be loosened; option 3 a few seconds; option 1 (fewer draws) is the only one that reaches every file.
  - Five files alone in this round, `--maxWorkers=4 --testTimeout=30000`, 168 passed: review-sheet 28.5 s, show 28.5 s, structure-checks 13.6 s, multi-types 11.2 s, output-folder 7.7 s, sum 89.5 s (load average 5 to 12 on 8 cores).
  - Three hand mutations (review should-fix): the tester's step, since run; nothing for the coder.
  - Shuffle timeout of "leaves out the reaction of a dropped slip whose index has two digits": not caused by this task, so no change. The test has a compile of its own (thirteen cards) that this task does not touch. Run alone, one after the other on the same machine, `multi-types.test.ts` sums to 6.2 s on main and 5.6 s here, and that test takes 1.56 s on main and 1.50 s here. The 14.4 s the tester saw was machine load. Under a loaded full suite with the default 5 s limit it can time out on main as well; the task's commands pass `--testTimeout=30000`. Raising that test's own limit would be a change outside this task; say so if it is wanted.
  - Mutation 3 survived the five files (`findMarks` never reports): no new test. The five files have never tested the `[CHECK]` marker, on main or here (no `CHECK_MARK` or `[CHECK]` in them, and none in this task's diff), so the survival says nothing about the shared compiles. The mutant is killed by `tests/compiler/check-marker.test.ts`, and `tests/compiler/ui-module.test.ts` tests the same function. A new test in one of the five files would repeat check-marker's and break criterion 3 (`vitest list` unchanged). For criterion 4 the tester needs a third mutation inside what these files test.
  - Checks: `rtk tsc --noEmit -p .` and `-p tsconfig.node.json`: no errors. The five files: 168 passed, 0 failed.
  - To know: timing main for the comparison above ran vitest once in the main checkout, and the project's JSON reporter wrote its git-ignored report there (`.vitest/json/output.json`). Nothing tracked changed; the file was left as it is.
- 2026-12-07 owner (pragmatic option, taken by the main session under the standing rule): merged as it is. The halving of criterion 5 was set too high: sharing gives 24 to 42 % on the five files (review-sheet about half) and about 20 % on the whole suite, with the same 1886 tests and an unchanged test list. Criterion 4: two of three mutations fail in these files, the third in `tests/compiler/check-marker.test.ts`. The lever left is fewer test draws (1000 seeds per band) where draws are not the subject; it changes `tools/` and waits with the parked compiler work.
