# KI-tty: Spec v0.3

Status: **draft, awaiting approval**
Last updated: 2026-12-03
Changes since v0.2 (decisions recorded in `docs/adr/`): curriculum across four subjects (section 7), generalised story engine
(section 8), mixed-language narration (section 5), science safety (section 9), content
review process (section 11). The scenarios themselves live in the content catalogue
(`docs/proposals/`), not in this spec.

## 1. Purpose

A bilingual (German/Turkish) learning app that teaches an 8-year-old to think: to find
patterns, explain why, and connect math, science and language to everyday life. KI-tty the
cat guides her. It teaches through stories and real objects, not drills.

## 2. Users

| User | Description |
|---|---|
| Child | 8 years old, lives in Switzerland, speaks German (school language) and Turkish (family language) |
| Parent | Sets language and narration, prepares home experiments, sees which stories are done, reviews content |

## 3. Principles

1. **Discover first, name later.** The child moves the objects herself. The rule, or the grammar term, is named only afterwards.
2. **KI-tty is a friend, not a teacher.** She is sometimes confidently wrong, always on a real misconception for this age, and the child corrects her.
3. **Always ask why.** Every story ends with a reason, not only an answer.
4. **The child creates, too.** Modules end with a "your turn" step where she invents her own story, pattern or word.
5. **Life to math, math to life.** Every module has at least one link in each direction.
6. **No pressure.** No timers, scores, points, stars, leaderboards, ads, or "wrong" messages. A mistake gets a gentle, concrete retry.
7. **Private by design.** No accounts, no analytics, no data leaves the device.
8. **Safe at home.** Every home experiment follows the house safety rules (section 9).

## 4. Platform

- Web app, installable as a PWA, **works offline** after the first load.
- **Primary target: Chrome on a macOS laptop.** Android may follow later as a packaged web app, without a rewrite.
- Input: trackpad, mouse and keyboard.
  - Every drag action also works as **click to pick up, click to place**.
  - Every action works from the keyboard (arrow keys, Space, Enter).
- Layout: laptop screen first. Two versions of a story are shown **side by side**.
- Hosting: free static hosting (GitHub Pages or Cloudflare Pages).
- **No server and no AI at runtime.** All text is pre-written.

## 5. Languages and narration

- German/Turkish toggle on every screen. The choice is remembered.
  - **Exception, language modules:** the word cards being compared always appear in both languages. The toggle sets the language KI-tty speaks and asks in.
- German text uses **Swiss Standard German** spelling: "ss", never "ß".
- Turkish text always uses its full alphabet (ç, ğ, ı, ö, ş, ü). A missing letter makes a different word.
- Narration is **on by default**, using the browser's speech synthesis with the operating system's voices (macOS: Anna for German, Yelda for Turkish).
  - Every line has a `text` (what is shown) and an optional `say` (what is spoken, when the voice would misread the text).
  - **Mixed-language lines:** a German word inside a Turkish line, or the other way round, is spoken by its own language's voice.
  - If a voice is missing, the app shows the text and tells the parent how to add the voice (System Settings, Accessibility, Spoken Content).
- Every narrated line can be replayed with one click.
- Tone, vocabulary and KI-tty's catchphrases follow the style guide: `docs/proposals/language-modules.md`, Part C.

## 6. KI-tty the mascot

- An **original** cat character drawn as simple vector art (SVG). Not based on any existing character.
- 2 or 3 design options are drawn first. The child picks one.
- Moods: **curious, thinking, confused** (when wrong on purpose), **happy, sleepy** (end of a session).
- Speaks through a speech bubble together with narration.

## 7. Curriculum

Four subjects, 22 modules, 144 scenarios proposed. Each module has a big idea in one
child-friendly sentence, at least one KI-tty mistake, and life/math links.

