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

## D1 design session page

Session D1 (ADR-0026, `docs/sprints/sprint-01.md`) compares variants of the first screens before
tasks 0015 to 0018 are coded.

- **Open it:** add `?design=d1` to the address, for example `dist/index.html?design=d1`. Without it
  the story prototype opens as before.
- **Jump to a part:** `?design=d1&part=frame` (or `kitty`, `bubble`, `cards`, `replay`, `picture`).
- The dark bar on top is session chrome, not a design: it switches parts, DE/TR and calm mode.
- Each part shows A, B and C side by side; "A large" and so on shows one variant big.
  "Use in one picture" picks that variant for the combined view.
- **One picture** puts the picked variant of every part on one real screen. The "Design" tab at
  the left edge opens the switches (A, B or C per part, and "Next line" for KI-tty's moods).
- Picks, language and calm mode are kept in localStorage, so the page reopens as you left it.

What to compare and decide:

1. **Frame:** top bar, open corners or bottom dock; the DE/TR toggle in each; the gear and the calm
   switch behind it; the "Entwurf / Taslak" badge. Try Tab, the toggle and the gear in each.
2. **KI-tty (her choice, ADR-0005):** Peach, Calico or Lavender, each in the six moods. Turn calm
   mode on and off: outside it she blinks, breathes and swishes her tail; in it a mood change is a
   fade and nothing else moves. Her eyes follow the pointer outside calm mode; a click gives a hop.
3. **Bubble and card:** three pairings of the spoken bubble and the quiet task card.
4. **Cards:** lift and tick, box tiles or push keys, at 56, 72 or 96 px. Tab into a group, arrow
   keys move, Space or Enter selects; click works too.
5. **Nochmal hören:** speaker pill, round button or read along, and their playing state. It speaks
   with the Mac's local German or Turkish voice if one is installed; otherwise the playing state is
   shown silently for about the time the card would take to read.

New text on the D1 page is marked `// NEW, not reviewed` in `src/d1/content.ts`.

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
