---
id: 0001
title: Scaffold the app at the repository root
status: done
plan: docs/plans/0001-walking-skeleton.md
depends_on: []
branch: task/0001-scaffold-app-at-root
---

## Story
As an author, I want an empty app that builds, tests and runs at the repository root, so that every later task has one place to go.

## Goal
Stand up the app at the repository root (decision D3 A) with Vite, React, Motion, TypeScript, a unit
and component test runner, and Playwright driving the installed Chrome, plus the npm scripts every
later task uses. Find out which tool versions work together with Vite 8 and TypeScript 7, including
whether vite-plugin-pwa supports Vite 8 (decision D9), and record the answer. `prototype/` stays out.
Rough cut item 1.

## Acceptance criteria
- [ ] `package.json`, `tsconfig.json`, `vite.config.ts` and `index.html` sit at the repository root; `npm install` succeeds; react, react-dom, motion, typescript, vite, the test runner and `@playwright/test` are pinned to exact versions.
- [ ] Scripts exist: `dev`, `build`, `preview`, `typecheck`, `test`, `content`, `e2e`.
- [ ] `npm run typecheck`, `npm test` and `npm run build` pass (plan criterion, build and structure).
- [ ] `prototype/` is not compiled, tested or bundled: `npx tsc -p . --listFilesOnly` and `npx vitest list` name no file under `prototype/`, and no module of the build comes from it.
- [ ] TypeScript is set to syntax Node can strip and to relative imports with `.ts` extensions, so `tools/content/` can import `src/` under Node's own TypeScript support: `npm run content` runs `node tools/content/compile.ts`, a stub that imports one module from `src/` and exits 0.
- [ ] Component tests run in a DOM environment with React Testing Library; one smoke component test passes.
- [ ] `npm run e2e` runs Playwright with the installed Chrome (`channel: "chrome"`) against `vite preview` of the build and downloads no browser; one smoke test passes.
- [ ] `index.html` and `dist/index.html` reference no other host (no `http://` or `https://` URL for a font, script or stylesheet); a unit test checks both.
- [ ] The Log records the Node version, every pinned version, any version pinned back and why, and whether the current vite-plugin-pwa installs and builds with this Vite (yes, or no with the error). It is tried and then left out of `package.json`; task 0021 reads this entry to choose between the options of D9.

## Spec and ADR references
- SPEC section 17; ADR-0004, ADR-0012, ADR-0017
- Plan 0001 sections 3.2 and 6 (risk "Tool versions"); decisions D3, D9, D10

## Test plan
- Write first: `tests/unit/smoke.test.ts`, `tests/component/App.test.tsx`, `tests/unit/no-remote-hosts.test.ts`, `tests/e2e/smoke.spec.ts`.
- Commands: `npm install`, `npm run typecheck`, `npm test`, `npm run build`, `npm run content`, `npm run e2e`; `npx tsc -p . --listFilesOnly | grep prototype` and `npx vitest list | grep prototype` print nothing.

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
- 2026-12-05 coder: app scaffolded at the repository root on `task/0001-scaffold-app-at-root`.
  - **Node** v26.14.0, npm 11.21.3; Google Chrome 158.0.8127.108 (installed, driven by Playwright).
  - **Pinned exactly.** Dependencies: react 19.3.1, react-dom 19.3.1, motion 14.14.0. Dev:
    typescript 7.0.2, vite 8.4.1, @vitejs/plugin-react 6.3.1, vitest 5.1.2, jsdom 31.0.1,
    @testing-library/react 16.3.3, @testing-library/dom 10.4.2, @testing-library/jest-dom 8.0.0,
    @playwright/test 1.65.2, @types/react 19.3.3, @types/react-dom 19.3.0, @types/node 26.6.11.
    Every one is the current latest on npm except motion, held at 14.14.0, the version proven in
    `prototype/` (15.0.1 is out; not tried). Nothing pinned back for incompatibility: vitest 5.1.2
    lists Vite 8 in its peers, and jest-dom 8 requires vitest 5. No peer warnings on install.
  - **vite-plugin-pwa: yes.** 2.0.0 (with workbox-build 7.4.1) installs with Vite 8.4.1 and builds:
    `generateSW` wrote `sw.js`, `workbox-*.js` and `registerSW.js`, precaching 3 entries, with no
    other host in the output. Costs: about 314 extra packages (node_modules 145 MB to 212 MB) and
    `npm audit` reports 4 moderate advisories in its tree (glob, minimatch). Tried in a scratch copy
    outside the repository and left out of `package.json`, for task 0021 to choose under D9.
  - **TypeScript** `module`/`moduleResolution: nodenext` with `allowImportingTsExtensions`,
    `erasableSyntaxOnly`, `verbatimModuleSyntax`, `noEmit`: relative imports must carry an
    extension (checked: an import without one fails with TS2835), and the syntax is what Node
    strips. `types` is set to `node` and `vite/client` (TypeScript 7 includes no `@types` by default).
  - **Prototype kept out.** `tsconfig.json` includes only src, tests, tools/content and the two
    configs; Vitest includes only `tests/unit` and `tests/component`; `optimizeDeps.entries` is
    `index.html` so the dev server does not scan `prototype/index.html`; the dev watcher ignores it.
    A unit test builds the app into a temporary folder and asserts no bundled module comes from it.
  - **Tests.** Vitest projects: `unit` (node) and `component` (jsdom, jest-dom matchers, cleanup).
    `tests/unit/no-remote-hosts.test.ts` checks `index.html` and the built `index.html` (built
    into a temporary folder, not `dist/`). Playwright uses `channel: "chrome"` against
    `vite preview` on port 4317 after a fresh build; `test-results/` and `playwright-report/` added
    to `.gitignore`. `build` is `vite build` alone; type checking stays in `typecheck`.
  - **Checks:** `npm install` ok (0 vulnerabilities); `npm run typecheck` pass; `npm test` pass
    (3 files, 6 tests); `npm run build` pass; `npm run content` prints
    "KI-tty content: nothing to compile yet." and exits 0; `npm run e2e` pass (1 test, Chrome);
    `npx tsc -p . --listFilesOnly | grep prototype` and `npx vitest list | grep prototype` print
    nothing; `~/Library/Caches/ms-playwright` does not exist (no browser downloaded).
  - **For review:** no child-facing text. The heading shows the name "KI-tty" only.
