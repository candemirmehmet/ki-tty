---
id: 0031
title: A livelier KI-tty
status: todo
plan: none yet (owner request, 2026-12-14)
depends_on: []
branch: task/0031-livelier-ki-tty
---

## Story
As the child, I want KI-tty to move, look and react like a real cat that notices what I do, so that she feels alive and I like coming back to her.

## Goal
KI-tty reacts to what happens on the board and to being touched, and has small cat behaviours of her own while she waits. She stays a companion: her liveliness never scores, never hurries and never pulls the eye away while the child is thinking.

## Design session
Session to be held with the owner, and with the child for her choices (which behaviours she likes, what KI-tty does when stroked), before coding starts (ADR-0026). The list below is the proposal for that session.

## Acceptance criteria

She notices the child:
- [ ] Her eyes and head follow the piece the child drags, and turn to where the child last tapped on the board.
- [ ] Her ears turn towards the pointer when it comes close to her.
- [ ] When the child picks up a piece, she leans in; when a piece lands, she gives a small nod or a tail flick. The reaction is the same for every placement and never tells right from wrong.
- [ ] A fast drag past her makes her duck or startle once, then relax.

She reacts to being touched:
- [ ] One tap: she purrs and blinks slowly. A stroke along her back (a drag over her): she arches and purrs for as long as the stroke lasts.
- [ ] Several taps in a row lead through a short ladder of different reactions (purr, head bump, roll on her back, playful paw swipe, sneeze) with no repeat twice in a row. The ladder has no end state and shows no count.
- [ ] A tap on her tail, an ear or her nose each gets its own small reaction.

She has a life of her own while waiting:
- [ ] When nothing has happened for a while she does one small cat behaviour at a time, chosen at random with long pauses: slow blink, ear twitch, tail swish, stretch with a yawn, grooming a paw, kneading, sitting down as a loaf, looking at something off screen.
- [ ] Idle behaviours stop at once when the child touches the board or when KI-tty starts to speak.
- [ ] While the child is in the middle of a step that needs thinking (a decision, a prediction), KI-tty keeps to the quiet behaviours (blink, ear, tail tip) and makes no large move and no sound.

Her body shows her mood:
- [ ] Each mood (curious, thinking, confused, happy, proud, sleepy) has its own posture, ear position, tail shape and eye shape, with a soft change between them: head tilt when confused, tail straight up when greeting, tail wrapped when thinking, wiggle before a pounce when it is the child's turn.
- [ ] While she speaks, her mouth and whiskers move with the line, and she looks at the child, then at the thing she talks about.
- [ ] While KI-tty shows something on the board (Schau zu), she looks at her own paw or the piece she moves.

Sound:
- [ ] Each new reaction has a soft cat sound of its own (purr, trill, chirp, small meow, yawn), all behind the existing sound switch. New spoken lines, if any, get the usual placeholder recording until they are recorded.

Rules that hold for all of it:
- [ ] Calm mode and `prefers-reduced-motion`: every behaviour has a calm form (a pose change by fade) or is left out; nothing loops (ADR-0018).
- [ ] Nothing counts, rewards or ranks: no behaviour depends on right or wrong answers, on speed or on how often she played (ADR-0007).
- [ ] KI-tty stays layered SVG animated in code, with no network request after load (ADR-0002, ADR-0003, ADR-0012).
- [ ] A reaction never cuts a spoken line and never delays a step: it runs beside the story, and the kit rules on cutting and asides still hold.
- [ ] She can still be reached by keyboard, and every reaction that a tap starts can be started from the keyboard too (ADR-0010).

## Spec and ADR references
- ADR-0007 (no scores), ADR-0010 (keyboard), ADR-0012 (stack), ADR-0018 (calm mode), ADR-0026 (design session)
- `src/play/kit/kitty.tsx` (moods, reactions, sleep and wake, the tap ladder that exists today), `src/play/kit/sound.ts`

## Test plan
- No tests for now (owner, 2026-12-07). Typecheck, build and a look at the screen.
- A walk through one story with sound on, one in calm mode, one with the keyboard only.

## Review gates remaining for a person
- The design session with the owner and the child.
- The owner sees and hears every behaviour live; the child plays with her once.
- Approval of any new spoken line and a native check of the Turkish.

## Log
- 2026-12-14 owner: asked for a user story: "more lively, more reactive, more animated, more real cat like".
