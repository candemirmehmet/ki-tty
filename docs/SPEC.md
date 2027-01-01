# KI-tty: Spec v0.5

Status: **draft; sections 4, 5, 7, 10, 11, 16 and 17 approved by the owner on 2026-12-05** (gate 1 of plan 0001)
Last updated: 2026-12-05

**v0.4 is a consolidation.** It absorbs the owner's decisions of 2026-12-04, fifteen expert and
panel proposals and an outside review (Gemini). **v0.5** adds Gemini's follow-up inputs: session
details, the content schema and the content checks (`reviews/2026-12-04-gemini-inputs-response.md`). The proposals are archived in
`docs/archive/proposals/` as history; where they disagree with this spec, this spec wins. Content
lives in:

| File | What |
|---|---|
| [catalogue.md](catalogue.md) | Every module, its levels and where its tasks are written |
| [content/v1-threads.md](content/v1-threads.md) | The build-ready content of version 1 |
| [content/strategy-toolbox.md](content/strategy-toolbox.md) | The problem-solving toolbox used in every subject |
| [content/schema.md](content/schema.md) | The task data shape, the answer checkers and the content checks |
| [style-guide.md](style-guide.md) | Tone, words to avoid, spelling, KI-tty's voice in both languages |
| [guides/co-design-with-children.md](guides/co-design-with-children.md) | How to test with the real child |
| [reviews/](reviews/) | Outside reviews and our responses |

## 1. Purpose

A bilingual (German/Turkish) learning app that teaches a far-ahead 8-year-old to think: to find
patterns, explain why, solve problems with a method she can name, and connect maths, science and
language to everyday life. KI-tty the cat guides her through stories, real objects and real
projects, not drills. The parent's goals, in short:

- **Teach her to think**, not to memorise.
- **Steeper hills.** She idles at 2,000 rpm today; most of her time should be at about 4,000, with
  rare visits near 8,000 that she chooses. Always a warm-up first.
- **Purpose.** She sees honestly why something is worth learning and why getting better matters.
- **The approach is the point.** 13 × 14 is slow; 10 × 14, 3 × 10 and 3 × 4 are fast.
- **Many ways of learning**: moving, hands, voice, not only the screen.

## 2. Users

| User | Description |
|---|---|
| Child | 8, lives in Switzerland, German (school) and Turkish (family); far ahead of her age; Mac laptop with trackpad and keyboard |
| Parent | Sets language and narration, prepares home tasks, reads a weekly letter about her thinking, reviews every story, runs playtests |

## 3. Principles

1. **Discover first, name later.** She acts it out; the rule or term is named afterwards.
2. **Steeper means deeper.** Harder means more steps, generalising, proving, inventing, never bigger numbers or more writing.
3. **Purpose first.** A thread opens with a real problem; the idea arrives as the tool that solves it. Every module is honestly a Werkzeug (usable now), Training (for the mind) or Staunen (simply beautiful).
4. **The approach is the point.** One toolbox of named strategies runs through every subject (content/strategy-toolbox.md).
5. **KI-tty is a peer, not a teacher.** Her deliberate claims appear in a marked claim frame, and on hard levels she is right about half the time, so the child must check, not disagree by reflex.
6. **Always ask why**, but never as a test after the test: the why step is the puzzle, with tempting wrong reasons.
7. **The child creates.** She invents problems, stories, rules; her creations come back later.
8. **Many ways in.** Each big idea is met in several ways (section 6). She is never labelled with a learning style.
9. **No pressure.** No timers, scores, points, stars, streaks, leaderboards or "wrong" messages. Progress is compared only with her own past, in words.
10. **Praise the work, never the child.** Looking, strategy, persistence, catching her own mistake. Never schlau, klug, zeki, akıllı (style-guide.md C5).
11. **Private by design.** No accounts, analytics or network; nothing leaves the device.
12. **Safe at home** (section 12).

## 4. Challenge model

| Level (DE / TR) | rpm | What makes it that hard | Right first time (rule of thumb) |
|---|---|---|---|
| **Weg** / yol | about 2k | One step, familiar; review of earlier ideas | 90% or more |
| **Hügel** / tepe | about 4k, cruising | 2 or 3 steps or one twist: find a rule, work backwards, "always true?" | 70 to 85% |
| **Berg** / dağ | about 6k | Unfamiliar, several steps; choose a strategy, find all answers, spot the flaw | 50 to 70% |
| **Gipfel** / zirve | about 8k, by choice | An insight, a proof, a rule for any case, a design; optional, may be parked | not solving it is normal |

