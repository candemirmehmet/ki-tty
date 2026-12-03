# 0004: Web app (PWA), with Chrome on macOS as the primary target

| | |
|---|---|
| **Status** | accepted |
| **Date** | 2026-12-03 |
| **Deciders** | Project owner (parent) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

The project owner was unsure whether to build for Android, the web, Windows or macOS. The child
uses a macOS laptop with Chrome. One developer is building in spare time, so one codebase matters
more than native polish. An Android version may be wanted later.

## Decision drivers

- The child's actual device: macOS laptop, Chrome
- One codebase for a spare-time developer
- A path to Android later without a rewrite
- No app store accounts or reviews

## Options considered

### Option A: Installable web app (PWA)

HTML, CSS and TypeScript in the browser; installable; works offline through a service worker.

- **Strongest argument for:** runs on her Mac today and on Android, iPad or Windows later from the same code.
- **Cost:** free; standard web skills.
- **Against:** less native feel; depends on browser support for speech and offline features.

### Option B: Native macOS app

A Swift app for the Mac.

- **Strongest argument for:** best Mac integration and voice control.
- **Cost:** Apple tooling, distribution and signing; Mac-only skills.
- **Against:** a second codebase if Android is wanted later.

### Option C: Native Android app

- **Strongest argument for:** best on an Android tablet.
- **Cost:** Play Store setup, Android tooling.
- **Against:** the child does not use an Android device today.

## Decision

We build a web app with Chrome on macOS as the primary target. The project owner decided this on
2026-12-03 ("osx laptop, chrome, let us use web based, if required we can port it to android").
Android, if needed, is a packaged version of the same web app.

## Consequences

**Positive**
- Works on her device today, from one codebase
- Android is possible later without rewriting
- No app store involved

**Negative**
- Trackpad input is harder for a child than touch, which drives ADR-0010
- Tied to what Chrome supports (speech synthesis, service workers)
- Testing on other browsers is extra work if they are ever added

**Neutral**
- Layout is designed for a laptop screen first

## Revisit when

The child moves mainly to a tablet or phone, or Chrome on macOS cannot do something the app needs
(for example a voice that only a native app can reach).

## Links

- ADR-0010 (input)
- `docs/SPEC.md`, section 4
