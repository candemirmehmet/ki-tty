---
id: 0001
title: Scaffold the app at the repository root
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: []
branch: task/0001-scaffold-app-at-root
---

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