- 2026-12-05 review: CHANGES (one low-severity finding; every acceptance criterion is met).
  - **Finding (low).** `package.json:7` declares `"node": ">=22.18"`, but the pinned tree needs
    more: jsdom 31.0.1 requires `^22.22.2 || ^24.15.0 || >=26.0.0` and vitest 5.1.2
    `^22.12.0 || ^24.0.0 || >=26.0.0`. On Node 22.18 to 22.22.1, 23.x, 24.0 to 24.14 or 25.x,
    `npm install` only warns (EBADENGINE) and the component tests can fail later with an unclear
    error. Fix: `"node": "^22.22.2 || ^24.15.0 || >=26.0.0"` (still above 22.18, where Node strips
    types without a flag).
  - **Checked, all pass on Node v26.14.0:** `npm run typecheck`; `npm test` (3 files, 6 tests);
    `npm run build`; `npm run content` (exit 0); `npm run e2e` (1 test, channel chrome,
    `~/Library/Caches/ms-playwright` absent before and after); `tsc -p . --listFilesOnly` lists 11
    project files and none under `prototype/`; `vitest list` names 6 tests, none under `prototype/`;
    `npm ls` clean; `npm audit` 0 vulnerabilities; `npm outdated` shows only motion (15.0.1 latest);
    the lockfile has no workbox or vite-plugin-pwa entry; `vite` dev server serves the app.
  - **Not verifiable here:** the vite-plugin-pwa 2.0.0 result was tried outside the repository.
  - **For the owner:** `build` without `tsc` (prototype had `tsc --noEmit && vite build`); motion
    held at 14.x; one tsconfig gives `src/` Node types and `tools/content/` DOM types, so a split
    may be worth it once `src/engine/` must run in both.
- 2026-12-05 coder (review fix): `engines.node` narrowed from `>=22.18` to `^22.22.2 || ^24.15.0 || >=26.0.0`, the range jsdom 31.0.1 accepts, which also lies inside vitest 5.1.2's `^22.12.0 || ^24.0.0 || >=26.0.0`. Checks rerun: `npm run typecheck`, `npm test` and `npm run build` pass.
- 2026-12-05 review (re-review): CHANGES. The `engines.node` fix in `package.json:7` is right, but
  `package-lock.json:30` (the root entry) still says `">=22.18"`, so the lockfile no longer matches
  `package.json` and the next `npm install` rewrites it. Fix: `npm install --package-lock-only`.
  In a scratch copy that command changed that one line and nothing else. Nothing else moved:
  `package.json` differs from the reviewed version only in `engines`, and no other task file
  changed. On Node v26.14.0, `npm run typecheck` passes, `npm test` passes (3 files, 6 tests) and
  `npm run build` passes.
