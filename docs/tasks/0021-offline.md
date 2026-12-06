---
id: 0021
title: Offline: service worker and network-cut browser test
status: todo
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0020]
branch: task/0021-offline
---

## Story
As the parent, I want the app to work without internet after the first visit and contact no other site, so that she can use it anywhere, safely.

## Goal
The built app works offline after the first visit and talks to no other host, proved by a browser
test that cuts the network. Rough cut item 13, kept in this plan as the owner asked.

## Acceptance criteria
- [ ] A service worker precaches the built app, `public/data/` and `public/audio/` on the first visit: vite-plugin-pwa if the Log of task 0001 says it works with this Vite, otherwise a hand-written worker that precaches the build manifest (decision D9).
- [ ] Every font is a system font or a file served from the app's own origin; a test searches `dist/` for `url(` and `@import` pointing to another host and finds none.
- [ ] A browser test loads the built app once, waits for the service worker, cuts the network, reloads, and completes M1-W and a practice round (plan criterion; SPEC 16).
- [ ] The same test records that every request after the first load is answered by the service worker and none reaches the network, and that no request at any time goes to a host other than the app's own (plan criterion).
- [ ] `npm run typecheck`, `npm test`, `npm run build` and `npm run e2e` all pass at the end of the plan, with `prototype/` still out (plan criterion, build and structure).
- [ ] If the app is hosted under a sub-path, data is loaded through Vite's `base` instead of the absolute `/data/`; a `default-src 'self'` content security policy is considered (review of task 0015).

## Spec and ADR references
- SPEC sections 16 ("Works offline after the first visit; no network requests after loading") and 17
- ADR-0002, ADR-0003, ADR-0004
- Plan 0001 sections 3.7 and 6 (risk "Disk space"); decision D9

## Test plan
- Write first: `tests/e2e/offline.spec.ts`, `tests/unit/no-remote-fonts.test.ts`.
- Commands: `npm run build`, `npm run e2e -- tests/e2e/offline.spec.ts`, then the full set: `npm run typecheck && npm test && npm run build && npm run e2e`.

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
