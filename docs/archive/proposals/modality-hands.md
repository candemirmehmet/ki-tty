> **Archived 2026-12-04.** Superseded by [SPEC.md v0.4](../../SPEC.md) and the [catalogue](../../catalogue.md). Where this file disagrees with them (names, family, rules, scope), they win. Kept as source material and history.

# KI-tty: Learning through the hands (proposal)

Status: **proposal, for discussion**. Nothing here changes SPEC.md until it is approved.
Date: 2026-12-04
Part of the modality set: `modality-framework.md` (the frame), `modality-movement.md`,
`modality-voice.md` and this file. Uses the challenge ladder (Warm-up, Climb, Steep, Summit).

This document is about **writing by hand, drawing, building, folding, cutting and sorting real
objects**, and how a laptop app with no camera, no stylus and no AI can still send a child to
paper and bring her back.

How claims are marked:
- **Research** names a concept and the researchers. No study, effect size or number is invented.
- **Rule of thumb** is a design choice consistent with the research but not itself tested.
- **[CHECK]** marks German or Turkish wording, or a physical fact, to confirm before shipping
  (native-speaker review or the facts check in SPEC section 11).
- **[NEEDS DECISION]** marks a choice for the parent.

---

## 1. Why the hands help (briefly and honestly)

**Handwriting and letters.** Several studies compared learning new letters or letter-like shapes
by handwriting versus typing. Marieke Longcamp, Jean-Luc Velay and colleagues found better
recognition after handwriting, in preschool children (2005) and in adults learning unfamiliar
characters (2008), with the clearest gains on letters that are easily confused with their mirror
image. Karin James and Laura Engelhardt (2012) found that in children who could not yet read,
printing letters free-hand, more than tracing or typing them, later engaged brain areas used in
reading. A plausible reading of this work: producing a letter yourself, with all your imperfect
attempts, forces you to notice what makes that letter that letter.

What this means here, honestly: she already reads and writes German well, so handwriting is not
magic for everything. The benefit is most likely where the symbols are **new or easily confused**.
For her, that is the Turkish letters ç, ğ, ı, ö, ş, ü (and İ/I), where a small mark changes the
word (kır/kir, çam/cam). That is where this proposal puts most of its handwriting.

A caution: the much-quoted "laptop versus longhand notes" study (Pam Mueller and Daniel
Oppenheimer, 2014) was done with university students, and a later large replication (Heather Urry
and colleagues, 2021) did not confirm its main claim. It is not evidence for this app.

**Writing costs attention until it is automatic.** Virginia Berninger and Steve Graham, among
others, describe how handwriting that is not yet fluent uses up working memory that would
otherwise go to thinking and composing. At 8 her German handwriting is probably becoming fluent;
her Turkish spelling is not. **Rule of thumb:** hard thinking tasks ask for very little writing,
and writing practice tasks ask for very little hard thinking. Never both at once.

**Drawing to learn.** Logan Fiorella and Richard Mayer list drawing among the "generative"
learning strategies (*Learning as a Generative Activity*, 2015), and Peggy Van Meter and Joanna
Garner reviewed learner-generated drawing (2005). Both stress that drawing helps when the drawing
**shows the structure** of the problem and when the learner gets some support; it does not help
when it becomes decoration. Mary Hegarty and Maria Kozhevnikov (1999) found that schematic
drawings (showing relations) went with better math problem solving, while pictorial detail did
not. Hence KI-tty's rule: **boxes and dots, no cat fur.** Separately, Jeffrey Wammes, Melissa Meade
and Myra Fernandes (2016) found that adults remembered words better after drawing them than after
writing them. That supports quick sketches in the notebook, though it was not tested with children
of her age.

**Manipulatives.** Kira Carbonneau, Scott Marley and James Selig's meta-analysis (2013) found that
learning with concrete objects helps on average, but the effect varies a lot and depends on how
clearly the objects are linked to the symbols. David Uttal and colleagues warned that a child may
treat a manipulative as an interesting thing in itself rather than as a stand-in for a number
("dual representation"), and colourful, detailed objects make this worse. Emily Fyfe, Nicole McNeil
and colleagues reviewed **concreteness fading** (2014): start with the object, then a simple
drawing, then the symbol. This matches Jerome Bruner's enactive, iconic and symbolic steps. In
practice: plain LEGO bricks, coins and paper strips, always followed by a drawing or a number on
screen. Montessori materials and Cuisenaire rods come from strong teaching traditions; the general
manipulatives evidence above applies to them, but this proposal does not claim more.

**Folding, cutting and spatial thinking.** Spatial skill is associated with math achievement
(reviewed by Kelly Mix and Yi-Ling Cheng, 2012), and a meta-analysis by David Uttal and colleagues
(2013) found that spatial skills improve with practice. Folding and cutting paper is cheap spatial
practice with a built-in answer: you unfold and look. Whether this particular practice raises her
math is not proven; it is good thinking either way.

**Real audiences.** A postcard to Dede, a mini book for Babaanne: writing for a real reader is a
long-standing principle of writing teaching. It is the main way this proposal makes Turkish
writing feel like something other than homework.

---

## 2. What works on screen and what belongs on paper

| Works well on the laptop | Belongs on paper or the table |
|---|---|
| Choosing between 2 to 4 pictures | Forming letters (a trackpad is not a pencil: no pressure, no grip, wrong muscles) |
| Arranging tiles: letters, words, coins, wagons, page numbers | Drawing to think (sketches need speed and mess) |
| Typing a number on a big on-screen number pad | Folding and cutting |
| Predicting a fold or a cut, then watching an animation | Building with LEGO, sorting real things |
| Simulations (float or sink, shadows, falling paper) | Experiments with water, sun, beans |
| Short rough marks with the cursor (a route on a map) | Writing words and sentences, especially in Turkish |

**Honest verdict on tracing letters with a trackpad: do not build it.** The finger slides with
no resistance, the hand is in the wrong position, and the letter appears on a different surface
from where the finger is. Any tracing feature would practise something other than handwriting.
On-screen letter work is limited to **recognising and arranging** letters (tiles); **forming**
letters happens on paper.

**Typing Turkish letters:** a Swiss keyboard has ö and ü but no ç, ğ, ı, ş. The app should offer an
on-screen letter bar (ç ğ ı İ ö ş ü) wherever she arranges or enters Turkish.
**[NEEDS DECISION]** On-screen letter bar (recommended: no setup, same on every Mac) or adding the
Turkish keyboard layout in macOS.

---

## 3. Hand patterns the app can use (12)

Each pattern is a reusable mission shape, so many scenarios share one screen design.

### P1. The KI-tty notebook (KI-tty-Heft / KI-tty defteri)
- **What:** one paper notebook for every hand mission. Squared paper (Swiss "Häuschenpapier")
  suits sketches, nets and LEGO plans. Each mission gets a page: KI-tty gives a short page title
  to write at the top and the date in words.
- **Why:** one place to look. The notebook, not a score, is how a parent sees her thinking
  (review-request question 4). Crossing out is allowed and encouraged: "Forscherinnen
  radieren nicht, sie streichen durch." / "Kâşifler silmez, üstünü çizer." [CHECK]
- **Return path:** the mission's own report on screen; the page stays as the record.
- **Fallback:** loose paper in a folder.
- **[NEEDS DECISION]** Buy a dedicated A5 squared notebook (recommended), or loose sheets.

### P2. Draw first (Zuerst zeichnen / Önce çiz)
- **What:** for a word problem, the number pad stays locked until she taps "I have drawn it".
  KI-tty then shows her own sketch, rough and schematic, for comparison.
- **Why:** generative drawing; schematic drawings support problem solving (section 1).
- **Return path:** number entry, then the Why step.
- **Fallback:** a drag-and-drop sketch kit on screen (boxes, dots, lines).