| Subject | Modules | Scenarios | Catalogue |
|---|---|---|---|
| Math | M1 Does the order matter? (15 stories), M2 Bundles of ten, M3 Putting together and taking away, M4 Double and half, M5 Equal groups, M6 Fair sharing, M7 Parts of a whole, M8 Franken and Rappen | 66 | `docs/proposals/math-modules.md` |
| Thinking | T1 Muster-Detektiv (pattern detective), T2 How does it connect? (analogies, cause and effect) | 10 | `docs/proposals/science-and-thinking.md`, Part B |
| Science | S1 Water, ice and vapour, S2 Float or sink, S3 Light and shadows, S4 What plants need, S5 Magnets, S6 My body, KI-tty's body | 32 | `docs/proposals/science-and-thinking.md`, Part A |
| Language | L1 Plurals (Eins und viele / Bir ve çok), L2 Compound words (Wörter-Lego / Kelime Legosu), L3 Turkish suffix chains (Der Wort-Zug / Kelime treni), L4 Where the verb goes, L5 der/die/das, L6 Words on journeys | 36 | `docs/proposals/language-modules.md`, Part A |

Module order within a subject follows the "builds on" chains in each catalogue. Math M1 to M8
build on each other. Language modules are suggested in the order L1, L2, L3, L5, L4, L6.

Full bilingual text exists for M1 stories 1 to 10 (`language-modules.md`, Part B).

Later candidates, not detailed: time and clocks, measuring, shapes and symmetry.

### Release plan

| Release | Content | Status |
|---|---|---|
| v1 | M1 (stories 1 to 15) | **To decide:** add T1 Muster-Detektiv? |
| v2 and later | Remaining modules, in an order chosen with the child | To decide |

## 8. Story engine

All modules run on one engine driven by data files. A story is a sequence of steps.

### Story types

| Type | Used by | Steps |
|---|---|---|
| `compare` | Math, Language | Scene, Do, Compare, Decide, Why, React |
| `predict-try-explain` | Science | Notice, Predict, Try, Compare, Explain, React with "look for it" |
| `pattern` | Thinking | Show, Find the rule, Decide, Why, React |
| `your-turn` | All subjects | The child creates; KI-tty responds (see below) |

### Decide step

"Same or different" is one case of a general **choice**: 2 or 3 options, one marked correct.
Examples: same / different, more / fewer / same, yes / no, or 2 or 3 numbers.
Science predictions have no wrong answer ("Was it what you guessed? Yes / No / A bit").

### Why step

2 or 3 reasons: one correct, the others real child misconceptions. Each wrong reason has
its own gentle reaction, pointing to something concrete to do together.

### Try step (science)

- Two buttons: **"We try it at home"** (shows the experiment card) and **"Show me on screen"** (runs a simulation). The home experiment is never required.
- After a home experiment the child taps what she saw. If it differs from the expected result, KI-tty offers pre-written "what might have changed?" reasons, then shows the simulation.

### Your turn

- The child builds her own story, pattern, word or analogy from given pieces.
- KI-tty responds with simple rule matching on tags in the data. **No AI.** She is sometimes wrong on purpose, so the child explains her own creation.

### Interactions

drag or click-to-place, rotate a picture, split or cut a shape, deal objects into groups,
pick a card, arrange cards in order. Each new interaction must also work from the keyboard.

### Data files

- One structure file per module (steps, interactions, correct answers, tags).
- One text file per language per module, keyed by story and line id, with `text`, optional `say`, and language-tagged parts for mixed-language lines.
- Adding a story never requires a code change.

## 9. Science safety

House rules for every home experiment (full text in `science-and-thinking.md`, section 2):

1. No heat beyond warm tap water: no stove, oven, kettle, candles, matches or hair dryer.
2. No chemicals beyond kitchen salt, cooking oil, honey and food colouring.
3. Nothing goes in the mouth, except the one tasting scenario, which the adult prepares and checks for allergies.
4. Sharp things (knife, needle, scissors beyond child scissors) are always an adult step.
5. Large magnets only. **Never small strong magnets or magnetic balls.** Keep magnets away from the laptop.
6. Never test on pets.
7. Plastic cups where the steps say so; never a glass bottle in the freezer.
8. Never look at the sun.

