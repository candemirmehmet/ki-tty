---
id: 0021
title: Offline: per-story clip cache, app shell cache, clip retry
status: in-progress
plan: docs/plans/0001-walking-skeleton.md
depends_on: [0020]
branch: audit-fixes
---

## Story
As the parent, I want a story to keep KI-tty's voice when the Wi-Fi drops after she opened it, and the app to
open again without internet after a visit, so that she can play anywhere.

## Why not precache everything
The recordings are about 440 MB (13,700 MP3 files in `public/audio/kitty/`). Precaching all of them on the
first visit, as this task first planned, cannot work on a tablet. The owner's decision (audit 2026-12-29, O3):
cache one story's clips when she opens it, and retry a failed clip instead of muting it for the session.

## How it works
- **Clip addresses carry their signature.** `npm run voice:cues` writes the index per language
  (`src/play/kit/voice-index-de.ts`, `voice-index-tr.ts`): exact line to `<cueId> <signature>`, the signature
  being the start of the file's SHA-1. The app asks for `audio/kitty/<lang>/<cueId>.mp3?v=<signature>`. A new
  recording is a new address, so neither the browser cache nor the service worker can keep serving an old one.
  `public/_headers` therefore serves `/audio/*` as `immutable` for a year.
- **Retry, not mute.** A clip that fails to load gives its line to the device voice and rests 10 s, doubling
  per failure up to 5 min; its next use after the rest asks for the file again (`kit/speech.ts`).
- **Service worker** (`public/sw.js`, hand-written, no dependency), registered by `kit/offline.ts` in
  production builds only, as `sw.js?build=<entry chunk name>`, so every deploy installs a new worker. `/sw.js`
  is served `no-cache`.
  - Page: network first, the cached page offline. Hashed `/assets/` files: cache first, per build
    (`kitty-shell-<build>`); the previous build's shell cache is deleted on activation.
  - Clips with `?v=`: cache first in `kitty-clips-1`, keyed by the full address. Storing a clip deletes the same
    file under an older signature. Range requests get a 206 slice from the cached file (Safari plays media
    only from ranged responses). An address without `?v=` is never cached.
  - When a story opens (and when the language changes in it), the page sends the story's clips in the current
    language: the story's own cues, the kit's, and the numbers 0 to 100. The worker fetches the missing ones,
    four at a time. Any other clip she hears is cached when it plays. A spoken count fetches its next four
    numbers ahead (`warmLines`).
- **Stories load on open.** Each story's code is its own chunk (`lazyStory`); opening a door preloads its
  stories. A story opened once is in the shell cache.
- `npm run dev` registers no worker. The walk blocks service workers (`serviceWorkers: "block"` in
  `playwright.play.config.ts`), so it always checks the network build.

## Acceptance criteria
- [x] A clip that failed to load is tried again on a later use (`tests/play/clip-retry.test.ts`).
- [x] Clip addresses change with the recording; `/audio/*` is immutable; `/sw.js` is no-cache.
- [x] The worker caches the shell and the open story's clips; offline, a reload opens the story and its clips
  play (checked by hand in Chrome on 2026-12-29 against `vite preview`: worker in control, 251 apples clips
  cached, offline reload showed the story, a ranged clip request answered 206 and an `Audio` element reached
  `canplaythrough`). Not checked yet: Safari and the Android tablet.
- [ ] A browser test in the walk that loads the built app, cuts the network and plays a round (needs its own
  project with service workers allowed; the walk blocks them on purpose).
- [ ] Every font is a system font or served from the app's own origin (a test over `dist/`).
- [ ] A story never opened before, behind a door never opened, is not available offline. Precaching every
  story chunk is a later choice for the owner (about 4 MB of code).

## Spec and ADR references
- SPEC sections 16 ("Works offline after the first visit; no network requests after loading") and 17
- ADR-0002, ADR-0003, ADR-0004
- Audit 2026-12-29: P1, P3, P4; owner decisions O3 and O4 (audio stays in git)

## Review gates remaining for a person
- None: no child-facing text.

## Log
- 2026-12-05 splitter: written from plan 0001 (approved at gate 1 on 2026-12-05).
- 2026-12-29 audit fixes: rewritten for per-story caching (O3); worker, retry and versioned clips built.