### P3. Write, then compare (Schreib, dann vergleich / Yaz, sonra karşılaştır)
- **What:** she writes on paper first, then reveals KI-tty's version and compares letter by
  letter. She says what she found ("same", "I changed something", "KI-tty's is different"), and
  nothing is counted.
- **Why:** writing from memory, then checking it herself, gives the attention to detail that letter
  learning needs, without a teacher's red pen.
- **Return path:** self-check reveal, sometimes followed by a tile task the app can check.
- **Fallback:** arrange letter tiles on screen instead of writing.

### P4. Build and enter (Bau es / Yap ve gir)
- **What:** LEGO bricks (or blocks, or paper strips cut from squared paper) as number rods, in the
  spirit of Cuisenaire rods. She builds, counts or measures, then enters a number or chooses.
- **Why:** manipulatives work best when linked to symbols right away (concreteness fading).
  Plain bricks, not minifigures.
- **Return path:** number entry or multi-choice.
- **Fallback:** on-screen bricks.

### P5. Fold and cut: predict before you unfold (Falten und schneiden / Katla ve kes)
- **What:** KI-tty shows the folds as an animation. She folds, then **predicts on screen** what
  will appear (picture choice) before she cuts and unfolds. The paper itself is the check.
- **Why:** spatial reasoning with an instant, honest answer from the paper.
- **Return path:** choice before cutting, then "Was it what you guessed? Yes / No / A bit" (as in
  science, no wrong answer for the prediction), then a reason.
- **Fallback:** the same fold and cut as an animation she steps through with the arrow keys.

### P6. Sort real things (Sortieren / Ayır)
- **What:** she sorts real objects into piles on the table (float or sink, coins, word cards),
  then mirrors her piles on screen by dragging tiles into the same baskets.
- **Why:** physical sorting first, symbolic sorting second.
- **Return path:** tile sorting, which the app can check or, for science, compare with the
  usual result.
- **Fallback:** sort the tiles on screen only.

### P7. Cut-out card sets (Kärtchen / Kartlar)
- **What:** printable A4 sheets of cards (words, suffix wagons, nets) that she cuts out with child
  scissors. Or she writes the cards herself on paper strips, which adds handwriting.
- **Why:** cards on a table can be moved, compared and stacked faster than on screen, and writing
  the cards is short, purposeful handwriting.
- **Return path:** arrange the same cards as tiles on screen.
- **Fallback:** on-screen cards only.

### P8. Turkish letter workshop (Harf atölyesi / Buchstaben-Werkstatt)
- **What:** short, playful handwriting of ç, ğ, ı, ö, ş, ü (and İ/I): big, normal and tiny;
  in words where the mark changes the meaning; on cards and postcards for family.
- **Why:** this is where handwriting research applies most directly to her (section 1).
- **Letter shapes:** she writes the base letters exactly as she does at school and only adds the
  marks. Never teach a second letter style. [CHECK with the teacher: probably Swiss
  "Basisschrift".]
- **Return path:** tile tasks and self-check.
- **Fallback:** letter tiles on screen.

### P9. My mini book (Mein Mini-Buch / Benim minik kitabım)
- **What:** one A4 sheet, folded and cut once, becomes an 8-page booklet. She writes one sentence
  per page, in German, Turkish or both, and draws.
- **Why:** a real object, a real reader (Babaanne, Dede, a friend), and the fold itself is a
  spatial puzzle.
- **Return path:** a page-number puzzle the app can check; the story itself is not checked.
- **Fallback:** a "book" of 4 notebook pages.

### P10. Maps from above (Karte / Harita)
- **What:** she follows KI-tty's spoken directions on a printed village map with a pencil, or
  draws her own maps (her room from above, her way to school).
- **Why:** perspective taking, left and right, and direction words in both languages.
- **Return path:** choose where she ended up; her own maps go to a parent-check card.
- **Fallback:** move a marker on the on-screen map with the arrow keys.

### P11. Nature journal (Forschertagebuch / Doğa defteri)
- **What:** observe and draw the same thing over several days (bean, shadow, ice). One small
  drawing per day, dated in words.
- **Why:** drawing makes her look closely; the series shows change she would not notice in a single
  look. It fits the science flow (Predict, Try, Explain).
- **Return path:** choose which drawing or picture matches what happened.
- **Fallback:** the simulation, with KI-tty's own diary pictures.

