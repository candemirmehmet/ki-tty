> **Archived 2026-12-04.** Superseded by [SPEC.md v0.4](../../SPEC.md) and the [catalogue](../../catalogue.md). Where this file disagrees with them (names, family, rules, scope), they win. Kept as source material and history.

# KI-tty: Learning through the body and movement (proposal)

**Status:** proposal, for the parent to review. Nothing here is decided.
**Fits with:** `modality-framework.md` (channels `body` and `rhythm`, report-back types, pit stop,
calm alternative), SPEC sections 3, 7, 8 and 9, and the module catalogues (M1 to M8, L1 to L6,
S1 to S6, T1, T2).
**Scope:** the `body` channel in detail: why it helps, 12 movement patterns the app can reuse,
25 scenarios at all four levels, where movement sits in a session, and the risks.

Short version:

- Movement helps learning when **the movement has the same shape as the idea** (walking forwards
  and backwards *is* adding and taking away; the arms *are* the clock hands; moving *into* a room
  *is* the Akkusativ). Movement that is unrelated to the idea ("jump when you know the answer")
  mostly helps mood and attention, not understanding.
- The app never needs to see her. Every movement task ends with an answer she enters or chooses
  on the laptop, and that answer is the same whether she walked, used a finger on a paper strip,
  or did it in her head. **The movement is a support, never a requirement and never checked.**
- Hard levels are hard in **thinking**. A Summit never asks for more jumps, more speed or harder
  coordination than a Warm-up.
- Every task has a **seated, quiet twin**. A movement setting in the parent corner chooses the
  default: full, small room, quiet, seated only.

---

## 1. Why movement helps learning (briefly and honestly)

### 1.1 What is well established

- **Embodied (grounded) cognition.** Thinking reuses the brain's systems for perceiving and
  acting. Abstract ideas are often understood through bodily experience: "more" is "up", time is
  a path, numbers lie along a line. George Lakoff and Rafael Núñez (*Where Mathematics Comes
  From*) describe arithmetic as motion along a path and as putting objects together. This is a
  theoretical framework with good supporting evidence, not a single study.
- **The mental number line.** Adults and children link small numbers with one side of space and
  large numbers with the other (in German-reading cultures: small on the left). Martin Fischer,
  Korbinian Moeller, Tanja Link and colleagues in Germany have studied number-line training where
  children walk on a number line on the floor. The direction of the research is encouraging; I am
  not quoting effect sizes, and the parent may want to read it before relying on it.
- **Gesture and thinking** (Susan Goldin-Meadow and colleagues). Children's hands often show a
  strategy before their words can say it. When a child's gesture and speech disagree ("mismatch"),
  she is often ready to learn that idea. Asking children to gesture while they explain has been
  found to help them learn and keep new math strategies. Practical lesson for KI-tty: invite her
  to **show with her hands** when she explains, and treat a gesture as a real answer.
- **The enactment effect.** People remember action phrases ("open the window") better when they
  perform them than when they only hear or read them (Johannes Engelkamp, Ronald Cohen and others,
  under "subject-performed tasks"). Manuela Macedonia has studied gestures for learning
  foreign-language vocabulary. Relevant for verbs, commands and body words in Turkish.
- **Task-relevant movement.** Studies with young children (for example Myrto Mavilidi and
  colleagues) compare movement that is part of the task with movement that is unrelated. The
  integrated kind is the one that helps learning content; unrelated movement can still help
  enjoyment.
- **Physical activity and attention.** Short bouts of activity are associated with better
  attention and self-control right afterwards in many studies (Charles Hillman's work is often
  cited). Effects are **modest and mixed**, depend on the kind and intensity of activity, and
  very wild activity can make settling harder. Honest summary: short movement breaks rarely hurt
  and often help a child come back fresher; they do not make anyone smarter.
- **School traditions.** "Bewegte Schule" (moving school) has roots in German-speaking countries,
  including Switzerland (Urs Illi's work, and the federal sport office's *schule bewegt*
  programme). Montessori links movement with precision and concentration (walking on the line,
  materials with built-in "control of error"). Psychomotor education (Psychomotorik, also a
  school-based therapy in Switzerland) treats movement, perception and thinking as one system.
  These are practices with strong teacher experience behind them, not proof in themselves.

### 1.2 What to be careful about

- **Learning styles are a myth; multiple channels are not.** The idea that a child is a
  "kinesthetic learner" and learns best when teaching matches her style has not held up (Harold
  Pashler and colleagues reviewed it; `modality-framework.md` section 1 covers this). The useful
  version: **some ideas have a bodily shape**, and meeting an idea in several forms (body, hands,
  screen, voice) helps every child. So this proposal picks movement where the content calls for it,
  not because she is a "moving type".
- **Movement can overload.** A new movement plus a new idea at once is too much. New movements are
  introduced on easy content first (Warm-up or Climb), as in framework rule 5.
- **Excitement is not learning.** A lively game that ends with "and what was the answer?" and a
  shrug did not work. Every movement task here ends with a decision and a **why**, as SPEC
  principle 3 requires.

(None of the sources above were re-checked online while writing this. Names and directions are
given from established knowledge; please verify before citing them to anyone.)

---

## 2. Movement patterns the app can reuse (12)

### 2.1 How any movement task works on a laptop

Every pattern uses the same frame, so the engine needs only one new step type (see 2.14):

1. **Launch on screen.** KI-tty demonstrates the movement in a short animation, often with a
   comic failure ("Oh, ich bin schwindlig!"). She says the instruction in at most 3 short steps.
2. **Mission card.** The screen switches to a large, high-contrast card readable from across the
   room: a picture of the movement, at most 3 short lines, a big "say it again" button (replays the
   voice) and a big "I'm back" button. **Space bar = "I'm back"**, so she does not need the
   trackpad. No timer, no countdown, no clock on screen.
3. **Away from the screen.** She moves. The app waits as long as needed.
4. **Report-back.** On return she enters or chooses something checkable: a number (keyboard or
   clicking a number line on screen, negatives allowed), a choice of 2 or 3 pictures, a
   drag-to-sort, an order of cards, or rarely a **parent-check card**. Report-back types match the
   framework: `tap-choice`, `number-pick`, `drag-picture`, `parent-confirm`.
5. **Why.** As in every story: 2 or 3 reasons, one correct, the others real misconceptions.
6. **Seated twin.** Before step 1, a small toggle "im Sitzen / oturarak" offers the seated
   version. It has the **same question and the same answer**, so the engine logic does not change.

The app never asks "Did you really do it?" and never praises the movement itself. It praises
looking and thinking, as SPEC section 6 says.

### 2.2 Pattern overview

| # | Pattern | Mainly for | Seated twin | Space | Noise |
|---|---|---|---|---|---|
| P1 | Number line walk (Zahlenstrasse / sayı yolu) | Adding, subtracting, negatives, distance, middle | Finger or toy on a paper strip | 2 to 3 m, or table | quiet |
| P2 | Pointing clock | Telling time, halb vs buçuk, angles | Same with arms seated, or two pencils | arm span | quiet |
| P3 | Rhythm: pat, clap, step | Skip counting, times tables, remainders, syllables | Already seated (thigh pats, finger taps) | none | low, or silent claps |
| P4 | Freeze and sort | Categories (odd/even, living/non-living, word classes) | Hand signs instead of poses | arm span | quiet |
| P5 | Angles and turns | Quarter/half turns, right angles, symmetry | Turn a toy or a pencil | arm span | quiet |
| P6 | Body ruler | Measuring with hands, feet, steps; why units must be equal | Hand spans along the table | one wall or table | quiet |
| P7 | Places and paths | German Wo?/Wohin? (Akkusativ/Dativ), Turkish -e/-de/-den | Toy figure and a coaster | 2 cushions | quiet |
| P8 | Act it out | Verbs, commands, body words, "wait for the end" word order | Hands, eyes, face | arm span | quiet |
| P9 | Be the model | Sun and Earth, day and night, a plant turning to light | Orange and lamp, hands as leaves | arm span, lamp | quiet |
| P10 | Body as a lab | Heartbeat, breathing, shadows | Hand shadows, seated arm circles | arm span, torch | quiet |
| P11 | Human machine | Cause and effect chains, order of steps | Fingers and toys as machine parts | arm span | quiet |
| P12 | Treasure hunt (Schatzsuche / hazine avı) | Reading clues, combining information, codes | Clue cards at the table, parent hides less | the flat | quiet |

