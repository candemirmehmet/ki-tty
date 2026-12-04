> **Archived 2026-12-04.** Superseded by [SPEC.md v0.4](../../SPEC.md) and the [catalogue](../../catalogue.md). Where this file disagrees with them (names, family, rules, scope), they win. Kept as source material and history.

# KI-tty: Learning through voice, talk, listening and rhythm (proposal)

Status: **proposal, for discussion**. Nothing here changes SPEC.md until it is approved.
Date: 2026-12-04
Part of the modality set: `modality-framework.md` (the frame), `modality-movement.md`,
`modality-hands.md`, this file, and the challenge ladder files (`challenge-*.md`).

Phrases a native speaker should confirm are marked **[CHECK]**. Choices only the parent can make
are marked **[NEEDS DECISION]**.

How claims are marked, as in `modality-framework.md`:
- **Research** names an established concept and the researchers behind it. No study, effect size
  or number in this file is invented; where I am not sure of a detail, I say so.
- **Rule of thumb** marks a design choice that fits the research but has not itself been tested.

---

## 0. Summary

| Part | Content |
|---|---|
| 1 | Why talking and listening help, briefly and honestly |
| 2 | 11 voice patterns the app can reuse, each with a silent alternative |
| 3 | The microphone question **[NEEDS DECISION]**: three options and privacy rules |
| 4 | 23 scenarios: 6 Warm-up, 8 Climb, 6 Steep, 3 Summit (8 math, 8 language, 7 science) |
| 5 | Self-talk as a thinking tool: "Boxenfunk", a pit-radio routine for hard problems |
| 6 | Risks and how to handle each |
| 7 | Open questions for the parent |

The core design move: **the app cannot hear what she says, so talk is never checked. What is
checked is something she does after talking**: she picks which explanation is closest to hers,
orders cue cards, clicks the line that broke the rhythm, types an answer, compares with KI-tty's
version, or hands a card to a parent. Talking is the thinking; the click is the record.

One ordering rule makes this work (Rule of thumb): **she speaks first, the options appear after.**
If the three explanations are on screen while she talks, she reads one aloud instead of building
her own. So every "explain" step shows a single button first ("Ich habe es erklärt" / "Anlattım"),
and only then the options.

---

## 1. Why talking and listening help

### 1.1 For the parent, in plain words

Talking is not only how a child shows what she knows. It is one of the ways she *finds out* what
she knows. When she explains something out loud, gaps become audible: she hears herself say "and
then... hmm". When she says a fact aloud instead of reading it silently, it is a little easier to
remember. When she explains to someone who is confused (KI-tty), she works harder at it than for
herself. When she hears German and Turkish side by side, she starts to notice how each language is
built. And rhythm and rhyme give the memory something to hold on to.

None of these is magic, and some are smaller than popular articles suggest. Below is what each
concept says, and its limits.

### 1.2 The concepts

| Concept | What it says | Limits worth knowing | Where the app uses it |
|---|---|---|---|
| **Private speech** (Research: Lev Vygotsky, *Thought and Language*, 1934; later work by Laura Berk and colleagues) | Children talk to themselves to steer their own thinking. This "private speech" peaks in the preschool years, then goes quieter: muttering, whispering, and finally inner speech. It increases again when a task is hard or new. | At 8 it is normal for self-talk to be mostly whispered or silent. Forcing it loud on easy tasks feels odd and can slow her down. | Self-talk routine (Part 5); "whisper is fine" everywhere |
| **Self-explanation effect** (Research: Michelene Chi and colleagues, 1989 and 1994; with primary-school children in math, Bethany Rittle-Johnson, 2006) | Learners who explain to themselves *why* each step works understand more deeply and transfer better than learners who only read or practise. Prompting children to self-explain helps. | Works best when the explanation is then compared with a correct one; an unchecked wrong explanation can stick. Much of the early work is with older students. | Every "explain, then compare with KI-tty's version" step |
| **Production effect** (Research: Colin MacLeod and colleagues, 2010) | Words read aloud are remembered better than words read silently. | The advantage is clearest when *some* items are said aloud and others are not: saying aloud makes those items stand out. Saying *everything* aloud weakens it. It is a memory effect for specific items, not a route to understanding. | Say aloud only the key sentence or fact of a story, not every line |
| **Protégé effect / learning by teaching** (Research: Catherine Chase, Daniel Schwartz and colleagues, 2009, with "teachable agents"; Logan Fiorella and Richard Mayer on learning by teaching) | Students put more effort into learning when they teach a computer character than when they learn for themselves; explaining to an audience improves understanding. | The benefit seems to come mostly from generating the explanation, not from the pretend audience alone. Novelty fades: a cat who is confused every day becomes predictable. | "Teach KI-tty" pattern; KI-tty confused, not stupid |
| **Dialogic reading** (Research: Grover Whitehurst and colleagues, 1988) | A reading style where the adult asks open questions, expands the child's answer and lets her become the storyteller. Well known prompt types: completion, recall, open-ended, wh-questions, and "distancing" (linking to her own life). | Developed for preschoolers. At 8 the same moves work for dinner conversations and retelling, but the questions must be harder. | Dinner dialogue cards, listening riddles, retelling |
| **Phonological and metalinguistic awareness** (Research: broad consensus, for example the US National Reading Panel, 2000; work on bilingual children comparing languages) | Hearing and handling the sound parts of words (syllables, rhymes, sounds, stress) supports reading. Bilingual children who compare their languages become more aware of how language works. | She probably mastered basic phonological awareness in German long ago. The value for her is (1) comparing the two languages and (2) Turkish reading, her weaker written language. | Sound detective, stress, tongue twister, rhyme workshop |
| **Rhythm, rhyme and melody** (Research: Wanda Wallace, 1990s, on melody and recall of text; Usha Goswami's work linking sensitivity to speech rhythm with phonological awareness and reading) | A simple, repeated melody or beat can help verbatim recall of text. Speech rhythm and reading skills are related. | Melody helps you remember *the words*, not understand them. A chanted times table is still a memorised list. | Chants only **after** the idea is understood, as a memory hook, and KI-tty breaks the chant to make her think |
| **Self-instruction** (Research: Donald Meichenbaum and Joseph Goodman, 1971; George Pólya, *How to Solve It*, 1945) | Children can be taught to guide themselves through a task by talking: an adult models it aloud, the child copies aloud, then whispers, then thinks it silently. Pólya's steps: understand, plan, carry out, look back. | Works for planning and checking, not for knowledge she does not have. | Boxenfunk routine (Part 5) |
| **Distanced self-talk** (Research: Ethan Kross and colleagues, 2014) | Talking to yourself as "you" or by your own name, instead of "I", helps people stay calm under stress. | Studied mostly with adults and older children; treat as a promising idea for her. | Boxenfunk: she talks to herself as the race engineer talks to the driver |

### 1.3 What this means for the design

1. **Talk is for thinking and for the few things worth remembering.** Not every line is repeated
   aloud.
2. **Every explanation ends in a comparison** with KI-tty's version, so a wrong explanation does
   not quietly settle in.
3. **Chants come after understanding**, never instead of it. The parent asked for "not drills":
   a chant is a hook for an idea she already owns.
4. **Whispering and thinking silently are always allowed.** Speech is invited, never required.

---

## 2. Voice patterns

Each pattern below is a reusable story shape for the engine. It works in both languages and at
every level of the ladder; what changes with the level is the thinking, not the format.

Common reporting formats (all checkable without AI):
- **Closest explanation:** "Welche Erklärung ist deiner am nächsten?" / "Hangi açıklama seninkine en
  yakın?" Three options: KI-tty's model, a partial one, a real misconception.
- **Self-check against KI-tty's version:** after her choice, KI-tty gives her own short version,
  and two yes/not-yet questions ("Hast du gesagt, wie viele Reihen?"). Nothing is counted or
  stored; only "story done" is saved, as in the spec.
- **Order the cards**, **click the line that broke**, **type or drag the answer**, **parent-check
  card**.

| # | Pattern (DE / TR) | What happens | Concept | How she reports | Silent alternative | Mic |
|---|---|---|---|---|---|---|
| P1 | **Bring es KI-tty bei** / **KI-tty'ye öğret** | KI-tty is confused (not stupid) about something. She explains aloud. Then she picks the closest explanation and hears KI-tty's version. | Protégé effect, self-explanation | Closest explanation, self-check | Build the explanation from sentence pieces | Optional: record and replay her explanation before comparing |
| P2 | **Boxenfunk** / **Pit telsizi** [CHECK] | Before answering a hard problem she "radios the pit": What is asked? What is my plan? Does it check out? Is there another way? | Self-instruction, private speech | Picks which plan and which check she used; types the answer | Clicks the three calls on a card before answering | No |
| P3 | **In beiden Sprachen** / **İki dilde** | She says the same idea in German and in Turkish, and notices what changes (word order, endings, how a time is said). | Metalinguistic awareness, translanguaging | Clicks the part that moved or changed | Reads both versions silently, then clicks | No |
| P4 | **Radio KI-tty** / **KI-tty Radyosu** | She presents a short "show" about a fact. First she orders 3 cue cards and leaves out a wrong one; then she presents "on air". | Self-explanation, production effect | Orders the cue cards; self-check | "Sendung abspielen": KI-tty reads her card order aloud | Optional: record and replay the show |
| P5 | **Ruf und Echo** / **Söyle, yankıla** [CHECK] | Call and response in a beat: KI-tty calls, she answers. On a later round KI-tty breaks the pattern. | Rhythm, production effect | Clicks the line that broke the pattern, and what it should be | Taps the beat with the Space key and reads silently | No |
| P6 | **Hör-Rätsel** / **Dinleme bilmecesi** | She hears a short story or broadcast with one mistake in it (logic, fact or language). Text is hidden first, shown after. | Listening comprehension, dialogic reading | Clicks the mistaken sentence; picks the fix | Reads the text instead of listening | No |
| P7 | **Laut-Detektiv** / **Ses dedektifi** | Syllables, stress, rhymes and single sounds, compared across German and Turkish. | Phonological and metalinguistic awareness | Drags clap counts, a stress dot, or clicks letters | Listens only, then drags | No |
| P8 | **Flüstern, sprechen, singen** / **Fısılda, konuş, şarkıyla söyle** | One key sentence or fact said three ways: whispered, spoken, sung to KI-tty's tune. Used for the one thing in a module worth remembering word for word. | Production effect, melody and recall | Fills the gap in the sentence later (next session's warm-up) | Mouths the words; types the sentence | No |
| P9 | **Tischgespräch** / **Sofra sohbeti** | A card for the parent: she is the expert at dinner. The card gives the parent 3 questions and 3 rules. | Dialogic reading moves, learning by teaching | Parent-check card (what came up, not a mark) | She shows it with objects instead of explaining | No |
| P10 | **Erzähl-Mikrofon** / **Anlatı mikrofonu** | She retells a story she heard, or tells her own from 3 picture cards, into the "microphone". | Narrative language, self-explanation | Orders picture cards to match her retelling; optional replay | Orders the picture cards only | Optional; without it, the microphone is a picture she talks to |
| P11 | **Reim-Werkstatt** / **Uyak atölyesi** | She builds rhymes from word tiles (and later types her own words), then explains why they rhyme. | Phonological awareness, rule discovery | Engine checks the rhyme rule; she picks the reason | Builds and reads silently | No |