### P12. Coins, cards and dice (Münzen, Karten, Würfel / Para, kart, zar)
- **What:** real Swiss coins, playing cards and dice as material for puzzles she solves alone or
  with a parent. **Never against anyone, KI-tty included.** Shared goals only ("Can we find all
  the ways together?").
- **Why:** coins are bundles you can hold (M8); dice and cards make chance and number tangible.
- **Return path:** coin tiles, number entry.
- **Fallback:** on-screen coins and dice.

---

## 4. Scenarios (25)

| Level | Count | IDs |
|---|---|---|
| Warm-up (about 2,000 rpm) | 6 | H-W1 to H-W6 |
| Climb (about 4,000 rpm) | 9 | H-C1 to H-C9 |
| Steep (about 6,000 rpm) | 6 | H-S1 to H-S6 |
| Summit (about 8,000 rpm, optional) | 4 | H-SU1 to H-SU4 |

By subject: math 11, language 9 (6 of them strengthen Turkish writing), science 5.

**Writing budget (rule of thumb):** Warm-up and Climb ask for at most a few words or one short
line. Steep and Summit are about folding, building, sorting and thinking, with at most a handful
of words. A harder level never means more writing.

| ID | Level | Subject | Title | Pattern | Printable |
|---|---|---|---|---|---|
| H-W1 | Warm-up | Math | The coin that is too small | P12, P6 | |
| H-W2 | Warm-up | Math | Grab, guess, bundle | P4 | |
| H-W3 | Warm-up | Turkish | Six special letters | P8 | |
| H-W4 | Warm-up | German | Word bricks | P4, P7 | |
| H-W5 | Warm-up | Science | The float or sink tray | P6 | |
| H-W6 | Warm-up | Turkish | Breakfast for Babaanne | P8, P3 | S3 (optional) |
| H-C1 | Climb | Math | Cats on the train (draw first) | P2 | |
| H-C2 | Climb | Math | Paper strip pieces | P5 | |
| H-C3 | Climb | Math | One Franken, five coins | P12 | |
| H-C4 | Climb | Math | The hole in the middle | P5 | |
| H-C5 | Climb | German + Turkish | Where am I? The village map | P10 | S4 |
| H-C6 | Climb | Turkish | A puzzle for Dede | P8, P3 | S1 |
| H-C7 | Climb | Turkish | KI-tty's funny postcard | P8, P2 | S2 |
| H-C8 | Climb | Science | The shadow diary | P11 | |
| H-C9 | Climb | Science | The bean diary | P11 | |
| H-S1 | Steep | Math | Make your own die | P5, P7 | S5 |
| H-S2 | Steep | Math | All the ways with five coins | P12 | |
| H-S3 | Steep | Math | Stubborn numbers | P4 | |
| H-S4 | Steep | Turkish | Listen to the last vowel | P7, P6 | S6 |
| H-S5 | Steep | German + Turkish | The one-cut book | P9 | |
| H-S6 | Steep | Science | The fair helicopter test | P5 | S7 |
| H-SU1 | Summit | Math | One cut, one star | P5 | |
| H-SU2 | Summit | Turkish | The pocket train | P7, P8 | S8 |
| H-SU3 | Summit | Science | The paper bridge | P5 | |
| H-SU4 | Summit | Math | The staircase shortcut | P4, P2 | |

---

### H-W1. The coin that is too small
- **Level:** Warm-up. **Subject:** Math (M8 Franken and Rappen, KI-tty mistake "the bigger coin is
  worth more").
- **Situation:** Mum's purse is emptied onto the table. KI-tty wants to line the coins up "from
  small to big".
- **KI-tty says:** "Leg die Münzen in eine Reihe: von der kleinsten bis zur grössten. Ganz
  einfach nach Grösse." / "Paraları sıraya diz: en küçükten en büyüğe. Sadece boyuna bak."
- **Materials:** one of each Swiss coin: 5, 10, 20 Rappen, ½, 1, 2, 5 Franken (or as many as are
  at hand).
- **Hands:** she lines the real coins up by size, laying neighbours edge to edge to compare.
- **Report back:** arrange coin tiles by size on screen. **Correct:** 5 Rp, ½ Fr, 10 Rp, 20 Rp,
  1 Fr, 2 Fr, 5 Fr. Then: "Which coin is in a surprising place?" Choice. **Correct:** the ½
  Franken (worth 50 Rappen, but smaller than the 10 and 20 Rappen coins). [CHECK at home with a
  ruler: facts check.]
- **Hints:** (1) "Lay two coins on top of each other. Which one peeks out?" (2) "Look at the
  ½ Franken and the 20 Rappen. Which is bigger? Which is worth more?"
- **Fallback:** coin tiles drawn to true relative size on screen, which she can drag on top of each
  other.
- **Safety:** wash hands after handling coins.

### H-W2. Grab, guess, bundle
- **Level:** Warm-up. **Subject:** Math (M2 Bundles of ten, estimation).
- **Situation:** KI-tty grabs two paws full of pasta. "So many! Maybe a hundred?"
- **KI-tty says:** "Nimm zwei Hände voll. Rate zuerst: Wie viele sind es? Dann mach Zehnerhäufchen."
  / "İki avuç al. Önce tahmin et: kaç tane? Sonra onarlı yığınlar yap." [CHECK]
- **Materials:** dry pasta, dried beans or small LEGO bricks; optionally small cups for the tens.
- **Hands:** writes her guess in the notebook first (one number), then builds piles of ten and
  counts the piles and the leftovers.
- **Report back:** two steppers ("piles of ten", "left over"), then she types the total.
  **Check:** the total must equal 10 × piles + leftovers (for example 3 piles and 4 left over is
  34). If she types 43, KI-tty says: "Hmm, 3 Zehner und 4 Einer. Wie viele Zehner hat 43?"
  KI-tty then names her guess next to the count without judging it: "Du hast 30 geraten, es sind
  34. Raten wird mit Üben besser." [CHECK]
- **Hints:** (1) "Count to ten, push the pile aside, start again." (2) "How many single ones are
  in each pile?"
- **Fallback:** a pile of dots on screen to drag into ten-frames.
- **Safety:** nothing in the mouth (dried beans are not eaten raw).

### H-W3. Six special letters
- **Level:** Warm-up. **Subject:** Turkish writing (L1 to L3 groundwork, P8).
- **Situation:** KI-tty has found six letters that "wear something": a tail, dots, a little bowl, or
  nothing at all where a dot should be.
- **KI-tty says:** "Schreib jeden Buchstaben dreimal: riesig, normal und winzig." / "Her harfi üç kez
  yaz: kocaman, normal ve minicik."
- **Materials:** notebook, pencil.
- **Hands:** writes ç, ğ, ı, ö, ş, ü three times each in three sizes (changing size is good
  graphomotor variety and keeps it playful). Then circles the **funniest** one, never "the most
  beautiful".
- **Report back:** two tile sorts. (1) By what the letter wears: tail (ç, ş), dots (ö, ü), little
  bowl (ğ), lost its dot (ı). (2) "Which of these are also in German?" **Correct:** ö and ü; only
  Turkish: ç, ğ, ı, ş.
- **Hints:** (1) "Look at the bottom of ç and ş." (2) "Think of a German word with ü. Grün?"
- **Fallback:** sort the letter tiles on screen without writing.
- **Bonus line:** "Und der grosse Bruder von i? İ, mit Punkt!" / "Peki i'nin büyük harfi? İ, noktalı!"
  [CHECK]

### H-W4. Word bricks
- **Level:** Warm-up. **Subject:** German (L2 Wörter-Lego, compound words).
- **Situation:** KI-tty has stuck words on LEGO bricks and builds a "Schuhhand".
- **KI-tty says:** "Schreib die Wörter auf Klebeband und kleb sie auf Legosteine. Bau neue Wörter!"
  / "Kelimeleri bantlara yaz, Lego parçalarına yapıştır. Yeni kelimeler yap!"
- **Materials:** 6 LEGO bricks, masking tape (or small paper labels), pencil.
- **Hands:** writes Haus, Baum, Apfel, Tür, Schuh, Hand on six labels (short handwriting) and
  snaps bricks together in pairs.
- **Report back:** arrange two word tiles; KI-tty has a pre-written reaction for all 30 ordered
  pairs: a real word (Apfelbaum, Baumhaus, Haustür, Hausschuh, Handschuh) or a fantasy word
  ("Ein Schuhbaum! Wächst da mein Schuh?"). No wrong answers: this is a warm-up. Then: "Is a
  Handschuh a kind of hand or a kind of shoe?" **Correct:** a kind of shoe; the last brick is the
  boss (links to A2.2). Turkish contrast: "Auf Türkisch heisst er eldiven. Gar kein Lego-Wort!" /
  "Türkçede eldiven deniyor. Hiç Lego kelimesi değil!" [CHECK]
- **Hints:** (1) "Which brick comes last? That is what the thing is." (2) "A Hausschuh: a kind of
  house or a kind of shoe?"
- **Fallback:** on-screen word bricks.

### H-W5. The float or sink tray
- **Level:** Warm-up. **Subject:** Science (S2 Float or sink).
- **Situation:** KI-tty is about to wash the dishes and wonders what will float.
- **KI-tty says:** "Mach zwei Häufchen: Was schwimmt, was sinkt? Erst raten, dann ausprobieren." /
  "İki yığın yap: Hangisi yüzer, hangisi batar? Önce tahmin et, sonra dene."
- **Materials:** a bowl of water on a towel; apple, grape, cork, coin, metal spoon, dry pasta,
  wooden clothes peg, LEGO brick. Two paper labels she writes herself: "schwimmt / sinkt" or
  "yüzer / batar".
- **Hands:** sorts the dry objects into two piles by prediction, then tests each one and moves the
  surprises to the other pile.
- **Report back:** drag object tiles into "floated" and "sank". The app compares with the usual
  result (apple, cork and peg float; coin, spoon and pasta sink; grape usually sinks; LEGO depends
  on trapped air [CHECK at home]). A difference starts the existing "Real things are sometimes
  different! What might have changed?" path.
- **Hints:** (1) "Hold each thing in your hand first: heavy for its size?" (2) "Watch the LEGO
  brick: is there air inside?"
- **Fallback:** the S2 float or sink simulation.
- **Safety:** Together; towel under the bowl, wipe up spills.

### H-W6. Breakfast for Babaanne
- **Level:** Warm-up. **Subject:** Turkish writing (vocabulary, special letters).
- **Situation:** Babaanne is coming for a Turkish breakfast. KI-tty has drawn the table but
  forgot the labels.
- **KI-tty says:** "Babaanne kommt zum Frühstück! Schreib die Namen auf Türkisch dazu." /
  "Babaanne kahvaltıya geliyor! Her şeyin adını yaz."
- **Materials:** printable sheet S3 (breakfast table picture) or she draws the table herself;
  pencil.
- **Hands:** writes labels: çay, şeker, süt, peynir, zeytin, ekmek, bal, domates. Warm-up
  version: the words are shown on screen to copy (copying is real handwriting practice). Climb
  version (later): from memory, then compare (P3).
- **Report back:** self-check against KI-tty's labelled picture; then a tile task: "Which words
  needed a special letter?" **Correct:** çay, şeker, süt. Bonus: "And the word on top, kahvaltı?"
  **Correct:** yes, ı.
- **Hints:** (1) "Say it slowly: ç-a-y. Which sound is special?" (2) "Look at the letter bar
  from the letter workshop."
- **Fallback:** drag the word tiles onto the picture.
- **Life bridge:** she lays her labels on the real table next time there is a Turkish breakfast.

### H-C1. Cats on the train (draw first)
- **Level:** Climb. **Subject:** Math (M5 Equal groups, three factors).
- **Situation:** KI-tty's cat friends take the train to Zürich.
- **KI-tty says:** "Ein Zug hat 3 Wagen. Jeder Wagen hat 4 Fenster. In jedem Fenster sitzen 2
  Katzen. Wie viele Katzen fahren mit? Zeichne zuerst!" / "Bir trenin 3 vagonu var. Her vagonda
  4 pencere var. Her pencerede 2 kedi oturuyor. Trende kaç kedi var? Önce çiz!"
- **Materials:** notebook, pencil.
- **Hands:** draws the problem as boxes and dots (KI-tty: "Keine Katzenhaare zeichnen! Kästchen
  und Punkte reichen." / "Kedi tüyü çizme! Kutular ve noktalar yeter." [CHECK]).
- **Report back:** number pad unlocks after "I have drawn it". **Correct:** 24. Why step: (A) 3
  wagons with 8 cats each; (B) [adds the story numbers] 3 + 4 + 2 = 9; (C) [forgets a level] 4
  times 2 is 8, done. KI-tty then shows two sketches: hers, and a smarter one ("1 wagon = 8, then
  3 wagons").
- **Hints:** (1) "Draw just one wagon first." (2) "How many cats in one wagon?" (3) "Now copy that
  wagon."
- **Fallback:** on-screen sketch kit (boxes and dots).

### H-C2. Paper strip pieces
- **Level:** Climb. **Subject:** Math (M7 Parts of a whole, KI-tty mistake "more parts, bigger
  pieces").
- **Situation:** KI-tty wants "an eighth of the Zopf, because 8 is more than 4".
- **KI-tty says:** "Falte drei Streifen: einen in 2, einen in 4, einen in 8 gleiche Teile." /
  "Üç şerit katla: birini 2, birini 4, birini 8 eşit parçaya."
- **Materials:** three equal paper strips (cut lengthwise from A4 with child scissors), pencil.
- **Hands:** folds in half once, twice, three times; opens and draws lines on the folds; lays the
  strips one above the other.
- **Report back:** (1) Choice: "Which piece is bigger: a quarter or an eighth?" **Correct:** a
  quarter. (2) Number: "How many eighths cover one quarter?" **Correct:** 2. (3) Number: "How many
  folds for 16 pieces?" **Correct:** 4.
- **Hints:** (1) "Lay the strips exactly on top of each other." (2) "Each fold does what to every
  piece?" (3) "2, 4, 8, and then?"
- **Fallback:** on-screen strips that fold when she clicks.
- **KI-tty after correction:** "Oh! Mehr Teile, kleinere Stücke. Da habe ich mich vertan. Danke!" /
  "Aa! Daha çok parça, daha küçük parça. Yanılmışım. Teşekkürler!"

### H-C3. One Franken, five coins
- **Level:** Climb. **Subject:** Math (M8 Franken and Rappen).
- **Situation:** The Kiosk only takes exact money and KI-tty's paw can hold exactly five coins.
- **KI-tty says:** "Mach einen Franken mit genau fünf Münzen." / "Tam beş bozuk parayla bir frank
  yap." [CHECK]
- **Materials:** a coin bowl: one ½ Fr, five 20 Rp, three 10 Rp, two 5 Rp, plus one 1 Fr and one
  2 Fr as decoys.
- **Hands:** tries combinations with real coins.
- **Report back:** drag coin tiles into KI-tty's paw. **Check (rules, not one answer):** sum is 100
  Rappen and exactly 5 coins. Valid: 50+20+20+5+5, 50+20+10+10+10, 20+20+20+20+20. If the sum is
  off, KI-tty counts up with her; if the number of coins is off: "Zähl die Münzen mit mir."
- **Hints:** (1) "Start with the ½ Franken. How much is still missing?" (2) "Can five of the same
  coin do it?"
- **Fallback:** on-screen coins.
- **Leads to:** H-S2 (all the ways).

### H-C4. The hole in the middle
- **Level:** Climb. **Subject:** Math (shapes and symmetry, a "not designed yet" topic).
- **Situation:** KI-tty wants a window in the middle of a paper, but cutting from the edge is
  "cheating".
- **KI-tty says:** "Falte das Papier zweimal. Schneide die gefaltete Ecke ab. Was siehst du, wenn
  du es aufmachst? Rate zuerst!" / "Kâğıdı iki kez katla. Katlanmış köşeyi kes. Açınca ne
  göreceksin? Önce tahmin et!"
- **Materials:** a square of paper (made from A4: fold one corner down to the opposite edge, cut off
  the strip), child scissors.
- **Hands:** folds in half, then in half again so that the folded corner is the paper's centre;
  cuts that corner off with one straight cut; unfolds.
- **Report back:** prediction before cutting (picture choice): a triangle / a diamond (four equal
  sides) / a circle / two small holes. **Correct:** a diamond in the middle. Then: "Was it what you
  guessed?" Yes / No / A bit. Then: "How many sides?" **Correct:** 4.
- **Hints:** (1) "Which corner is the middle of the paper? Find it before you cut." (2) "Your cut
  is one line. How many times will you see it when you open?"
- **Fallback:** animated fold and cut, stepped with the arrow keys.
- **Safety:** child scissors only.
- **Leads to:** H-SU1.

### H-C5. Where am I? The village map
- **Level:** Climb. **Subject:** German and Turkish (direction words), thinking (perspective).
- **Situation:** KI-tty is lost in a village and phones for directions.
- **KI-tty says (German mode):** "Du stehst vor der Schule. Geh geradeaus bis zum Kiosk. Dort gehst
  du rechts. Bei der Bäckerei gehst du links. Wo bist du?" (Turkish mode): "Okulun önündesin.
  Büfeye kadar düz git. Orada sağa dön. Fırının orada sola dön. Neredesin?" [CHECK]
- **Materials:** printable village map S4, pencil, optionally a LEGO figure as walker.
- **Hands:** draws the route with a pencil while listening (each instruction can be replayed).
  Then labels three places on the map in **both** languages by hand: Schule / okul, Bäckerei /
  fırın, Bahnhof / istasyon.
- **Report back:** choose the place where she ended. **Correct:** Spielplatz / oyun parkı.
  Design requirement for the illustrator: the route walks **down** the page at the turn, so a
  walker's right is the page's left; a left/right mix-up ends at the Post, and a missed turn at
  the Bahnhof. Each wrong end has a gentle reaction ("Hmm, dreh die Karte so, dass du nach oben
  läufst.").
- **Hints:** (1) "Put your LEGO figure on the map and walk it." (2) "Turn the map so you walk
  upward." (3) "Which hand do you write with? That is ... ?" (check handedness with the parent
  first)
- **Fallback:** move a marker on the on-screen map with the arrow keys.
- **Life bridge:** draw your own way to school; **parent-check card:** "Walk the route together
  this week. She leads with her map."

### H-C6. A puzzle for Dede
- **Level:** Climb. **Subject:** Turkish writing.
- **Situation:** Dede loves puzzles. KI-tty made one, but he wants her to fill it in first.
- **KI-tty says:** "Ein Rätsel für Dede! Schreib die Namen der Bilder auf Türkisch. Die ersten
  Buchstaben ergeben ein geheimes Wort." / "Dede için bir bulmaca! Resimlerin adını yaz. İlk
  harfler gizli bir kelime yapıyor."
- **Materials:** printable sheet S1 (five pictures, each with one box per letter), pencil.
- **Hands:** writes göz (eye), üzüm (grapes), nar (pomegranate), elma (apple), şemsiye (umbrella)
  in the boxes. The boxes show how many letters each word has.
- **Report back:** build the secret word from letter tiles, which include decoys (g/ğ, u/ü, s/ş).
  **Correct:** güneş (sun). If she builds "gunes", KI-tty does not judge: "Hmm, schau dir dein
  zweites Bild an. Wie schreibst du üzüm?" Then self-check of all five words against KI-tty's
  filled-in sheet.
- **Hints:** (1) "Say each word slowly and listen for special sounds." (2) "Count the boxes: they
  tell you how many letters." (3) "The secret word is up in the sky."
- **Fallback:** fill the boxes with letter tiles on screen.
- **Life bridge:** give the sheet to Dede (or send a photo of it from a parent's phone). She makes
  a puzzle for him with her own word (the template has empty boxes).

### H-C7. KI-tty's funny postcard
- **Level:** Climb. **Subject:** Turkish writing (KI-tty mistake: dropping the marks).
- **Situation:** KI-tty wrote a postcard to Dede and drew pictures, but her pictures look strange:
  a picnic in the dirt, a tree made of glass, swimming in a football goal, and a cat's tip.
- **KI-tty says:** "Ich habe Dede eine Karte geschrieben. Aber meine Bilder sind komisch. Warum
  wohl?" / "Dede'ye kart yazdım. Ama resimlerim çok tuhaf oldu. Neden acaba?" [CHECK apostrophe
  after Dede, see language-modules open point 5]
- **Materials:** printable postcard S2 (KI-tty's sentences and her funny pictures, with an empty
  box next to each), pencil.
- **The four lines (KI-tty's version, then the intended one):** "Kirda piknik yaptık." (in the
  dirt) / "Kırda piknik yaptık." (in the countryside); "Bahçede bir cam ağacı var." (glass tree) /
  "çam ağacı" (pine tree); "Golde yüzdük." (in the goal) / "Gölde yüzdük." (in the lake); "Uç kedi
  gördüm." (tip cat) / "Üç kedi gördüm." (three cats). [CHECK all four]
- **Hands:** in each empty box she draws what KI-tty **meant** and writes the corrected word under
  it.
- **Report back:** for each line, pick the missing letter from a pair of tiles (ı/i, ç/c, ö/o,
  ü/u). **Correct:** ı, ç, ö, ü. KI-tty: "Oh! Ein Strich, ein Punkt, und alles ist anders. Danke!" /
  "Aa! Bir çizgi, bir nokta, her şey değişiyor. Teşekkürler!"
- **Hints:** (1) "Read KI-tty's word out loud exactly as it is written." (2) "Which picture fits
  the word? Which picture did she want?"
- **Fallback:** drag the right letter into KI-tty's words on screen.
- **Your turn:** she writes one sentence for Dede where one mark changes everything, and draws
  both meanings.

### H-C8. The shadow diary
- **Level:** Climb. **Subject:** Science (S3 Light and shadows).
- **Situation:** KI-tty's LEGO friend stands on a paper in the sun. "Does his shadow stay put?"
- **KI-tty says:** "Zeichne den Schatten nach: nach dem Frühstück, am Mittag und nach der Schule." /
  "Gölgenin etrafını çiz: kahvaltıdan sonra, öğlen ve okuldan sonra."
- **Materials:** a sheet of paper taped to a sunny windowsill or balcony table (the paper must not
  move), a LEGO figure or a pencil standing in a lump of modelling clay, a pencil.
- **Hands:** traces the shadow outline three times on the same paper, writing the time of day in
  words next to each outline.
- **Report back:** (1) Choice: "Which shadow was shortest?" **Correct:** at midday. (2) Choice:
  "Which way did the shadow turn?" **Correct:** the same way as clock hands (in Switzerland, as
  everywhere north of the equator). KI-tty: "Vielleicht drehen sich die Uhrzeiger deshalb so
  herum!" [CHECK wording; the sundial link is a real historical explanation, keep it as
  "vielleicht"]
- **Hints:** (1) "Where is the sun at each drawing? Point, but never look at it." (2) "Lay a pencil
  along each shadow. Which way does it go?"
- **Fallback:** the S3 simulation with a moving sun. On a grey day: "Heute keine Sonne. Morgen
  vielleicht!" and the mission waits on the shelf.
- **Safety:** never look at the sun (house rule 9).
- **Note:** in December the Swiss sun is low and shadows are long all day; a nice observation in
  itself.

### H-C9. The bean diary
- **Level:** Climb. **Subject:** Science (S4 What plants need).
- **Situation:** KI-tty says: "Pflanzen wollen Licht, also kommen zuerst die Blätter!" / "Bitkiler
  ışık ister, o yüzden önce yapraklar çıkar!"
- **KI-tty says:** "Zeichne jeden Morgen, was du siehst." / "Her sabah ne gördüğünü çiz."
- **Materials:** a clear plastic cup, kitchen paper, three dried beans, water.
- **Hands:** wedges the beans between the cup wall and wet kitchen paper so they are visible; draws
  one small picture each morning in the nature journal, dated in words ("Dienstag" / "Salı").
- **Report back:** when something has grown, choose: "What came out first?" **Correct:** the root.
  Later, Steep bonus: "Turn the cup on its side for a day. Which way does the root grow now?"
  **Correct:** it turns to grow down again.
- **Hints:** (1) "Look at the bean from below, too." (2) "Compare your first and your last
  drawing."
- **Fallback:** KI-tty's own bean diary as a series of pictures to put in order.
- **Safety:** Together. Dried beans are not eaten raw; wash hands. If a bean goes mouldy, a
  grown-up throws it away (see ADR-0014 on the mould experiment).

### H-S1. Make your own die
- **Level:** Steep. **Subject:** Math (nets, spatial reasoning, dice).
- **Situation:** KI-tty lost a die and wants to make one from paper. She drew six shapes, "and all
  of them fold into a cube, of course".
- **KI-tty says:** "Welche Formen werden ein Würfel? Rate zuerst, dann schneide und falte." /
  "Hangi şekiller küp olur? Önce tahmin et, sonra kes ve katla."
- **Materials:** printable S5 with six shapes of six squares each: (a) cross: a row of 4 with one
  square above and one below the second square; (b) a row of 4 with one square above the first and
  one below the fourth; (c) staircase: pairs of squares stepping down; (d) a row of 4 with both
  extra squares above it; (e) a 2 by 3 rectangle; (f) a row of 5 with one square on top. Child
  scissors, tape, a real die.
- **Hands:** predicts on paper (ticks), cuts out, folds, tapes.
- **Report back:** (1) Multi-choice before folding: "Which will close into a cube?" **Correct:**
  a, b, c. (2) The hard part: on the cross, she writes the numbers 1 to 6 so that opposite faces
  add up to 7, like a real die, then folds to check. Number entry: "Which number is opposite 1? 2?
  3?" **Correct:** 6, 5, 4. Self-check with the real die.
- **Hints:** (1) "Fold it in your head: which square is the floor?" (2) "Two squares that would land
  on the same side cannot both stay." (3) "In the cross, skip one square to find the opposite."
- **Fallback:** on-screen nets that fold in 3D when she clicks.
- **Safety:** child scissors only.

### H-S2. All the ways with five coins
- **Level:** Steep. **Subject:** Math (systematic listing, M8).
- **Situation:** After H-C3, KI-tty asks: "Gibt es noch mehr Wege? Und woher weisst du, dass du alle
  hast?" / "Başka yollar da var mı? Hepsini bulduğunu nereden biliyorsun?"
- **Materials:** the coin bowl from H-C3, notebook.
- **Hands:** lays out one way, writes it as a row of coin values in the notebook, and starts again.
- **Report back:** number entry: "How many ways?" **Correct:** 3 (50+20+20+5+5, 50+20+10+10+10,
  20+20+20+20+20). Then she enters each one with coin tiles; the app checks each and that none is a
  repeat. Why step: (A) "I started with the biggest coin and went down in order"; (B) [stops at the
  first answer] "When I find one way, that is the way"; (C) [guess-and-stop] "I tried until I was
  tired". Bonus question: "Why can you never use exactly one 5 Rappen?" **Correct:** then 5 Rappen
  would be left over, because all the other coins make tens.
- **Hints:** (1) "First all the ways with the ½ Franken, then all the ways without it." (2) "Write
  each way down so you do not find it twice." (3) "Try the 5 Rappen in twos."
- **Fallback:** on-screen coins.

### H-S3. Stubborn numbers
- **Level:** Steep. **Subject:** Math (factors, the idea behind prime numbers, without the word).
- **Situation:** KI-tty builds LEGO trains. "Mein Zug soll genau 12 Noppen lang sein, aus lauter
  gleichen Steinen."
- **KI-tty says:** "Welche Steine gehen für 12? Und für 13?" / "12 için hangi parçalar olur? Peki
  13 için?" (Noppe [CHECK Swiss usage] / "çıkıntı" [CHECK]: maybe simply "Punkte" / "nokta" if the
  child calls them that)
- **Materials:** LEGO bricks of lengths 1, 2, 3, 4, 6 and 8 studs, or paper strips cut from squared
  paper with 1 to 8 squares.
- **Hands:** for each brick length, tries to build a row of exactly 12; then 13.
- **Report back:** multi-choice for 12: **Correct:** 1, 2, 3, 4, 6 (8 overshoots). For 13:
  **Correct:** only 1. Then: "13 is stubborn. Find another stubborn number between 14 and 20."
  **Correct:** 17 or 19.
- **Hints:** (1) "Lay a 12-stud row of single bricks as a ruler." (2) "Does 3, 3, 3, 3 fit
  exactly?" (3) "For a stubborn number, only single bricks fit."
- **Fallback:** on-screen brick trains.
- **Name it (after discovery, optional):** "Mathematiker nennen sie Primzahlen." / "Matematikçiler
  bunlara asal sayı der." [CHECK whether her class has met this; otherwise keep "stubborn"]

### H-S4. Listen to the last vowel
- **Level:** Steep. **Subject:** Turkish (vowel harmony beyond A1.2 and A1.6).
- **Situation:** KI-tty has a new rule: "Ich höre auf den **ersten** Selbstlaut." / "Ben **ilk**
  sesli harfe bakıyorum." She writes "kalemlar" and "otobüslar".
- **KI-tty says:** "Sortier die Karten: -ler oder -lar? Dann schreib die Mehrzahl auf die
  Rückseite." / "Kartları ayır: -ler mi, -lar mı? Sonra arkasına çoğulunu yaz."
- **Materials:** printable card sheet S6 (or she writes the cards herself), child scissors, pencil.
  Cards with mixed vowels: kalem, kitap, otobüs, telefon, domates, çocuk; two fantasy words,
  zarigüm and pötibuka; and one surprise card, saat.
- **Hands:** cuts the cards, sorts them into two piles on the table, writes the plural on each back.
- **Report back:** drag tiles into the two baskets. **Correct:** -ler: kalem, otobüs, domates,
  zarigüm; -lar: kitap, telefon, çocuk, pötibuka. The surprise: both she and KI-tty will probably
  put saat with -lar; then Babaanne's voice note (pre-recorded, or KI-tty reports it) says
  "saatler". KI-tty: "Saat ist ein Reisewort und hat seine eigene Regel mitgebracht." /
  "Saat yolcu bir kelime, kendi kuralını getirmiş." (links A6) [CHECK]. Why step: (A) the last vowel
  decides; (B) [first vowel] the first vowel decides; (C) [word length] long words get -lar.
- **Hints:** (1) "Read kalem slowly. Which vowel comes last?" (2) "For the fantasy words you have
  no memory to help. Only the rule." (3) "Put your finger on the last vowel."
- **Fallback:** on-screen cards.

### H-S5. The one-cut book
- **Level:** Steep. **Subject:** German and Turkish writing (mini book), spatial reasoning.
- **Situation:** KI-tty wants to give Babaanne a book but has only one sheet of paper.
- **KI-tty says:** "Aus einem Blatt wird ein Buch mit acht Seiten. Nur ein Schnitt!" / "Bir
  kâğıttan sekiz sayfalık bir kitap. Sadece bir kesik!" [CHECK kesik/kesim]
- **Materials:** a plain A4 sheet, child scissors, pencil, colour pencils.
- **Hands:** follows KI-tty's fold animation step by step (Together: the cut along the middle fold
  is easier with a grown-up holding). Numbers the pages of the finished booklet 1 to 8. Then the
  puzzle: **before unfolding**, predicts which page numbers will be upside down on the flat sheet.
  Unfolds and looks.
- **Report back:** multi-choice: "Which pages are upside down on the open sheet?" **Expected:** 1,
  6, 7, 8 (one long row upside down: 1, 8, 7, 6; the other row upright: 2, 3, 4, 5) [CHECK at home:
  fold one with exactly the app's animation and confirm before shipping]. Why: (A) "That half of the
  sheet was folded over backwards"; (B) [the paper is broken] "I folded it wrong"; (C) "KI-tty wrote
  them upside down".
- **Then, your turn:** she writes one sentence per page, in German, Turkish or both, and draws. The
  story is not checked; KI-tty gives a starter for each page if wanted ("Seite 2: Wer ist da?" /
  "Sayfa 2: Kim var?").
- **Hints:** (1) "Watch which half goes behind." (2) "Number the pages lightly, then open the sheet
  only a little." (3) "The covers, 1 and 8, are neighbours."
- **Fallback:** a 4-page notebook book; the page puzzle as an on-screen fold animation.
- **Life bridge:** give the book to Babaanne, or read it to her on a call.
- **Safety:** child scissors.

### H-S6. The fair helicopter test
- **Level:** Steep. **Subject:** Science (fair testing, air resistance).
- **Situation:** KI-tty builds two paper helicopters, one with long wings and one with short wings,
  and drops the short one from the sofa back and the long one from the floor. "Kurze Flügel sind
  schneller!"
- **KI-tty says:** "War mein Test fair? Bau zwei Helikopter und mach es besser." / "Benim deneyim
  adil miydi? İki helikopter yap ve daha iyisini yap."
- **Materials:** printable S7 (two helicopter templates, long and short wings), child scissors, two
  paper clips of the same size.
- **Hands:** cuts along the solid lines, folds the wings in opposite directions, adds one paper clip
  at the bottom of each. Holds both at the same height and lets go together, three times.
- **Report back:** (1) Prediction first: which lands first? (No wrong answer.) (2) What she saw:
  choice. **Usual result:** short wings land first; long wings spin and fall more slowly [CHECK at
  home]. (3) Why: (A) "Only the wings were different, so the wings made the difference"; (B) [one
  drop is enough] "It happened once, so it is always like that"; (C) [height doesn't matter]
  "KI-tty's test was fine". (4) "What did KI-tty change apart from the wings?" **Correct:** the
  height.
- **Hints:** (1) "What was different between KI-tty's two drops? List everything." (2) "Change
  only one thing at a time." (3) "Drop them three times. Same every time?"
- **Fallback:** on-screen drop simulation with sliders for wing length and height.
- **Safety:** drop standing on the floor, arms up; no chairs, sofas or stairs. Paper clips away
  from younger siblings.

### H-SU1. One cut, one star
- **Level:** Summit. **Subject:** Math (symmetry, fold and cut).
- **Situation:** After H-C4, KI-tty asks for the impossible: "Ein Stern mit einem einzigen
  geraden Schnitt!" / "Tek bir düz kesikle bir yıldız!" [CHECK]
- **KI-tty says:** "Falte dreimal. Dann ein Schnitt. Welcher Schnitt macht einen Stern?" / "Üç kez
  katla. Sonra tek kesik. Hangi kesik yıldız yapar?"
- **Materials:** a square of **thin** paper (thin printer paper or tissue paper; eight layers are
  thick), child scissors, pencil.
- **Hands:** folds in half, in half again (the centre is a corner), then along the diagonal through
  that centre corner: a small triangle of 8 layers. Draws her chosen cut line with a pencil before
  cutting.
- **Report back:** before cutting, choose from four drawn cuts on the folded triangle: (a) parallel
  to the open edge (gives a square); (b) at a right angle to the diagonal fold (a diamond); (c)
  the same distance from the tip on both folded edges (an octagon); (d) slanted: far from the tip
  on one folded edge, close to the tip on the other. **Correct:** (d), a 4-pointed star. Number:
  "How many points?" **Correct:** 4. The hard follow-up: "Mit noch einer Faltung: Wie viele
  Zacken?" / "Bir katlama daha yaparsan kaç köşe olur?" **Correct:** 8.
- **Hints:** (1) "Each fold doubles the copies of your cut. How many copies with three folds?"
  (2) "A star has points far out and corners close in. Where on your triangle is far out?" (3)
  "Try (c) first and see why it is not a star yet."
- **Fallback:** on-screen fold and cut where she drags the two ends of the cut line and sees the
  unfolded shape change live. This is the one place where the screen is genuinely better than paper
  for exploring; the paper cut is the celebration.
- **Safety:** if eight layers are too thick for child scissors, a grown-up presses with her
  (Grown-up step); kitchen scissors stay with the adult.

### H-SU2. The pocket train
- **Level:** Summit. **Subject:** Turkish (suffix order and vowel harmony together, L3).
- **Situation:** KI-tty has found something in her pockets. In German she needs three words: "in
  meinen Taschen". "Auf Türkisch braucht man nur ein Wort. Aber welche Wagen, in welcher
  Reihenfolge?" / "Türkçede tek kelime yeter. Ama hangi vagonlar, hangi sırayla?"
- **KI-tty says:** "Bau das Wort für: in meinen Taschen." / "Şunu tek kelimeyle yap: benim
  ceplerimin içinde." [CHECK: keep the Turkish instruction simple, maybe just "Ceplerimde ne var?"]
- **Materials:** printable wagon cards S8 (or she writes them on paper strips and cuts them):
  engines cep, çanta, ev, oda; wagons ler, lar, im, ım, de, da. Child scissors.
- **Hands:** builds trains on the table, writes each finished word in the notebook.
- **Report back:** arrange tiles. **Correct:** cep + ler + im + de = ceplerimde (in my pockets).
  Transfer: çanta + lar + ım + da = çantalarımda (in my bags). KI-tty's two mistakes to fix:
  "cepimlerde" (wrong order) and "çantalarimda" (one wagon forgot to listen). Why: (A) "First many,
  then mine, then where; and each wagon copies the vowel of the wagon in front"; (B) [any order]
  "The wagons can go in any order, like Lego"; (C) [engine only] "All wagons listen only to the
  engine". [CHECK all forms with a native speaker; (C) is close to true, because harmony follows
  the last vowel so far; KI-tty's reaction must not call it wrong, only show that "wagon in front"
  is the easier way to think.]
- **Hints:** (1) "Say it in German: many pockets, my pockets, in my pockets. Which comes first?"
  (2) "Once the train says lar, what do the next wagons say?" (3) "ev and oda: build both and
  listen."
- **Fallback:** on-screen wagons.
- **Your turn:** she builds the longest real word she can from the cards and writes it on a long
  paper strip.

### H-SU3. The paper bridge
- **Level:** Summit. **Subject:** Science (shape makes strength).
- **Situation:** KI-tty's LEGO friend must cross the "river" between two piles of books. KI-tty lays
  a flat sheet across; one coin and it sags into the river.
- **KI-tty says:** "Nur ein Blatt. Kein Klebeband, nicht schneiden. Wie viele Münzen trägt deine
  Brücke?" / "Sadece bir kâğıt. Bant yok, kesmek yok. Köprün kaç bozuk para taşır?"
- **Materials:** two equal piles of books about a hand's length apart, one A4 sheet (more sheets
  for new tries), a pile of 5 or 10 Rappen coins (or same-size LEGO bricks as weights).
- **Hands:** tries flat, rolled, folded edges, a fan fold; loads coins one by one.
- **Report back:** (1) Number: how many coins her best bridge carried (no correct answer; KI-tty
  compares only with her own flat bridge: "Flach: eine Münze. Deine Brücke: viel mehr!"). (2)
  Picture choice: "Which way must the folds run?" **Correct:** from one pile of books to the other
  (folds along the gap, not parallel to the book edges). (3) Why: (A) "The folds stand the paper on
  its edge, like many tiny walls"; (B) [material] "Folding makes the paper stronger stuff"; (C)
  [weight] "The coins are lighter on a folded bridge".
- **Hints:** (1) "Look at the edge of a cardboard box. What is inside the wall?" (2) "Can you make
  the paper stand up on its edge?" (3) "Fold it like a fan (Ziehharmonika / akordeon)."
- **Fallback:** on-screen bridge builder with fold styles and a sag animation.
- **Safety:** Together; keep the book piles low and stable.
- **Life bridge:** find corrugated shapes this week: cardboard, a roof, a Swiss train's sides.

### H-SU4. The staircase shortcut
- **Level:** Summit. **Subject:** Math (patterns, a shortcut through doubling).
- **Situation:** KI-tty builds a LEGO staircase for her friend: 1 brick, then 2, then 3, then 4.
  "Für 10 Stufen zähle ich bis morgen!" / "10 basamak için yarına kadar sayarım!"
- **KI-tty says:** "Wie viele Steine braucht eine Treppe mit 10 Stufen? Bau nicht alles. Finde eine
  Abkürzung." / "10 basamaklı bir merdiven için kaç parça gerekir? Hepsini yapma. Kısa yolu bul."
- **Materials:** 20 LEGO bricks of the same size (or 20 coins, or squared paper).
- **Hands:** builds the 4-step staircase (10 bricks), then a second identical one, turns it upside
  down and pushes the two together. Sketches the result in the notebook.
- **Report back:** (1) Choice: "What shape do the two staircases make?" **Correct:** a rectangle
  (4 by 5). (2) Number: "Bricks in the 4-step staircase?" **Correct:** 10 (half of 20). (3) Number:
  "And with 10 steps?" **Correct:** 55 (two staircases make 10 by 11 = 110, half is 55). Why: (A)
  "Two staircases make a rectangle, and I take half"; (B) [counting] "I added 1 + 2 + ... + 10 one by
  one" (valid; KI-tty is impressed and asks for the faster way too); (C) [doubling the wrong thing]
  "10 steps, so 10 times 10".
- **Hints:** (1) "Build a second staircase exactly the same." (2) "Turn one upside down and push
  them together." (3) "How long and how high is the rectangle for 10 steps?"
- **Fallback:** on-screen bricks that she can duplicate and rotate.
- **Name it (optional, for the parent):** the story of young Carl Friedrich Gauss adding 1 to 100 is
  a classic, but it is told in many versions and may be partly legend; tell it as a story, not as
  history.

---

## 5. How paper and screen connect

### 5.1 Launching a mission
1. **Mission card** on screen: title, KI-tty's line (narrated), a picture of each material, and the
   safety badge (Together or Grown-up step, icon and words).
2. **Two doors:** "Mit meinen Händen" / "Ellerimle" and "Heute am Bildschirm" / "Bugün ekranda"
   [CHECK]. Choosing the screen is never second best; KI-tty says nothing about it.
3. **Predict first, where it fits.** For fold, cut, sort and science missions, the prediction is
   made and locked on screen **before** she picks up the paper. This is the best defence against
   rushing (section 6) and keeps the "what we guessed / what happened" comparison honest.
4. **The hands phase.** The screen shows KI-tty doing her own paper mission (drawing, folding,
   napping) with the steps as a short list, each step replayable. No timer, no progress bar. A
   hint button is always visible. "Später weitermachen" / "Sonra devam et" puts the mission on the
   **mission shelf**, so a bean diary or shadow diary can run over days.
5. **"Ich bin zurück" / "Geri geldim"** opens the report screen.

### 5.2 Bringing the result back (five report types)

| Type | What she does | What the app checks | Used in |
|---|---|---|---|
| **Number** | Types on a large on-screen number pad | Exact value, or a rule (sum and count) | H-W2, H-C1, H-C2, H-S2, H-SU4 |
| **Choice** | Picks 1 of 2 to 4 pictures or words, sometimes several | Correct option(s) | H-C4, H-C5, H-S1, H-SU1 |
| **Tiles** | Arranges letter, word, coin, wagon or page tiles to match what is on her table or paper | Order and content, or a rule | H-W1, H-W3, H-C3, H-C6, H-S4, H-SU2 |
| **Self-check reveal** | Sees KI-tty's version and compares it with her paper herself | Nothing; she says "same", "I changed something" or "KI-tty's is different" | H-W6, H-C6, H-C7, H-S5 |
| **Parent-check card** | A short card for the grown-up: what to look at, one question to ask | Nothing in the app | H-C5 (own map), mini book, nature journal |

Every report ends with the usual **Why** step where it fits, so a correct number alone is never the
end of the story.

### 5.3 Self-checking without a score
- **Compare, never mark.** The reveal screen says "Vergleich mal" / "Bir karşılaştır", not "check
  your answer". No ticks, crosses, percentages, running totals or colour-coded lists. A mismatch
  leads to "Was ist anders?" / "Ne farklı?", followed by the gentle-retry pattern of the style guide
  (C4).
- **KI-tty's version is not the answer key.** Occasionally (only in missions about that very
  mistake, such as H-C7) KI-tty's version contains a deliberate error, so the comparison runs both
  ways. She is checking KI-tty as much as herself. Keep this rare in spelling, so KI-tty does not
  model wrong Turkish too often.
- **Nothing is stored as right or wrong.** The parent corner records that a mission was done, by
  hands or on screen, and what she entered and chose (her answers and reasons), never a score.
  **[NEEDS DECISION]** Show the parent her actual answers and reasons (recommended: that is the
  window into her thinking), or only "done".
- **The notebook is the record.** A parent who wants to see understanding looks at the notebook
  with her, using the parent-check prompts, rather than at the app.
- **No camera.** The app never photographs her paper. If the parent ever wants a digital record,
  the non-camera answer is the notebook itself; a later photo feature would need its own
  **[NEEDS DECISION]** and is not recommended for v1 (privacy, and it invites "show me it is
  neat").

### 5.4 Printable sheets
Printable A4 pages ship inside the offline app as print-styled HTML pages (Chrome's print dialog).
They are also listed in the parent corner so they can be printed ahead.

| Sheet | Content | Used in |
|---|---|---|
| S1 | Puzzle for Dede: five pictures with letter boxes, plus an empty template | H-C6 |
| S2 | KI-tty's postcard: four sentences, funny pictures, empty boxes | H-C7 |
| S3 | Turkish breakfast table to label | H-W6 |
| S4 | Village map with labelled and unlabelled places | H-C5 |
| S5 | Six cube net candidates | H-S1 |
| S6 | Turkish word cards (mixed vowels, fantasy words, saat) | H-S4 |
| S7 | Two paper helicopter templates (long and short wings) | H-S6 |
| S8 | Wagon cards: engines and suffix wagons | H-SU2 |
| S0 (optional) | Notebook mission page template | P1 |

**[NEEDS DECISION]** Is there a printer at home? If not, every sheet has a "draw it yourself"
version: she copies the map or draws the nets on squared paper (which adds handwriting and drawing),
and card sets are written on paper strips.

---

## 6. Risks and how to handle them

| Risk | Signs | What the design does |
|---|---|---|
| **Writing fatigue** | Slowing down, shaking the hand, big messy letters near the end, "Muss ich das schreiben?" | Writing budget per level (section 4); at most one writing mission per session; every writing mission has a tile alternative ("KI-tty schreibt, du zeichnest"); a 30-second hand warm-up before longer writing (shake out, finger taps, rolling the pencil). If she asks to stop writing, she stops. |
| **Perfectionism about neat writing** | Erasing over and over, starting the page again, tears over a wobbly ş | Pencil, not pen; crossing out instead of erasing; KI-tty's own sketches are visibly wobbly ("So zeichnen Forscherinnen."); never "write it nicely"; circle the **funniest** letter, not the most beautiful; no neat copies, ever. Parents asked not to praise neatness in KI-tty missions, only the looking and thinking. |
| **Rushing** | Report entered seconds after the mission card; guessing tiles | Prediction locked before the materials (5.1); answers that depend on doing (unfolding, counting real piles); the Why step after every number. The app cannot know whether she did the paper work and does not police it. A far-ahead child rushing often means "too easy": offer the next rung (Steep or Summit) rather than slowing her down. |
| **Materials not at hand** | "We have no LEGO / no printer / no sun" | Every scenario has an on-screen fallback, listed above. The mission card's "Heute am Bildschirm" door is equal, not a punishment. The parent corner lists materials per mission and suggests a small **KI-tty box** (scissors, tape, paper strips, coin bowl, 20 LEGO bricks, dice, a plastic cup). Missions needing sun or waiting go on the mission shelf. |
| **Switching costs** | Losing the thread between screen and table | Steps stay visible and replayable during the hands phase; missions are short (one idea); the notebook page title is the thread. |
| **Turkish writing feels like homework** | Reluctance, "Ich kann das nicht" | Real readers (Dede, Babaanne), humour (KI-tty's postcard), puzzles, short words not sentences, copying allowed at Warm-up, never dictation. German and Turkish missions alternate. |
| **Scissors and small things** | | Child scissors only; anything sharper is a Grown-up step (house rule 4); paper clips and coins away from younger siblings; never small magnets in any hand mission. |
| **Signs that need a teacher's eye** | Grip pain, very slow letter forming compared with classmates, many letter reversals in German, strong avoidance of all writing | The app does not diagnose. The parent guide says: mention it to the class teacher. Meanwhile shift to drawing, building and tiles. |
| **Handedness** | Left-handed writing smudges, map directions | Ask the parent once; the hand warm-up and the map hint ("the hand you write with") adapt. |

---

## 7. Open points for the parent and reviewers

1. Every **[CHECK]**: German and Turkish lines, especially the postcard sentences (H-C7), the
   vowel-harmony cards and "saat" (H-S4), the pocket train forms (H-SU2), and "Noppe" or the
   child's own word for LEGO studs.
2. **Facts check at home** (SPEC section 11): coin sizes (H-W1), grape and LEGO in water (H-W5),
   which helicopter lands first (H-S6), and the page layout of the one-cut book (H-S5).
3. **[NEEDS DECISION]**: notebook (P1); Turkish letter input (section 2); printer (5.4); what the
   parent corner shows (5.3); camera stays out of v1 (5.3).
4. Which handwriting style her school teaches (probably Basisschrift), so the letter workshop
   matches it.
5. Whether "Primzahl" (H-S3) and the strip folds to 16 (H-C2) are too far ahead for her class; for
   her, probably not, but the teacher may have a view.
