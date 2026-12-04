# KI-tty: The strategy toolbelt, problem-solving tools across every subject (proposal)

| | |
|---|---|
| **Status** | Proposal, for discussion. Nothing here changes SPEC.md, an ADR or another catalogue until it is approved. All child-facing lines are drafts (ADR-0015) |
| **Date** | 2026-12-04 |
| **Builds on** | [challenge-and-modality-synthesis.md](../archive/proposals/challenge-and-modality-synthesis.md) (ladder Weg, Hügel, Berg, Gipfel), [challenge-math.md](../archive/proposals/challenge-math.md) (answer formats, `COMPARE`), [modality-voice.md](../archive/proposals/modality-voice.md) (Boxenfunk), [challenge-science.md](../archive/proposals/challenge-science.md) (X1 fair test, X2 scientist's toolbox) |

## 0. Summary

The parent's new direction: "One needs to learn always the approach to solve problems. You cannot
find 13 × 14 very fast, but you can find 10 × 14, 3 × 10 and 3 × 4 fast." The approach is the
main thing she takes away, not the facts.

This proposal turns that into a **toolbelt of 13 thinking tools** that runs through math, German,
Turkish, science and everyday life. She meets each tool by using it before it has a name, names it
with KI-tty, collects it on her own toolbelt with her own example, and learns to choose between
tools before a hard problem.

| Part | Content |
|---|---|
| 1 | Why a toolbelt, and what the research says (and does not say) |
| 2 | The 13 tools: names in German and Turkish, the tool picture, the idea, when to reach for it |
| 3 | How the ladder applies to a tool |
| 4 | 54 tasks: every tool at all four levels and in at least three subjects, everyday life always included |
| 5 | How she learns to choose a tool: meet, name, transfer, KI-tty models and fades, the "which tool?" moment |
| 6 | Comparing ways without a "right" way |
| 7 | Her own toolbelt: a collection she owns, with no points or badges |
| 8 | Fitting it into the engine and the existing catalogue |
| 9 | Risks |
| 10 | Open questions and what I am unsure about |

**Task count:** 54 tasks. Weg 13, Hügel 14, Berg 14, Gipfel 13. Math 21, everyday life 14,
German and Turkish 10 (7 of them in both languages), science 9. 18 can be done away from the
screen, each with an on-screen twin.

Friends' names: this file uses **Lina and Deniz**, as in the synthesis. challenge-math.md uses Mia
and Emre; see section 10.

---

## 1. Why a toolbelt

### 1.1 The idea in one paragraph for the parent

Facts run out; tools travel. A child who knows that 13 × 14 = 182 knows one fact. A child who knows
"when it is too big, saw it into easy pieces" can do 13 × 14, 25 × 16, a German monster word, a
birthday party and a science question. The toolbelt makes those moves visible, gives them names she
can say to herself, and lets her see the same move in very different places.

### 1.2 Where the tools come from

| Source | What it gives the toolbelt |
|---|---|
| **George Pólya, *How to Solve It* (1945)** | The four phases (understand, plan, carry out, look back) and the heuristic questions: "Do you know a related problem?", "Could you solve a part of the problem?", "Could you solve a more special problem?", "Draw a figure", "Work backwards", "Can you check the result?" Boxenfunk already uses the four phases |
| **Alan Schoenfeld, *Mathematical Problem Solving* (1985)** | Knowing heuristics is not enough. What separated good solvers in his studies was **control**: choosing an approach, noticing when it is not working, and switching. Students often chased one unpromising idea to the end without checking. This is why the toolbelt has a "which tool?" moment and a check-in, not just a list of tools |
| **John Mason, Leone Burton and Kaye Stacey, *Thinking Mathematically* (1982)** | Specialising (try a small case) and generalising as the two basic moves. The "kleine Schwester" tool |
| **Arthur Engel, *Problem-Solving Strategies* (1998); Paul Zeitz, *The Art and Craft of Problem Solving*** | The olympiad tools: the invariance principle (what stays the same) and the extremal principle (look at the biggest, smallest, first, last). Introduced late and gently here |
| **Computational thinking (Jeannette Wing, 2006; the four parts commonly used in school curricula: decomposition, pattern recognition, abstraction, algorithms)** | Decomposition and pattern recognition as everyday tools, not only for programming |
| **Singapore model method (bar model)** | The most useful "draw it" form for word problems |
| **Number talks (Ruth Parker and Kathy Richardson; Sherry Parrish, *Number Talks*, 2010)** | Many mental strategies for one calculation, all shared and recorded, none declared the right one |
| **Bethany Rittle-Johnson and Jon Star (2007 onwards)** | Comparing two correct methods side by side builds flexibility; see section 6 |
| **Mary Gick and Keith Holyoak (1980, 1983); Dedre Gentner and colleagues (2003); Micheline Chi, Paul Feltovich and Robert Glaser (1981)** | People rarely transfer a method to a problem that looks different unless prompted; comparing two problems that share a structure helps them see it. Experts sort problems by deep structure, beginners by surface. See section 5.2 |
| **David Perkins and Gavriel Salomon, "Teaching for transfer" (1988)** | "Hugging" (practice close to where it will be used) and "bridging" (say out loud what the two situations share) |

### 1.3 What the evidence does not promise

Teaching a list of heuristics on its own has a mixed record; Schoenfeld and others found that
students can recite "draw a diagram" and still not use it. Three things seem to matter more than
the list: solving many real problems with the tools, choosing between tools, and looking back at
which tool worked and why. The design below spends its effort there. The tool names are handles
for her own experience, never vocabulary to be tested.

---

## 2. The 13 tools

### 2.1 The toolbelt and its three pockets

The toolbelt is KI-tty's idea: "Werkzeuggürtel" / "alet kemeri" [CHECK]. It has three pockets that
match the Boxenfunk calls, so the two ideas become one routine:

| Pocket | Boxenfunk call | Tools |
|---|---|---|
| **Verstehen** / **Anlamak** | Ziel: "Was ist gefragt?" | Zeichnen, Wechselbrille |
| **Plan** / **Plan** | Plan: "Wie ist mein Plan?" becomes "Welches Werkzeug?" / "Hangi alet?" [CHECK] | Zerlegen, Was ich schon weiss, Liste, Muster, Kleine Schwester, Raten-prüfen-verbessern, Rückwärts, Was bleibt gleich?, Ganz gross, ganz klein |
| **Prüfen** / **Kontrol** | Check: "Stimmt das? Ist es vernünftig?" | Augenmass, Kann das sein? |

The Boxenfunk downshift "Gang runter" is the Kleine Schwester tool; "Anderer Weg" is section 6.

**Name collision:** challenge-science.md X2 is "Die Werkzeugkiste der Forscherin" (rulers, scales,
tables). Proposal: the X2 kit holds **measuring instruments**, the toolbelt holds **thinking
tools**. Different words (Kiste vs Gürtel) and different pictures. See section 10.

### 2.2 The tools

Swiss spelling throughout (no sharp s). Every Turkish name needs a native check; the ones I am least
sure of are marked [CHECK].

| # | Code | German name | Turkish name | Tool on the belt | The idea in one line | Reach for it when... | KI-tty's call (DE / TR) |
|---|---|---|---|---|---|---|---|
| 1 | ZE | **Zerlegen** | **Parçala** [CHECK] | Säge / testere (saw) | Too big? Saw it into easy pieces, solve each, put them back together. | It is too big or long to do in one go: a big calculation, a long word, a big plan, a big question. | "Kann ich das in leichte Stücke teilen?" / "Bunu kolay parçalara bölebilir miyim?" |
| 2 | SW | **Was ich schon weiss** | **Bildiğimden başla** [CHECK] | Schlüsselbund / anahtarlık (bunch of keys) | A fact you know opens a door you don't. | It looks new, but it is a neighbour of something you know (9 × 6 next to 10 × 6; a new word made of known parts). | "Was weiss ich schon, das hier hilft?" / "Bildiğim hangi şey burada işe yarar?" |
| 3 | ZI | **Zeichnen** | **Çiz** | Bleistift / kurşun kalem (pencil) | Put it on paper: a sketch, bars, a line, arrows. | You cannot hold it all in your head, or you are not sure what is happening in the story. | "Kann ich es aufzeichnen?" / "Bunu çizebilir miyim?" |
| 4 | LI | **Liste machen** | **Liste yap** | Sortierkasten / bölmeli kutu [CHECK] (box with compartments) | Write the cases in order so none is missing and none is twice. | "Find all", "how many ways", or you keep losing track. | "Kann ich alles der Reihe nach aufschreiben?" / "Hepsini sırayla yazabilir miyim?" |
| 5 | MU | **Muster suchen** | **Örüntü ara** [CHECK] | Lupe / büyüteç (magnifying glass) | Look at a few cases, find what repeats or grows, and use the rule. | There is a row, a table, or a sequence, or the case you need is too far to reach by hand. | "Was wiederholt sich?" / "Ne tekrar ediyor?" |
| 6 | KS | **Kleine Schwester** | **Küçük kardeş** | Matroschka / iç içe bebekler [CHECK] (nesting dolls) | Solve a smaller version of the same problem first; it shows the way. | The numbers are too big or there are too many things; you are stuck. | "Gibt es eine kleinere Aufgabe, die gleich geht?" / "Aynı şekilde çözülen daha küçük bir soru var mı?" |
| 7 | RP | **Raten, prüfen, verbessern** | **Tahmin et, dene, düzelt** [CHECK] | Verstellschlüssel / İngiliz anahtarı [CHECK] (adjustable spanner) | Make a sensible guess, test it, adjust it, and get closer each time. | You can check an answer easily but cannot see how to find it directly. | "Ich rate, prüfe und verbessere." / "Tahmin ederim, denerim, düzeltirim." |
| 8 | RW | **Rückwärts** | **Sondan başla** [CHECK] | Wollknäuel / yün yumağı (ball of wool: wind it back up) | Start from what you know at the end and undo each step. | The end is known and the start is missing; or a Turkish word with many endings. | "Was weiss ich am Ende? Von dort zurück." / "Sonunda ne biliyorum? Oradan geriye." |
| 9 | WB | **Wechselbrille** | **Gözlük değiştir** [CHECK] | Brille / gözlük (a pair of swap glasses) | Look at it another way: as a picture, a number line, a table, a graph, or in the other language. | The way it is shown makes it hard; another picture might make it obvious. | "Wie sieht es anders aus?" / "Başka nasıl görünür?" [CHECK] |
| 10 | GL | **Was bleibt gleich?** | **Ne aynı kalıyor?** [CHECK] | Anker / çapa (anchor) | Things move, but something stays the same. Hold on to it. | Things change step by step (swapping, moving, melting, growing) and you want to know what you can rely on, or to prove something is impossible. | "Was ändert sich nicht?" / "Ne değişmiyor?" |
| 11 | EX | **Ganz gross, ganz klein** | **En büyüğü, en küçüğü** [CHECK] | Gummiband / lastik (rubber band stretched to the end) | Push the story to the extreme: zero, one, a hundred, everyone, nobody. | You need to test a claim ("always", "the more...") or find the biggest or smallest. | "Was passiert, wenn ich es ganz gross oder ganz klein mache?" / "Çok büyük ya da çok küçük yapsam ne olur?" |
| 12 | AU | **Augenmass** | **Göz kararı** | Schnurrhaare / bıyıklar (whiskers: a cat feels whether it fits before it squeezes through) | Guess roughly first, then work it out; the rough guess is your yardstick. | Before any calculation or measurement; when an exact count would take forever. | "Ungefähr wie viel? Zuerst schätzen." / "Aşağı yukarı ne kadar? Önce göz kararı." |
| 13 | VE | **Kann das sein?** | **Bu olabilir mi?** | Wasserwaage / su terazisi (spirit level: is it straight?) | Look back: does the answer fit the story and the world? | After every answer, especially from a calculator, a translation, or KI-tty. | "Passt die Antwort zur Geschichte?" / "Cevap hikâyeye uyuyor mu?" |

"Augenmass" and "göz kararı" mean the same thing (judging by eye) in both languages, which makes
them a nice pair to discover together. The whisker picture is a metaphor, used loosely; cats are
commonly said to use their whiskers to sense gaps.

**Left out on purpose:** "act it out" lives inside Zeichnen and the movement channel; "simplify the
numbers" lives inside Kleine Schwester; "another way" is section 6, not a tool.

### 2.3 Order of meeting (a suggestion)

Roughly one new tool every one or two weeks, always revisited later in other subjects.

| Block | Tools | Why in this order |
|---|---|---|
| 1 | Zerlegen, Was ich schon weiss, Zeichnen, Kann das sein? | She already does these without names; naming them is quick and builds trust in the toolbelt idea |
| 2 | Augenmass, Liste machen, Muster suchen, Kleine Schwester | The classic maths-circle tools; they combine well (list, then pattern) |
| 3 | Raten-prüfen-verbessern, Rückwärts, Wechselbrille | Need a little more planning; Rückwärts has a lovely Turkish link |
| 4 | Was bleibt gleich?, Ganz gross, ganz klein | The olympiad tools; abstract, most powerful at Berg and Gipfel |

---

## 3. How the ladder applies to a tool

The level describes the problem, as everywhere in KI-tty. For the toolbelt it also describes how
much help she gets in **choosing** the tool.

| Level | The problem | The tool |
|---|---|---|
| **Weg / yol** | One step, a tool she already owns | KI-tty hands her the tool by name: "Nimm die Säge." A warm-up for the tool, never the first meeting |
| **Hügel / tepe** | 2 or 3 steps | Either the **first meeting** (tool not named yet, the problem invites it) or two tools offered to choose from |
| **Berg / dağ** | Unfamiliar, several steps | No tool named. The "which tool?" moment (section 5.4) |
| **Gipfel / zirve** | An insight, a proof, a design | Two tools combined, or a tool turned into a reason: the small case becomes a proof, the anchor shows something is impossible |

---

## 4. The tasks

### 4.1 How to read a task

Each task: code (tool, level), title, then strategy, level, subject and channel on one line, then
the fields below. Answer format codes are those of challenge-math.md section 5: `NUM` number,
`CHOICE` pick one, `MULTI` pick all that fit, `ORDER` arrange, `SORT` drag into groups, `BUILD`
place objects under a rule, `EXPR` build a calculation, `LIST` find all, `WHY` pick a reason,
`PROOF` arrange an argument, `MYWAY` her own words (never checked), `COMPARE` see other ways. One
new code: `TIME` hour and minute fields. Typed Turkish is lower-cased with Turkish rules, as in the
synthesis.

Levels: W = Weg, H = Hügel, B = Berg, G = Gipfel.

Every away-from-screen task has an on-screen twin with the same question and answer, so the app
never needs to know which she did.

### 4.2 Overview

| Tool | Weg | Hügel | Berg | Gipfel |
|---|---|---|---|---|
| ZE Zerlegen | ZE-W eggs (Math) | ZE-H1 13 × 14 (Math); ZE-H2 party plan (Everyday) | ZE-B1 25 × 16 (Math); ZE-B2 monster words (DE, TR) | ZE-G cress question (Science) |
| SW Was ich schon weiss | SW-W 6 × 9 (Math) | SW-H Nilpferd and su aygırı (DE, TR) | SW-B fox ears (Science) | SW-G birthday weekday (Everyday) |
| ZI Zeichnen | ZI-W who is smallest (Everyday) | ZI-H marbles bar (Math) | ZI-B who chases whom (DE, TR) | ZI-G head start (Everyday) |
| AU Augenmass | AU-W zoo visitors (Math) | AU-H four Gipfeli (Everyday) | AU-B drops in a glass (Science) | AU-G words I know (DE) |
| VE Kann das sein? | VE-W KI-tty's facts (Everyday) | VE-H 6.75 tables (Math) | VE-B hot mix (Science) | VE-G even bags (Math) |
| LI Liste machen | LI-W digit sum (Math) | LI-H E, I, S (DE) | LI-B two coins (Everyday) | LI-G stairs (Math) |
| MU Muster suchen | MU-W squares (Math) | MU-H pisiler (TR) | MU-B colder uphill (Science) | MU-G fold and count (Everyday) |
| KS Kleine Schwester | KS-W rope (Everyday) | KS-H shortest sentence (DE, TR) | KS-B snapping (Math) | KS-G Wähe cuts (Math) |
| RP Raten-prüfen-verbessern | RP-W stickers (Math) | RP-H Babaanne's garden (Everyday) | RP-B mobile (Science) | RP-G swapped digits (Math) |
| RW Rückwärts | RW-W number trick (Math) | RW-H when to get up (Everyday) | RW-B peel the word (DE, TR) | RW-G water lily (Science) |
| WB Wechselbrille | WB-W closer to 50 (Math) | WB-H vierundsiebzig (DE, TR) | WB-B thirds and quarters (Math) | WB-G bath graph (Everyday) |
| GL Was bleibt gleich? | GL-W age gap (Everyday) | GL-H shift trick (Math) | GL-B frozen bottle (Science) | GL-G mats and pots (Math) |
| EX Ganz gross, ganz klein | EX-W Zopf (Everyday) | EX-H wide or tall (Science) | EX-B matchstick fence (Math) | EX-G one-beat words (DE, TR) |

---

### 4.3 ZE Zerlegen / Parçala (the saw)

#### ZE-W Eggs for Papa's bazaar stall
**Zerlegen · Weg · Math · screen**
- **Situation:** Papa bakes Zopf for the school bazaar and buys 6 boxes of 12 eggs.
- **She does:** Each box is drawn as a ten-bar and 2 loose eggs (so the screen stays under 20 objects). KI-tty hands her the saw: "Nimm die Säge." She drags a cut between the tens and the loose eggs.
- **Question:** "How many eggs altogether?"
- **Answer:** `NUM` 72 (6 × 10 + 6 × 2 = 60 + 12). Expected slip: 62 (only one box's 2 counted) gets "Count the loose eggs in every box."
- **Hints:** 1. "Is there an easy part of 12?" 2. "Six tens first. Then six twos."
- **Same tool elsewhere:** ZE-H1 (the same cut on a rectangle), ZE-B2 (the same cut on a word).

#### ZE-H1 13 × 14, the vegetable bed
**Zerlegen · Hügel · Math · screen, or squared paper**
- **Situation:** Papa plans a vegetable bed, 13 squares long and 14 squares wide, one lettuce per square.
- **She does:** A rectangle on a grid (one shape, not 182 objects). She drags one or two cut lines; each part shows its size when she types its product. Paper twin: squared paper and two coloured pencils. **First meeting** of the saw: KI-tty does not name it yet.
- **Question:** "How many lettuces fit? Cut the bed into parts you can work out in your head."
- **Answer:** `BUILD` then `NUM` 182. Any cuts are accepted if the parts add up to 182: the parent's cut 10 × 14 + 3 × 10 + 3 × 4 = 140 + 30 + 12; or 13 × 10 + 13 × 4 = 130 + 52; or four parts 100 + 40 + 30 + 12. Expected slip: 112 (10 × 10 + 3 × 4, the two side strips forgotten) gets KI-tty colouring the uncounted strips: "Who lives here?" Then `COMPARE` (section 6.3).
- **Hints:** 1. "Which numbers are easy to multiply? Ten is a friend." 2. "Cut 10 off the 13. What are the two pieces?" 3. "The big piece is 10 × 14. What is left is a thin strip, 3 wide."
- **Same tool elsewhere:** ZE-H2 (party), ZE-B1 (25 × 16). Existing: M5-C2 snapping a chocolate bar, M4-S Egyptian multiplying. This is the naming task in section 5.1.

#### ZE-H2 Deniz's birthday party
**Zerlegen · Hügel · Everyday · screen, then away**
- **Situation:** Lina helps plan Deniz's birthday party for Saturday. "Plan a party" is too big to start.
- **She does:** Drags 9 job cards into three columns (before the day, on the day, after): choose the day, write invitations, send invitations, count who is coming, buy flour and eggs, bake the cake, decorate the room, play the games, tidy up. Away: she plans the jobs for the family's next real event on a notebook page (not checked).
- **Question:** "Which jobs have to wait for another job? Put them in an order that works. Which job comes first of all?"
- **Answer:** `ORDER` checked against rules, so many orders are right: choose the day before writing invitations, writing before sending, sending before counting guests, counting guests before buying ingredients, buying before baking, games before tidying. Then `CHOICE`: choose the day.
- **Hints:** 1. "Pick one job. What do you need to know before you can do it?" 2. "Can you buy flour before you know how many friends come?" 3. "Find the job that needs nothing before it."
- **Same tool elsewhere:** ZE-G (a science question cut into small questions), ZE-H1.

#### ZE-B1 25 × 16 at the bakery
**Zerlegen · Berg · Math · screen**
- **Situation:** The bakery packs Gipfeli in trays of 25. KI-tty orders 16 trays for the school sports day. (Shown as trays, not as 400 Gipfeli.)
- **She does:** Types the answer, then shows her way on an `EXPR` tile board. No written column method.
- **Question:** "How many Gipfeli is that? Find a way without a long written calculation."
- **Answer:** `NUM` 400. `EXPR` accepted if every step is true and it ends at 400. Expected ways: 16 = 4 × 4 and 25 × 4 = 100, so 100 × 4; halving and doubling 25 × 16 = 50 × 8 = 100 × 4; 25 × 10 + 25 × 6 = 250 + 150. Then `COMPARE`.
- **Hints:** 1. "What is special about 25? How many 25s make 100?" 2. "Can you saw 16 into fours?" 3. "Four trays make 100 Gipfeli. How many groups of four trays are there?"
- **Same tool elsewhere:** ZE-H1. Halving and doubling is also GL-H (the anchor: the answer stays the same).

#### ZE-B2 Monster words
**Zerlegen · Berg · German and Turkish · screen**
- **Situation:** KI-tty finds two monster words: "Kinderzimmerfensterbank" in Lina's book, and "evlerimizdekiler" [CHECK] in Babaanne's message.
- **She does:** Clicks between letters to saw each word into parts; each correct part lights up with its meaning (Kinder, Zimmer, Fenster, Bank / ev, ler, imiz, de, ki, ler).
- **Question:** "Saw each monster into pieces. What is a Kinderzimmerfensterbank? What are 'evlerimizdekiler'?"
- **Answer:** `BUILD` cut positions: Kinder | zimmer | fenster | bank (a first cut "Kinderzimmer | fensterbank" is praised and she is asked for more). `CHOICE`: "a windowsill in the children's room" (not "a room for children", not "a bench for children"). Turkish: ev | ler | imiz | de | ki | ler; `CHOICE` "the things in our houses" [CHECK]. Then `WHY`: "In German the last piece says what it is; in Turkish the first piece is the root and the rest piles up behind it."
- **Hints:** 1. "Find a word you know inside the monster." 2. "German: start at the end. What kind of thing is it?" / "Türkçe: baştan başla. Kök ne?" [CHECK] 3. The first cut appears.
- **Same tool elsewhere:** ZE-H1; RW-B (peeling Turkish endings from the back). Existing: L2 Word Lego, L3 the word train (which uses evlerimizde; this extends it by two pieces).

#### ZE-G What does cress need?
**Zerlegen · Gipfel · Science · screen, then away**
- **Situation:** Lina's class grows cress (Kresse / tere). Deniz asks: "What does cress need to sprout?" KI-tty wants one big experiment with everything at once.
- **She does:** (1) From 6 cards she picks the small questions that together answer the big one: "Does it need water?", "light?", "soil?", "warmth?", plus two distractors ("Is cress tasty?", "Which saucer is prettiest?"). (2) For each small question she builds a pair of saucers that differ in **one** thing only (wet or dry cotton; windowsill or dark cupboard; soil or cotton; room or fridge). Away, with a parent: she sets up two or three of her pairs and checks after a few days (nothing hot; the fridge is the cold place). She predicts first.
- **Question:** "Saw the big question into small ones you can test. For each, set up two saucers that are different in only one thing."
- **Answer:** `MULTI`: water, light, soil, warmth. `BUILD`: each pair is checked by rule (exactly one difference, and every small question has a pair). Result (from home, or a pre-made time-lapse on screen): cress sprouts without soil and in the dark (pale and long), but not without water; in the fridge it is much slower.
- **Hints:** 1. "If you change three things at once and the cress grows, which thing did it?" 2. "One small question, one difference." 3. A correct water pair appears.
- **Same tool elsewhere:** ZE-H2 (a party sawed into jobs). Existing: X1 fair-test detective; science-and-thinking.md cress experiment, which this builds on.

---

### 4.4 SW Was ich schon weiss / Bildiğimden başla (the keys)

#### SW-W 6 × 9 with marroni
**Was ich schon weiss · Weg · Math · screen**
- **Situation:** Six friends each get a bag of 9 hot chestnuts (Marroni) at the Christmas market.
- **She does:** KI-tty shows 6 rows of 10, then takes one chestnut from each row. KI-tty: "Nimm den Schlüssel: was weisst du schon?"
- **Question:** "6 × 9 = ?"
- **Answer:** `NUM` 54 (6 × 10 − 6). Slips: 60 (nothing taken away), 59 (only one taken away) each get their own reaction.
- **Hints:** 1. "Do you know 6 × 10?" 2. "Each friend has one less than 10. How many fewer altogether?"
- **Same tool elsewhere:** SW-H (known word parts open a new word), SW-G.

#### SW-H Nilpferd and su aygırı
**Was ich schon weiss · Hügel · German and Turkish · screen**
- **Situation:** KI-tty reads an animal book and gets stuck on words she has never seen: Nilpferd, Faultier, Stinktier, Fingerhut. Babaanne's book says "su aygırı".
- **She does:** Matches each word to one of 6 pictures (hippo, sloth, skunk, thimble, plus a horse and a glove as distractors) by using the parts she knows (Nil, Pferd; faul, Tier; stinken; Finger, Hut / su = water, aygır = stallion).
- **Question:** "Which picture is which word? Which part of the word gave it away?"
- **Answer:** `SORT`: Nilpferd = hippo, Faultier = sloth, Stinktier = skunk, Fingerhut = thimble, su aygırı = hippo [CHECK]. Then `CHOICE`: "Both languages call the hippo a kind of horse" (Nil horse, water stallion). KI-tty adds: the old Greek word hippopotamus means "river horse" too.
- **Hints:** 1. "Find a small word you know inside the big one." 2. "A Hut for a finger. What could that be?" 3. "Su is water. Aygır is a male horse. A horse that lives in water?"
- **Same tool elsewhere:** SW-W, SW-B. Existing: L10 word families and roots.

#### SW-B Big ears, small ears
**Was ich schon weiss · Berg · Science · screen**
- **Situation:** At the zoo Lina learned that elephants flap their big, thin ears to cool down. KI-tty now shows two foxes, one with huge ears and one with small, round ears, and two homes: the Sahara and the Arctic snow.
- **She does:** Drags each fox to its home, then picks a reason.
- **Question:** "Which fox lives where? Use what you already know about elephants."
- **Answer:** `SORT`: big ears to the desert (fennec, Wüstenfuchs), small ears to the Arctic (Arctic fox, Polarfuchs). `WHY`: "Big thin ears let warmth out, which helps in heat; small ears keep warmth in." Distractors: "Big ears hear snow falling better"; "The big-eared fox is younger." Bridge: "The Schneehase in the Swiss Alps has shorter ears than the Feldhase in the lowlands. Why might that be?" [VERIFY]
- **Hints:** 1. "Why does the elephant flap its ears?" 2. "Where would a fox want to lose warmth, and where keep it?"
- **Same tool elsewhere:** SW-H, SW-G. Existing: X5 animals and adaptation.

#### SW-G Your birthday moves
**Was ich schon weiss · Gipfel · Everyday · screen**
- **Situation:** Lina's birthday is on a Monday this year.
- **She does:** A calendar strip where she can drag blocks of 7 days.
- **Question:** "On which weekday is it next year? Why does it move? Can it ever jump two days?"
- **Answer:** `CHOICE` Tuesday. `PROOF` arrange: "A year has 365 days." "52 weeks are 364 days." "So 1 day is left over." "The weekday moves one forward." Distractor card: "Because next year is a bit longer." Then `WHY` for the jump: "When a 29 February comes between the two birthdays, there are 366 days: 52 weeks and 2 days."
- **Hints:** 1. "What do you know about 7 days in a row?" 2. "How many days are in 52 weeks?" 3. "365 minus 364?"
- **Same tool elsewhere:** SW-W. Existing: M15 time and measures.

---

### 4.5 ZI Zeichnen / Çiz (the pencil)

#### ZI-W Who is the smallest?
**Zeichnen · Weg · Everyday · screen**
- **Situation:** Lina is taller than Deniz. KI-tty, even standing on her back legs, is smaller than Deniz. Papa is taller than Lina.
- **She does:** KI-tty hands her the pencil; she drags four figures onto a height line.
- **Question:** "Who is the smallest? Who is the tallest?"
- **Answer:** `ORDER` from small to tall: KI-tty, Deniz, Lina, Papa.
- **Hints:** 1. "Draw one line for each of them, then move them."
- **Same tool elsewhere:** ZI-H, ZI-B.

#### ZI-H Marbles in bars
**Zeichnen · Hügel · Math · screen, or notebook**
- **Situation:** Lina has 3 times as many marbles as Deniz. Together they have 24.
- **She does:** A bar-model builder: equal bars for Deniz (one) and Lina (three), and a bracket for "24". Paper twin in the notebook.
- **Question:** "How many marbles does Deniz have? And Lina?"
- **Answer:** `NUM` Deniz 6, Lina 18. Expected slip: 8 and 16 (24 split into 3) gets "How many equal bars did you draw altogether?"
- **Hints:** 1. "Draw Deniz's marbles as one bar." 2. "Lina's are three bars of the same length. How many bars altogether?" 3. "24 shared into 4 equal bars."
- **Same tool elsewhere:** ZI-B (drawing a sentence), ZI-G, WB-B.

#### ZI-B Who chases whom?
**Zeichnen · Berg · German and Turkish · screen, or notebook**
- **Situation:** Two sentences in Lina's book: "Der Hund, den die Katze jagt, bellt." and "Der Hund, der die Katze jagt, bellt." Babaanne writes: "Kedinin kovaladığı köpek havlıyor." [CHECK]
- **She does:** Draws each sentence in her notebook (who runs after whom, who barks), then picks the matching picture from four on screen.
- **Question:** "Draw both German sentences. Who chases whom? Which one says the same as Babaanne's?"
- **Answer:** `CHOICE` per sentence: "den": the cat chases the dog, the dog barks. "der": the dog chases the cat, the dog barks. `CHOICE`: Babaanne's sentence matches the "den" sentence. Bonus `CHOICE`: the Turkish for the "der" sentence is "Kediyi kovalayan köpek havlıyor." [CHECK]
- **Hints:** 1. "Only one letter is different. Draw both." 2. "'den Hund' is the one something happens to, like 'den Ball werfen'." 3. "In Turkish, 'kedinin' tells you the cat is the one doing the chasing."
- **Same tool elsewhere:** ZI-H; KS-H (shrinking a sentence). Existing: L7 cases, L4 where the verb parks.

#### ZI-G The head start
**Zeichnen · Gipfel · Everyday · screen, or acted out in the hallway**
- **Situation:** At the school sports day, Lina finishes 100 metres when Deniz has run 90. Next time, to make it fair, Lina starts 10 metres behind the start line. Both run exactly as fast as before.
- **She does:** Draws both runners on a track at the moment Deniz has run 90 metres. Away: with a parent, act it out in steps (Lina takes 10 steps for each 9 of Deniz's). The app itself never races her; this is a story about two friends.
- **Question:** "Who wins the second race, or is it a tie?"
- **Answer:** `CHOICE` Lina wins. `WHY`: "When Deniz has run 90 metres, Lina has run 100, so they are side by side 10 metres before the finish, and Lina is faster." Distractor: "A tie, because 10 metres was the difference."
- **Hints:** 1. "Draw where both are when Deniz has run 90 metres." 2. "From her new start, how far has Lina run at that moment? Where is she?" 3. "Side by side, 10 metres to go. Who is faster?"
- **Same tool elsewhere:** ZI-H, ZI-B; RW-G (the end tells you about the moment before).

---

### 4.6 AU Augenmass / Göz kararı (the whiskers)

#### AU-W Zoo visitors
**Augenmass · Weg · Math · screen**
- **Situation:** Zoo Zürich counted 197 visitors in the morning and 412 in the afternoon.
- **She does:** KI-tty: "Erst die Schnurrhaare!" She places a marker on a line from 0 to 1000; only then does the exact box open.
- **Question:** "About how many altogether: close to 400, 600 or 800? Then exactly."
- **Answer:** `CHOICE` about 600, then `NUM` 609.
- **Hints:** 1. "197 is almost...?"
- **Same tool elsewhere:** AU-H, AU-B.

#### AU-H Four Gipfeli
**Augenmass · Hügel · Everyday · screen, or real coins**
- **Situation:** A Gipfeli costs 1 Franken 85 Rappen. Mama sends Lina with a 10-Franken note for 4 Gipfeli.
- **She does:** Estimates first with coin pictures, then works out the exact cost and change.
- **Question:** "Is 10 Franken enough? About how much change? Exactly how much?"
- **Answer:** `CHOICE` yes. Estimate: about 2 Franken change (4 × 2 Franken = 8). Exact: cost 7 Franken 40 Rappen, change 2 Franken 60 Rappen (`NUM` in Franken and Rappen fields). Slip: change 2 Franken 40 gets "Check: is 7.40 plus your change 10 Franken?"
- **Hints:** 1. "1 Franken 85 is almost 2 Franken." 2. "Four times 2 Franken is 8. Is that too much or too little, and by how much per Gipfeli?" 3. "15 Rappen too much, four times."
- **Same tool elsewhere:** AU-W; SW-W (round and fix is also the keys).

#### AU-B Drops in a glass
**Augenmass · Berg · Science · away, with an on-screen dropper twin**
- **Situation:** KI-tty wonders how many drops of water fill a drinking glass.
- **She does:** (1) Writes her whisker guess for the glass. (2) At home, with a straw or medicine dropper, counts the drops that fill one teaspoon (tally marks in tens). (3) The card says a glass holds about 40 teaspoons. On-screen twin: an animated dropper fills a teaspoon and she counts.
- **Question:** "How many drops fill the glass? How close was your first guess?"
- **Answer:** `NUM` checked for consistency: her glass number must be her teaspoon count × 40, within 10 percent. The first guess is never judged; KI-tty only puts the two side by side: "Deine Schnurrhaare sagten ..., die Tropfen sagen ..."
- **Hints:** 1. "Counting a whole glass would take all evening. What smaller thing could you count?" 2. "How many teaspoons go into the glass?" 3. "Drops in one teaspoon, times the teaspoons."
- **Same tool elsewhere:** AU-G (count a part, stretch it). Uses KS too. Existing: M14-S1 Gipfeli in a year, X7 estimation.

#### AU-G How many words do I know?
**Augenmass · Gipfel · German (Turkish only if she picks it) · screen**
- **Situation:** KI-tty's picture dictionary has 50 pages with 10 words each. "How many of the 500 words do you know?" Checking all would take ages.
- **She does:** Chooses 3 pages to look at (she may pick any); ticks the words she knows; works out an estimate for the whole book.
- **Question:** "About how many words in the book do you know? How did you decide without checking all 50 pages? Which 3 pages are better to check?"
- **Answer:** `NUM` consistency: her estimate = average known per sample page × 50, within 10 percent. `WHY`: "pages from the beginning, middle and end" over "the first three pages" (all words with A might be easier or harder). Slip: she adds the three pages and stops (for example 24) and gets "Is that for 3 pages or for 50?"
- **Hints:** 1. "Can you check a small part and stretch it?" 2. "If you know 8 of 10 on a page, how many on 50 pages like it?" 3. "Why not only the first pages, all starting with A?"
- **Care:** this is about the book, not a test of her. The parent letter never shows the number. Turkish is offered, never suggested (written Turkish is not pushed).
- **Same tool elsewhere:** AU-B; ZE.

---

### 4.7 VE Kann das sein? / Bu olabilir mi? (the spirit level)

#### VE-W KI-tty's morning facts
**Kann das sein? · Weg · Everyday · screen**
- **Situation:** KI-tty tells three facts: "My water bowl holds 20 litres." "Our kitchen door is 2 metres tall." "An apple weighs about 200 grams."
- **She does:** Next to each fact a spirit level; she tilts it (cannot be) or leaves it level (can be).
- **Question:** "Which one cannot be?"
- **Answer:** `CHOICE` the bowl (20 litres is about two buckets).
- **Hints:** 1. "How many litres in a milk carton? How many cartons would 20 litres be?"
- **Same tool elsewhere:** VE-H, VE-B.

#### VE-H 6.75 tables
**Kann das sein? · Hügel · Math · screen**
- **Situation:** 27 children come to the class Znüni; 4 fit at a table. KI-tty's calculator says 6.75, and she orders "6 tables and three quarters of a table". Later: 27 Franken in the class box, a museum ticket costs 4 Franken.
- **She does:** Drags children to tables; then coins to tickets.
- **Question:** "How many tables are needed? How many tickets can the class buy? Same numbers, so why are the answers different?"
- **Answer:** `NUM` 7 tables and 6 tickets. `WHY`: "The 3 children left over still need a table; with 3 Franken left you cannot buy a ticket. The story decides whether to go up or down."
- **Hints:** 1. "Can you order three quarters of a table?" 2. "Who is left without a seat?" 3. "Can you buy a ticket with 3 Franken?"
- **Same tool elsewhere:** VE-B, VE-G. Existing: M6 fair sharing, M14-C2 KI-tty's homework.

#### VE-B The hot mix
**Kann das sein? · Berg · Science · screen, optional away**
- **Situation:** KI-tty pours one jug of water at 20 degrees and one same-sized jug at 40 degrees into a basin. "20 plus 40: 60 degrees!"
- **She does:** Picks a reading on a thermometer. Optional away with a parent: one cup of cold and one cup of warm **tap** water, mixed, felt with a finger (no kettle).
- **Question:** "How warm is the mix? Can KI-tty's 60 be right?"
- **Answer:** `CHOICE` about 30 degrees. `WHY`: "A mix cannot be hotter than the hottest water you poured in." Distractors: "Temperatures add up like apples." "20, because the cold wins."
- **Hints:** 1. "Can mixing make something hotter than the hot jug?" 2. "Somewhere between the two. Where, if the jugs are the same size?"
- **Same tool elsewhere:** VE-H, VE-G. Existing: S1 water, ice and vapour.

#### VE-G 25 Guetzli in four even bags
**Kann das sein? · Gipfel · Math · screen**
- **Situation:** KI-tty wants to pack 25 Guetzli into 4 bags, each with an even number (2, 4, 6...), "because even numbers are tidy". She has tried for an hour.
- **She does:** Tries on screen (Guetzli shown as 2 tens and 5), then decides.
- **Question:** "Can KI-tty do it? If not, show why it can never work, however she tries. Then KI-tty says: 'Fine, then an odd number in every bag!' Does that work?"
- **Answer:** `CHOICE` impossible. `PROOF` arrange: "Each bag has an even number." "Even plus even is always even." "So four even bags make an even total." "25 is odd." "So it can never work." Distractor: "25 is too many for four bags." Second part `CHOICE`: also impossible; `WHY`: "Odd plus odd is even, so four odd bags are even too."
- **Hints:** 1. "Try a few. What do all your totals have in common?" 2. "Even plus even is...?" 3. "Is 25 even?"
- **Same tool elsewhere:** VE-B; GL (evenness is what stays the same). Existing: M4-C2 odd plus odd.

---

### 4.8 LI Liste machen / Liste yap (the compartment box)

#### LI-W Digit sum five
**Liste machen · Weg · Math · screen**
- **Situation:** Lina's new friend lives at a house number below 30 whose digits add up to 5.
- **She does:** A table with rows 0 to 9, 10 to 19, 20 to 29; she clicks numbers row by row.
- **Question:** "Which numbers can it be? Find them all."
- **Answer:** `LIST` 5, 14, 23. As agreed in the synthesis, KI-tty says "one is still hiding" only after she says she is done.
- **Hints:** 1. "Go row by row. Which number in each row works?"
- **Same tool elsewhere:** LI-H, LI-B.

#### LI-H E, I, S
**Liste machen · Hügel · German · screen**
- **Situation:** KI-tty has three letter tiles, E, I and S, and wants every possible order.
- **She does:** Drags tiles into rows in a compartment box sorted by first letter.
- **Question:** "How many orders are there? Which are German words?"
- **Answer:** `LIST` 6: EIS, ESI, IES, ISE, SEI, SIE. `MULTI` German words: EIS, SEI, SIE. Slip: 5 orders gets "How many start with E? With I? With S?"
- **Hints:** 1. "Start with E. What can come next?" 2. "Two start with E. How many start with I?"
- **Same tool elsewhere:** LI-W, LI-B. Existing: M11-W outfits.

#### LI-B Two coins
**Liste machen · Berg · Everyday · screen, or real coins**
- **Situation:** Lina's purse has plenty of 10-Rappen, 20-Rappen, 50-Rappen and 1-Franken coins. She takes out exactly two.
- **She does:** Fills a table (coins across the top and down the side). Away: real coins on the table.
- **Question:** "How many different amounts can she make with exactly two coins? How do you know you have them all?"
- **Answer:** `LIST` 10: 20, 30, 40, 60, 70 Rappen, 1 Franken, 1.10, 1.20, 1.50 and 2 Franken. `WHY`: "I used a table and counted each pair once; 10 + 20 is the same as 20 + 10." Slip: 16 (both orders counted) gets "Is 10 and 20 a different pair from 20 and 10?"
- **Hints:** 1. "Make a table: coins across, coins down." 2. "Half of the table copies the other half. Which half?" 3. "Two coins the same count too."
- **Same tool elsewhere:** LI-H, LI-G. Existing: M8-S all the ways to pay 1 Franken, M11-C2 handshakes.

#### LI-G Up the attic stairs
**Liste machen · Gipfel · Math · screen, or real stairs**
- **Situation:** Deniz climbs stairs one or two steps at a time. Dede's garden stairs have 6 steps.
- **She does:** Lists the ways for 1, 2, 3 and 4 steps in a table first, then 6. Away: try on real stairs, saying "1, 2, 1..." aloud.
- **Question:** "In how many different ways can Deniz climb 6 steps?"
- **Answer:** `NUM` 13. Table: 1 step 1 way, 2 steps 2, 3 steps 3, 4 steps 5, 5 steps 8, 6 steps 13. Optional `WHY`: "The last move is one step or two, so the ways to 6 are the ways to 5 plus the ways to 4."
- **Hints:** 1. "Start with 1 step, then 2, then 3. Write every way." 2. "Look at your numbers: 1, 2, 3, 5. What comes next?" 3. "The last move is one step or two. How many ways to reach step 5? Step 4?"
- **Same tool elsewhere:** LI-B. A Gipfel because it combines three tools: Liste, Kleine Schwester (KS) and Muster (MU).

---

### 4.9 MU Muster suchen / Örüntü ara (the magnifying glass)

#### MU-W Guetzli squares
**Muster suchen · Weg · Math · screen**
- **Situation:** KI-tty lays Guetzli in squares: 1, 4, 9, 16.
- **She does:** KI-tty hands her the magnifying glass; she types the next number.
- **Question:** "How many Guetzli in the next square?"
- **Answer:** `NUM` 25. Slip: 24 (adding 8) gets "Look at the jumps: 3, 5, 7..."
- **Hints:** 1. "How much does it grow each time?" 2. "Or: how long is each side?"
- **Same tool elsewhere:** MU-H, MU-B. Existing: M13-C2 odd numbers make squares.

#### MU-H Pisiler, miyavlar
**Muster suchen · Hügel · Turkish · screen**
- **Situation:** KI-tty wants to make Turkish plurals of her own words. Plurals she knows: kediler, gözler, evler, kuşlar, toplar, kitaplar.
- **She does:** Sorts the six into an "-ler" and a "-lar" basket, looks for what decides, then types plurals of pisi (kitty), miyav and bombu (a word KI-tty invented).
- **Question:** "What decides -ler or -lar? Make the plural of pisi, miyav and bombu."
- **Answer:** typed: pisiler, miyavlar, bombular. `WHY`: "The last vowel decides: e, i, ö, ü take -ler; a, ı, o, u take -lar."
- **Hints:** 1. "Look only at the last vowel before the ending." 2. "Kedi ends in i: kediler. Pisi ends in...?"
- **Same tool elsewhere:** MU-W, MU-B. Existing: L1 one and many (the chameleon), which first discovers the rule; this task uses it as a pattern tool on invented words.

#### MU-B Colder up the mountain
**Muster suchen · Berg · Science · screen**
- **Situation:** On a summer morning, KI-tty's weather card shows: at 500 metres 12 degrees, at 1500 metres 6 degrees, at 2500 metres 0 degrees. Tomorrow she goes up to the Jungfraujoch, about 3500 metres.
- **She does:** Fills a table and places points on a mountain picture.
- **Question:** "About how cold will it be at 3500 metres? And at 1000 metres?"
- **Answer:** `NUM` about −6 (accept −5 to −7); 1000 metres about 9 (accept 8 to 10). `WHY`: "Every 1000 metres up it gets about 6 degrees colder." KI-tty adds that this is a rule of thumb: on foggy winter days in the Mittelland it can be colder below than above the fog.
- **Hints:** 1. "From 500 to 1500 metres, how much colder?" 2. "Below zero is fine. Use the thermometer."
- **Same tool elsewhere:** MU-W. Existing: M10 below zero, X3 Earth and sky from Switzerland.

#### MU-G Fold and count
**Muster suchen · Gipfel · Everyday (hands) · away, with an animation twin**
- **Situation:** KI-tty folds a paper strip in half, again and again, always the same way, for a paper chain.
- **She does:** Folds a strip 1, 2, 3 and 4 times; after each fold counts the layers at the edge, then unfolds and counts the creases. Fills a table.
- **Question:** "After 5 folds, how many layers? How many creases when you unfold it? Find a rule that links layers and creases."
- **Answer:** `NUM` 32 layers, 31 creases. Table: layers 2, 4, 8, 16; creases 1, 3, 7, 15. `CHOICE` rule: "creases = layers − 1" (distractors: "creases = layers ÷ 2", "creases = folds × 3").
- **Hints:** 1. "Make a table." 2. "Layers double. Now put the creases next to the layers." 3. "Compare 2 and 1, 4 and 3, 8 and 7."
- **Same tool elsewhere:** MU-B; LI-G. Existing: M4 at-home mission (fold three times, count layers), which this extends.

---

### 4.10 KS Kleine Schwester / Küçük kardeş (the nesting dolls)

#### KS-W Cutting the rope
**Kleine Schwester · Weg · Everyday · screen, or string and child scissors**
- **Situation:** Deniz needs 5 pieces of rope for a craft, cut from one long rope.
- **She does:** Drags scissors on screen, or cuts a string at home.
- **Question:** "How many cuts?"
- **Answer:** `NUM` 4. Slip: 5 gets "How many cuts for 2 pieces?"
- **Hints:** 1. "Ask the little sister: how many cuts for 2 pieces? For 3?"
- **Same tool elsewhere:** KS-H, KS-B.

#### KS-H The shortest sentence
**Kleine Schwester · Hügel · German and Turkish · screen**
- **Situation:** A long sentence in a story: "Der kleine graue Kater von Babaanne, der gestern im Garten war, schläft jetzt auf dem Sofa." Turkish: "Babaannemin dün bahçede olan küçük gri kedisi şimdi kanepede uyuyor." [CHECK]
- **She does:** Clicks words to hide them, keeping a sentence that still makes sense, until it is as short as possible.
- **Question:** "Find the little sister of this sentence: as short as possible. Who is doing what?"
- **Answer:** `BUILD` checked against a pre-written list of valid short sentences: "Der Kater schläft." / "Kedisi uyuyor." [CHECK] (also accepted: "Kedi uyuyor"). `CHOICE`: the cat is sleeping (not Grandma, not the garden). KI-tty points out: in German, Kater and schläft are far apart; in Turkish the verb waits at the very end.
- **Hints:** 1. "Hide one word. Does it still make sense?" 2. "Who does something? What do they do?"
- **Same tool elsewhere:** KS-W; ZI-B (draw a sentence). Existing: L4 where the verb parks.

#### KS-B Snapping the bar
**Kleine Schwester · Berg · Math · screen**
- **Situation:** A chocolate bar of 3 by 6 pieces. Each snap breaks one lump into two along a line. KI-tty wants all 18 single pieces.
- **She does:** Snaps on screen, trying different orders.
- **Question:** "What is the smallest number of snaps? Does it depend on how you snap? And for a bar of 10 by 10?"
- **Answer:** `NUM` 17. `CHOICE` "It does not matter how." `NUM` 99. `WHY`: "Every snap makes one more lump; 1 lump becomes 18 lumps."
- **Hints:** 1. "Try the little sisters: a 1 by 2 bar, a 2 by 2 bar. Count the snaps." 2. "How many lumps before a snap, and after?" 3. "Start with 1 lump, finish with 18."
- **Same tool elsewhere:** KS-W; GL-G (also "what stays the same"). Existing: M5-C2 snapping a chocolate bar asks how many pieces; this asks how many snaps.

#### KS-G How many pieces of Wähe?
**Kleine Schwester · Gipfel · Math · screen, or paper circles**
- **Situation:** Mama's round apple Wähe. Lina cuts it with straight cuts from edge to edge; the pieces do not need to be the same size.
- **She does:** Draws cuts on a circle (screen or paper) for 1, 2 and 3 cuts, counting the most pieces she can get each time, then thinks about 4 and 5 cuts.
- **Question:** "What is the most pieces you can get with 4 straight cuts? And with 5?"
- **Answer:** `NUM` 11, then 16. Small cases: 1 cut 2, 2 cuts 4, 3 cuts 7. Pattern: +2, +3, +4, +5. `WHY`: "To get the most pieces, each new cut must cross all the old cuts."
- **Hints:** 1. "One cut: 2 pieces. Two cuts: draw it." 2. "For the most pieces, each new cut should cross every old cut." 3. "Look at how much it grows each time."
- **Same tool elsewhere:** KS-B; MU. Existing: M13-S1 the staircase (also small cases first).

---

### 4.11 RP Raten, prüfen, verbessern / Tahmin et, dene, düzelt (the adjustable spanner)

#### RP-W Stickers
**Raten, prüfen, verbessern · Weg · Math · screen**
- **Situation:** Lina and Deniz have 10 stickers together. Lina has 4 more than Deniz.
- **She does:** KI-tty hands her the spanner; a guess table (guess, check, closer?).
- **Question:** "How many does each have?"
- **Answer:** `NUM` Lina 7, Deniz 3.
- **Hints:** 1. "Guess 5 and 5. What is the difference? Too big or too small?"
- **Same tool elsewhere:** RP-H, RP-B.

#### RP-H Babaanne's garden
**Raten, prüfen, verbessern · Hügel · Everyday · screen**
- **Situation:** In Babaanne's garden there are hens and rabbits. Lina counts 8 heads and 22 legs.
- **She does:** A guess table: hens, rabbits, legs, too many or too few.
- **Question:** "How many hens and how many rabbits?"
- **Answer:** `NUM` 5 hens and 3 rabbits (10 + 12 = 22). Slip: 4 and 4 (24 legs) gets "Count the legs of your guess."
- **Hints:** 1. "Guess: all hens. How many legs?" 2. "Each time you swap a hen for a rabbit, how many legs more?" 3. "You need 6 more legs than 'all hens'."
- **Same tool elsewhere:** RP-B, RP-G. Existing: M9-C2 the fruit riddle.

#### RP-B The mobile
**Raten, prüfen, verbessern · Berg · Science · screen, or a ruler on a pencil with coins**
- **Situation:** KI-tty builds a fish mobile: a bar with hooks numbered 1 to 6 on each side of the middle. A 2-gram fish hangs on hook 3 on the left. She has a 3-gram fish and a 1-gram fish.
- **She does:** Drags the 3-gram fish to a hook; the bar tilts in a simple simulation; she adjusts. Away: a ruler balanced on a pencil with coins (only "which way does it tip", nothing to read off).
- **Question:** "Where must the 3-gram fish hang to make the mobile level? Where would the 1-gram fish go instead?"
- **Answer:** `BUILD` hook 2 on the right; then hook 6 for the 1-gram fish. `WHY`: "Weight times hook number must be the same on both sides: 2 × 3 = 3 × 2 = 1 × 6."
- **Hints:** 1. "Try a hook. Which way does it tip? Move it." 2. "Heavier fish: closer to the middle or further out?" 3. "Multiply weight by hook number on each side."
- **Same tool elsewhere:** RP-H, RP-G. Existing: X4 machines and forces; M9 balances (a different kind of balance).

#### RP-G Swap the digits
**Raten, prüfen, verbessern · Gipfel · Math · screen**
- **Situation:** KI-tty thinks of a two-digit number. Its digits add up to 11. When she swaps the two digits, the number grows by 27.
- **She does:** A guess table (number, swapped, difference), then an argument.
- **Question:** "What is KI-tty's number? Then: when you swap the digits of any two-digit number, why is the difference always in the 9 times table?"
- **Answer:** `NUM` 47 (74 − 47 = 27; 29 gives 63, 38 gives 45). `PROOF` arrange: "47 is 4 tens and 7 ones." "74 is 7 tens and 4 ones." "Swapping moves 3 from the ones to the tens." "Each of those 3 grows from 1 to 10, so by 9." "3 × 9 = 27." Distractor: "Because 27 is odd."
- **Hints:** 1. "Which numbers have digits adding to 11? Make a list." 2. "Swap each one. Which difference is 27?" 3. "Look at all the differences: 63, 45, 27, 9. What do they share?"
- **Same tool elsewhere:** RP-H; LI (the list of candidates).

---

### 4.12 RW Rückwärts / Sondan başla (the ball of wool)

#### RW-W KI-tty's number trick
**Rückwärts · Weg · Math · screen**
- **Situation:** KI-tty: "I think of a number, add 5, then double it. I get 24."
- **She does:** KI-tty hands her the ball of wool; she winds the steps back up on a strip of three boxes.
- **Question:** "What was KI-tty's number?"
- **Answer:** `NUM` 7. Slip: 14.5 or 19 (undoing in the wrong order) gets "Which step happened last? Undo that one first."
- **Hints:** 1. "What was it just before doubling?"
- **Same tool elsewhere:** RW-H, RW-B.

#### RW-H When to get up
**Rückwärts · Hügel · Everyday · screen, then her own morning**
- **Situation:** Lina's train leaves at 8:10. The walk to the station takes 15 minutes. Getting ready takes 25 minutes.
- **She does:** A clock strip; she winds back from 8:10. Away: with a parent, she plans her real school morning backwards from the school bell on a notebook page (not checked).
- **Question:** "When must Lina get up at the latest?"
- **Answer:** `TIME` 7:30 (8:10 − 15 minutes = 7:55; 7:55 − 25 minutes = 7:30). Slips: 7:40 (minutes counted as if an hour had 100) and 8:50 (added instead of going back) get their own reactions.
- **Hints:** 1. "Start at the end: 8:10. What happens just before?" 2. "When must she leave home?" 3. "From 7:55, go back 25 minutes. Past the full hour?"
- **Same tool elsewhere:** RW-W, RW-B. Existing: M3-S the train from Zürich, M15-C2 the train to Bern.

#### RW-B Peel the word
**Rückwärts · Berg · German and Turkish · screen**
- **Situation:** KI-tty finds "gözlükçülerden" in a Turkish story and "Unfreundlichkeit" in a German one.
- **She does:** Peels endings off one at a time from the back, saying what each layer adds, until the root is left.
- **Question:** "Peel each word back to its root. What does each layer add? What does the whole word mean?"
- **Answer:** `ORDER` Turkish: gözlükçülerden, gözlükçüler, gözlükçü, gözlük, göz (eye, glasses, optician, opticians, from the opticians) [CHECK]. German: Unfreundlichkeit, unfreundlich, freundlich, Freund (here she peels from both ends: -keit, un-, -lich). `CHOICE`: "from the opticians". `WHY`: "In Turkish you can always unwind from the back; in German some pieces sit in front too."
- **Hints:** 1. "Which piece was added last? Take that one off first." 2. "-den means 'from'. What is left?" 3. "In the German word, is there something at the front as well?"
- **Same tool elsewhere:** RW-H; ZE-B2 (sawing compounds forwards). Existing: L3 the word train, L10 word families (gözlükçü appears there).

#### RW-G The water lily
**Rückwärts · Gipfel · Science · screen**
- **Situation:** In a garden pond, a patch of water lilies doubles in size every day. On day 30 it covers the whole pond. (A story rule: real plants do not double forever.)
- **She does:** A pond strip for days 25 to 30; she winds back from day 30.
- **Question:** "On which day was half the pond covered? A quarter?"
- **Answer:** `NUM` day 29, day 28. Slip: 15 gets "If it doubles from one day to the next, what was it the day before it was full?" Then `WHY` for **Kann das sein?**: "Could a real pond plant double forever?" (no: it runs out of room and food).
- **Hints:** 1. "Start from day 30 and go back one day." 2. "If it doubles from day 29 to day 30, how big was it on day 29?"
- **Same tool elsewhere:** RW-W; ZI-G. Existing: M4 double and half.

---

### 4.13 WB Wechselbrille / Gözlük değiştir (the swap glasses)

#### WB-W Closer to 50
**Wechselbrille · Weg · Math · screen**
- **Situation:** Lina guessed 38 marbles in a jar, Deniz guessed 61. There are 50.
- **She does:** KI-tty hands her the number-line glasses; she places 38, 50 and 61.
- **Question:** "Whose guess was closer?"
- **Answer:** `CHOICE` Deniz (11 away; Lina is 12 away).
- **Hints:** 1. "Count the jumps from each guess to 50."
- **Same tool elsewhere:** WB-H, WB-B.

#### WB-H Vierundsiebzig
**Wechselbrille · Hügel · German and Turkish · screen**
- **Situation:** Mama reads out the numbers for the class tombola; KI-tty writes them down. Mama says "vierundsiebzig, dreiundachtzig, neunundfünfzig, sechsundneunzig". KI-tty writes 47, 83, 95, 69.
- **She does:** Puts on the Turkish glasses: KI-tty says each number in Turkish (yetmiş dört, seksen üç, elli dokuz, doksan altı), where tens come first, like the digits. She marks KI-tty's slips and types the fixes.
- **Question:** "Which numbers did KI-tty write wrong? How does the Turkish help?"
- **Answer:** `MULTI` 47, 95 and 69 are wrong (should be 74, 59, 96); 83 is right. `WHY`: "German says the ones first, but we write the tens first. Turkish says it in the same order as the digits."
- **Hints:** 1. "Say 'vierundsiebzig' slowly. Which part comes first?" 2. "Now say it in Turkish. Which part comes first?" 3. "Write the tens first."
- **Same tool elsewhere:** WB-B, WB-G. Existing: math-modules.md notes the same German order issue for counting.

#### WB-B Two thirds or three quarters?
**Wechselbrille · Berg · Math · screen**
- **Situation:** Lina may have two thirds of one chocolate bar or three quarters of another, same-sized bar. (Words only, no fraction notation.)
- **She does:** Picks a bar picture to show both: bars of 6, 8 and 12 pieces. Only one of them can be cut into 3 equal parts and into 4 equal parts.
- **Question:** "Which is more? By how much?"
- **Answer:** `BUILD` the 12-piece bar. `CHOICE` three quarters. `NUM` 1 piece more (8 pieces against 9 pieces). Why the others fail: 6 pieces cannot be split into 4 equal whole pieces; 8 pieces cannot be split into 3.
- **Hints:** 1. "Change the picture: show both on the same bar." 2. "Which bar can be shared fairly by 3 and also by 4?"
- **Same tool elsewhere:** WB-W; ZI-H (bars again). Existing: M7 parts of a whole.

#### WB-G The bath graph
**Wechselbrille · Gipfel · Everyday · screen**
- **Situation:** Lina's bath: the tap fills the tub, she gets in, she lies still while the tap is off, she gets out, she pulls the plug and the water drains.
- **She does:** Sees three graphs of "how high the water is" over the evening and picks the one that tells the story; then drags the five story labels onto the parts of the graph. In the style of Malcolm Swan's Shell Centre materials, *The Language of Functions and Graphs* (1985).
- **Question:** "Which graph tells Lina's bath story? Label each part."
- **Answer:** `CHOICE` the graph that rises slowly, jumps up, stays flat, drops, then slopes down to zero. Distractors: one where getting in makes the water go down; one where draining is a sudden drop. `ORDER` labels onto the parts.
- **Hints:** 1. "Tell the story to the graph, one part at a time." 2. "When she gets in, does the water go up or down?" 3. "Does a bath empty in one second?"
- **Same tool elsewhere:** WB-H; MU-B (a table becomes a picture).

---

### 4.14 GL Was bleibt gleich? / Ne aynı kalıyor? (the anchor)

#### GL-W The age gap
**Was bleibt gleich? · Weg · Everyday · screen**
- **Situation:** Lina is 8, Deniz is 11.
- **She does:** KI-tty hands her the anchor; she moves both age sliders forward together.
- **Question:** "When Lina is 20, how old is Deniz? How many years older is Deniz then?"
- **Answer:** `NUM` 23; 3 years.
- **Hints:** 1. "When Lina has a birthday, what happens to Deniz?"
- **Same tool elsewhere:** GL-H, GL-B. Existing: challenge-math.md section 4, W8 "the age gap changes" (the KI-tty-is-wrong story about this anchor).

#### GL-H KI-tty's shift trick
**Was bleibt gleich? · Hügel · Math · screen**
- **Situation:** KI-tty computes 46 + 29 by giving 1 from the 46 to the 29: 45 + 30 = 75. Proud, she does 83 − 48 the same way: 82 − 50 = 32.
- **She does:** A number line: for the sum, a bar made of two parts; for the difference, the gap between two points. She slides points and watches what stays the same.
- **Question:** "Is 32 right? Which shift keeps the answer the same for minus?"
- **Answer:** `NUM` 75 and 35. `CHOICE`: "For minus, add the same to both numbers: 85 − 50." `WHY`: "The gap between the two numbers stays the same when both move the same way." KI-tty's slip is a real misconception and gets her slapstick.
- **Hints:** 1. "Draw 48 and 83 on the number line. Where is the answer in the picture?" 2. "If both points move 2 to the right, does the gap change?"
- **Same tool elsewhere:** GL-W; ZE-B1 (halving and doubling keeps a product the same).

#### GL-B The frozen bottle
**Was bleibt gleich? · Berg · Science · away, with a screen twin**
- **Situation:** KI-tty asks: "When water freezes, does it get heavier, lighter or stay the same? Bigger, smaller or the same?"
- **She does:** Predicts both first. With a parent: a **plastic** bottle (never glass), not quite full, weighed on the kitchen scale, frozen overnight, wiped dry, weighed again; she looks at its shape. Screen twin: an animation with a scale.
- **Question:** "What changed, and what stayed the same?"
- **Answer:** `CHOICE` weight: the same. `CHOICE` size: bigger (the bottle bulges). `WHY`: "Nothing went in or out; the water only changed its form, and ice takes more room."
- **Hints:** 1. "Did anything get into the bottle or out of it?" 2. "Look at the shape of the bottle after freezing."
- **Same tool elsewhere:** GL-H, GL-G. Existing: S1 water, ice and vapour.

#### GL-G Mats and flowerpots
**Was bleibt gleich? · Gipfel · Math · screen**
- **Situation:** KI-tty's play floor is 4 by 4 squares, coloured light and dark like a chessboard. Two opposite corner squares hold flowerpots. She has 7 mats; each covers two neighbouring squares.
- **She does:** Tries to lay all 7 mats on screen.
- **Question:** "Can KI-tty cover all the free squares? If not, prove it can never work."
- **Answer:** `CHOICE` impossible. `PROOF` arrange: "Each mat covers one light and one dark square." "So 7 mats cover 7 light and 7 dark." "Both pots stand on dark squares." "So 8 light and only 6 dark squares are free." "It can never fit." Distractor: "I tried many times and it did not work."
- **Hints:** 1. "Try a few times. Which colour is left over?" 2. "What colour are the squares under the pots?" 3. "One mat covers how many light and how many dark squares?"
- **Same tool elsewhere:** GL-B; VE-G (evenness, another anchor); KS-B.

---

### 4.15 EX Ganz gross, ganz klein / En büyüğü, en küçüğü (the rubber band)

#### EX-W Sunday Zopf for everyone
**Ganz gross, ganz klein · Weg · Everyday · screen**
- **Situation:** One Sunday Zopf is shared by everyone at the table.
- **She does:** KI-tty hands her the rubber band; she stretches a slider of guests from 1 to 100 and watches the slices.
- **Question:** "More guests: bigger or smaller pieces? What if 100 guests? What if just 1?"
- **Answer:** `CHOICE` smaller; with 100 guests a crumb each; with 1 guest the whole Zopf.
- **Hints:** 1. "Imagine 100 people and one Zopf."
- **Same tool elsewhere:** EX-H, EX-B.

#### EX-H Wide or tall?
**Ganz gross, ganz klein · Hügel · Science · away, with a screen twin**
- **Situation:** KI-tty pours 3 spoons of water into a wide plate and 3 spoons into a tall, narrow glass, both on the windowsill.
- **She does:** Predicts, stretches the idea to the extreme (the same water spread over the whole kitchen floor, or in a long thin tube), then tries it at home and looks each morning (no timer; a sticker per day on the card).
- **Question:** "Which dries up first? Why?"
- **Answer:** `CHOICE` the plate. `WHY`: "More of the water touches the air." Distractor: "The glass, because it is taller and closer to the sun."
- **Hints:** 1. "Think extreme: a puddle over the whole floor, or the same water in a thin bottle." 2. "Where does the water leave from?"
- **Same tool elsewhere:** EX-B. Existing: S1.S KI-tty's puddle experiment.

#### EX-B The matchstick fence
**Ganz gross, ganz klein · Berg · Math · screen (20 matchsticks)**
- **Situation:** KI-tty has 20 matchsticks to fence a rectangular garden for her toy sheep. She wants as much grass inside as possible.
- **She does:** Builds rectangles with all 20 sticks on a grid; the inside squares are counted for her.
- **Question:** "Which rectangle gives the sheep the most grass?"
- **Answer:** `BUILD` then `NUM`: 5 by 5, 25 squares. `LIST` of the others: 1 by 9 = 9, 2 by 8 = 16, 3 by 7 = 21, 4 by 6 = 24. `WHY`: "The thinnest fence gives almost nothing inside; the closer to a square, the more grass."
- **Hints:** 1. "Make the thinnest rectangle you can. How much grass inside?" 2. "Now go to the other end: as fat as possible." 3. "Put all of them in a list."
- **Same tool elsewhere:** EX-H, EX-G; LI.

#### EX-G Long words, one beat
**Ganz gross, ganz klein · Gipfel · German and Turkish · screen, voice optional**
- **Situation:** KI-tty's new rule: "The more letters a word has, the more syllables it has."
- **She does:** Claps words. Then hunts for the extreme: a German word with as many letters as possible but only one clap. Then she tests the rule in Turkish by clapping and counting vowels.
- **Question:** "Is KI-tty's rule true? Find the longest one-clap German word you can. Does the rule work better in Turkish?"
- **Answer:** `CHOICE` the rule is false. Typed German word, checked against a pre-written list of one-syllable words with 6 or more letters (for example Herbst, Strumpf, Schlumpf, Schrank, Sprung, Schritt, schrumpft). A word not on the list gets "KI-tty kennt das Wort nicht. Klatscht es mit Mama oder Papa." `CHOICE` for Turkish: "In Turkish, every syllable has exactly one vowel, so counting vowels tells you the syllables." Bonus: Turkish one-clap words are short, about 4 letters at most (Türk, kırk, dört), apart from a few borrowed words such as "sprey" [CHECK].
- **Hints:** 1. "Clap 'Strumpf'. How many claps? How many letters?" 2. "Lots of consonants around one vowel: str-u-mpf." 3. "Now clap 'kitaplar' and count its vowels."
- **Same tool elsewhere:** EX-B. Existing: L13 rhyme, rhythm and stress; modality-voice.md sound detective.

---

## 5. How she learns to choose a tool

### 5.1 Meeting a tool: discover, name, own

The project's rule is "discover first, name later". For a tool that means four steps.

| Step | What happens | Example: the saw |
|---|---|---|
| **1. Use it without a name** | Two or three Hügel tasks where the tool is the natural move. KI-tty does not name it. She solves them her own way | ZE-W style eggs, M5-C2 chocolate bar, ZE-H1 vegetable bed |
| **2. The naming moment** | After the second success, KI-tty puts the two solutions side by side: "Look: with the eggs and with the vegetable bed you did the same thing. You cut something big into easy pieces. That is a tool!" She picks a name from two (Säge or Zerlegen) or types her own nickname | DE: "Schau: Bei den Eiern und beim Gemüsebeet hast du dasselbe gemacht. Du hast etwas Grosses in leichte Stücke geteilt. Das ist ein Werkzeug! Wie nennen wir es?" TR: "Bak: Yumurtalarda da sebze tarhında da aynı şeyi yaptın. Büyük bir şeyi kolay parçalara böldün. Bu bir alet! Adını ne koyalım?" [CHECK] |
| **3. Her own example** | A "your turn": she makes a problem where the tool helps. The engine checks one simple rule (for the saw: her parts add up to her total) | She writes 12 × 15 = 10 × 15 + 2 × 15 |
| **4. Far transfer** | The same tool in another subject, soon after: a party, a word, a science question | ZE-H2, ZE-B2, ZE-G |

Her typed nickname appears in text on her belt; KI-tty's pre-recorded voice keeps the default
name. That is a small seam, but it keeps everything pre-written.

### 5.2 Noticing the same tool in very different problems (transfer)

People rarely carry a method over to a problem that looks different (Gick and Holyoak). Comparing
two problems that share a structure helps (Gick and Holyoak 1983; Gentner and colleagues 2003),
and experts group problems by their deep structure, not their surface (Chi, Feltovich and Glaser
1981). Three story shapes use that:

1. **Zwillinge / İkizler [CHECK] ("twins").** A task she solved one to three weeks ago in another
   subject appears next to today's: "Diese zwei sind Zwillinge. Was haben sie gemeinsam?" /
   "Bu ikisi ikiz. Ortak noktaları ne?" She picks the shared tool from her belt (`CHOICE`; each
   pair has one or two accepted tools, set in the data). Example pairs: ZE-H1 and ZE-B2 (a
   rectangle and a monster word); RW-H and RW-B (a morning and a Turkish word); KS-B and GL-G.
   This is Perkins and Salomon's "bridging": she says what the two share.
2. **Sortieren nach Werkzeug / Alete göre ayır [CHECK].** Six cards from different subjects (for
   example a party, a calculation, a Turkish word, a plant question, a coin question, a mountain
   table). She sorts them by the tool that cracks them, not by subject. Cards can belong to two
   tools; the engine accepts any tool listed for a card. A cool-down activity, never at Berg level.
3. **Where else? / Başka nerede?** After a tool's fourth or fifth use, KI-tty asks: "Where in
   your life could the saw help?" Three pictures (packing for holidays, learning a long poem,
   tidying a very messy room) all count as right; each gets its own line. An offline mission
   follows: "Find someone using the saw this week" (Papa splitting a long drive into stages).

The transfer link on each task (section 4) is the data the twins pattern draws from.

### 5.3 KI-tty models, then fades

The fading follows the Boxenfunk stages (modality-voice.md section 5.3, after Meichenbaum), now
applied to choosing a tool.

| Stage | What KI-tty does | Where |
|---|---|---|
| 1. Thinks aloud with a tool | "Hmm, too big for my head. Can I saw it? 10 × 14 is easy..." Four lines at most; sometimes she starts with a clumsy tool and switches: "Listing all 30 handshakes takes forever. Little sister first?" | First tasks after a naming moment |
| 2. Offers two tools | "Säge oder Bleistift?" She picks; both are fine | Hügel |
| 3. Opens the belt | "Welches Werkzeug?" She picks from her whole belt | Berg |
| 4. Asks afterwards | No tool question before; after solving: "Welches Werkzeug hast du benutzt?" | Berg and Gipfel, once she shows she picks tools herself |

She moves between stages by her own choice: a toggle "Werkzeuge zeigen / verstecken" / "Aletleri
göster / gizle" [CHECK], like the Boxenfunk card. On a new kind of problem going back is normal, and
KI-tty says so.

**KI-tty with a clumsy tool** is a story type of its own. KI-tty's tool is not wrong, only slow:
she lists every handshake for 20 children one by one, or counts all the Guetzli in a jar. The child
suggests a better tool. This teaches that tools have costs, without anyone being "wrong". It is kept
separate from "KI-tty is wrong" stories, so different never comes to mean wrong.

### 5.4 The "which tool?" moment

**When:** before most Berg and Gipfel tasks and some Hügel tasks. Never at Weg. Never in calm mode
unless she opens it. She can always skip it ("Ich lege los" / "Hemen başlıyorum" [CHECK]).

**How it works, without AI:**

1. The problem appears. A button: "Werkzeug wählen" / "Alet seç" [CHECK].
2. Her belt opens (only the tools she owns). She picks one or two, or "Ich weiss noch nicht" /
   "Henüz bilmiyorum".
3. Each task carries pre-written data:
   - `tools_good`: tools that crack it well, each with its own first hint;
   - `tools_possible`: tools that work but are slower, each with a line that says so warmly;
   - every other tool gets a generic line: "Probier es aus. Wenn es klemmt, darfst du wechseln." /
     "Dene bakalım. Takılırsan aleti değiştirebilirsin." [CHECK]
   - "I don't know yet" gets the two universal starters: Kleine Schwester and Zeichnen.
4. Nothing is blocked. She solves however she likes. The first hint she sees is the one for the
   tool she chose, so the choice changes the help, not the judgement.
5. **Check-in (Schoenfeld's control).** If she opens a second hint on a Berg task, KI-tty asks
   once: "Hilft dein Werkzeug? Willst du wechseln?" / "Aletin işe yarıyor mu? Değiştirmek ister
   misin?" [CHECK] This is the habit good solvers have and beginners lack: noticing a dead end.
6. After solving: "Welche Werkzeuge hast du am Ende benutzt?" (`MULTI`, never checked). If she
   wants, the task goes onto that tool's card on her belt (section 7).

Example data for ZE-H1:

```yaml
tools_good: [zerlegen]
tools_possible: [schon_gewusst, zeichnen]
tool_hint:
  zerlegen:      { de: "Wo kannst du sägen, damit es leicht wird?", tr: "Nereden kesersen kolaylaşır?" }   # TR [CHECK]
  schon_gewusst: { de: "Kennst du 13 × 10? Dann fehlt nur noch ein Stück.", tr: "13 × 10'u biliyor musun? O zaman bir parça kaldı." }   # TR [CHECK]
  zeichnen:      { de: "Zeichne das Beet. Wo ist es leicht zu zählen?", tr: "Tarhı çiz. Nerede saymak kolay?" }   # TR [CHECK]
transfer: [ZE-H2, ZE-B2, M5-C2]
```

---

## 6. Comparing ways

### 6.1 What the research suggests

Rittle-Johnson and Star (2007) had seventh graders study two correct ways of solving the same
equation side by side, or the same ways one after the other. Comparing side by side led to more
flexible use of methods. Star and Rittle-Johnson (2009) found a similar benefit for computational
estimation with fifth and sixth graders. A later study (Rittle-Johnson, Star and Durkin, 2009)
suggests that comparing methods helps most once the learner can already do at least one of them.
Number talks (Parrish) make the same move every day in classrooms: many ways, all recorded,
none crowned. Japanese problem-solving lessons use a similar whole-class comparison, often called
"neriage".

For KI-tty that means: **she commits first with her own way, then compares.** This is already the
rule in challenge-math.md section 5.3.

### 6.2 Rules that keep any way from becoming "the right one"

1. **Every way shown is correct.** Flawed ways belong to "KI-tty is wrong" stories, never to a
   comparison. Otherwise she learns that the odd one out is the wrong one.
2. **Every way wins at something.** When a set of ways is written, each must be the best on at
   least one question: fastest for these numbers, still works for big numbers, easiest to draw,
   easiest to explain to Babaanne, easiest to check. If one way wins everything, the set is rewritten.
3. **Her own way sits among them**, shown in her own steps (from her `EXPR` or `BUILD`), with no
   label. KI-tty never says "best", "smartest" or "correct way".
4. **The questions rotate**, and each has several accepted answers with their own reaction:
   - "Welcher Weg ist deinem am ähnlichsten?" / "Hangi yol seninkine en çok benziyor?"
   - "Welcher geht bei diesen Zahlen am schnellsten?" / "Bu sayılarda hangisi en hızlı?"
   - "Welcher klappt auch bei 23 × 47?" / "Hangisi 23 × 47'de de işe yarar?"
   - "Welchen könntest du Babaanne am leichtesten erklären?" / "Hangisini Babaanne'ye en kolay anlatırdın?"
   - "Welchen willst du nächstes Mal ausprobieren?" / "Bir dahaki sefere hangisini denemek istersin?"
5. **The checkable part is the mapping, not the ranking.** "Where is Deniz's 52 in Lina's
   picture?" (`CHOICE` on the picture: the 40 strip plus the 12 corner). Matching steps across ways
   is what makes comparison deep, and it has one right answer without making a way right.
6. **Ways are named after the tool and the friend:** "Lina hat gesägt", "KI-tty hat einen Schlüssel
   benutzt". That puts attention on the tool, not on who is cleverer.
7. **Mixing is allowed.** "Kannst du zwei Wege mischen?" is an occasional Gipfel extra.

### 6.3 Example: 13 × 14 (after ZE-H1)

| Way | Who | Steps | Wins at |
|---|---|---|---|
| A, four pieces | Lina | 10 × 10 + 10 × 4 + 3 × 10 + 3 × 4 = 100 + 40 + 30 + 12 = 182 | Easiest to draw and to check; every piece is tiny |
| B, two pieces | Deniz | 13 × 10 + 13 × 4 = 130 + 52 = 182 | Fewest steps, if you know 13 × 4 |
| C, a known square | KI-tty | 14 × 14 = 196; one row of 14 fewer: 196 − 14 = 182 | Fastest, but only if you happen to know 14 × 14 |
| Hers | the child | as she did it | (her own) |

Questions: "Which would you take for 23 × 47?" (A and B work; C needs a square nearby: every answer
gets a reaction that names what is true about it.) "Where is Deniz's 52 in Lina's picture?" (40 +
12). "Which is like yours?"

### 6.4 Example outside math: the monster word (after ZE-B2)

Lina cuts "Kinderzimmerfensterbank" from the front (Kinder, then Zimmer...); Deniz from the back
("It is a Bank. What kind? A Fensterbank. Which window? ..."); KI-tty cuts it in two first
(Kinderzimmer | Fensterbank) and then each half. Question: "Which way tells you fastest what the
thing is?" (Deniz's: the boss is at the end.) "Which way would you use for a Turkish word?"
(Front: the root comes first.) So the comparison itself teaches the grammar.

---

## 7. Her own toolbelt

### 7.1 What it is

A toolbelt (on screen, and on paper at her desk) that **grows only through use** and holds **her
own work**, not points.

- **No empty hooks.** Tools she has not met are not shown, not even as outlines. An outline of
  13 slots is a progress bar in disguise; this follows the synthesis decision to say "one is still
  hiding" only after she is done.
- **Each tool is a card she makes:** the tool picture (she picks its colour or draws her own in
  the notebook), her name for it, **her own example** from the naming step, and up to three
  favourite tasks where she used it, chosen by her (she can swap them). No counts of uses.
- **Where it has been:** small subject pictures (a number, a speech bubble, a leaf, a house) show
  the kinds of places she used the tool, one picture per kind at most. It shows breadth, and it
  cannot be counted up.
- **Tools never level up.** No bronze saw and golden saw, no "mastered", no stars. A tool is
  simply hers.
- **Combos at Gipfel:** when she uses two tools together (LI-G uses Liste, Kleine Schwester and
  Muster), she may tape them into a combo card and name it.
- **Her own tool:** she can invent a fourteenth tool: a name, a picture and one example where it
  helps. KI-tty answers with a pre-written line ("Ein neues Werkzeug! Zeig mir, wo es hilft." /
  "Yeni bir alet! Nerede işe yaradığını göster bana." [CHECK]) and it appears in the parent letter.

### 7.2 Away from the screen

- **The paper belt:** a printable strip (or drawn by hand in the KI-tty notebook) with her tools
  cut out and hung on a string at her desk. A new tool is drawn by her the day she names it.
- **Werkzeug der Woche / Haftanın aleti [CHECK]:** one tool goes on the fridge for a week. The
  family tries to spot it in daily life (Mama plans dinner backwards from the time guests arrive;
  Papa saws a long hike into stages). She tells KI-tty where she saw it next time (pre-written
  choices plus "somewhere else").
- **Explain a tool to someone:** a dinner card (modality-voice.md P9): she explains one tool to a
  parent or grandparent with her own example.

### 7.3 Why no points

Expected, tangible rewards for an activity that is already interesting tend to lower interest in
it (Deci, Koestner and Ryan's 1999 meta-analysis). A belt full of her own examples is the reward,
and it shows thinking, not quantity.

### 7.4 What the parent sees

In the weekly letter, in words: which tool she reached for this week, in her own phrasing; the
first time a tool crossed subjects ("This week Lina used the saw on a German word"); any tool she
invented. No counts, no "tools mastered".

---

## 8. Fitting it into the engine and the catalogue

### 8.1 New fields per story

| Field | Content |
|---|---|
| `tool` | The tool the task is built around (ZE, SW, ...) |
| `tool_stage` | `unnamed` (first meeting), `offered` (two tools), `belt` (which tool?), `after` (asked afterwards) |
| `tools_good`, `tools_possible` | For the "which tool?" moment |
| `tool_hint` | One first hint per tool in `tools_good` and `tools_possible`, in both languages |
| `transfer` | Task codes with the same tool, drawn on by the twins pattern |
| `compare_set` | Up to three pre-written ways, each with the question it wins at |

The belt itself needs a little saved state on the device: which tools she has named, her
nickname, her own example, her chosen favourite tasks.

### 8.2 Tagging the existing catalogue

Many existing tasks are already tool tasks. Suggested tags (to be checked when the catalogue is
rebuilt):

| Existing task | Tool |
|---|---|
| M3-S The train from Zürich | Rückwärts (KI-tty's way) and Was bleibt gleich? (Deniz's total change) |
| M4-S Egyptian multiplying | Zerlegen |
| M4-C2 Odd plus odd | Zeichnen (lonely socks) |
| M5-C2 Snapping a big chocolate bar | Zerlegen (a natural first meeting) |
| M9-C2 The fruit riddle | Was ich schon weiss |
| M11-C2 Handshakes | Kleine Schwester, Liste machen |
| M11-Su The big party | Rückwärts, Kleine Schwester |
| M13-C1 Ten squares | Muster suchen |
| M13-S1 The staircase | Zeichnen (two staircases make a rectangle) |
| M14-C2 KI-tty's homework | Augenmass, Kann das sein? |
| M14-S1 Gipfeli in a year | Augenmass, Zerlegen |
| M16-S1 Squares in squares | Liste machen, Kleine Schwester |
| M16-Su The painted cube | Kleine Schwester (a 2 by 2 by 2 cube first) |
| X1 Fair-test detective | Zerlegen |

### 8.3 In a session

- The toolbelt adds no new session block. A tool shows up inside the existing Weg, Hügel, Berg
  and Gipfel tasks.
- The **"which tool?" moment** sits before the session's peak (a Berg or Gipfel).
- A **twins** or **sorting** card fits the cool-down, with its reflection question ("Welches
  Werkzeug hat heute geholfen?").
- Tool of the week runs across subjects: the saw on Monday in math, on Wednesday in German, on
  Saturday in the kitchen.

### 8.4 Lehrplan 21

Lehrplan 21 mathematics names three kinds of action next to the content areas: operating and
naming, exploring and arguing, mathematising and representing [VERIFY wording]. The toolbelt
serves the second and third directly. Ask her teacher which strategy words the class already uses
(for example "zerlegen" is common in Swiss arithmetic) so the app's names match school.

---

## 9. Risks

| Risk | What it looks like | Response |
|---|---|---|
| **Names without use** | She can say "Kleine Schwester" but does not try smaller cases | Never quiz tool names. Names appear only next to her own examples. The twins pattern asks what two problems share, not what a tool is called |
| **Ritual fatigue** | A tool question before every task feels like homework | Only before Berg and Gipfel, always skippable, never at Weg or in calm mode |
| **Forcing a tool** | She is pushed to use the saw where her own idea is fine | The "which tool?" moment changes the help, never the acceptance. Any correct way is accepted. `tools_possible` lines are warm |
| **"The right tool" anxiety** | A perfectionist child worries about choosing wrongly | Many tasks have two good tools by design; KI-tty switches tools herself and says it is normal; the check-in invites switching |
| **One way crowned** | Comparison turns into "Deniz's way is best" | The rules in section 6.2, especially "every way wins at something" |
| **Collection as score** | The belt becomes a count to complete | No empty hooks, no counts, no upgrades; cards hold her own work |
| **Overlap with Boxenfunk** | Two routines compete | One routine: the toolbelt is the content of the Boxenfunk Plan call (section 2.1) |
| **Too many tools** | 13 is a lot for an 8-year-old | Met one by one over months, in four blocks; the last two may wait (section 10) |

---

## 10. Open questions and what I am unsure about

**For the owner**

1. **Thirteen tools or fewer?** Recommendation: all 13 over a school year, but blocks 1 to 3
   (11 tools) first; Was bleibt gleich? and Ganz gross, ganz klein only when she is often at Berg.
2. **Toolbelt or workshop** as the picture? Recommendation: toolbelt (portable, goes with her into
   every subject); "Werkstatt" could be the room where the belt hangs.
3. **May she rename tools?** Recommendation: yes, in text; KI-tty's voice keeps the default names.
4. **Name collision with X2** ("Werkzeugkiste der Forscherin"): keep both with different pictures,
   or rename X2 (for example "Messkoffer")? Recommendation: rename X2, so "Werkzeug" means thinking
   tool everywhere.
5. **Friends' names:** Lina and Deniz (synthesis, this file) or Mia and Emre (challenge-math.md)? **Decided: Lina and Deniz.**
   One pair is needed across the catalogue.
6. **Tool of the week** on the fridge: does it fit family life?

**Language checks [CHECK]**

- All Turkish tool names, especially Parçala, Bildiğimden başla, Örüntü ara (is "örüntü" the word
  Turkish primary schools use?), Tahmin et dene düzelt, Sondan başla, Gözlük değiştir, Ne aynı
  kalıyor?, En büyüğü en küçüğü, bölmeli kutu, İngiliz anahtarı.
- "evlerimizdekiler", "Kedinin kovaladığı köpek havlıyor", "Kediyi kovalayan köpek havlıyor", the
  KS-H Turkish sentence and its short forms, "gözlükçülerden" peeling.
- Whether "sprey" is the best example of a long one-syllable Turkish loanword.
- German: does her class say "zerlegen"? Is "Kann das sein?" natural for a Swiss 8-year-old
  (alternative: "Geht das auf?")?

**Facts to verify [VERIFY]**

- Schneehase ears shorter than Feldhase ears (SW-B bridge).
- The temperature drop of about 6 degrees per 1000 metres as a rule of thumb, and Jungfraujoch at
  about 3500 metres (MU-B).
- Cress sprouting in the dark and on cotton (ZE-G); slow sprouting in a fridge.
- Rough drop count per teaspoon (AU-B uses only her own count, so the task does not depend on it).
- Lehrplan 21 wording of the three kinds of mathematical action (section 8.4).
- Research summaries in sections 1.2 and 6.1 are from memory of the published work; the details
  (grades, designs) should be checked before they are quoted to anyone else.

**Overlaps I noticed with other proposals**

- Cress builds on science-and-thinking.md; paper folding layers on a challenge-math.md home
  mission; vowel harmony on L1; evlerimizde and gözlükçü on challenge-language.md. Each task here
  adds the tool angle and links back. A winter-shadow task and a -lık word task were dropped from
  this file because science-and-thinking.md and challenge-language.md already have them.