**How the ladder applies to voice** (Rule of thumb):
- **Warm-up (about 2,000 rpm):** say or hear something she knows (echo, rhythm, a riddle about last
  week's idea). Retrieval with the voice. No Boxenfunk; talking aloud on easy tasks only slows her.
- **Climb (about 4,000, the target):** explain one step, say one idea in both languages, present
  one fact.
- **Steep (about 6,000):** explain *against* a misconception, then apply it to a new case.
- **Summit (about 8,000, optional):** create something (a rhyme, a proof, a show) and justify why
  it works.

---

## 3. The microphone question [NEEDS DECISION]

### 3.1 What is and is not possible

- **Understanding speech is not possible.** Chrome's built-in speech recognition sends audio to a
  server, so it is ruled out by the no-network rule. The app never tries to understand, transcribe
  or score what she says.
- **Recording locally and playing back is technically possible offline.** The browser can capture
  the microphone, keep the recording in memory and play it back, with no network. Chrome asks for
  microphone permission once per site and shows its own recording indicator in the tab.

### 3.2 Options

| Option | What it does | For | Against |
|---|---|---|---|
| **A. No microphone** | All talk is unrecorded. A big "Ich habe es gesagt" / "Söyledim" button and an equal "Ich denke es nur" / "İçimden düşündüm" button. | Simplest; nothing to explain or protect; no permission prompt. | She cannot hear herself; the radio show and storytelling feel less real. |
| **B. Listen-back only (recommended to consider)** | She presses "On Air", talks, presses stop, and can play it back once or twice before comparing with KI-tty's version. The recording lives only in memory and is gone when the screen closes. | Hearing your own explanation is a strong self-check ("did I actually say why?"). Makes Radio KI-tty and storytelling feel real. | Permission prompt; a child may dislike her recorded voice; needs the privacy rules below. |
| **C. Voice diary (saved recordings)** | Recordings are saved on the device so she and the parent can listen later. | Nice keepsake; shows growth over months. | Stored recordings of a child's voice are personal data, even on one laptop. **Not proposed for v1.** If ever wanted, a separate ADR. |

**Not proposed in any option:** a sound-level meter that checks whether she spoke. It would make
silence visible and turn talk into a test. If option B is chosen, KI-tty's ears may twitch while
sound comes in, purely as a "KI-tty is listening" cue, never as a check and never as a gate.

### 3.3 Privacy rules if option B is chosen

1. **Off by default.** The parent switches it on in the parent corner, behind the adult gate. The
   parent grants Chrome's microphone permission once, there, so the child never meets the prompt.
2. **Only while she holds the switch on.** Recording starts only when she presses "On Air" and
   stops when she presses stop, leaves the screen, or after two minutes (no countdown is shown).
   A red "On Air" lamp and KI-tty's raised ears show that it is on.
3. **Memory only.** The recording is never written to local storage, IndexedDB, a file or a
   download. It is discarded when she presses "Löschen" / "Sil", when the screen changes, or when
   the app closes.
4. **Never sent, never processed.** No speech recognition, no analysis, no upload. An automated
   test checks that no network request happens while recording (the spec already requires none
   after load).
5. **Never required.** Every recording step has an equally large "Ohne Aufnahme weiter" /
   "Kayıt olmadan devam" button. The app never asks why.
6. **Playback is for her.** The parent does not get a "listen to her recordings" feature.
7. **The parent can revoke** the permission in Chrome's site settings at any time; the app then
   behaves as option A.

### 3.4 Human-recorded audio at build time [NEEDS DECISION]

Some sound tasks need audio that the synthetic voices cannot produce well:
- the **stress detective** (ST2) needs each word spoken twice, once with the stress in the right
  place and once deliberately misplaced; a TTS voice will not misplace stress on request;
- the **Turkish tongue twister** (W5) depends on clean "ş" and "s", and ADR-0019 notes that Piper
  misses some Turkish phonemes.

Proposal: the parent records these few items once, as build-time audio files, next to KI-tty's
generated lines. This is not runtime microphone use, but it is a new kind of asset beyond
ADR-0019 and would need a short addendum. Without it, ST2 and W5 should wait.

---

## 4. Scenarios

**Count:** 23 scenarios. Warm-up 6, Climb 8, Steep 6, Summit 3. Math 8, language 8, science 7.

| ID | Level | Subject | Title | Pattern | Builds on |
|---|---|---|---|---|---|
| W1 | Warm-up | Math | The echo that stumbled | P5 | M5 |
| W2 | Warm-up | Language | Clap the word | P7 | L1, L2 |
| W3 | Warm-up | Science | What am I? | P6 | S1 |
| W4 | Warm-up | Math | Double ping-pong | P8 | M4 |
| W5 | Warm-up | Language (TR) | The corner tongue twister | P8, P7 | Turkish reading |
| W6 | Warm-up | Science | Sound memory: which sounds are water? | P7 | S1 |
| C1 | Climb | Math | The turned egg box | P1 | M1, M5 |
| C2 | Climb | Math | Radio the pit before you add | P2 | M2, M3 |
| C3 | Climb | Language | Say it twice, find the parked verb | P3 | L4 |
| C4 | Climb | Language (TR) | The chameleon chant | P5 | L1 |
| C5 | Climb | Science | Radio KI-tty: why does the glass sweat? | P4 | S1 |
| C6 | Climb | Language and science | The story with one crazy sentence | P6, P10 | S1, S6 |
| C7 | Climb | Math and language | Halb drei or üç buçuk? | P3 | Time (candidate module) |
| C8 | Climb | Science | Expert at dinner: the long evening shadow | P9 | S3 |
| ST1 | Steep | Math | Why is 0,5 more than 0,25? | P1 | M7, M8 |
| ST2 | Steep | Language | Where is the strong part? | P7 | L1, L3 |
| ST3 | Steep | Science | The heavy apple that floats | P1 | S2 |
| ST4 | Steep | Math | The fence post trap | P2 | M5, M6 |
| ST5 | Steep | Language (TR, DE) | Unpack the long Turkish word | P3 | L3 |
| ST6 | Steep | Science | Call-in: Radio KI-tty got it wrong | P6, P4 | S4 |
| SU1 | Summit | Language (TR) | A Turkish rhyme that obeys the chameleon | P11 | L1, L3 |
| SU2 | Summit | Math | Odd plus odd: always? | P1 | M4, M5 |
| SU3 | Summit | Science | One show, two mysteries: the burst bottle and the floating ice | P4, P3 | S1, S2 |

Notes on the text below:
- KI-tty's lines are given in German and Turkish. Lines follow the tone guide in
  `language-modules.md` Part C: short sentences, no judgement words, no hurry words.
- `{tr:...}` and `{de:...}` mark a word in the other language, spoken by that language's voice.
- Where a line shows digits, the audio uses a `say` field with the number in words.
- Correct options are marked **(correct)**; the app shuffles them and never shows the mark.
- Long listening texts are split into one audio clip per sentence, each replayable.

---

### W1. The echo that stumbled

- **Level:** Warm-up. **Subject:** math (counting in threes). **Languages:** DE or TR.
- **Situation:** KI-tty plays a call-and-echo game with a beat (a soft drum). Round 1: KI-tty calls
  "drei, sechs, neun, zwölf", she echoes. Round 2: KI-tty calls "fünfzehn, achtzehn, einundzwanzig",
  she echoes. Round 3: KI-tty calls "drei, sechs, neun, dreizehn" and stops, ears flat.
- **KI-tty's line:**
  - DE: "Ich rufe, du bist mein Echo. Klatsch mit!" Then: "Hmm. Hat da etwas geholpert?"
  - TR: "Ben söylerim, sen yankım ol. El çırp!" Then: "Hmm. Bir yerde tökezledim mi?" [CHECK]
- **What she says or hears:** she echoes each call aloud in the beat, then hears round 3.
- **Report:** number cards of round 3 appear. She clicks the card that broke the rhythm, then picks
  what it should be from 11, 12, 13. **Correct:** 13 broke it; it should be 12.
- **Hints:**
  1. DE: "Klatsch die Schritte noch einmal: immer drei weiter." TR: "Adımları yine alkışla: hep üç ileri."
  2. Jumps of three appear on a number line.
  3. DE: "Von neun drei weiter: zehn, elf..." (KI-tty counts with her, stops before the answer).
- **Without speaking:** she taps the beat with the Space key, reads the calls silently and clicks.

### W2. Clap the word

- **Level:** Warm-up. **Subject:** language (syllables). **Languages:** DE and TR side by side.
- **Situation:** Four word pairs as picture cards, each read in its own voice: Schmetterling /
  {tr:kelebek}, Erdbeere / {tr:çilek}, Eichhörnchen / {tr:sincap}, Tomate / {tr:domates}.
- **KI-tty's line:**
  - DE: "Klatsch jedes Wort in Stücken. Wie oft klatschst du?"
  - TR: "Her kelimeyi parça parça alkışla. Kaç kere alkışladın?"
- **What she says:** each word aloud, clapping once per syllable.
- **Report:** she drags a clap-count tile (1 to 4) under each card, then clicks the two pairs where
  both languages need the same number of claps. **Correct:** Schmet-ter-ling 3, ke-le-bek 3;
  Erd-bee-re 3, çi-lek 2; Eich-hörn-chen 3, sin-cap 2; To-ma-te 3, do-ma-tes 3. Same-count pairs:
  Schmetterling and kelebek, Tomate and domates.
- **Hints:**
  1. DE: "Leg die Hand unter das Kinn. Jedes Mal, wenn es nach unten geht, ist ein Stück." TR: "Elini çenenin altına koy. Çenen her indiğinde bir hece." [CHECK]
  2. KI-tty claps the first word slowly with her.
  3. The word card splits into coloured pieces as KI-tty claps.
- **Without speaking:** she listens to each word, taps Space per syllable and drags the tiles.

### W3. What am I?

- **Level:** Warm-up. **Subject:** science (water, ice and vapour, revisited). **Languages:** DE or TR.
- **Situation:** KI-tty reads two riddles with three clues each, like a radio quiz (no points).
- **KI-tty's line:**
  - Riddle 1, DE: "Ich bin hart und kalt. In der Sonne werde ich kleiner. Am Ende bin ich eine Pfütze. Was bin ich?"
  - Riddle 1, TR: "Sertim ve soğuğum. Güneşte küçülürüm. Sonunda su birikintisi olurum. Ben neyim?" [CHECK]
  - Riddle 2, DE: "Man sieht mich nicht. Ich bin in der Luft. Am kalten Glas werde ich zu Tropfen. Was bin ich?"
  - Riddle 2, TR: "Beni göremezsin. Havadayım. Soğuk bardakta damla olurum. Ben neyim?" [CHECK]
- **What she says:** her guess aloud after each clue (guessing early is part of the fun).
- **Report:** picture choice. Riddle 1: ice cube **(correct)**, stone, wooden block. Riddle 2: water
  vapour (Wasserdampf / su buharı) **(correct)**, smoke, wind.
- **Hints:**
  1. KI-tty replays the clues one by one.
  2. DE: "Denk an das Fenster im Winter." TR: "Kışın pencereyi düşün."
- **Without speaking:** she reads the clues and chooses.

### W4. Double ping-pong

- **Level:** Warm-up. **Subject:** math (doubles). **Languages:** DE or TR.
- **Situation:** A ping-pong table. KI-tty "serves" a number, she "returns" its double aloud, then
  clicks the ball to hear KI-tty's return. Numbers: 7, 15, 25, 40, 75 (bigger numbers shown as
  bundles and coins, never more than 20 objects).