- 2026-12-05 coder (review fix 2): `npm install --package-lock-only` brought the root `engines.node` in `package-lock.json` (line 30) to `^22.22.2 || ^24.15.0 || >=26.0.0`; a diff against a copy taken first shows that line as the only change.
- 2026-12-05 review (final): PASS. `package-lock.json:30` now reads
  `"node": "^22.22.2 || ^24.15.0 || >=26.0.0"`, and the file is byte-identical to the lockfile the
  reviewer regenerated in a scratch copy, so that line is the only change. The lockfile's root
  entry matches `package.json` (dependencies, devDependencies, engines); `npm ls` is clean. No
  other file in the task's scope changed since the first review apart from `package.json`
  (engines only). On Node v26.14.0, `npm run typecheck` passes, `npm test` passes (3 files, 6
  tests) and `npm run build` passes. Every acceptance criterion is met. Open points for the owner
  stay as listed in the first review.
- 2026-12-05 test: PASS. Every acceptance criterion is met; no test added (each criterion already
  has a test or a command that proves it). Node v26.14.0, npm 11.21.3, Google Chrome 158.0.8127.108.
  `npm run check` does not exist yet, so the scripts were run one by one.
  - **Root files, install, exact pins: PASS.** `package.json`, `tsconfig.json`, `vite.config.ts`,
    `index.html` at the root. `npm install` exit 0, "found 0 vulnerabilities"; `package.json` and
    `package-lock.json` byte-identical before and after (`shasum -c`). Every dependency is an exact
    version (no `^` or `~`); `npm ls --depth=0` matches the coder's Log entry; the lockfile
    holds no vite-plugin-pwa or workbox entry. `npm outdated` lists only motion (14.14.0, latest
    15.0.1), as the Log says.
  - **Scripts: PASS.** `dev`, `build`, `preview`, `typecheck`, `test`, `content`, `e2e` all present.
  - **typecheck, test, build: PASS.** Exit 0 each. `npm test`: 3 files, 6 tests passed.
    `npm run build`: 16 modules, `dist/index.html` 0.31 kB and one JS chunk.
  - **prototype/ kept out: PASS.** `tsc -p . --listFilesOnly` lists 11 project files, 0 under
    `prototype/`; `vitest list` lists 6 tests, 0 under `prototype/`. Test "bundles no module from
    the frozen reference folder (decision D10)" passes; checked separately that the bundle's module
    ids are absolute paths (16 ids, all under `src/`, `node_modules/` or `index.html`), so the test's
    prefix match is not vacuous. The only "prototype" strings in `dist/assets/*.js` are JavaScript
    `.prototype` members.
  - **Node-strippable TypeScript, `npm run content`: PASS.** tsconfig has `nodenext`,
    `allowImportingTsExtensions`, `erasableSyntaxOnly`, `verbatimModuleSyntax`; `npm run content`
    prints "KI-tty content: nothing to compile yet." and exits 0, importing `src/app-info.ts`.
  - **Component test in a DOM: PASS.** `[component] tests/component/App.test.tsx > App > renders
    the app name as the main heading` (jsdom, Testing Library, jest-dom).
  - **e2e with installed Chrome, no download: PASS.** `npm run e2e`: 1 passed, exit 0. With
    `DEBUG=pw:browser` the launched binary is `/Applications/Google Chrome.app/Contents/MacOS/Google
    Chrome`; `~/Library/Caches/ms-playwright` absent before and after.
  - **No other host in `index.html` and `dist/index.html`: PASS.** Tests "references no other
    host" and "writes a dist/index.html that references no other host" pass; `grep -nE 'https?://|//'`
    on both files finds nothing.
  - **Log contents: PASS.** Node version, every pin, motion held back and why, and the
    vite-plugin-pwa result are recorded. Reproduced the pwa result in a scratch copy outside the
    repository: vite-plugin-pwa 2.0.0 (peer `vite ^8.0.0`) with workbox-build 7.4.1 installs and
    `vite build` exits 0 with `generateSW` writing `sw.js`, `workbox-*.js`, `registerSW.js`;
    `npm` reports 4 moderate advisories, as logged. Note for task 0021: the generated
    `workbox-*.js` contains the string `https://bit.ly/wb-precache` inside a `console.warn`
    message (not a request), so a future no-remote-hosts check over all build output must allow it.
  - **SPEC 16 checks that apply:** no sharp s (U+00DF) and no em or en dash in any task file; no timer, score,
    points, stars, streak or leaderboard wording in `src/` or `index.html`; no `fetch`, XHR,
    WebSocket or URL in `src/`; the e2e smoke test records no request to a host other than
    localhost. No interactive element exists yet, so the keyboard criterion has nothing to test.
  - **Needs a person:** nothing for this task (no child-facing text). Offline after first visit
    (SPEC 16) is not in this task's scope; it waits for the service worker (task 0021, D9).
- 2026-12-05 owner: approved at gate 3 (merge). Follow-ups chosen: build runs the type check (task 0002), split TypeScript config (task 0003), try Motion 15 (task 0016).
