# KI-tty prototype (throwaway)

A look-and-feel prototype of Module 1, story 1 (apples from Papa and Mama) and story 7 (KI-tty is
wrong about 7 − 3 and 3 − 7), built with React, Motion, TypeScript and Vite (ADR-0012). It exists to
judge ADR-0018 (visual and interaction style) with the child before the real build. It is not the
real app: no story engine, no data files, no tests. Throw it away once it has done its job.

## Open it

- **Simplest:** open `dist/index.html` in Chrome (double-click, or drag it into Chrome). One file, works offline.
- **While changing code:** `npm install`, then `npm run dev`, and open the address it prints.
- Rebuild the single file: `npm run build`.
- Jump to a step for testing: add `?step=s1decide` (or `s1b`, `s1why`, `s1done`, `s7intro`, `s7a`, `s7b`, `s7decide`, `end`) to the address.

## Things to try

- Click or drag the apples into the baskets. Click Mama's apples first in the left panel and see what KI-tty says.
- Click a basket to count the apples.
- Choose "anders" first, then a wrong reason: KI-tty's apples tumble.
- Story 7: feed KI-tty the fish. Watch what happens when the plate is empty.
- Click KI-tty once (purr), or three times quickly (sneeze).
- Leave her alone for 30 seconds: she falls asleep. Click anywhere to wake her.
- Switch DE/TR: the current line is read again in the other voice.
- "Ruhig" (calm mode) turns off movement.

## Text

Story lines come from `docs/archive/proposals/language-modules.md`, Part B. Lines marked `// NEW` in
`src/text.ts` were written for the prototype and have not had a native-speaker review.

## Known limits

- Narration uses only voices installed on the Mac (Anna, Yelda). Chrome's online "Google" voices are skipped on purpose.
- Chrome does not allow speech before the first click, so KI-tty starts talking after "Los geht's!".
- All sounds are synthesised in the browser; the meow is deliberately cartoonish.