- **KI-tty's line:**
  - DE: "Ping! Ich sage eine Zahl. Pong! Du sagst das Doppelte."
  - TR: "Ping! Ben bir sayı söylerim. Pong! Sen iki katını söylersin."
- **What she says:** the double, aloud; she may whisper or sing it (P8).
- **Report:** self-check by listening. After KI-tty's return she presses "Gleich" / "Aynı" or "Anders"
  / "Farklı". "Anders" shows the double with bundles. Nothing is counted. **Correct:** 14, 30, 50, 80, 150.
- **Hints:**
  1. DE: "Zerleg die Zahl: 75 ist 70 und 5." TR: "Sayıyı ayır: yetmiş beş, yetmiş ve beş." 
  2. The bundles of the number appear twice, side by side.
- **Without speaking:** she types the double into a box before clicking the ball.

### W5. The corner tongue twister

- **Level:** Warm-up. **Subject:** language (Turkish sounds and reading). **Languages:** TR, with German
  instructions available.
- **Situation:** KI-tty shows a well-known Turkish tongue twister, written large: "Şu köşe yaz köşesi,
  şu köşe kış köşesi, ortada su şişesi." A picture shows a room with a summer corner, a winter corner
  and a water bottle in the middle. Audio: parent-recorded if possible (see 3.4).
- **KI-tty's line:**
  - TR: "Bu bir tekerleme. Önce yavaş söyle. Sonra fısıltıyla. Sonra şarkı gibi!"
  - DE: "Das ist ein türkischer Zungenbrecher. Sag ihn langsam, dann flüsternd, dann singend!"
- **What she says:** the line three ways (P8).
- **Report:** she clicks every word that has the "ş" sound. **Correct:** Şu, köşe, köşesi, şu, köşe,
  kış, köşesi, şişesi. The trap is "su" (water), which has "s"; KI-tty then shows "su" and "şu" side by
  side: one letter, a different word.
- **Hints:**
  1. TR: "Şşş diye ses çıkaran harfi ara." DE: "Such den Laut wie sch in Schule. Auf Türkisch schreibt man ihn ş." [CHECK]
  2. Yelda (or the parent recording) reads the line word by word.
- **Without speaking:** she listens and clicks.

### W6. Sound memory: which sounds are water?

- **Level:** Warm-up. **Subject:** science (forms of water). **Languages:** DE and TR.
- **Situation:** Five sound buttons with real sounds (free-licensed recordings, or recorded at home):
  rain on a window, ice cubes clinking in a glass, a dripping tap, a bicycle bell, a cat purring.
- **KI-tty's line:**
  - DE: "Hör gut hin. Sag, was du hörst. Auf Deutsch und auf Türkisch!"
  - TR: "İyi dinle. Ne duyduğunu söyle. Almanca ve Türkçe!"
- **What she says:** the name of each sound in both languages (Regen / yağmur, Eiswürfel / buz,
  Wasserhahn / musluk, Veloglocke / bisiklet zili, Schnurren / mırlama [CHECK]).
- **Report:** she matches each sound to its picture, then selects all sounds that have water in
  them. **Correct:** rain, ice cubes, dripping tap. The thinking point is the ice: "Eis ist auch
  Wasser" / "Buz da su".
- **Hints:**
  1. Replay any sound.
  2. DE: "Was wird Eis, wenn es warm wird?" TR: "Buz ısınınca ne olur?"
- **Without speaking:** she matches and selects without naming.

---

### C1. The turned egg box

- **Level:** Climb. **Subject:** math (why times can be swapped). **Languages:** DE or TR.
- **Situation:** KI-tty holds an egg box with 3 rows of 4 eggs. She turns it and now sees 4 rows of 3.
  She scratches her head: maybe turning made more eggs?
- **KI-tty's line:**
  - DE: "Ich habe die Schachtel gedreht. Jetzt ist es 4 mal 3. Sind das mehr Eier? Erklär es mir, wie einer Freundin."
  - TR: "Kutuyu çevirdim. Şimdi 4 kere 3 oldu. Yumurta çoğaldı mı? Bana bir arkadaşına anlatır gibi anlat." [CHECK]