### 2.3 P1 Number line walk

- **Launch:** KI-tty walks along her own number line on screen, stepping on numbered paws. First
  time only: a **parent setup card**.
- **Setup (once, parent):** a strip of masking tape on the floor, with sticky notes from -5 to +5
  (small room) or -10 to +10 (hallway), one small step apart (heel to toe is enough). Zero gets a
  different colour and the words "null / sıfır". Lay it so that, seen from the laptop, minus is on
  the left and plus on the right, matching the screen. Tape and sticky notes do not slide, unlike
  loose paper.
- **Body:** she stands on a number and steps forwards (towards plus: more, warmer, later) or
  backwards (towards minus). Backwards steps are small and slow; she may turn around and walk
  forwards instead.
- **Report-back:** `number-pick` (type "-3" or click the number on the screen line; "−3", "- 3"
  and "-3" are all accepted).
- **Seated twin:** a paper strip from -10 to +10 on the table (printable, see 2.15), a toy figure
  or a finger walks.
- **Why it works:** adding and subtracting become a path; negatives become "behind zero"; distance
  and the middle become things you can walk.

### 2.4 P2 Pointing clock

- **Launch:** KI-tty imagines a giant clock on the wall in front of her and points at it.
- **Body:** she faces a wall (or the laptop) and imagines a big clock there. **Bent arm = short
  hand (hours), straight arm = long hand (minutes).** She points, she does not "be" the clock. This
  avoids the mirror problem (if she were the clock, her right would be the viewer's left).
- **Report-back:** `tap-choice` among 2 or 3 clock faces, or setting hands on a screen clock.
- **Seated twin:** the same with arms while sitting, or two pencils (short and long) on a paper
  clock.
- **Why it works:** the hour hand's in-between position is felt in the shoulder; the
  "halb drei / üç buçuk" trap becomes visible: both languages describe the same short-arm
  position, but name different neighbours.

### 2.5 P3 Rhythm: pat, clap, step

- **Launch:** KI-tty counts aloud and pats her knees, with a big clap on certain numbers. Her tail
  sometimes ties itself in a knot.
- **Body:** count aloud, pat thighs on every number, clap on every 3rd (or 4th, ...). Language
  version: one clap per syllable. Standing version: step on the spot, lift both arms on the
  special number.
- **Report-back:** `number-pick` (how many claps, which number), or `tap-choice` (more / fewer /
  same claps).
- **Seated twin:** the pattern is already seated; quiet mode replaces claps with "silent claps"
  (hands meet without sound) or finger taps on the table.
- **Why it works:** a clap closes a group, so claps count groups (times tables), pats after the
  last clap are a remainder, and two hands with different rhythms find common multiples. Counting
  aloud while moving joins the `voice` channel too.

### 2.6 P4 Freeze and sort

- **Launch:** KI-tty plays soft music (a pre-recorded tune, no microphone), stops it, and says a
  word or number. She freezes in the pose for its group. KI-tty freezes in the wrong pose on
  purpose once.
- **Body:** 2 or 3 poses, each chosen so the pose **means** the group where possible (two feet for
  "pairs", one foot for "one left over"; a growing tree for "alive", a stone statue for "never
  lived").
- **Report-back:** `drag-picture`: she sorts the same words or numbers into baskets on screen.
- **Seated twin:** hand signs (two fingers or one finger; open hand or fist).
- **Why it works:** the sort is done twice, once fast with the body and once slowly on screen, and
  KI-tty's wrong pose starts the why discussion.

### 2.7 P5 Angles and turns

- **Launch:** KI-tty turns on the spot and gets dizzy (stars around her head), then says "Langsam
  drehen ist schlauer."
- **Body:** quarter and half turns on the spot, always relative to the laptop (a fixed landmark in
  every room); arms as the two sides of an angle (an "L" is a right angle; arms straight out is a
  straight angle).
- **Report-back:** `tap-choice` ("I face the laptop / my back is to it / it is on my right / on my
  left"), or building a sequence of turn buttons that the app checks.
- **Seated twin:** turn a toy figure or a pencil on the table; make angles with two pencils or
  with forearms.
- **Safety:** turn slowly, at most a few turns in a row, stop at the first dizziness.

### 2.8 P6 Body ruler

- **Body:** measure a wall, the hallway, the bed or the table in giant steps, mouse steps (heel to
  toe), feet, hand spans or thumb widths.
- **Report-back:** her numbers are entered but **not** checked (every body is different); the
  checked part is the comparison and the reason ("more units means a smaller unit").
- **Seated twin:** hand spans and thumb widths along the table edge or a book.
- **Why it works:** it is exactly the historical reason we need the same ruler for everyone, and
  the inverse relationship (bigger unit, smaller number) is a real thinking step.

### 2.9 P7 Places and paths

- **Launch:** KI-tty walks onto, stands on and climbs off a cushion on screen while the sentence
  appears.
- **Setup:** one or two floor cushions or a folded blanket on the floor. No furniture.
- **Body:** she acts out the sentence she hears: moving onto or into (German "auf das Kissen", "ins
  Zimmer"; Turkish "mindere"), staying (German "auf dem Kissen", "im Zimmer"; Turkish "minderde"),
  coming away (German "vom Kissen", "aus dem Zimmer"; Turkish "minderden").
- **Report-back:** `tap-choice` of the small word or the suffix wagon for a new picture.
- **Seated twin:** a toy figure walks onto, stands on and leaves a coaster.
- **Why it works:** the grammar difference *is* a movement difference. The terms Akkusativ and
  Dativ are not used; she meets "Wo? / Wohin? / Woher?" (ask the teacher which words the class
  uses, SPEC open decision 7).

### 2.10 P8 Act it out

- **Body:** she does what the sentence says: "KI-tty sagt: Hände auf den Kopf" / "KI-tty diyor ki:
  ellerini başına koy". A "wait for the end" variant: KI-tty says a long command slowly, and the
  word that tells her what to do comes last (German separable verbs "Mach die Augen ... zu",
  Turkish verb at the end "Gözlerini ... kapat").
- **Report-back:** `tap-choice` (which picture matches the word; where in the sentence was the
  deciding word).
- **Seated twin:** hands, eyes and face only (most commands work sitting).
- **Why it works:** enactment helps memory for action words, and waiting for the end makes word
  order (L4) something she feels in her body.

### 2.11 P9 Be the model

- **Body:** she is the Earth turning in front of a lamp (the Sun), her nose is Switzerland; or she
  is a seedling leaning towards the light.
- **Report-back:** `tap-choice` (which cheek is lit first, where the leaves point).
- **Seated twin:** an orange with stickers turned in front of the lamp; hands as leaves.
- **Safety:** turn slowly; do not stare into the lamp; half-dark room with a clear floor and the
  door ajar.

### 2.12 P10 Body as a lab

- **Body:** quiet squats or arm circles, then a hand on the chest (heartbeat, S6.1); standing
  between a torch and a wall to change her shadow (S3).
- **Report-back:** predict first (no wrong answer, SPEC section 8), then `tap-choice` for what she
  felt or saw, then why.
- **Seated twin:** seated arm circles; hand shadows with the torch.

### 2.13 P11 Human machine

- **Launch:** KI-tty shows a chain-reaction machine on screen (a marble rolls, knocks a domino,
  the domino tips a spoon, the spoon rings a bell).
- **Body:** she plays each part in order as KI-tty narrates: push (hand flick), roll (roll the arms),
  tip (lean slowly), ring ("ding!"). Then KI-tty removes one part.
- **Report-back:** order cards on screen; `tap-choice` for "what still happens if the spoon is
  missing?" (only the parts before it).
- **Seated twin:** fingers and small toys as the parts.
- **Fits:** T2 cause and effect (8.4, the rooster and the sun; the snowy-day chain). With a parent
  or sibling, each person is one part.
- **Example question (Steep level):** "In our machine, the bell rang but the spoon is missing.
  Can that be?" (No, unless something else rang the bell: a lead into "not every 'after' is a
  'because'".)

### 2.14 P12 Treasure hunt

- **Launch:** KI-tty has hidden a treasure (a picture card of a golden fish) and left clues. A
  **parent setup card** lists where to put the printed clue cards: always at safe, floor-level or
  table-level places that most flats have (the fridge door with a magnet, inside a shoe, under a
  pillow, in the bread basket, behind the bathroom door). Never on high shelves, never near stairs
  or balconies.
- **Body:** she walks (not runs) from clue to clue. Each clue is a short riddle in German or
  Turkish that names the next place, plus one digit she must work out.
- **Report-back:** the final code (`number-pick`), which the app checks.
- **Seated twin:** all clue cards on the table at once, in a mixed order; she solves them in her
  chair.
- **Example (Steep level, 3 clues):** clue 1 (German) "Ich bin kalt und brumme. Magnete kleben an
  meiner Tür." (fridge) and "Deine erste Zahl: halb so viele Beine wie 3 Katzen haben." (6). Clue 2
  (Turkish) "Ayakkabıların uyuduğu yer." (the shoe rack) and "İkinci sayı: bir haftada kaç gün
  var?" (7). Clue 3 (German) "Hier wohnt das Brot." and "Die dritte Zahl: 6 und 7 zusammen, minus
  10." (3). Code: 673. [native check for the Turkish lines]
- **Main activity:** a treasure hunt makes a good whole session on a rainy weekend (section 4).

### 2.15 What the engine and parent corner need

- **One new step type, `move`:** mission card, "say it again", "I'm back" (space bar), and a
  seated toggle. Movement-specific fields that `modality-framework.md` section 6 invites:

```yaml
- channel: body
  pattern: number-line          # P1 to P12
  space: small-room             # table | small-room | hallway | flat
  noise: quiet                  # silent | quiet | some (claps)
  intensity: gentle             # calm | gentle | lively
  setup: number-line-tape       # setup card id, shown once
  seatedTwin: number-line-strip # same question, same answer
  reportBack: number-pick
```

- **Movement setting in the parent corner:** full / small room / quiet / seated only. "Quiet"
  removes claps and hops; "seated only" always shows the seated twin. Calm mode (review request,
  principle 7) implies seated only.
- **Printables** [NEEDS DECISION, not camera or microphone, but a scope question]: number line
  strip, paper clock, treasure-hunt clue cards and the setup cards as print pages. Printing is
  done by the operating system and needs no network, but it is extra work to build. Without print
  pages, the parent writes sticky notes by hand from a setup card.

### 2.16 Camera and microphone ideas

Both are optional, both must stay on the device, and both have the non-camera alternative that
every pattern above already uses (she enters the answer).

- **[NEEDS DECISION] Camera, local pose detection.** A body-pose model bundled with the app (for
  example a small browser pose model) could check the pointing-clock arms or count steps on the
  number line, with no image stored or sent. My recommendation: **not in version 1.** Reasons: a
  camera light on in a child's room is a privacy signal even when nothing leaves the device;
  recognition errors would create "you are wrong" moments that are not her fault, which breaks the
  no-pressure principle; and it adds engineering risk. The developer should also confirm that
  Chrome allows camera access in the way the app is served (it allows it on localhost).
- **[NEEDS DECISION] Microphone, local clap counting.** Loudness peaks could count claps without
  recording anything. My recommendation: **not in version 1** for similar reasons (miscounts, and
  it rewards loud claps, which works against the quiet mode for neighbours). If ever added: a toy
  ("KI-tty hört mit"), never a check.
- **Non-camera, non-microphone alternative (default):** the mission card plus a report-back the
  child enters, and the parent-check card for the rare case where an adult should watch.

---

## 3. Scenarios (25)

### 3.1 Overview

| ID | Level | Subject | Title | Pattern | Links |
|---|---|---|---|---|---|
| MV-W1 | Warm-up | Math | Pairs or one left over | P4 | M4, M6 |
| MV-W2 | Warm-up | Turkish / German | KI-tty diyor ki: body words | P8 | L, S6 |
| MV-W3 | Warm-up | German / Turkish | Clap the word | P3 | L1, L6 |
| MV-W4 | Warm-up | Math (time) | The pointing clock | P2 | time (new) |
| MV-W5 | Warm-up | Science | The drum in my chest, after moving | P10 | S6.1 |
| MV-C1 | Climb | Math | The balcony thermometer | P1 | M3, negatives (new) |
| MV-C2 | Climb | Math | Patsch, patsch, KLATSCH | P3 | M5 |
| MV-C3 | Climb | Math | Turn, turn, turn | P5 | shapes (new) |
| MV-C4 | Climb | Math (measuring) | Giant steps and mouse steps | P6 | measuring (new) |
| MV-C5 | Climb | Math (time) / both languages | Babaanne comes at üç buçuk | P2 | time, L |
| MV-C6 | Climb | German | Wo oder wohin? The cushion | P7 | L5 |
| MV-C7 | Climb | Turkish | Mindere, minderde, minderden | P7 | L3 (A3.4) |
| MV-C8 | Climb | German / Turkish | Wait for the end | P8 | L4 (A4.5) |
| MV-C9 | Climb | Science | My shadow grows | P10 | S3 |
| MV-S1 | Steep | Math | Up 7, down 9 | P1 | M3 |
| MV-S2 | Steep | Math | Claps with leftovers | P3 | M5, M6 |
| MV-S3 | Steep | Math (time, angles) | Arm angles on the clock | P2, P5 | time, shapes |
| MV-S4 | Steep | Math | Three turns to turn around | P5 | shapes, T1 |
| MV-S5 | Steep | German | Which small word changes? | P7 | L5 |
| MV-S6 | Steep | Science | Freeze: alive, once alive, never alive | P4 | S4, S6 |
| MV-S7 | Steep | Science | The cress that turned around | P9 | S4.2, S4.4 |
| MV-U1 | Summit | Math | Where do we meet? | P1 | M3, M4 |
| MV-U2 | Summit | Math | Two hands, two rhythms | P3 | M5 |
| MV-U3 | Summit | Science | Who sees the sun first, Babaanne or me? | P9 | S3 |
| MV-U4 | Summit | German / Turkish | KI-tty's moving rule | P7 | L3, L5 |

Count: **5 Warm-ups, 9 Climbs, 7 Steeps, 4 Summits.** By subject: 13 math (including time,
measuring, angles), 7 language (German, Turkish or both), 5 science.

Conventions: "Correct" marks the right answer. Why options list the correct reason first; the app
shuffles them. German words follow Swiss spelling (no "ß"). Turkish and German lines marked
[native check] need review by a native speaker, as SPEC section 11 requires anyway.

---

### 3.2 Warm-ups (about 2,000 rpm)

#### MV-W1 Pairs or one left over

- **Level / subject:** Warm-up, math. Links M4 (double and half), M6 (leftovers).
- **Situation:** KI-tty is getting ready for a dance with partners. Every cat needs a partner.
- **KI-tty says:** "I say a number of cats. If every cat finds a partner, stand on two feet. If one
  cat is left over, stand on one foot, like the lonely cat!"
- **Body:** KI-tty says 4, 7, 10, 13, 16, 19. She stands on two feet or one foot. KI-tty wobbles on
  one foot and sits down on her tail.
- **Report-back:** `drag-picture`: sort the six numbers into "everyone has a partner" and "one left
  over". Correct: 4, 10, 16 / 7, 13, 19.
- **Why:** (correct) "Pairs means I can share into twos with nothing left." / "Big numbers always
  have one left over." / "Numbers with a 1 in front are lonely."
- **Hints:** 1. "Share the cats into twos with your fingers." 2. "Look at the last digit: 0, 2,
  4, 6, 8 make pairs." 3. "7 is 6 and 1 more. Does 6 make pairs?"
- **Seated twin:** show two fingers (pairs) or one finger (one left over).
- **Safety:** stand next to a wall and touch it with one hand when on one foot.

#### MV-W2 KI-tty diyor ki: body words

- **Level / subject:** Warm-up, Turkish (German as support). Links S6, Turkish vocabulary.
- **Situation:** Morning stretch with KI-tty, in Turkish today. The Turkish song "Baş, omuz, diz ve
  ayak" and the German "Kopf, Schulter, Knie und Fuss" are familiar to many children.
- **KI-tty says:** "Only move when you hear 'KI-tty diyor ki'! Ready?"
- **Body:** "KI-tty diyor ki: ellerini başına koy." (hands on head) "KI-tty diyor ki: omuzlarına
  dokun." (touch shoulders) "Dizlerine dokun!" (no "KI-tty diyor ki", so she does not move; KI-tty
  moves and laughs at herself) "KI-tty diyor ki: dirseğini göster." (show your elbow) "KI-tty diyor
  ki: ayaklarına dokun." (touch your feet) [native check]
- **Report-back:** `tap-choice`: KI-tty says "dirsek" and shows four body pictures. Correct: the
  elbow. Second item: "diz" (knee).
- **Why:** none (warm-up vocabulary). KI-tty ends: "Dirsek heisst Ellbogen. Welches Wort ist
  länger?" (fun, not checked).
- **Hints:** 1. "Listen again: 'dirseğini göster'. Show me which part you bend to wave." 2. "It
  is in the middle of your arm."
- **Seated twin:** all commands work sitting, with "touch your feet" as "touch your knees".

#### MV-W3 Clap the word

- **Level / subject:** Warm-up, German and Turkish. Links L1, L6 (travelling words).
- **Situation:** KI-tty claps each word, one clap per piece (syllable). Some German and Turkish
  twins have the same number of claps, some do not.
- **KI-tty says:** "Clap the German word, then its Turkish twin. Which one has more claps?"
- **Body:** clap and say: Ba-na-ne / muz; Hund / kö-pek; Scho-ko-la-de / çi-ko-la-ta; Erd-bee-re /
  çi-lek.
- **Report-back:** `tap-choice` per pair: German more / Turkish more / same. Correct: German more;
  Turkish more; same; German more.
- **Why (last pair only, light):** KI-tty notices: "Schokolade and çikolata clap the same! Why?"
  (correct) "They are travelling words from the same old word." / "Sweet words always have four
  claps." Link to L6.
- **Hints:** 1. "Put your hand under your chin: every time your chin drops, that is one clap." 2.
  "Clap very slowly, like a sleepy cat."
- **Seated twin:** already seated; quiet mode: tap a finger on the table.

#### MV-W4 The pointing clock

- **Level / subject:** Warm-up, math (time). New topic (time and clocks, math-modules section 10).
- **Situation:** KI-tty imagines a giant station clock on the wall. She mixes up her arms.
- **KI-tty says:** "Bent arm is the short hand, it shows the hours. Straight arm is the long hand,
  it shows the minutes. Point at the big clock on the wall: show me 3 o'clock!"
- **Body:** she points: straight arm up to 12, bent arm to 3. Then 6, 9 and 12 o'clock.
- **Report-back:** `tap-choice`: two clock faces for "3 o'clock", one correct, one where KI-tty
  swapped the hands (long hand on 3, short on 12). Correct: short hand on 3, long hand on 12.
- **Why:** (correct) "The short hand tells the hour, the long one points at 12 for 'o'clock'." /
  "The longer hand is more important, so it shows the hour." / "It doesn't matter which hand is
  which."
- **Hints:** 1. "Which arm is shorter when you bend it?" 2. "At 'o'clock' the long hand always
  rests at the top."
- **Seated twin:** the same with arms while sitting.

#### MV-W5 The drum in my chest, after moving

- **Level / subject:** Warm-up, science. Links S6.1.
- **Situation:** KI-tty did a big stretch and feels a "bum-bum" in her chest.
- **KI-tty says:** "Hand on your chest. Feel the drum? Now: 10 slow frog squats. Then feel again.
  First guess: faster, slower or the same?"
- **Body:** predict, do 10 slow squats (or 10 arm circles), then hand on the chest.
- **Report-back:** prediction (no wrong answer), then `tap-choice` for what she felt: faster /
  slower / same. Expected: faster.
- **Why:** (correct) "Moving muscles need more blood, so the heart pumps faster." / "The heart gets
  scared when I move." / "The heart is in my legs, so squats shake it."
- **Hints:** 1. "Press two fingers gently on the side of your neck instead." 2. "Sit still for a
  moment, and feel again: does it slow down?"
- **Seated twin:** 10 big arm circles while sitting.
- **Safety:** slow squats, no jumping; stop if anything hurts.

---

### 3.3 Climbs (about 4,000 rpm, the target)

#### MV-C1 The balcony thermometer

- **Level / subject:** Climb, math. Links M3; negatives are beyond class level (see section 6),
  chosen because she is far ahead and minus temperatures are part of Swiss winter life.
- **Situation:** In the morning the balcony thermometer shows 2 degrees. In the night it gets 5
  degrees colder.
- **KI-tty says:** "Stand on 2 on your number line. Colder means steps back. Walk 5 steps back.
  Where are you?"
- **Body:** she walks 5 steps from 2 towards minus, past zero.
- **Report-back:** `number-pick`. Correct: -3 ("minus 3").
- **Why:** (correct) "After zero the steps go on, and the numbers get a minus." / "You can't go
  below zero, so it stays 0." / "It's 3, because 5 minus 2 is 3."
- **Hints:** 1. "Count each step out loud." 2. "How many steps to get from 2 to 0? How many are
  left?" 3. "Look at the weather on Mama's phone in winter: what is written in front of the cold
  numbers?"
- **Seated twin:** a finger walks on the paper strip.
- **Safety:** small backwards steps, or turn and walk forwards towards minus.

#### MV-C2 Patsch, patsch, KLATSCH

- **Level / subject:** Climb, math. Links M5 (equal groups).
- **Situation:** KI-tty's clapping song: pat, pat, CLAP.
- **KI-tty says:** "Count from 1 to 12. Pat your knees on every number, and clap on every third
  one. How many claps?"
- **Body:** pat on 1, 2, clap on 3, pat 4, 5, clap 6 ... up to 12. Then on to 15.
- **Report-back:** `number-pick`. Correct: 4 claps up to 12; 5 claps up to 15.
- **Why:** (correct) "Each clap closes a group of three, so 4 claps means 4 groups of 3 make 12." /
  "12 is big, so it has 12 claps." / "I clap 3 times because the song is about threes."
- **Hints:** 1. "Count only the claps, out loud, with a different voice." 2. "Hold up a finger at
  every clap."
- **Seated twin:** already seated. Standing version: step on the spot, lift both arms on 3, 6, 9.

#### MV-C3 Turn, turn, turn

- **Level / subject:** Climb, math (turns, early geometry).
- **Situation:** KI-tty is a lighthouse that turns.
- **KI-tty says:** "Stand and look at the laptop. Quarter turn to the right. Half turn. Quarter turn
  to the left. What do you see now?"
- **Body:** three slow turns on the spot. KI-tty turns too fast and gets dizzy.
- **Report-back:** `tap-choice`: I face the laptop / my back is to the laptop / the laptop is on
  my right / on my left. Correct: my back is to the laptop (a half turn in total).
- **Why:** (correct) "The quarter right and the quarter left cancel out, only the half turn is
  left." / "Three turns always bring you back." / "Left turns don't count."
- **Hints:** 1. "Do it again very slowly and say each turn out loud." 2. "Which two turns undo each
  other?"
- **Seated twin:** a toy figure on the table turns, starting by facing the laptop.
- **Safety:** clear space of an arm's length all around; turn slowly.

#### MV-C4 Giant steps and mouse steps

- **Level / subject:** Climb, math (measuring). New topic (math-modules section 10: "start with body
  measures").
- **Situation:** KI-tty measures her room in cat paws. Then in giant steps.
- **KI-tty says:** "Measure the same wall twice: first in giant steps, then in mouse steps, heel to
  toe. Write down both numbers."
- **Body:** walk along one wall twice.
- **Report-back:** she enters both numbers (not checked). Then `tap-choice`: "Which number is
  bigger?" Correct: the mouse steps.
- **Why:** (correct) "Mouse steps are small, so I need more of them for the same wall." / "The wall
  got longer the second time." / "I counted faster with mouse steps."
- **Hints:** 1. "Is a mouse step longer or shorter than a giant step?" 2. "Put one giant step on
  the floor: how many mouse steps fit inside it?"
- **Seated twin:** measure the table edge in hand spans and in thumb widths.
- **Safety:** giant steps, not leaps; socks off or non-slip socks on smooth floors.

#### MV-C5 Babaanne comes at üç buçuk (KI-tty is wrong)

- **Level / subject:** Climb, math (time) with both languages. The trap from math-modules section 10.
- **Situation:** Babaanne calls: "Saat üç buçukta size geliyoruz." KI-tty proudly tells Mama in
  German: "Sie kommen um halb drei!" [native check]
- **KI-tty says:** "Let's check with our arms! First Babaanne's time, then mine."
- **Body:** pointing clock. "Üç buçuk" (three and a half): straight arm to 6, bent arm half way
  between 3 and 4. "Halb drei": straight arm to 6, bent arm half way between 2 and 3.
- **Report-back:** `tap-choice`: "Is it the same time?" Correct: no. Then: "What should KI-tty say
  in German?" halb drei / halb vier / drei Uhr. Correct: halb vier.
- **Why:** (correct) "Turkish names the hour we have passed (three and a half), German names the
  hour we are going to (half way to four)." / "Buçuk and halb mean the same, so the number stays
  the same." / "Clocks in Turkey are different."
- **KI-tty reacts (right):** "Oh! Halb drei is iki buçuk! I would have waited an hour too early.
  Danke!"
- **Hints:** 1. "Where is your bent arm for üç buçuk? Which two numbers is it between?" 2. "German
  'halb vier' means 'half of the way to four'."
- **Seated twin:** the same with arms sitting, or two pencils on the paper clock.

#### MV-C6 Wo oder wohin? The cushion

- **Level / subject:** Climb, German. Links L5 (hats for words). Grammar terms are not named.
- **Situation:** KI-tty loves her cushion (das Kissen).
- **KI-tty says:** "Listen and do it! If the sentence moves you onto the cushion, go there. If you
  are already there, stay."
- **Body:** "Ich setze mich auf das Kissen." (she sits down onto it) "Ich sitze auf dem Kissen."
  (she stays) "Ich lege die Hand auf das Kissen." "Die Hand liegt auf dem Kissen."
- **Report-back:** `tap-choice` for two new pictures. KI-tty jumps onto the sofa: "KI-tty springt
  auf ___ Sofa." das / dem. Correct: das. KI-tty sleeps on the sofa: "KI-tty schläft auf ___ Sofa."
  Correct: dem.
- **Why:** (correct) "'das' when someone moves onto it, 'dem' when someone is already there." /
  "'dem' is for sleeping words." / "Both are fine, they mean the same."
- **Hints:** 1. "Ask: Wo? (where is she) or Wohin? (where is she going)?" 2. "Say both sentences
  aloud: which one sounds right to your ear?"
- **Seated twin:** the hand version only: the hand moves onto the cushion or rests on it.
- **Safety:** sit down onto the cushion, do not jump onto it.

#### MV-C7 Mindere, minderde, minderden

- **Level / subject:** Climb, Turkish. Links L3 (the word train), A3.4.
- **Situation:** KI-tty has a floor cushion (minder) and three wagons: -e, -de, -den.
- **KI-tty says:** "Mindere git. Minderde otur. Minderden kalk." (Go to the cushion. Sit on the
  cushion. Get up from the cushion.) [native check]
- **Body:** she walks to the cushion, sits on it, gets up and walks away.
- **Report-back:** `tap-choice` for new pictures. KI-tty walks towards the rug: "KI-tty halı___
  gidiyor." -ya / -da / -dan. Correct: halıya. KI-tty jumps off the sofa: "KI-tty kanepe___
  atlıyor." Correct: kanepeden. [native check]
- **Why:** (correct) "-e (-ya) means going to, -de (-da) being there, -den (-dan) coming away." /
  "The longest wagon is for the longest way." / "-den is for soft things."
- **Hints:** 1. "Do it again: which wagon did you hear when you walked towards the cushion?" 2.
  "Halı ends with a vowel, so a little 'y' helps: halı-y-a."
- **Seated twin:** a toy figure walks to a coaster, stands on it and leaves it.

#### MV-C8 Wait for the end

- **Level / subject:** Climb, German and Turkish. Links L4 (where does the verb park), A4.5 (the
  sandwich verb).
- **Situation:** KI-tty gives slow commands. The word that says what to do comes last.
- **KI-tty says (slowly, with pauses):** "Mach ... die Augen ... ganz langsam ... zu!" / "Mach ...
  die Augen ... ganz langsam ... auf!" / "Steh ... ganz leise ... auf!" Turkish: "Gözlerini ...
  yavaşça ... kapat!" / "Gözlerini ... yavaşça ... aç!" [native check]
- **Body:** she waits, frozen, until the end, then does it. KI-tty guesses too early and opens her
  eyes when she should close them.
- **Report-back:** `tap-choice`: "Where was the word that told you what to do?" start / middle /
  end. Correct: end (in both languages). Second: "Why did KI-tty get it wrong?" (correct) "She
  moved before the end of the sentence."
- **Why:** (correct) "German parks the little part (zu, auf) at the end; Turkish parks the whole
  verb at the end." / "KI-tty speaks too slowly." / "The last word is always the loudest."
- **Hints:** 1. "Listen again with your eyes half closed. Which word made you move?" 2. "Cover
  the last word on the screen: can you still know what to do?"
- **Seated twin:** already mostly seated (eyes, hands up, hands down).

#### MV-C9 My shadow grows

- **Level / subject:** Climb, science. Links S3 (light and shadows).
- **Situation:** KI-tty makes a shadow monster on the wall.
- **KI-tty says:** "A grown-up puts a torch on the table, shining at the wall. Stand between them.
  If you walk closer to the torch, does your shadow get bigger, smaller or stay the same? Guess
  first!"
- **Body:** predict; then walk slowly towards the torch and back.
- **Report-back:** prediction (no wrong answer), then `tap-choice`: bigger / smaller / same.
  Expected: bigger.
- **Why:** (correct) "Close to the torch, I block more of its light." / "The shadow runs away from
  the light, so it gets smaller." / "Shadows grow when they are tired."
- **Hints:** 1. "Try it with your hand first: hand near the torch, hand near the wall." 2. "Think
  of the evening sun (S3.1): what made the shadow long there?"
- **Seated twin:** hand shadows: move the hand closer to the torch and back.
- **Safety:** Together. Never shine the torch into anyone's eyes (S3 rule). Enough light to see the
  floor; walk slowly forwards, not backwards.

---

### 3.4 Steeps (about 6,000 rpm)

#### MV-S1 Up 7, down 9

- **Level / subject:** Steep, math. Links M3 (adding and taking away undo each other).
- **Situation:** A winter day in the mountains. At sunrise it is minus 3 degrees. By noon the
  temperature rises by 7. In the evening it falls by 9.
- **KI-tty says:** "Start at minus 3. Walk the day: where do you stand in the evening?"
- **Body:** stand on -3, walk 7 forwards (to 4), then 9 back (to -5).
- **Report-back, part 1:** `number-pick`. Correct: -5.
- **Part 2:** "Find two different days that end at minus 5." She fills in "start / up by / down
  by" twice. The app checks that start + up - down = -5 and that the two days are different.
  Optional stretch: "...and never leave your line" (every step stays between -5 and +5).
- **Why:** (correct) "Up 7 and down 9 together is the same as down 2, and 2 below minus 3 is minus
  5." / "7 and 9 make 16, so it's 16 colder." / "The minus at the start means you have to add."
- **Hints:** 1. "Stop at noon: where are you before the evening starts?" 2. "Going up 7 and down 9:
  which one wins, and by how much?" 3. "For part 2: pick your end first, minus 5, and walk the day
  backwards."
- **Seated twin:** paper strip and toy figure.

#### MV-S2 Claps with leftovers

- **Level / subject:** Steep, math. Links M5, M6 (leftovers).
- **Situation:** KI-tty's clapping song goes on to 20.
- **KI-tty says:** "Count to 20. Pat on every number, clap on every third. How many claps? And how
  many pats come after the last clap?"
- **Body:** pat-pat-clap up to 20.
- **Report-back:** `number-pick` twice. Correct: 6 claps (3, 6, 9, 12, 15, 18); 2 pats after the
  last clap (19, 20). Then `tap-choice`: "Which rhythm ends exactly with a clap on 20?" every 3rd /
  every 4th / every 6th. Correct: every 4th.
- **Why:** (correct) "20 can be cut into groups of 4 with nothing left over." / "4 is in the
  middle, so it fits best." / "Even numbers always end on 20."
- **Hints:** 1. "Hold up a finger at every clap." 2. "The pats after the last clap are the ones
  that did not make a whole group." 3. "Try every 6th: 6, 12, 18 ... what happens after 18?"
- **Seated twin:** already seated; quiet mode: finger taps.

#### MV-S3 Arm angles on the clock (KI-tty is wrong)

- **Level / subject:** Steep, math (time and angles).
- **Situation:** KI-tty says: "At 6 o'clock my arms make an L!"
- **KI-tty says:** "Make 3 o'clock with your arms. That's an L, a right angle. Now find the other
  full hour that makes an L. And check my 6 o'clock!"
- **Body:** pointing clock at 3, 6, 9; then 2 and 10.
- **Report-back:** `tap-choice` / `number-pick`. "Other full hour with an L?" Correct: 9. "Is 6
  o'clock an L?" Correct: no, it is a straight line. "Which full hour opens exactly like 2
  o'clock?" Correct: 10.
- **Why:** (correct) "The clock is the same on both sides, like a mirror: 3 and 9, 2 and 10." /
  "Bigger hours make bigger angles." / "Only 3 o'clock can be an L."
- **Hints:** 1. "Keep your straight arm on 12. Where else can the bent arm go to make an L?" 2.
  "Imagine a mirror line from 12 down to 6." 3. "At 6 o'clock, where do your two arms point?"
- **Seated twin:** arms while sitting, or two pencils on the paper clock.

#### MV-S4 Three turns to turn around

- **Level / subject:** Steep, math (turns, reasoning). Links T1.
- **Situation:** KI-tty the lighthouse wants to end up with her back to the laptop, in exactly
  three turns.
- **KI-tty says:** "You may use quarter right, quarter left and half turns. Use exactly three turns
  and end with your back to the laptop. Find two different ways!"
- **Body:** she tries sequences slowly.
- **Report-back:** she builds two sequences from turn buttons. The app checks each: counting
  quarter right as +1, quarter left as -1 and half as 2, the total must be 2 or 6 (a half turn, or
  a half turn plus a full one). Correct examples: half, quarter right, quarter left (any order);
  half, half, half. Then: "Can you do it with three quarter turns only?" Correct: no.
- **Why (for the last question):** (correct) "Three quarters always leave me on a side, never with
  my back to the laptop." / "Yes, if I turn fast enough." / "Yes, three quarters make a half."
- **Hints:** 1. "Two quarter turns the same way make a half turn." 2. "A quarter right and a
  quarter left undo each other." 3. "Try three quarter right turns: where do you end?"
- **Seated twin:** a toy figure turned on the table.
- **Safety:** turn slowly; rest between tries. KI-tty tries all of them at once and lies flat with
  stars around her head.

#### MV-S5 Which small word changes?

- **Level / subject:** Steep, German. Builds on MV-C6. Links L5.
- **Situation:** Three things on the floor: der Teppich, die Decke (a blanket), das Kissen. KI-tty
  announces: "Ich springe auf die Decke!" and jumps at the ceiling on screen (Decke also means
  ceiling). Bonk.
- **KI-tty says:** "Let's do it the safe way. Step onto each one, then stand still on it, and say
  the sentence."
- **Body:** "Ich gehe auf den Teppich. Ich stehe auf dem Teppich. Ich setze mich auf die Decke. Ich
  sitze auf der Decke. Ich setze mich auf das Kissen. Ich sitze auf dem Kissen."
- **Report-back:** `drag-picture`: fill a 3 by 2 table (moving onto / being on) with small words.
  Correct: den / dem; die / der; das / dem. Then `tap-choice`: "Which two things get the same small
  word when you are on them?" Correct: Teppich and Kissen (both "dem").
- **Why:** (correct) "The small word tells whether someone is moving onto it or already on it." /
  "The small word depends on how soft the thing is." / "The small word changes randomly."
- **Hints:** 1. "Say the sentence while you do it: does your ear like 'auf dem Teppich' or 'auf den
  Teppich' when you are standing still?" 2. "Ask Wohin? for moving and Wo? for staying."
- **Seated twin:** a toy figure moves onto and stands on three small objects (a coaster, a napkin,
  a sock) labelled with the three words.
- **Safety:** walk onto the rug and blanket, never jump or slide; the blanket lies flat.

#### MV-S6 Freeze: alive, once alive, never alive (KI-tty is wrong)

- **Level / subject:** Steep, science. Links S4 (plants, cress seeds), S6.
- **Situation:** KI-tty plays a freeze game with three poses: **grow tall like a plant** (alive
  now), **curl up small** (came from something alive), **stone statue** (never alive).
- **KI-tty says:** "When the music stops, I say a word. Freeze in its pose!"
- **Body:** words: Kressesamen, Holzlöffel, Feuer, Wolke, Wollsocke, Saugroboter, Pilz, Brot. KI-tty
  freezes as a growing plant for "Feuer": "Fire moves, grows and eats air. It's alive!"
- **Report-back:** `drag-picture` into three baskets. Correct: alive: Kressesamen, Pilz; came from
  something alive: Holzlöffel, Wollsocke, Brot; never alive: Feuer, Wolke, Saugroboter.
- **Why (for fire):** (correct) "Moving and growing are not enough. Living things come from living
  parents, need food and water, and can die. Fire just needs something to burn." / "It moves, so
  it lives." / "It is warm, so it lives."
- **KI-tty reacts:** "And the robot moves too! But nobody planted it. Okay, Feuer is a statue."
- **Hints:** 1. "Can it have babies or seeds?" 2. "A cress seed looks dead. What happens when it
  gets water?" 3. "Wood and wool: where did they come from?"
- **Seated twin:** hand signs: hand rising (alive), fist (came from), flat hand on the table
  (never).
- **Safety:** poses only, no running between them.

#### MV-S7 The cress that turned around

- **Level / subject:** Steep, science. Links S4.2 (plant in the cupboard), S4.4 (which way is up).
- **Situation:** Cress on the windowsill leans towards the window. Papa turns the pot half way
  round.
- **KI-tty says:** "You are the cress! The lamp is the window. Crouch down and let your leaves (your
  hands) lean to the light. Now Papa turns the pot: make a half turn."
- **Body:** crouch and lean the hands towards the lamp; make a half turn (now the hands point away
  from the lamp).
- **Report-back:** `tap-choice` twice. "Right after the turn, where do the leaves point?" towards
  the window / into the room. Correct: into the room. "By tomorrow or the day after?" towards the
  window / into the room / straight up. Correct: towards the window.
- **Why:** (correct) "Plants grow towards the light, so they slowly bend back to it." / "Plants
  remember their old place." / "Plants always face the glass."
- **Hints:** 1. "Where is the light now, in front of your leaves or behind them?" 2. "Remember the
  plant in the cupboard: where did it grow?"
- **Seated twin:** sit and lean your hands to the lamp, then turn a cup with a paper plant.
- **Life bridge:** with a parent, turn a real cress pot on the windowsill and look again tomorrow
  (S4 house rules, waiting described in words).

---

### 3.5 Summits (about 8,000 rpm, optional)

#### MV-U1 Where do we meet?

- **Level / subject:** Summit, math. Links M3, M4 (half).
- **Situation:** Two slippers stand on the number line: one at minus 5, one at plus 3. KI-tty wants
  the exact middle.
- **KI-tty says:** "Move the left slipper one step right, then the right slipper one step left. Again
  and again, until they meet. Where do they meet?"
- **Body:** she moves the two slippers alternately, one step at a time (hallway version: minus 7
  and plus 3).
- **Report-back:** `number-pick`. Correct: -1 (hallway version: -2). Then: "Now try minus 5 and plus
  4. What happens?" `tap-choice`: they meet on -1 / on 0 / between -1 and 0. Correct: between -1
  and 0. Then: "KI-tty says: the middle is always on a card. True?" Correct: no.
- **Why:** (correct) "If the distance is an odd number of steps, the middle is between two cards." /
  "The middle is always zero." / "We just stopped too early."
- **Hints:** 1. "Count the steps from one slipper to the other first." 2. "Half of 8 steps is 4.
  Walk 4 from minus 5." 3. "Half of 9 steps: can you take half a step?"
- **Seated twin:** two fingers or two coins on the paper strip.

#### MV-U2 Two hands, two rhythms (KI-tty is wrong)

- **Level / subject:** Summit, math. Links M5 (equal groups).
- **Situation:** Left hand taps every 3rd number, right hand every 4th. When do they tap together?
- **KI-tty says:** "Count slowly to 24. Left hand taps on 3, 6, 9 ... right hand on 4, 8, 12 ...
  When do both hands tap at the same time for the first time?"
- **Body:** count aloud, tap on the thighs or the table. If two hands at once is tricky, do one
  hand per round and note the numbers on screen: the coordination is not the task.
- **Report-back:** `number-pick`. Correct: 12. Then KI-tty: "Every 4th and every 6th meet at 24,
  because 4 times 6 is 24!" She tries. Correct: 12. Last: "Find two different rhythms, both
  bigger than 1, that meet for the first time at exactly 10." The app accepts 2 and 5, 2 and 10, or
  5 and 10.
- **Why:** (correct) "They meet at the first number that is in both counting rows: 4, 8, 12 and 6,
  12." / "You always multiply the two numbers." / "They meet at the bigger number times 2."
- **Hints:** 1. "Write both counting rows next to each other on the screen." 2. "For 4 and 6: what
  is the first number that is in both rows?" 3. "For 10: which counting rows reach 10?"
- **Seated twin:** already seated. Quiet mode: finger taps.

#### MV-U3 Who sees the sun first, Babaanne or me?

- **Level / subject:** Summit, science. Links S3; life bridge to the family in Istanbul.
- **Situation:** Babaanne sends a sunrise photo from Istanbul when it is still dark in
  Switzerland.
- **KI-tty says:** "You are the Earth, the lamp is the Sun, your nose is Switzerland. The Earth
  turns like this: slowly turn to your left. Start with your back to the lamp: that is midnight."
- **Body:** back to the lamp, turn slowly to the left. "Which cheek comes into the light first?"
  Then: "Istanbul is east of Switzerland. On your head, that is your left cheek."
- **Report-back:** `tap-choice`: left cheek / right cheek. Correct: left cheek. Then: "Who sees the
  sunrise first?" Babaanne / me / both at the same time. Correct: Babaanne.
- **Why:** (correct) "The Earth turns towards the east, so places further east turn into the light
  first." / "Turkey is closer to the sun." / "The sun rises at the same time everywhere; only the
  clocks are different."
- **Life bridge:** the clock in Istanbul shows 2 hours more than in Switzerland in winter, and 1
  hour more in summer (Turkey does not change its clocks). Ask Babaanne when her sun rises.
- **Hints:** 1. "Turn very slowly and watch the lamp come into view: on which side does it appear?"
  2. "Which side of your face is in front when you turn left?" 3. "If you turn the other way, what
  changes?"
- **Seated twin:** an orange with two stickers, Switzerland and Istanbul (east of it, placed as a
  picture in the app shows), turned slowly anticlockwise (seen from above) in front of the lamp.
- **Safety:** Together for the lamp. Turn slowly, stop at the first dizziness; half-dark room with
  a clear floor; do not stare into the lamp; do not touch a hot bulb.

#### MV-U4 KI-tty's moving rule (KI-tty is wrong)

- **Level / subject:** Summit, German and Turkish. Builds on MV-C6, MV-C7, MV-S5. Links L3, L5.
- **Situation:** KI-tty made a rule from MV-S5: "Moving uses den, die, das. Staying uses dem, der."
  She says: "Ich steige von den Teppich!"
- **KI-tty says:** "My rule says: stepping off is moving, so it's 'den'. Right?"
- **Body:** she does all three on the rug and says them: "Ich gehe auf den Teppich. Ich stehe auf
  dem Teppich. Ich steige vom Teppich." Then the Turkish wagons: "Halıya git. Halıda dur. Halıdan
  in." [native check: "halıdan in" (step down off the rug) may be unusual; alternative "halıdan
  çık"]
- **Report-back:** 1. `tap-choice`: "Ich steige von den Teppich / vom Teppich / von der Teppich."
  Correct: vom Teppich. 2. `drag-picture`: match the Turkish wagons to German: halıya ↔ auf den
  Teppich; halıda ↔ auf dem Teppich; halıdan ↔ vom Teppich. 3. `tap-choice`: "Turkish has three
  wagons for three paths. German uses the same small word for two of them. Which two?" Correct:
  being on it and coming off it (both "dem").
- **Why (fixing KI-tty's rule):** (correct) "Going onto or into uses den, die, das. Being there
  and coming away both use dem or der." / "Every movement uses den." / "'vom' is just shorter, so
  it's easier."
- **KI-tty reacts:** "So my rule only works for going TO somewhere. Turkish has a wagon for each
  way, German shares one. Danke, Rule Detective!"
- **Hints:** 1. "Say 'von den Teppich' out loud. Does your ear like it?" 2. "vom is short for von
  dem." 3. "Which Turkish wagon did you use when you stepped off?"
- **Seated twin:** a toy figure on a coaster ("der Untersetzer": auf den / auf dem / vom
  Untersetzer).
- **Safety:** walk, never jump or slide on the rug.

---

## 4. Where movement fits in a session

### 4.1 Three places

| Place | rpm | How long (for the parent, never shown) | Movement kind | Example |
|---|---|---|---|---|
| **Warm-up** | about 2,000 | 1 movement task, about 2 to 3 minutes | gentle, old or easy content | MV-W1 to MV-W5 |
| **Pit stop** (brain break) | idle | 1 to 2 minutes | calm, **not** new content | Cat stretches (below) |
| **Main activity** | Climb to Summit | 3 to 5 tasks, about 10 to 15 minutes | gentle, content-linked | a number-line session; a treasure hunt |
| **Cool-down** | idle | under a minute | calm | KI-tty curls up, slow breaths |

The framework's session table (`modality-framework.md` 3.2) already puts `body` and `rhythm` in
the Warm-up and the pit stop. This proposal agrees and adds the main-activity case.

**Lengths are counted in tasks, not minutes.** Nothing on screen shows time. The app ends a
movement block after its tasks, not after a clock.

### 4.2 Warm-up: starting the engine

- Every session starts with a warm-up (the challenge ladder rule). Movement is one of the warm-up
  options, not the only one; the framework rotates channels across the week.
- KI-tty frames it as starting the engine: "Brumm brumm! Erst den Motor warm machen." She
  stretches, yawns, shakes her paws.
- Content is easy or old (retrieval of last week's idea), as framework rule 5 says: new movement
  on easy content, or old movement on new content, never both new.

### 4.3 Pit stop between Steep problems

- **Offered, not imposed.** After two Steep problems, or when she has used two hints on one
  problem, KI-tty offers: "Boxenstopp? Kurz strecken?" with "Ja" and "Nein, weiter!" Both choices
  are fine; nothing is counted.
- **Calm and content-free on purpose**, so the load really drops (framework 3.2: "A switch is a
  rest only if the load drops").
- **Cat-themed movements** (a natural fit for KI-tty): the big cat stretch (reach up, yawn), the
  cat back (Katzenbuckel, on hands and knees, round the back up and let it sink, slowly), shaking
  out the paws, the slow-motion tiptoe cat walk across the room, tail wave (hips sway), and KI-tty
  breathing (smell a flower in, blow a dandelion out). Seated versions exist for all.
- **Order matters:** calm or gentle before thinking; lively movement (hops) only at the start or at
  the end, followed by a calm cool-down. A Steep never follows a lively block directly.

### 4.4 Movement as the main activity

- **Good for:** a weekend morning, a rainy afternoon, or when she has been sitting at school all
  day.
- **Structure:** one pattern (for example P1), 3 to 5 tasks climbing the ladder (C1, then S1, then
  U1), each with its report-back and why, then a your-turn: she invents a temperature day for
  KI-tty ("start, up, down"), and KI-tty walks it on screen and is sometimes wrong on purpose.
- **Treasure hunt (P12)** is a full main activity: parent setup the day before, about 3 to 5 clues,
  mixed German and Turkish, ending with a code.

### 4.5 How KI-tty joins in

- **She models first**, always, on screen, so the child sees the movement before doing it.
- **She fails in a funny, safe way:** dizzy after turning, wobbles on one foot and lands on her
  tail, ties her tail in a knot while clapping two rhythms, points with the wrong arm, jumps at the
  ceiling ("die Decke"). Her failures model the safe version: after getting dizzy she says "Langsam
  ist schlauer" / "Yavaş daha akıllıca" [native check].
- **She sometimes picks the seated twin herself** ("Heute bin ich müde, ich mache es im Sitzen")
  so the seated option never feels second-best.
- **She waits** while the child moves: the mission card shows KI-tty sitting and watching
  patiently, tail swishing. No countdown, no "Hurry up".
- **She welcomes back** with interest in what was found, not in the movement: "Und? Wo stehst du?"

### 4.6 How often

- Rule of thumb: at most one movement block per session phase, and not more than two movement
  blocks per session (the framework's "no channel as the primary channel twice in a row").
- The parent corner can set the default (full / small room / quiet / seated only); the child can
  always choose the seated twin.
- The app can quietly note (on the device, no scores) whether she tends to pick the moving or the
  seated version, as framework 4.2 suggests, so the parent can see a preference without the app
  labelling her.

---

## 5. Risks and how to handle them

| Risk | What it looks like | How to handle it |
|---|---|---|
| **Over-excitement** | Giggling, running, cannot settle for the next problem | Intensity levels (calm, gentle, lively); Steep only after calm or gentle; every lively block ends with a calm cool-down (KI-tty curls up, three slow breaths); no lively movement in the evening or in calm mode; the parent can set "quiet" or "seated only". Watch her: if movement makes it harder to come back, use fewer and calmer blocks. |
| **She dislikes moving** | Ignores the mission, says it is silly, feels watched | Always optional; the seated twin has the same question and answer, so nothing is lost; KI-tty sometimes picks seated too; small movements (a finger on the strip, arms while sitting) count as fully as walking; never use movement as a reward or a punishment; never say "Come on, move!". If she never wants it, the content still works on screen and with hands. |
| **Small room** | No 3 m of floor, furniture close | Space tags per task (table / small room / hallway / flat); the number line from -5 to +5 with heel-to-toe steps; "arms out, turn slowly: can you touch anything?" check before turning tasks; the seated twin for anything that does not fit. |
| **Noise for neighbours** | Hops and claps through the floor of a Swiss flat; house rules with quiet hours | No task needs hops; "quiet" setting replaces claps with silent claps or finger taps; soft-footed movements (tiptoe, socks or barefoot on a rug); the parent sets quiet mode for evenings, lunchtime and Sundays as their house rules require. |
| **Slipping and bumping** | Socks on parquet, loose paper, walking backwards | Tape and sticky notes instead of loose sheets; barefoot or non-slip socks; small backwards steps or turn around; walk, never run; clear the floor before starting (the setup card says so). |
| **Dizziness** | Turning games | Slow turns, few in a row, a rest between tries; KI-tty models getting dizzy and stopping. |
| **Darkened room** (MV-U3, MV-C9) | Tripping in the dark | Half-dark only, door ajar, clear floor; "Together" safety level as in SPEC section 9. |
| **Pets** | A cat or dog in the room | No game involves a pet; keep pets out of the play area so nobody trips over them or steps on them. |
| **Lamp and torch** | Hot bulbs, bright light in eyes | Do not touch hot bulbs; never shine a torch into eyes; never stare into the lamp (and never at the sun, SPEC rule 8). |
| **Instructions forgotten away from the screen** | She comes back and asks "What did I have to do?" | At most 3 steps per mission; large mission card readable from across the room; "say it again" button. |
| **Movement replaces thinking** | Fun game, no idea of the answer | Every task ends with a checkable decision and a why; the movement is always congruent with the idea; never "jump if you know". |
| **Physical difficulty sneaking into hard levels** | Summit needs fast two-hand coordination | Explicit rule: higher levels are harder in thinking only. MV-U2 offers "one hand per round". The coordination is never the task. |
| **Body comparison** | Measuring feet or hands against others | Only units are compared, never bodies; no weighing, no "who is faster"; no competition with siblings. |

---

## 6. Open questions and uncertainties for the parent

1. **[NEEDS DECISION] Camera** for local pose detection: recommended no for version 1 (2.16).
2. **[NEEDS DECISION] Microphone** for local clap counting: recommended no for version 1 (2.16).
3. **[NEEDS DECISION] Printables:** number line strip, paper clock, clue cards as print pages, or
   hand-written sticky notes from a setup card (2.15).
4. **Negative numbers are beyond Lehrplan 21 for her age** (I believe they come in Zyklus 2 or
   later; not checked against the official document). They are used here because she is far ahead
   and minus temperatures are real Swiss life. Ask the teacher, or keep MV-C1, MV-S1 and MV-U1 for
   when she has met them.
5. **Grammar terms:** "Wo? / Wohin? / Woher?" is used instead of Akkusativ and Dativ. Ask the
   teacher which words the class uses (SPEC open decision 7).
6. **Native checks:** all Turkish sentences in MV-W2, MV-C5, MV-C7, MV-C8, MV-U4 and the treasure
   hunt, especially "halıdan in" in MV-U4 and the -e/-de nuance in "mindere otur" vs "minderde
   otur" (avoided here, but worth knowing). Also the Turkish wording "Yavaş daha akıllıca".
7. **Turkish time words beyond buçuk:** for quarters, German and Turkish name the same hour
   ("Viertel vor drei" and "üçe çeyrek var" are both 2:45; "Viertel nach drei" and "üçü çeyrek
   geçiyor" are both 3:15). Only the half hour is a trap. A later Summit could ask: "For which of
   2:45, 3:15 and 2:30 do the two languages name different hours?" (2:30 only). Please confirm with
   a native speaker, including the special word "yarım" for 12:30.
8. **MV-U3 seated twin** needs an illustration showing where the Istanbul sticker goes on the
   orange (to the east of Switzerland, which is the side that leads when the orange turns
   anticlockwise seen from above).
9. **How much movement she wants** is unknown. Suggestion: start with movement in warm-ups and pit
   stops only, and add a main-activity session if she enjoys it.

### What I was unsure about

- Sources in section 1 are named from established knowledge, not re-checked; no numbers are
  quoted on purpose.
- Whether the floor number line should run forwards (natural for walking) or left to right
  (matching the screen and the mental number line). I chose left to right as seen from the laptop,
  with her walking forwards along it; a parent may find the hallway forces another layout, which is
  fine.
- The fire item in MV-S6 is a known borderline case for children; the reason given ("living things
  come from living parents, need food and water, and can die") is simplified for age 8.
