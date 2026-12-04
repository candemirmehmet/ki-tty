# 0003: No server: static hosting, on-device storage and browser speech

| | |
|---|---|
| **Status** | accepted; narration part superseded by ADR-0019 |
| **Date** | 2026-12-03 |
| **Deciders** | Project owner (parent) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

Version 1 must cost nothing to run (ADR-0002). The app needs four things: somewhere to be served
from, a place to keep the child's progress, a voice for KI-tty, and the stories themselves. Each
could come from a server or from the browser. A child's data is involved, so keeping it on the
device also matters.

## Decision drivers

- Zero running cost
- Child's data stays on the device
- Works offline
- Nothing to operate or patch

## Options considered

### Option A: Fully static app

Static files on free hosting (GitHub Pages or Cloudflare Pages). Progress in the browser's local
storage. Narration through the browser's speech synthesis using the operating system's voices.
Stories as data files shipped with the app.

- **Strongest argument for:** free, private, offline, and nothing to run.
- **Cost:** none for hosting (note: GitHub Pages for a private repository needs a paid GitHub plan; Cloudflare Pages does not; confirm at setup). Voice quality depends on the device.
- **Against:** no syncing between devices; progress is lost if browser data is cleared.

### Option B: Small backend

A server or serverless functions for accounts, progress sync and cloud text-to-speech.

- **Strongest argument for:** progress follows the child across devices, and voices sound the same everywhere.
- **Cost:** hosting, a database, accounts, security updates, and storing a child's data.
- **Against:** running cost and operational work for a one-child app; personal data leaves the device.

## Decision

We use Option A. The project owner accepted it on 2026-12-03 as part of "Version 1" (free hosting,
browser narration, progress saved on the device). With no server there are no accounts and no
analytics.

## Consequences

**Positive**
- Zero running cost and nothing to operate
- The child's data never leaves the device
- Works offline after the first load

**Negative**
- No progress sync between devices; clearing browser data loses progress
- Narration depends on the voices installed on the child's Mac (on this Mac: German voices including Anna, and the Turkish voice Yelda, checked with `say -v '?'` on 2026-12-03; her Mac may differ)
- A together mode over video call is not possible without a server

**Neutral**
- Content updates ship as new static files

## Revisit when

The child uses KI-tty on two devices and needs shared progress, a together mode is wanted, or the
voices on her Mac turn out to be unusable.

## Links

- ADR-0002, ADR-0009
- `docs/SPEC.md`, sections 4, 5 and 10