- **What she says:** her explanation aloud (optionally recorded and replayed, option B).
- **Report:** after "Ich habe es erklärt", the closest explanation:
  - (A) Es sind dieselben Eier. Ich sehe sie nur von der anderen Seite: 3 Reihen mit 4 oder 4 Reihen mit 3. **(correct)**
  - (B) Mal-Rechnen kann man immer tauschen. Das ist eine Regel. (KI-tty: "Stimmt. Aber warum gilt die Regel? Zeig es mir mit der Schachtel.")
  - (C) Beides gibt 12, weil 12 gerade ist.
  Then KI-tty's version and the self-check: "Hast du die Reihen gezeigt? Hast du gesagt, dass kein Ei dazukommt?"
- **Hints:**
  1. DE: "Zähl die Reihen. Dann die Eier in einer Reihe." TR: "Önce sıraları say. Sonra bir sıradaki yumurtaları."
  2. DE: "Dreh die Schachtel zurück. Ist ein Ei verschwunden?" TR: "Kutuyu geri çevir. Bir yumurta kayboldu mu?"
  3. KI-tty starts the sentence: "Es sind dieselben Eier, nur..." / "Aynı yumurtalar, sadece..."
- **Without speaking:** she builds the explanation from sentence pieces.
- **Say it at home:** with a real egg box or muffin tin, explain to a parent why 2 times 6 is the same
  as 6 times 2. DE: "Erklär Mama oder Papa mit einer echten Eierschachtel, warum 2 mal 6 gleich 6 mal 2
  ist." TR: "Annene ya da babana gerçek bir yumurta kutusuyla, iki kere altının neden altı kere ikiye
  eşit olduğunu anlat." [CHECK]

### C2. Radio the pit before you add

- **Level:** Climb. **Subject:** math (adding two two-digit numbers, strategies, estimation).
  **Languages:** DE or TR.
- **Situation:** "Im Zug sitzen 68 Leute. Am Bahnhof steigen 57 ein. Wie viele sind jetzt im Zug?"
  The Boxenfunk card (Part 5) is on screen: Ziel, Plan, Check.
- **KI-tty's line:**
  - DE: "Bevor du rechnest: Funk an die Box! Was ist gefragt? Was ist dein Plan?"
  - TR: "Hesaplamadan önce pite telsizle haber ver! Ne soruluyor? Planın ne?" [CHECK]
- **What she says:** the three calls aloud, then her calculation step by step.
- **Report:** she types the answer, then picks the plan she used. **Correct:** 125. All three plans
  are accepted:
  - (a) Zehner zuerst: 60 plus 50 gibt 110; 8 plus 7 gibt 15; zusammen 125.
  - (b) Auffüllen: 68 plus 2 gibt 70; 70 plus 55 gibt 125.
  - (c) Fast 60: 68 plus 60 gibt 128; 3 zurück gibt 125.
  Then "Gibt es einen anderen Weg?" / "Başka bir yolu var mı?": she picks a second plan and sees it
  gives the same result. Estimation check: "Ungefähr 70 plus 60 ist 130. Ist 125 vernünftig?"
- **Hints:**
  1. DE: "Runde zuerst: ungefähr 70 plus 60." TR: "Önce yuvarla: aşağı yukarı yetmiş artı altmış."
  2. DE: "Zerleg die 57 in 2 und 55." TR: "Elli yediyi iki ve elli beşe ayır."
  3. Tens and ones appear as bundles in two colours.
- **Without speaking:** she drags one plan card into the "Plan" slot before typing the answer.
- **Say it at home:** a parent names two numbers at dinner; she adds them two different ways, out
  loud, and the parent says which way they would have used.

### C3. Say it twice, find the parked verb

- **Level:** Climb. **Subject:** language (word order). **Languages:** DE and TR.
- **Situation:** Two sentence pairs on word cards, each read in its own voice:
  1. "Ich esse einen Apfel." / "Bir elma yiyorum."
  2. "Ich esse einen Apfel, weil ich Hunger habe." / "Acıktığım için bir elma yiyorum." [CHECK]
- **KI-tty's line:**
  - DE: "Sag beide Sätze laut. Hör gut hin: Wo parkiert das Tu-Wort?"
  - TR: "İki cümleyi de yüksek sesle söyle. İyi dinle: Hareket kelimesi nereye park ediyor?"
- **What she says:** each sentence aloud in German, then Turkish.
- **Report:** she clicks the verb card in each sentence, then chooses what she found:
  - (A) Im Türkischen parkiert es am Ende. Im Deutschen nach {de:weil} auch. **(correct)** / Türkçede sona park ediyor. Almancada {de:weil}'den sonra da. [CHECK]
  - (B) Im Deutschen parkiert es immer am Ende.
  - (C) Das Tu-Wort steht immer am Anfang.
  **Correct clicks:** esse (second place), yiyorum (end), habe (end of the weil part), yiyorum (end).
- **Hints:**
  1. DE: "Welches Wort sagt, was jemand tut?" TR: "Hangi kelime ne yapıldığını söylüyor?"
  2. DE: "Zähl: Das wievielte Wort ist es?" TR: "Say bakalım: kaçıncı kelime?"
  3. DE: "Hör nur auf das letzte Wort." TR: "Sadece son kelimeyi dinle."
- **Without speaking:** she reads silently and clicks.
- **Say it at home:** at dinner she says a "weil" sentence in German and the same idea in Turkish;
  the family guesses where the verb parked. DE: "Sag beim Essen einen weil-Satz auf Deutsch und auf
  Türkisch." TR: "Yemekte {de:weil} ile bir cümle kur, sonra aynısını Türkçe söyle." [CHECK]

### C4. The chameleon chant

- **Level:** Climb. **Subject:** language (Turkish vowel harmony, plurals). **Languages:** TR, with
  German instructions available.
- **Situation:** A call-and-response chant with a beat. KI-tty calls one, she calls many: kedi,
  kediler; kuş, kuşlar; ev, evler; top, toplar. Then KI-tty takes both parts herself: "göz, gözlar!"
  The chant replays in one go and the cards stay on screen.
- **KI-tty's line:**
  - TR: "Ben bir tane söylerim, sen çoğunu söylersin. Ritimle!" [CHECK]
  - DE: "Ich rufe eins, du rufst viele. Im Takt!"
- **What she says:** the plural forms aloud, in the beat.
- **Report:** she clicks the pair that broke the music, picks the right form and the reason.
  **Correct:** göz, gözlar; right form gözler; reason (A) "Der letzte Selbstlaut ist {tr:ö}. Darum passt
  {tr:ler}." / "Son sesli harf ö. O yüzden -ler uyar." [CHECK: Selbstlaut or Vokal, sesli harf or ünlü,
  as in A1.2] Distractor (B) "Augen sind klein, darum {tr:ler}."
- **Hints:**
  1. TR: "Yavaşça söyle: göz. En son hangi ses geliyor?" DE: "Sag es langsam: {tr:göz}. Welcher Laut kommt zuletzt?"
  2. The vowels light up in their two colour families (as in A1.2).
  3. TR: "Annenle babanın söylediği gibi hangisi?" DE: "Wie sagen es Anne und Baba?"
- **Without speaking:** she taps the beat with Space and reads the chant silently.
- **Say it at home:** the chameleon chant with a parent: the parent calls a word, she calls the
  plural; then they swap, and the parent slips in one wrong tail on purpose for her to catch.

### C5. Radio KI-tty: why does the glass sweat?

- **Level:** Climb. **Subject:** science (condensation). **Languages:** DE or TR.
- **Situation:** A little radio studio. KI-tty is the producer, she is the presenter. Before going on
  air, she prepares cue cards.
- **KI-tty's line:**
  - DE: "Willkommen bei Radio KI-tty! Heute erklärst du: Warum schwitzt das kalte Glas?"
  - TR: "KI-tty Radyosu'na hoş geldin! Bugün sen anlatıyorsun: Soğuk bardak neden terler?" [CHECK]
- **Cue cards:**
  1. In der Luft ist unsichtbares Wasser. / Havada görünmeyen su var.
  2. Das Glas ist kalt. Die Luft direkt am Glas wird auch kalt. / Bardak soğuk. Bardağa değen hava da soğuyor.
  3. Das unsichtbare Wasser wird zu Tropfen. / Görünmeyen su damlaya dönüşüyor.
  4. Distractor: Das Wasser kommt durch das Glas nach aussen. / Su bardağın içinden dışarı sızıyor. [CHECK]
- **What she says:** her show, aloud, using the cards (optionally recorded, option B).
- **Report:** she orders the cards and drops the wrong one into "Nicht in die Sendung" / "Yayına
  girmiyor". **Correct:** card 4 left out; cards 1 and 2 first in either order, card 3 last. Then KI-tty
  reads her own three-sentence version and the self-check: "Hast du gesagt, woher die Tropfen kommen?"
- **Hints:**
  1. DE: "Ein leeres kaltes Glas schwitzt auch. Woher kommt dann das Wasser?" TR: "Boş ve soğuk bir bardak da terler. O zaman su nereden geliyor?"
  2. DE: "Wenn Sirup im Glas ist: Sind die Tropfen aussen dann süss?" TR: "Bardakta şurup olsa, dıştaki damlalar tatlı olur mu?"
  3. DE: "Denk an den Badezimmerspiegel nach dem Duschen." TR: "Duştan sonra banyo aynasını düşün."