Every experiment card shows a safety level, as an icon with words (never colour alone):
**Together** (adult nearby) or **Grown-up step** (one step only the adult does). Waiting is
described in words ("tomorrow morning"), never with a timer.

## 10. Parent corner

- Behind a simple adult gate (for example "hold the button for 3 seconds").
- Shows which stories are done.
- Lists experiment cards so materials can be prepared in advance.
- Settings: language, narration on or off, narration speed.
- All data is kept in the browser's local storage on the device.

## 11. Content review process

No story reaches the child without passing these gates:

1. **Native-speaker review.** Every phrase marked `[CHECK]` in the catalogue is confirmed or rewritten by a parent.
2. **Parent approval.** A parent reads every story before it ships, in both languages.
3. **Voice test.** Every line is played with Anna and Yelda on the child's Mac. Lines that sound wrong get a `say` field.
4. **Curriculum check.** Class level and textbook are confirmed with the class teacher; stories beyond what she has met are moved later.
5. **Facts check.** Physical facts the stories depend on (coin sizes, which coins are magnetic, experiment results) are tried once at home.

## 12. Out of scope for version 1

- AI chat or any AI at runtime
- Accounts, login, syncing between devices
- Together mode (for example over a video call)
- Multiple child profiles
- Android packaging
- Modules not chosen for the v1 release (section 7)

## 13. Acceptance criteria (v1)

- [ ] Every v1 story complete in **both** German and Turkish and through all review gates (section 11)
- [ ] Narration works in German and Turkish in Chrome on the child's Mac, including mixed-language lines
- [ ] Works with the internet switched off, after the first visit
- [ ] No network requests after loading
- [ ] Every drag action also works with click to pick up, click to place
- [ ] Every action works with the keyboard alone
- [ ] Click targets at least 48 px
- [ ] German text contains no "ß"; Turkish text contains no ASCII stand-ins for ç, ğ, ı, ö, ş, ü
- [ ] No timers, scores, points or stars anywhere in the interface
- [ ] Stories are stored as data files; adding a story requires no code change

## 14. Technical approach

- React, Motion, TypeScript and Vite (ADR-0012).
- Data files as described in section 8.
- KI-tty as layered SVG artwork animated in code with Motion; visual and interaction style in ADR-0018 (proposed).
- Calm mode: less motion and sound, on automatically when the system's "Reduce motion" setting is on.
- Service worker for offline use.

## 15. Decisions

Every significant decision is recorded as an architecture decision record (ADR) in
`docs/adr/`, with its context, the options considered and the reasoning. The index with
current statuses is `docs/adr/README.md`. An ADR is **accepted** only when the project
owner has decided it; everything else is **proposed**.

## 16. Open decisions

| # | Decision | Proposal |
|---|---|---|
| 1 | v1 scope (ADR-0013) | M1 only (15 stories), or M1 plus T1 Muster-Detektiv (fits the same engine) |
| 2 | Both languages on screen in language modules (ADR-0016) | Accept the exception in section 5 |
| 3 | First science module | S2 Float or sink |
| 4 | Bread mould experiment (ADR-0014) | Keep with adult supervision, or screen-only |
| 5 | Family members in stories | Which to use: brother, Babaanne, Dede, others |
| 6 | Holiday stories | Samichlaus and Christmas are proposed; add Turkish holidays (for example Bayram) for balance? |
| 7 | Grammar words her class uses | Selbstlaut or Vokal, Tu-Wort or Verb, Begleiter or Artikel: ask the teacher |
| 8 | Class level and textbook | Ask the teacher (section 11) |
| 9 | Future runtime AI (ADR-0006) | If ever added: prepaid credits behind a proxy, not a free tier. Listed as decided in v0.2 by mistake; awaiting confirmation |

## 17. Assumptions

| Item | Current assumption |
|---|---|
| Reading level in each language | Unknown; narration on by default covers it |
| Alone or together | Alone for version 1; together mode is out of scope |
| Number of children | One child; multiple profiles are out of scope |