- **Session (15 to 25 minutes, counted in tasks, no clock shown):** a one-click energy check on arrival (full, normal, tired; tired turns on calm mode and drops the peak), short Weg review, Hügel for most of it, one peak, a cool-down that ends on a success. She can stop at any time. The session winds down gently after two struggle signs (rapid random guessing, the deepest hint asked again and again).
- **The app proposes, she decides.** After 2 or 3 clean successes a steeper route is offered; an easier one is only ever offered. Levels are tracked per subject, on the device, never shown.
- **Gipfel:** offered after a Berg, at most one per session and 2 or 3 a week. A Gipfel can be parked in the **Basislager** for another day.
- **Progress** shows as a hiking map (Wanderkarte), a Gipfelbuch of her own explanations and occasional "then and now". **No gauge, number or count is ever shown to her.**

## 5. Interaction rules

1. **One meta moment per task at most:** a tool pick before, or a method comparison after, or a steepness check. Never several. **One** short reflection per session.
2. **Spoken bubble and quiet task card are separate.** KI-tty speaks a short line (about 10 words German, 8 Turkish at Weg and Hügel); the full problem sits on a task card she reads in her own time, with replay on request.
3. **Cat sounds are rare**: real breakthroughs or slapstick, not after every answer. KI-tty sounds more grown-up at Berg and Gipfel.
4. **Skip by showing.** A Weg can be skipped ("Ich bin schon warm" / "Ben zaten ısındım"); a forced step that a child can fake (such as "I have drawn it") is not used.
5. **Undo is free before she presses check.** Committed attempts stay visible as steps on the path.
6. **Hints only on request**, in order: a strategy, a picture, the first step, never the answer. A hint may be offered after a while stuck: the hint lantern glows softly after about 90 seconds without on-screen activity at Hügel and 180 at Berg, never at Weg, and at Gipfel only when she asks. **The lantern's clock is paused while an away-from-screen task is active**; Space means "Ich bin zurück" / "Döndüm" and replays the task card.
7. **She commits before she compares.** Other ways (KI-tty's, Lina's, Deniz's) appear after her answer; every way shown is correct, and none is ranked.
8. **Every drag also works as click-to-place and from the keyboard**; click targets at least 48 px.

## 6. Ways of learning

- **Channels:** screen, body, hands, voice, rhythm, story, together, outside. German and Turkish run across all.
- Each big idea is met in **at least three channels before its Gipfel**, at least one away from the screen and one where she produces something.
- **Every session has a block away from the screen.** Each away task has a report-back the app can check and a seated or silent twin with the same question and answer.
- Hard problems may come in 2 or 3 channels; she chooses. The channel changes, the difficulty does not.
- **Microphone: listen-back only.** She records, plays back and compares; kept in memory, never saved or sent, off until the parent turns it on. **No camera.**

## 7. Languages and narration

- German/Turkish toggle on every screen; language modules show the compared words in both languages.
- German: **Swiss Standard spelling, never "ß".** Turkish: full alphabet (ç, ğ, ı, ö, ş, ü).
- KI-tty's lines are **pre-generated audio** from free local tools (ADR-0019). Every line has `text`, `mood` and optional `say`; mixed-language lines are assembled from parts. The voice is **Chatterbox Multilingual speaking through two reference voices**, settings per emotion, every take checked with Whisper and made again when it has a ghost or a garble (ADR-0027).
- Task cards are not narrated automatically; she can play them.
- Tone and vocabulary: style-guide.md.

## 8. KI-tty the mascot

Original vector cat (SVG), design chosen by the child from 2 or 3 options. Moods: curious,
thinking, confused, happy, proud, sleepy. A claim frame (detective hat) marks her deliberate claims.

## 9. Curriculum

Full index: [catalogue.md](catalogue.md). Subjects: **Math** (M modules), **Thinking** (T1
Muster-Detektiv, T2 connections, T3 Logik-Detektiv, T4 algorithms), **Data** (D1 data and chance),
**Science** (S and X modules), **Language** (L1 to L14, with L14 writing in Turkish), and
**Missions** (MI01 to MI15, real projects across subjects). Every module has four levels, a purpose
label, strategy links and tasks in several channels.

**Family and names in all content:** Mama, Papa, Dede, Babaanne; friends Lina and Deniz; real
friends' names allowed. No cousins or siblings unless the owner names them. A real cat lives at
home: observation tasks only. Pocket money may be used in missions; no calculator.

## 10. Version 1

**Three threads**, each from Weg to Gipfel, about 15 to 18 tasks in three or more channels
(content/v1-threads.md):

| Thread | Module | Status |
|---|---|---|
| Math | M1 Does the order matter? | Confirmed (owner chose M1 earlier) |
| Thinking or data | D1 Daten und Zufall / Veri ve şans | Confirmed |
| Language | L1 Eins und viele / Bir ve çok (to vowel harmony) | Confirmed |

## 11. Story engine

One engine, content in data files; adding a story needs no code change (ADR-0011).

- **Step types:** scene, do, compare, predict, try (home or on screen), decide, why, react, create (your turn), reflect.
- **Answer formats:** number, choice, multi-select, order, sort, build, grid, expression, list, proof, typed Turkish word, her own way, compare, and choose-why ([content/schema.md](content/schema.md) section 5). Rule-based checks, never AI; typical wrong answers get their own reaction. Expressions never glue tiles into new numbers and keep every step a whole number; typed Turkish is compared with Turkish lower-casing.
- **Fields per task:** id, module, level, channel, awayFromScreen, materials, safety, reportBack, calmAlternative (twin), purpose label, strategy tool, production (yes or no), metaMoment (none, tool pick, compare, steepness), callbackTo.
- **Two kinds of content.** **Scenarios** explain and let her discover a topic: they may be static, fixed numbers, written and recorded line by line. **Practice** is generated: each practice type is a generator with constraints (ranges, no carry, whole results) that draws fresh numbers every time, so practice is endlessly repeatable and never shows the same 7 and 4. The answer, checker, expected slips, KI-tty's claim, why options and hints are derived from the drawn numbers. Puzzles whose numbers make the problem draw from sets verified by brute force. Draws are seeded, so any variant can be shown again. A new practice type is added as data plus at most a small generator; ranges widen as she climbs. Weg reviews and repeats draw from practice. KI-tty's spoken practice lines contain no numbers, so they are recorded and reviewed like scenario lines; numbers sit on the card and in pictures (ADR-0022).
- **Kept on the device:** level per subject, last met, channels met, parked Gipfel, her creations. No scores.
- **Files:** authors edit one side-by-side German and Turkish source file per module; a compile step validates it, runs the content checks and writes the structure and language files the engine reads (proposed ADR-0021, changing ADR-0011's layout). The schema is in [content/schema.md](content/schema.md).

## 12. Safety

House rules for every home task:

1. No heat beyond warm tap water; oven and stove only as an adult step in missions.
2. No chemicals beyond kitchen salt, cooking oil, honey and food colouring.
3. Nothing in the mouth, except tasting steps an adult prepares and checks for allergies.
4. Sharp things are an adult step. **Round-tipped children's scissors are allowed.**
5. Large magnets only; never small strong magnets or magnetic balls; keep them away from the laptop.
6. **Never test on pets**; the cat is only observed.
7. Plastic cups where stated; never glass in the freezer. Never look at the sun.
8. **Bread mould (S4.5) is screen-only.** The compass (S5.4) uses a straightened paperclip, not a needle.

Each card shows its safety level in words and icon: **Together** or **Grown-up step**. Waiting is
described in words, never with a timer.

## 13. Parent corner

- Behind an adult gate (press and hold for 3 seconds). All data stays on the device.
- **A weekly letter** about her thinking and wellbeing, in her own words where possible. No counts, no "push harder" setting.
- Experiment and mission cards to prepare materials. Settings: language, narration, microphone (off by default).

## 14. Content review

No story reaches her before:

1. **Native-speaker review** of every [CHECK] line.
2. **Parent approval** in both languages.
3. **Voice test** on her Mac; a `say` field where the voice misreads.
4. **Curriculum check** with her teacher for ahead-of-school topics.
5. **Facts check**: physical facts tried once at home.

Proposed sixth gate: **a playtest with her** for every new kind of feature (guides/co-design-with-children.md). Deterministic content checks ([content/schema.md](content/schema.md) section 6: no "ß", no dashes, Turkish letters, banned words, family names, spoken forms for symbols, line length, schema, Gipfel prerequisites) run in the compile step before any review. Playtests are logged in `docs/playtests/log.md`.

## 15. Out of scope for version 1

AI at runtime; accounts or sync; together mode over video; multiple child profiles; Android; saved
recordings; camera; modules outside the three threads.

## 16. Acceptance criteria (v1)

- [ ] The three threads complete in German and Turkish and through all review gates
- [ ] Narration works in both languages on her Mac, including mixed-language lines
- [ ] Works offline after the first visit; no network requests after loading
- [ ] Every drag works as click-to-place and from the keyboard; targets at least 48 px
- [ ] No "ß" in German; no ASCII stand-ins for Turkish letters; no em or en dashes
- [ ] No timers, scores, points, stars, streaks or counts anywhere she can see
- [ ] At most one meta moment per task; spoken bubble and task card are separate
- [ ] No hint or idle prompt fires while an away-from-screen task is active
- [ ] Each thread uses at least three channels, one away from the screen, each with a twin
- [ ] Stories are data files; adding one needs no code change
- [ ] The content checks pass with zero errors on every story
- [ ] The hint lantern's clock pauses during every away-from-screen task

## 17. Technical approach

React, Motion, TypeScript, Vite (ADR-0012), for Chrome on macOS (ADR-0004); KI-tty as layered SVG; calm mode follows "Reduce
motion" (ADR-0018); service worker for offline use; voice built by `scripts/voice/` (ADR-0019, ADR-0027).

## 18. Decisions

ADRs in `docs/adr/` (index: `docs/adr/README.md`); only accepted ones bind. The owner decided on
2026-12-04, recorded here and in the ADRs where noted:

| Decision | Outcome |
|---|---|
| Expert guardrails | 4k cruising, 8k by choice; never call her clever; easy routes allowed without comment; weekly letter without numbers |
| Level names | Weg, Hügel, Berg, Gipfel / yol, tepe, dağ, zirve |
| Microphone | Listen-back only, in memory, off by default |
| Family and home | Dede and Babaanne; no cousin; real cat (observe only); pocket money yes; no calculator; round-tipped scissors allowed; real friends' names allowed |
| Consolidation | This spec, the catalogue, proposals archived |
| Version 1 | Three threads (section 10; ADR-0013) |
| Voice | Chatterbox Multilingual through the reference voices `scripts/voice/reference-{de,tr}.wav`, settings per emotion, every take checked by ear with Whisper (ADR-0027, owner, 2026-12-15) |
| Version 1 threads | M1, D1 and L1 (ADR-0013); the D1 Gipfel is the fair-game design; binary search waits for T4 |
| Toolbelt in version 1 | The 7 core tools (ZE, ZI, LI, MU, KS, RW, VE); SW, AU, RP, WB, GL and EX later |
| Family in content | No siblings; grandparents are Dede and Babaanne only (Grosi, Oma replaced); the owner may add names later |
| Scenarios and practice | Explanation scenarios may be static; practice is generated, repeatable and extendable; KI-tty's spoken practice lines contain no numbers (ADR-0022, owner, 2026-12-05) |
| Content source and checks | ADR-0021 accepted 2026-12-05 |
| Way of working | Light Scrum on the agent pipeline: stories, one sprint per plan, review by playtest, retro (ADR-0025) |
| Babaanne's letter (L1) | The written letter is the default; the real Babaanne may write or record it instead. The card in L1-B2 is a real card the parent sends by post or as a photo; the app never asks whether it was sent |
| Bread mould | Screen-only (ADR-0014) |
| Gemini's follow-up inputs | Merged into this spec, content/schema.md and proposed ADR-0021; this stays the only spec; the voice was later chosen by ear (ADR-0024) |

## 19. Open decisions

Numbers stay stable: a closed decision moves to section 18 and its number is not reused.

| # | Decision | Proposal |
|---|---|---|
| 1 | Accept ADR-0020 (ladder and ways of learning) | Accept |
| 5 | Steepness check | Only when a level jump is considered, at most once per session |
| 6 | Purpose first and the toolbox as an ADR (0023) | Write it |
| 7 | Playtest as a sixth review gate | Yes, for new kinds of features |
| 10 | Turkish wording fixes from the review (dizi, iş kelimesi, uydur, the KI-tty joke) | Owner judges as native speaker |
| 12 | Parent recordings for stress and tongue twisters (ADR-0019 addendum) | Yes |
| 13 | Pulse counting song (15 s, no countdown) | Allow as a measuring tool |
| 14 | Home setup: printer, KI-tty notebook, KI-tty box, floor space, Turkish letter bar | Owner |
| 15 | Ahead-of-school topics; written Turkish as a weekly thread | Depth first; weekly thread |
| 16 | Real trip to Istanbul planned? | Owner |
| 17 | "Why learn Turkish?" answer | Family's words |
| 18 | Holidays (Samichlaus, Christmas, Bayram); class grammar terms and level | Owner and teacher |
| 19 | Future runtime AI (ADR-0006) | Prepaid credits behind a proxy if ever |
| 20 | Session additions: energy check on arrival, wind-down after two struggle signs, lantern after 90 and 180 seconds | Adopt; tune after playtests |
| 21 | Code zones: strict spec-driven code for engine, checkers, state and schemas; a free sandbox for UI and KI-tty animation experiments | Adopt when coding starts, as an ADR-0017 addendum |
| 22 | Review the interaction rules after three logged playtests | Yes |

## 20. Assumptions

| Item | Assumption |
|---|---|
| Reading level | Reads German fluently; Turkish reading weaker; task cards can be played aloud |
| Alone or together | Mostly alone; away tasks sometimes with a parent |
| Children | One child; no profiles |