- **Without speaking:** she orders the cards and presses "Sendung abspielen" / "Yayını dinle":
  KI-tty reads her order aloud.
- **Say it at home:** present the radio show at dinner with a cold glass from the fridge as evidence.

### C6. The story with one crazy sentence

- **Level:** Climb. **Subject:** language (listening comprehension, retelling) and science (warmth).
  **Languages:** DE or TR; the two stories are written separately, not translated.
- **Situation:** KI-tty reads a five-sentence story. The text is hidden; she can replay sentence by
  sentence.
  - DE: "Lena geht im Januar Schlitten fahren. Sie zieht Mütze, Schal und Handschuhe an. Draussen
    schneit es stark. Nach einer Weile frieren ihre Hände. Darum zieht sie die Handschuhe aus."
  - TR: "Elif ocak ayında kızak kaymaya gidiyor. Beresini, atkısını ve eldivenlerini takıyor. Dışarıda
    kar yağıyor. Bir süre sonra elleri üşüyor. Bu yüzden eldivenlerini çıkarıyor." [CHECK]
- **KI-tty's line:**
  - DE: "Hör gut zu. In meiner Geschichte ist ein Satz verrückt. Welcher?"
  - TR: "İyi dinle. Hikâyemde bir cümle çok tuhaf. Hangisi?"
- **What she says:** first the sentence she thinks is crazy, then the whole story retold with a
  better ending (P10).
- **Report:** five sentence cards appear; she clicks the odd one, then picks the fix. **Correct:**
  sentence 5. Fix (A) "Sie zieht trockene Handschuhe an. Handschuhe halten die Wärme der Hände drin."
  **(correct)** / "Kuru eldivenlerini takıyor. Eldiven, ellerin sıcaklığını içeride tutar." [CHECK]
  Distractor (B) "Handschuhe machen kalt, also ist es richtig so." (the misconception from S1.2,
  the woolly sock).
- **Hints:**
  1. Replay sentence by sentence.
  2. DE: "Was machst du, wenn deine Hände frieren?" TR: "Ellerin üşüyünce sen ne yaparsın?"
  3. DE: "Macht ein Handschuh warm, oder hält er warm?" TR: "Eldiven ısıtır mı, yoksa sıcak mı tutar?"
- **Without speaking:** she reads the text instead of listening, and retells by ordering picture cards.
- **Say it at home:** at bedtime a parent reads a page from any book and changes one thing on
  purpose; she catches it and says what it should be.

### C7. Halb drei or üç buçuk?

- **Level:** Climb. **Subject:** math (time) and language. **Languages:** DE and TR.
- **Situation:** Two clocks side by side. KI-tty is wrong on purpose.
- **KI-tty's line:**
  - DE: "Auf Deutsch sagt man halb drei. Auf Türkisch {tr:üç buçuk}. Das ist dieselbe Uhrzeit, stimmt doch, oder?"
  - TR: "Almancada {de:halb drei} denir. Türkçede üç buçuk. Aynı saat, değil mi?"
- **What she says:** each time aloud in its language while she sets the hands; then the same time
  said in the other language.
- **Report:** she sets the left clock to "halb drei" and the right clock to "üç buçuk", decides same
  or different, and picks why. **Correct:** 2:30 and 3:30; different, one hour apart. Why:
  - (A) Halb drei heisst: halb auf dem Weg zu drei. {tr:Üç buçuk} heisst: drei und noch eine halbe Stunde. **(correct)** / {de:Halb drei}, üçe yarım saat kala demek. Üç buçuk, üçü yarım saat geçe demek. [CHECK]
  - (B) Türkische Uhren gehen anders.
  - (C) Beides hat halb, also ist es gleich.
- **Hints:**
  1. DE: "Sag halb drei ganz langsam. Halb auf dem Weg wohin?" TR: "{de:Halb drei}'yi yavaşça söyle." [CHECK]
  2. TR: "Üç buçuk: üç ve yarım." DE: "{tr:Üç buçuk}: drei und eine halbe."
  3. DE: "Schau, wo der kurze Zeiger steht." TR: "Kısa ibre nerede, bak."
- **Without speaking:** she reads both times silently and sets the hands.
- **Say it at home:** this week, whenever someone asks the time, she says it in both languages;
  she listens for anyone in the family who mixes "halb" and "buçuk" up.

### C8. Expert at dinner: the long evening shadow

- **Level:** Climb. **Subject:** science (light and shadows). **Languages:** DE or TR; the parent card
  in the parent's language.
- **Situation (in the app, before dinner):** a toy figure, a torch and a wall. She moves the torch
  from high to low and watches the shadow.
- **KI-tty's line:**
  - DE: "Heute Abend bist du die Expertin. Jemand fragt dich: Warum ist mein Schatten am Abend so lang?"
  - TR: "Bu akşam uzman sensin. Biri sana soracak: Akşamları gölgem neden bu kadar uzun?" [CHECK]
- **What she says:** at dinner, she explains it to the family.
- **Report (in the app):** she picks the picture that shows why. **Correct:** low sun, long shadow;
  high sun, short shadow. Distractors: "the shadow is tired in the evening" (playful), "the shadow
  grows because I grew today".
- **Parent card (Tischgespräch / Sofra sohbeti):**
  - Three questions: (1) "Was hast du heute mit KI-tty herausgefunden?" (recall) (2) "Und am
    Mittag, wie ist der Schatten dann?" (open) (3) "Wo hast du schon einmal einen riesigen Schatten
    gesehen?" (link to her life)
  - Three rules: wait at least a few breaths before helping; repeat what she said in your words and
    add one thing; never correct directly, ask "Wollen wir es mit der Taschenlampe ausprobieren?"
  - Afterwards, the parent may tap what came up (sun low or high, the torch test, a real example).
    These are notes, not marks, and are shown only in the parent corner.
- **Hints (in the app):**
  1. DE: "Halte die Lampe ganz tief. Dann ganz hoch." TR: "Feneri iyice alçak tut. Sonra iyice yüksek."
  2. DE: "Wo steht die Sonne am Abend?" TR: "Akşamları güneş nerede?"
- **Without speaking:** she shows it at the table with a torch and a toy instead of explaining in words.
- **Say it at home:** the dinner itself; plus, on a sunny evening, look at both shadows together.

---

### ST1. Why is 0,5 more than 0,25?

- **Level:** Steep. **Subject:** math (decimal places, linked to money and parts of a whole).
  **Languages:** DE or TR.
- **Note:** decimals are beyond most 8-year-olds and are only for a child who already handles
  Franken and Rappen and halves and quarters with ease. She sees "0.50" on price tags and "0,5 l" on
  bottles, so the notation is not new to her eyes. [CHECK with the teacher whether her class writes
  the decimal sign as a comma or a point; Swiss price tags use a point.]
- **Situation:** Two bottles on KI-tty's table, labelled 0,5 l and 0,25 l. KI-tty is wrong on purpose.
- **KI-tty's line:**
  - DE: "25 ist grösser als 5. Also ist 0,25 mehr als 0,5. Stimmt doch, oder?"
  - TR: "Yirmi beş, beşten büyük. O zaman sıfır virgül yirmi beş, sıfır virgül beşten fazla. Değil mi?" (`say`
    fields read the numbers in words) [CHECK]
- **What she says:** she explains to KI-tty why it is the other way round (optionally recorded).
- **Report:** after "Ich habe es erklärt", she picks the picture that matches her explanation:
  - (P1) a hundred-square with 50 squares coloured next to one with 25 coloured **(correct)**
  - (P2) a 50-Rappen coin next to 25 Rappen in coins (20 and 5) **(correct)**
  - (P3) 5 blocks next to 25 blocks (the misconception: reading the digits after the comma as a
    whole number). KI-tty then tests it: "Hmm. Dann wäre die 0,5-Liter-Flasche die kleine. Schau mal
    die Flaschen an."
  Then a transfer item: "Was ist mehr: 0,7 oder 0,65?" **Correct:** 0,7. Self-check: "Hast du gesagt,
  was die erste Stelle nach dem Komma zählt? Hast du ein Beispiel genannt?"
- **Hints:**
  1. DE: "Schreib 0,5 als 0,50. Was siehst du jetzt?" TR: "Sıfır virgül beşi, sıfır virgül elli diye yaz. Şimdi ne görüyorsun?"
  2. DE: "Denk an Franken: 0.50 Franken und 0.25 Franken." TR: "Frangı düşün: elli rappen ve yirmi beş rappen." [CHECK]
  3. DE: "Die erste Stelle nach dem Komma zählt Zehntel: grosse Stücke." TR: "Virgülden sonraki ilk basamak onda birleri sayar: büyük parçalar." [CHECK]
- **Without speaking:** she builds the explanation from sentence pieces, then picks the picture.
- **Say it at home:** in a shop, she finds two prices or labels with a different number of digits
  after the point and explains to a parent which one is more.

### ST2. Where is the strong part?

- **Level:** Steep. **Subject:** language (word stress in German and Turkish). **Languages:** DE and TR.
- **Needs:** parent-recorded audio (3.4), because each word is heard twice: once with natural
  stress, once with the stress moved.
- **Situation:** Word cards: Katze, Apfel, Schmetterling, Banane / {tr:kedi}, {tr:elma}, {tr:kelebek}.
  Then a Turkish word that grows wagons: {tr:kedi}, {tr:kediler}, {tr:kedilerde}.
- **KI-tty's line:**
  - DE: "Hör dir beide an. Sag beide laut. Welches klingt richtig? Wo ist der starke Teil?"
  - TR: "İkisini de dinle. İkisini de yüksek sesle söyle. Hangisi doğru geliyor? Güçlü hece nerede?" [CHECK]
- **What she says:** each word both ways, exaggerated, as if calling across a playground.
- **Report:** she drags a "loud dot" onto the stressed syllable of each word, then picks what she found.
  **Correct dots** [CHECK all stress positions with a native speaker]: KAT-ze, AP-fel, SCHMET-ter-ling,
  Ba-NA-ne; ke-Dİ, el-MA, ke-le-BEK; ke-Dİ, ke-di-LER, ke-di-ler-DE. Finding:
  - (A) Deutsche Wörter sind oft vorne stark, türkische oft hinten. Im Türkischen wandert der starke Teil mit dem letzten Wagen mit. **(correct)**
  - (B) Lange Wörter sind immer hinten stark.
  - (C) Beide Sprachen machen es gleich.
  KI-tty adds: "Banane ist eine Reisende aus einer anderen Sprache. Sie hat ihren eigenen Rhythmus
  mitgebracht." (link to L6)
- **Hints:**
  1. DE: "Ruf das Wort, als wäre ich am anderen Ende vom Pausenplatz." TR: "Kelimeyi, ben bahçenin öbür ucundaymışım gibi seslen." [CHECK]
  2. DE: "Klopf beim starken Teil auf den Tisch." TR: "Güçlü hecede masaya vur."
  3. DE: "Sag es andersherum: kat-ZE. Klingt das komisch?" TR: "Bir de tersini dene: KE-di. Tuhaf mı geliyor?"
- **Without speaking:** she only listens to both versions, picks, and places the dot.
- **Say it at home:** a family game: say each other's names with the stress in the wrong place.
  Bonus: find a Turkish word where the strong part is not at the end (many place names, for example
  Ankara [CHECK]).

### ST3. The heavy apple that floats

- **Level:** Steep. **Subject:** science (float or sink: heavy for its size). **Languages:** DE or TR.
- **Situation:** On screen, a scale shows the apple is much heavier than a 5-Rappen coin. In the water
  tank, the apple floats and the coin sinks. KI-tty is genuinely confused.
- **KI-tty's line:**
  - DE: "Der Apfel ist viel schwerer als die Münze. Trotzdem schwimmt er. Ich verstehe das nicht. Erklär es mir!"
  - TR: "Elma bozuk paradan çok daha ağır. Yine de yüzüyor. Hiç anlamadım. Bana anlat!" [CHECK]
- **What she says:** her explanation, aloud (optionally recorded).
- **Report:** closest explanation, then two new predictions.
  - (A) Es kommt darauf an, wie schwer etwas für seine Grösse ist. Der Apfel ist gross und für seine Grösse leicht. Die Münze ist klein und für ihre Grösse schwer. **(correct)**
  - (B) Schwere Dinge schwimmen, leichte sinken.
  - (C) Runde Dinge schwimmen.
  New cases: a big wooden block, a tiny glass marble. **Correct:** block floats, marble sinks.
  Self-check: "Hast du so etwas wie *für seine Grösse* gesagt?"
- **Hints:**
  1. DE: "Stell dir einen Apfel aus Metall vor, genau gleich gross. Was macht er?" TR: "Aynı büyüklükte, metalden bir elma düşün. Ne olur?"
  2. DE: "Und ein Stück Apfel, so klein wie die Münze?" TR: "Peki bozuk para kadar küçük bir elma parçası?"
  3. DE: "Vergleiche zwei Dinge, die gleich gross sind." TR: "Aynı büyüklükte iki şeyi karşılaştır."
- **Without speaking:** sentence builder, then the predictions.
- **Say it at home:** at the sink, with a parent: a small piece of apple and the coin, about the same
  size. Say aloud what will happen, then try it (house safety rules apply).

### ST4. The fence post trap

- **Level:** Steep. **Subject:** math (problem solving, the "posts and gaps" trap). **Languages:** DE or TR.
- **Situation:** "Ein Gartenzaun ist 10 Meter lang. Alle 2 Meter steht ein Pfosten, auch ganz am
  Anfang und ganz am Ende. Wie viele Pfosten braucht es?" / "Bir bahçe çiti 10 metre uzunluğunda. Her 2
  metrede bir direk var; en başta ve en sonda da. Kaç direk gerekir?" [CHECK]
  KI-tty models fast thinking first: "10 durch 2 ist 5. Fünf Pfosten! Fertig." Then she stops: "Hmm.
  Ich habe nicht an die Box gefunkt."
- **KI-tty's line:**
  - DE: "Hilf mir. Funk an die Box: Was ist gefragt? Wie ist dein Plan? Stimmt das?"
  - TR: "Bana yardım et. Pite telsizle haber ver: Ne soruluyor? Planın ne? Doğru mu?" [CHECK]
- **What she says:** the Boxenfunk calls aloud, including a "Gang runter" (try a smaller fence).
- **Report:** she types the number, then picks the check that convinced her. **Correct:** 6. Accepted
  checks: (A) "Ich habe einen kleinen Zaun gedacht: 2 Meter, 2 Pfosten." (B) "Ich habe gezeichnet und
  gezählt." (C) "10 durch 2 gibt 5 Lücken, und es gibt einen Pfosten mehr als Lücken." Distractor:
  "5, weil 10 durch 2 gleich 5 ist." If she types 5, KI-tty draws the fence and they count together.
- **Hints:**
  1. DE: "Gang runter: Probier einen Zaun mit nur 2 Metern." TR: "Vites küçült: sadece 2 metrelik bir çit dene." [CHECK]
  2. DE: "Zeichne Striche für die Pfosten und Bögen für die Meter." TR: "Direkler için çizgi, metreler için kavis çiz."
  3. DE: "Zähl Lücken und Pfosten getrennt." TR: "Boşlukları ve direkleri ayrı ayrı say."
- **Without speaking:** she clicks the three Boxenfunk calls on the card and drags posts onto the fence.
- **Say it at home:** hold up one hand: 5 fingers, how many gaps? Then find a real fence or a row of
  trees and explain the trap to a parent.

### ST5. Unpack the long Turkish word

- **Level:** Steep. **Subject:** language (Turkish suffix chains, reading). **Languages:** TR and DE.
- **Situation:** A long Turkish word as one train: "evlerimizde". KI-tty hands her the "wagon cutter".
  Then two more: "kedilerimizle", "arkadaşlarımdan". Finally the reverse direction.
- **KI-tty's line:**
  - TR: "Bu uzun kelimeyi vagon vagon ayır. Her vagonu yüksek sesle söyle."
  - DE: "Zerleg das lange Wort in Wagen. Sag jeden Wagen laut. Dann sag alles auf Deutsch."
- **What she says:** each wagon aloud, then the whole meaning in German.
- **Report:** she cuts the word into wagons and picks the German meaning. **Correct:**
  ev-ler-imiz-de, "in unseren Häusern" (distractors: "in unserem Haus", "unsere Häuser");
  kedi-ler-imiz-le, "mit unseren Katzen"; arkadaş-lar-ım-dan, "von meinen Freundinnen oder Freunden".
  Reverse: she hears "mit meinen Katzen" and builds the Turkish from wagon cards. **Correct:**
  kedilerimle. Finding: "Im Türkischen kommt alles hinten ans Wort. Im Deutschen stehen viele kleine
  Wörter davor." (links L3)
- **Hints:**
  1. DE: "Find zuerst die Lokomotive: das Wort ohne Wagen." TR: "Önce lokomotifi bul: vagonsuz kelimeyi."
  2. DE: "Welcher Wagen sagt viele? Welcher sagt unser?" TR: "Hangi vagon çok demek? Hangisi bizim demek?"
  3. DE: "Der letzte Wagen sagt, wo oder mit wem." TR: "Son vagon nerede ya da kiminle olduğunu söyler."
- **Without speaking:** she cuts and chooses silently.
- **Say it at home:** find a long word on a Turkish package, sign or in a children's book, read it
  aloud with a parent, and unpack it wagon by wagon.

### ST6. Call-in: Radio KI-tty got it wrong

- **Level:** Steep. **Subject:** science (what plants need). **Languages:** DE or TR.
- **Situation:** KI-tty presents her own radio show, four sentences, one clip each:
  - DE: (1) "Pflanzen brauchen Licht." (2) "Pflanzen brauchen Wasser." (3) "Pflanzen essen die Erde
    auf. Darum wird die Erde im Topf mit der Zeit weniger." (4) "Ohne Licht werden Pflanzen blass und
    schwach."
  - TR: (1) "Bitkilerin ışığa ihtiyacı var." (2) "Bitkilerin suya ihtiyacı var." (3) "Bitkiler toprağı
    yer. Bu yüzden saksıdaki toprak zamanla azalır." (4) "Işık olmayınca bitkiler solgun ve zayıf
    olur." [CHECK]
- **KI-tty's line (after the show):**
  - DE: "Ring, ring! Ein Anruf bei Radio KI-tty. Hast du einen Fehler in meiner Sendung gehört?" (KI-tty may use "Fehler" about herself; she never uses it about the child.)
  - TR: "Dırın dırın! KI-tty Radyosu'na bir telefon var. Yayınımda bir yanlış duydun mu?" [CHECK]
- **What she says:** her "call-in" correction, aloud.
- **Report:** she clicks the mistaken sentence and picks the correction. **Correct:** sentence 3.
  Correction (A) "Die Pflanze macht ihr Essen selbst, mit Licht, Luft und Wasser. Aus der Erde trinkt
  sie vor allem Wasser." **(correct)** / "Bitki besinini kendisi yapar: ışıkla, havayla ve suyla.
  Topraktan en çok su içer." [CHECK] Distractors: (B) "Die Pflanze isst die Erde nur nachts." (C) "Die
  Erde wird weniger, weil die Würmer sie essen."
  KI-tty closes with a true story: "Vor fast 400 Jahren hat ein Forscher einen kleinen Baum in einen
  Topf gepflanzt und die Erde gewogen. Nach fünf Jahren war der Baum viel schwerer. Die Erde wog fast
  gleich viel." (Jan Baptist van Helmont's willow experiment, 17th century.)
- **Hints:**
  1. DE: "Wenn die Pflanze Erde essen würde, wäre der Topf dann irgendwann leer?" TR: "Bitki toprak yeseydi, saksı bir gün boşalır mıydı?"
  2. DE: "Im Wald füllt niemand Erde nach. Woher bekommt ein Baum sein Essen?" TR: "Ormanda kimse toprak eklemiyor. Ağaç besinini nereden alıyor?"
  3. Replay sentence 3 alone.
- **Without speaking:** she clicks and chooses, and writes a three-word "message to the radio".
- **Say it at home:** weigh a plant pot with a parent on the kitchen scale; write the number down and
  weigh it again in a month. Before that, say aloud what she expects.

---

### SU1. A Turkish rhyme that obeys the chameleon

- **Level:** Summit. **Subject:** language (vowel harmony, rhyme, Turkish writing). **Languages:** TR,
  explained in DE or TR.
- **Situation:** A rhyme workshop. Line starters: Bahçede, Evde, Gökte, Denizde. Word tiles (bare
  nouns): kuş, bulut, kedi, gül, balık, yıldız, çiçek, kelebek. Tail tiles: -ler, -lar. She builds two
  lines whose last words rhyme. Examples that work: "Bahçede kuşlar, / gökte bulutlar." "Evde kediler,
  / bahçede güller." "Denizde balıklar, / gökte yıldızlar." [CHECK naturalness]
- **KI-tty's line:**
  - TR: "Şimdi sen şair ol! Uyaklı iki satır yap. Sonra bana neden uyduğunu anlat."
  - DE: "Jetzt bist du Dichterin! Bau zwei Zeilen, die sich reimen. Dann erklär mir, warum es klappt."
  - After a few rhymes: DE "Warum reimt sich {tr:kediler} nie auf {tr:kuşlar}?" TR "Kediler neden hiç kuşlar ile uyak yapmıyor?" [CHECK]
- **What she says:** her rhyme aloud (spoken, then sung, P8), then her explanation.
- **Report:**
  1. The engine checks each tile pair by rule: the tail must match the last vowel of the noun, and
     both line-ends must take the same tail to rhyme. **Correct:** any pair from the same family,
     for example kuşlar and bulutlar, or kediler and güller.
  2. Reason, closest explanation: (A) "Beide Wörter haben den letzten Selbstlaut aus derselben
     Familie. Darum bekommen sie dasselbe Schwänzchen, und dasselbe Schwänzchen reimt sich."
     **(correct)** (B) "Weil beide Tiere sind." (C) "Weil die Wörter gleich lang sind."
  3. The real summit: she types a noun of her own and its plural. The engine applies the rule to the
     last vowel. For words that break the rule (for example saat, saatler; kalp, kalpler [CHECK]) it
     keeps an exception list, and for any word it does not know it never judges: KI-tty says "Das
     Wort kenne ich nicht. Frag Anne oder Baba, ob es so klingt." / "Bu kelimeyi tanımıyorum. Annene ya
     da babana sor, böyle mi söyleniyor?" [CHECK]
- **Hints:**
  1. DE: "Sag die letzten Wörter laut. Klingen die Schwänzchen gleich?" TR: "Son kelimeleri yüksek sesle söyle. Kuyrukları aynı mı?"
  2. DE: "Sortier die Wörter zuerst in zwei Körbe: {tr:ler} und {tr:lar}." TR: "Önce kelimeleri iki sepete ayır: -ler ve -lar."
  3. DE: "Ein Reim braucht zwei Wörter aus demselben Korb." TR: "Uyak için aynı sepetten iki kelime lazım."
- **Without speaking:** she builds the rhyme, reads it silently and picks the reason.
- **Say it at home:** write the rhyme by hand on a card, read it aloud to someone who speaks
  Turkish, and ask them to add a third line that rhymes too.

### SU2. Odd plus odd: always?

- **Level:** Summit. **Subject:** math (even and odd, a first proof). **Languages:** DE or TR.
- **Situation:** KI-tty has tried five examples and is suspicious about huge numbers.
- **KI-tty's line:**
  - DE: "Ich habe es fünfmal probiert. Ungerade plus ungerade gibt immer gerade. Aber vielleicht gibt es eine Ausnahme, ganz weit oben bei riesigen Zahlen?"
  - TR: "Beş kere denedim. Tek artı tek hep çift çıkıyor. Ama belki çok büyük sayılarda bir istisna vardır?" [CHECK]
- **What she says:** why it must work for every pair of odd numbers, even ones nobody has tried.
- **Report:**
  1. Picture that shows why: (A) dots in pairs, each odd number has one lonely dot, the two lonely
     dots make a new pair **(correct)**; (B) a table of ten examples (KI-tty: "Zehn Beispiele sind
     viele. Aber was ist mit dem elften?"); (C) "1 plus 1 gibt 2" alone (KI-tty: "Ja! Aber woher kommen
     die beiden Einsen?").
  2. Extension: "Und ungerade plus ungerade plus ungerade?" **Correct:** odd. "Und gerade plus
     ungerade?" **Correct:** odd.
  Self-check: "Hast du gesagt, warum es auch für riesige Zahlen gilt?"
- **Hints:**
  1. DE: "Leg 7 Punkte in Paaren. Was bleibt übrig?" TR: "Yedi noktayı ikişer ikişer diz. Ne artıyor?"
  2. DE: "Was passiert mit den zwei Einzelnen?" TR: "İki yalnız noktaya ne oluyor?"
  3. DE: "Bei einer riesigen Zahl: Hat sie auch nur Paare und vielleicht einen Einzelnen?" TR: "Çok büyük bir sayıda da sadece çiftler ve belki bir tek kalan mı var?"
- **Without speaking:** she drags dots into pairs and picks the picture.
- **Say it at home:** explain it to a parent with Lego bricks or pairs of socks, then challenge the
  parent: "Was gibt ungerade plus ungerade plus ungerade?"

### SU3. One show, two mysteries: the burst bottle and the floating ice

- **Level:** Summit. **Subject:** science (water expands when it freezes; heavy for its size).
  **Languages:** DE, with one key sentence repeated in TR (P3).
- **Situation:** Radio KI-tty's special edition. Two mysteries from earlier modules on screen: the
  plastic bottle that burst in the freezer (S1.4) and the ice cube that floats (S2.6). Her job: one
  show that explains both with one idea.
- **KI-tty's line:**
  - DE: "Heute die grosse Sendung! Zwei Rätsel, eine Erklärung. Schaffst du das?"
  - TR: "Bugün büyük yayın var! İki bilmece, tek açıklama. Hazır mısın?" [CHECK]
- **Cards (six, two are distractors):**
  1. Wenn Wasser gefriert, braucht es mehr Platz.
  2. Darum ist die Flasche im Tiefkühler geplatzt.
  3. Gleich viel Wasser in mehr Platz: Eis ist für seine Grösse leichter als Wasser.
  4. Darum schwimmt Eis.
  5. Distractor: Eis schwimmt, weil Kälte leicht macht.
  6. Distractor: Eis schwimmt nur wegen der Luftblasen darin.
- **What she says:** the show in German, then the key sentence in Turkish: "Su donunca daha çok yer
  kaplar." [CHECK]
- **Report:** she builds the chain: card 1 at the top, card 2 as one branch, cards 3 then 4 as the
  other branch; cards 5 and 6 into "Nicht in die Sendung". **Correct:** 1 leads to 2, and 1 leads to
  3 leads to 4. If she keeps card 6, KI-tty: "Gute Idee! Aber auch ganz klares Eis ohne Blasen
  schwimmt. Es muss noch einen Grund geben." Self-check: "Hast du beide Rätsel mit derselben Idee
  erklärt?"
- **Hints:**
  1. DE: "Was ist mit der Flasche im Tiefkühler passiert?" TR: "Dondurucudaki şişeye ne olmuştu?"
  2. DE: "Erinnerst du dich an den Apfel und die Münze? Wie schwer für seine Grösse?" TR: "Elmayla bozuk parayı hatırlıyor musun? Büyüklüğüne göre ne kadar ağır?"
  3. DE: "Klares Eis aus dem Laden schwimmt auch." TR: "Marketten alınan berrak buz da yüzer." [CHECK]
- **Without speaking:** she builds the chain and presses "Sendung abspielen".
- **Say it at home:** with a parent, fill a plastic cup to the brim with water, mark the level and
  freeze it. Next day, look at the bulge and present the show with the evidence on the table
  (plastic only, never glass).

---

## 5. Self-talk as a thinking tool: Boxenfunk

### 5.1 The idea

The ladder is an engine. So the self-talk routine borrows from motor racing: during a race, the
driver and the race engineer talk on the team radio. The engineer asks short, calm questions; the
driver answers; they change plan when something is off. **She is both: the driver who solves, and
the engineer who asks.** The German name is "Boxenfunk" (pit radio); in Turkish "Pit telsizi" [CHECK].

Why this frame, for a clever 8-year-old (Rule of thumb):
- It is a grown-up model. Racing teams, pilots with their checklists and read-backs: experts talk to
  themselves out loud because it works, not because they are little.
- It is about questions, not cheering. "Du schaffst das!" is pleasant but empty; "Stimmt das?" does
  work.
- The engineer's voice is "you", not "I" ("Okay, was ist dein Plan?"). That is the distanced self-talk
  idea from section 1.2: it keeps her calm when a problem gets steep.
- It fits the engine words she already knows: "Gang runter" (shift down) means "try a simpler
  version"; "Rückspiegel" (mirror) means "look back and check".

### 5.2 The four calls

| Call | DE | TR [CHECK all] | What it does (Pólya's steps) |
|---|---|---|---|
| Ziel | "Was ist gefragt?" | "Ne soruluyor?" | Understand the problem; say it in her own words |
| Plan | "Wie ist mein Plan?" | "Planım ne?" | Choose a way before calculating |
| Check | "Stimmt das? Ist es vernünftig?" | "Doğru mu? Mantıklı mı?" | Look back; estimate; try the answer in the story |
| Anderer Weg | "Gibt es einen anderen Weg?" | "Başka bir yolu var mı?" | A second way to confirm, or a better way |

When stuck, the engineer offers a **downshift** ("Gang runter" / "Vites küçült" [CHECK]):
- try smaller numbers (ST4: a 2-metre fence);
- draw it or act it out;
- say the question in the other language. Rule of thumb, not a tested claim: rephrasing in her
  second language forces her to understand the question rather than skim it.

### 5.3 How the app teaches it: modelling, then fading

Based on Meichenbaum's self-instruction sequence (section 1.2):

| Stage | What happens | Where |
|---|---|---|
| 1. KI-tty models | KI-tty thinks aloud through a problem, uses the calls, makes a mistake and catches it with "Stimmt das?". Short: four lines at most. | First Climb with a Boxenfunk card (C2), and again in ST4 |
| 2. Out loud, with the card | The card is on screen; she says the calls aloud. | Climb |
| 3. Whispered | KI-tty: "Du kannst auch flüstern. Ein guter Funk ist leise." / "Fısıldayabilirsin de. İyi telsiz sessizdir." [CHECK] | Climb and Steep |
| 4. Icons only | The card shrinks to four small icons in a corner. | Steep |
| 5. Inside | No card unless she opens it. KI-tty sometimes asks afterwards: "Hast du an die Box gefunkt?" | Steep and Summit |

She moves between stages by her own choice (a toggle "Funk-Karte zeigen / verstecken"), not by an
app judgement. Going back to an earlier stage is normal on a new kind of problem, and KI-tty says so:
"Bei neuen Strecken funke ich auch laut." / "Yeni pistlerde ben de yüksek sesle konuşurum." [CHECK]

### 5.4 Where it is used, and where not

- **Not in Warm-ups.** Talking through an easy task slows her and makes the routine feel silly.
- **Climb:** the card is offered.
- **Steep:** when she opens a hint, the first hint is always "Funk an die Box?", before any content
  hint.
- **Summit:** she runs it herself; KI-tty only asks the "Anderer Weg" call at the end.
- **Across subjects:** the same four calls work in science ("Was ist gefragt? Was ist mein Plan:
  vergleichen, ausprobieren, zeichnen?") and language ("Stimmt das? Klingt es wie Anne und Baba?").

### 5.5 Making it hers

- She chooses her **call sign** (a name for her engineer voice) from a few options or types one.
- She can **record her own Boxenfunk card** in her own words if the microphone option is chosen,
  played in memory only.
- After a Summit, KI-tty asks which call helped most. The answer is only shown back to her ("Dein
  Lieblingsfunk: Stimmt das?"), never graded.

---

## 6. Risks and how to handle each

| Risk | What it looks like | How to handle it |
|---|---|---|
| **Shyness and self-consciousness** | Around 8, many children start to feel odd talking to themselves, especially if someone is in the room. She skips every "say it aloud" step. | Whisper is always welcome and KI-tty says so. Talk is framed as talking *to KI-tty* or *on the radio*, not performing. Headphones help her feel private. Never an audience by default: the dinner pattern (P9) is the only one with listeners, and it is an invitation. |
| **Noise** | A sibling, the TV, an open-plan room. She cannot hear the listening tasks or feels watched. | Headphones for all listening tasks; every listening clip replayable sentence by sentence; the text can be shown after the first listen. Speaking tasks work whispered. |
| **A child who goes silent** | She always presses "Ich denke es nur". | Fine. The app cannot detect silence and must not try. Both buttons are equal; KI-tty never comments on silence. Thinking silently and then comparing explanations still brings most of the benefit of self-explanation. If the parent notices she never talks, the dinner card is a gentler place to start than the app. |
| **Recording privacy** | A child's voice stored or sent somewhere. | Option A or B only (section 3); memory only, off by default, never sent, never required, automated test for no network. No voice diary in v1. |
| **Parent overhears and corrects** | She explains, a parent in the kitchen calls "No, that's not right!". The talk turns into a test, and she stops talking aloud. | Parent corner guidance, in plain words: listen to understand, not to correct. If an explanation is off, the app's comparison step will catch it; that is its job. At dinner: repeat what she said and add one thing, never "falsch". For **Turkish pronunciation** in particular (heritage speakers often feel judged on their family language): repeat the word naturally in your own sentence, at most once per conversation, and never ask her to say it again. |
| **Turkish speaking anxiety** | She answers everything in German, even Turkish tasks. | Turkish listening first, speaking second. Every Turkish speaking task accepts a German explanation; the Turkish part is one short sentence. Turkish chants and rhymes (C4, SU1, W5) are play, not tests. |
| **Chants turning into drill** | Chanting times tables for their own sake. | A chant appears only after the idea is understood in a story, stays short, and KI-tty always breaks it once so she has to think (P5). |
| **Synthetic voice not good enough for sound tasks** | Turkish TTS mispronounces "ş", or cannot misplace stress on purpose. | Parent-recorded build-time audio for those items (3.4), or the items wait. Every Turkish word in a sound task gets the voice test from SPEC section 11. |
| **Clicking through without talking** | She picks the "closest explanation" without having explained. | Acceptable. Reading three explanations and judging which is right is itself useful thinking. The "speak first, options after" order makes the honest route the easy one. |
| **Long audio** | Radio shows and stories are longer than KI-tty's usual short lines (tone guide C3). | One clip per sentence, each replayable; stories at most five sentences; KI-tty's own reactions stay short. |
| **KI-tty's confusion becomes predictable** | After weeks, "KI-tty is confused again" loses its pull. | Vary the frame: teach KI-tty, radio show, call-in, dinner expert, rhyme workshop. KI-tty is confused in at most one story per session, matching the "wrong on purpose" rhythm in the other proposals. |
| **Microphone prompt confusing her** | Chrome's permission prompt appears in the middle of a story. | The parent grants it once in the parent corner (section 3.3). If not granted, the app silently behaves as option A. |

---

## 7. Open questions for the parent

1. **Microphone:** option A (none) or option B (listen-back, memory only)? Option C is not proposed
   for v1. [NEEDS DECISION]
2. **Parent-recorded audio** for the stress detective (ST2) and the Turkish tongue twister (W5): yes,
   or do these items wait? It would need a short addendum to ADR-0019. [NEEDS DECISION]
3. **Decimals (ST1):** she sees them on price tags, but they are beyond the usual class level. Keep
   as a Steep, move to Summit, or wait?
4. **Grammar words** (Selbstlaut or Vokal, sesli harf or ünlü) as in the language proposal.
5. **Which family members** may appear in "say it at home" missions (SPEC open decision 5). The
   missions above use "a parent" and "someone who speaks Turkish" until this is decided.
6. **Sound effects (W6):** free-licensed recordings, or record the household's own sounds?
7. Does she like **singing**? If not, P8 drops "sing" and keeps whisper and speak.
