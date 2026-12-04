> **Archived 2026-12-04.** Superseded by [SPEC.md v0.4](../../SPEC.md) and the [catalogue](../../catalogue.md). Where this file disagrees with them (names, family, rules, scope), they win. Kept as source material and history.

# KI-tty: Math modules beyond Module 1 (proposal)

Status: **proposal, for discussion**. Nothing here changes SPEC.md until it is approved.
Date: 2026-12-03

## 0. How to read this

- **Modules 2 to 8** follow Module 1. Each builds on the one before.
- Every story follows the same 6-step flow as Module 1 (Scene, Do, Compare, Decide, Why, React).
- Story format used below:
  - **Scene**: the real-life situation KI-tty tells.
  - **Do**: what the child does on screen. Every drag also works as click to pick up, click to place, and from the keyboard (SPEC section 4).
  - **Ask**: the question KI-tty asks (the Decide step).
  - **Why**: 2 or 3 reasons. **(A)** is always the correct one in this document; the app shuffles the order. The others are real misconceptions for this age, labelled in brackets.
  - **If wrong**: KI-tty's gentle reaction. Never "wrong", always a concrete thing to do together.
- **KI-tty mistake** marks a story where KI-tty is confidently wrong and the child corrects her.
- Numbers stay small: at most about 20 objects on screen. Bigger numbers appear only as bundles, boxes or coins.

### One proposed change to the story flow

In Module 1 the Decide step is always "same" or "different". From Module 2 on, Decide needs other small choices: "more / fewer / same", "yes / no", or 2 or 3 numbers. Suggestion: in the data files, Decide becomes a list of 2 or 3 options with one marked correct, and "same / different" is just one case of it. This is a data-structure question for the parent and developer (see section 12).

---

## 1. Module roadmap

| # | Module | Big idea (child-friendly) | Builds on |
|---|---|---|---|
| 1 | Does the order matter? (existing) | Some things can be swapped, some cannot. | |
| 2 | Bundles of ten | When we have ten, we tie them into a bundle, and where a digit stands tells us if it counts bundles or single ones. | 1 (order of digits matters) |
| 3 | Putting together and taking away | Adding and taking away undo each other, and filling up to ten is a clever shortcut. | 1, 2 |
| 4 | Double and half | Double means the same amount again; half means two equal parts, and each one undoes the other. | 3 |
| 5 | Equal groups | Times is a quick way to count equal groups: 3 times 4 means 3 groups with 4 in each. | 1, 2, 4 |
| 6 | Fair sharing | Sharing fairly means everyone gets the same, and sometimes some are left over. | 4, 5 |
| 7 | Parts of a whole | A half or a quarter only counts if all the parts are the same size, and more parts means smaller pieces. | 4, 6 |
| 8 | Franken and Rappen | Coins are bundles you can hold: 100 Rappen make 1 Franken, and different coins can make the same amount. | 2, 3, 4, 5, 7 |

**Why this order.** Place value (2) comes first because adding past ten (3) and multiplying by ten (5) need bundles. Double and half (4) is the bridge from adding to multiplying and dividing. Fair sharing (6) needs multiplication facts (5). Fractions (7) grow out of halving and fair sharing. Money (8) comes last as an "everything together" module: it uses bundles (100 Rappen), adding, change (counting up), doubling, groups, and halves (the ½ Fr coin).

**Not detailed yet, candidates for later** (section 10): time and clocks, measuring, shapes and symmetry.

### Lehrplan 21 fit: what I am sure of and what I am not

- Fairly sure: Lehrplan 21 has three cycles. Zyklus 1 is Kindergarten to the end of 2nd class, Zyklus 2 is 3rd to 6th class. An 8-year-old is usually in 2nd class or early 3rd class, depending on her birth date.
- Fairly sure: the math competence areas are "Zahl und Variable", "Form und Raum" and "Grössen, Funktionen, Daten und Zufall". Modules 2 to 6 sit in the first, money and time in the third, shapes in the second.
- **Not sure** (believed from common Swiss practice, not checked against the official document): numbers to 100 by the end of 2nd class and to 1000 in 3rd class; the times tables ("Einmaleins") mainly in 2nd and 3rd class; Franken and Rappen and full/half hours in Zyklus 1; fractions with written notation (1/2, 1/4) mainly in Zyklus 2.
- Because of that last point, Module 7 uses **words only** ("half", "quarter", "third") and real objects, no fraction notation.
- Module 2 stays mostly within 100 and only peeks at 1000 (story 2.7).
- Best check: ask the class teacher which class level and textbook she uses, and skip or move stories she has not met yet.

---

## 2. Module 1 expansion: 5 more stories

These continue the numbering of SPEC section 7.

| # | Story | Concept |
|---|---|---|
| 11 | A tower of 3 red and 4 blue blocks, built two ways | The total stays, even when it looks different |
| 12 | Eating 2 nuts then 3, or 3 then 2 | Taking away twice: the two "take aways" can swap |
| 13 | Three friends bring 6, 3 and 4 marbles | Add in any order, so pick the pair that makes 10 |
| 14 | The bike lock code 3-5-1 or 1-5-3 | Order matters in codes (prepares Module 2) |
| 15 | KI-tty: "The bigger number must always go first" | A smart trick is not a rule (KI-tty mistake) |

**11. Two towers**
- **Scene**: "Let's build a tower! First 3 red blocks, then 4 blue on top. Now a second tower: 4 blue first, then 3 red."
- **Do**: drag blocks onto two building spots. The towers stand side by side.
- **Ask**: "Are the towers the same height?"
- **Why**: (A) Both towers have 7 blocks; only the colours changed places. (B) [looks different, so it is different] The colours are in different places, so they are different. (C) [first part counts more] The tower that starts with 4 is taller because it starts bigger.
- **If wrong**: "Hmm, let's count the blocks from the bottom, one tower at a time: 1, 2, 3..." The blocks light up as they are counted.

**12. Two bites** (Samichlaus bag)
- **Scene**: "Samichlaus brought you 10 nuts. You eat 2, and later 3. Tomorrow, you get 10 again and eat 3 first, then 2."
- **Do**: click nuts to eat them, in two rounds, on each side.
- **Ask**: "Do you have the same number of nuts left?"
- **Why**: (A) Both days I ate 5 nuts altogether, so 5 are left each time. (B) [overgeneralising story 3] Taking away always depends on order, so it must be different. (C) [first bite counts more] Eating 3 first leaves fewer.
- **If wrong**: "Let's put all the eaten nuts in one pile for each day and count them." Both piles show 5.
- **Note**: this is a deliberate twist after story 3. The child learns that "taking away is not swappable" is about the start number and the amount, not about everything.

**13. Make a ten**
- **Scene**: "Three friends bring marbles: Lena has 6, Emre has 3, Noa has 4. How many altogether?"
- **Do**: drag two of the piles together first (any two), then the third.
- **Compare**: one way (6 + 3, then + 4) next to another (6 + 4, then + 3).
- **Ask**: "Do we get the same total? Which way was easier?"
- **Why**: (A) Same marbles, same total. 6 and 4 make a full 10, then 3 more is easy: 13. (B) [left to right only] You must always add in the order they are written. (C) [biggest first gives more] Starting with the biggest pile gives more marbles.
- **If wrong**: "Let's put all 13 marbles in one row and count both ways."

**14. The bike lock**
- **Scene**: "Your bike lock opens with 3-5-1. KI-tty turns the wheels to 1-5-3."
- **Do**: turn the three number wheels (click up/down or arrow keys) and press "open".
- **Ask**: "Will the lock open?"
- **Why**: (A) In a code, each number has its own place. 3-5-1 is not 1-5-3. (B) [same numbers means same] Same numbers, so it opens. (C) [only the first number matters] Only the first number has to be right.
- **If wrong**: the lock stays shut and KI-tty says: "Click, click... still closed! Let's look at the first wheel together."
- **Bridge**: KI-tty ends with "Numbers that stand in places... we will meet them again!" This sets up story 2.3 (23 is not 32).

**15. KI-tty mistake: "Bigger first!"**
- **Scene**: KI-tty, very sure: "When I add, the bigger number MUST go first. 2 + 9 is not allowed! Only 9 + 2."
- **Do**: put 2 apples, then 9 apples into a basket. Then 9 first, then 2.
- **Ask**: "Is 2 + 9 allowed?"
- **Why**: (A) Both are allowed and both make 11. Starting with 9 is just quicker to count on: 10, 11. (B) [KI-tty is right] Small numbers cannot go first. (C) [different answer] 2 + 9 gives a different answer.
- **If wrong** (child agrees with KI-tty): KI-tty, curious: "Hmm, are you sure? Let's do it both ways and count the basket."
- **React when right**: "Oh! So starting big is a trick, not a rule. Tricks help, but they are not laws."

---

## 3. Module 2: Bundles of ten

**Big idea**: When we have ten, we tie them into a bundle, and where a digit stands tells us if it counts bundles or single ones.

**New interaction**: a "bundle" tool. When 10 loose objects are selected or gathered, a ribbon ties them into one bundle. A bundle can be untied again. Later, 10 bundles go into one box (hundred).

| # | Story | Concept | KI-tty mistake |
|---|---|---|---|
| 2.1 | Sticks for the campfire | Counting bundles and singles | |
| 2.2 | Mandarins in nets | Crossing to the next ten (29 to 30) | |
| 2.3 | Sticker sheets: 23 and 32 | Place matters | yes |
| 2.4 | Which pile is bigger, 41 or 29? | Comparing: look at the tens first | |
| 2.5 | Ten more each time | Pattern: adding 10 keeps the ones digit | |
| 2.6 | Ten bundles in a box | 10 tens make 100 | |
| 2.7 | Dede's stamp boxes: 3 boxes, 0 bundles, 5 stamps | Zero holds a place (305) | |

**2.1 Sticks for the campfire**
- **Scene**: "We collect sticks for a campfire in the forest. So many! Let's tie them in bundles of 10 so we can count fast."
- **Do**: 14 loose sticks. Click 10 of them; they tie into a bundle. Later the scene shows 3 bundles and 4 loose sticks (7 objects on screen).
- **Ask**: "How many sticks do we have now?" Options: 34 / 7 / 43.
- **Why**: (A) Each bundle has 10 sticks inside: 10, 20, 30, and 4 more is 34. (B) [counting objects, not values] I can see 7 things, so 7. (C) [mixing up the places] The 4 loose sticks come first, so 43.
- **If wrong**: "Let's untie one bundle and look inside." The bundle opens and the 10 sticks are counted aloud, then retied.

**2.2 Mandarins in nets**
- **Scene**: "We pack mandarins for the Samichlaus bags. A full net holds 10. We have 2 full nets and 9 loose mandarins. Here comes one more!"
- **Do**: drag the new mandarin to the loose ones. With 10 loose, a net appears; drag them in.
- **Ask**: "How many mandarins now?" Options: 30 / twenty-ten / 29.
- **Why**: (A) The 10th mandarin fills a net, so now 3 full nets and none loose: 30. (B) [counting overgeneralisation] After twenty-nine comes twenty-ten. (C) [one does not change much] One mandarin is too small to change the number.
- **If wrong**: "Ten loose ones? That's a full net! Let's close it and count the nets: 10, 20, 30."
- **Note for translation**: German children say "neunundzwanzig, zehnundzwanzig", Turkish children "yirmi dokuz, yirmi on". The misconception exists in both languages.

**2.3 KI-tty mistake: "Same digits, same number!"**
- **Scene**: "You have 2 sticker sheets with 10 stickers each, and 3 single stickers. KI-tty has 3 sheets and 2 single stickers. KI-tty says: 'We both have a 2 and a 3. We have the same!'"
- **Do**: build both numbers with sheets and singles, side by side. The written numbers 23 and 32 appear under them.
- **Ask**: "Do you and KI-tty have the same number of stickers?" Options: same / different.
- **Why**: (A) Where the digit stands matters: KI-tty's 3 means 3 sheets of ten, my 3 means 3 single ones. (B) [same digits means same] Same digits means the same number. (C) [first digit small means smaller... reversed] 23 is more, because it starts with 2 and 2 comes first.
- **If wrong** (child agrees with KI-tty): "Let's count both piles together, sheet by sheet: 10, 20... and you?"
- **React when right**: "Oh! My 3 was sheets, not singles. It's like the bike lock: the place matters!" (links to story 14).

**2.4 Which pile is bigger?**
- **Scene**: "Two classes collect PET bottles for recycling. Class A has 41, class B has 29."
- **Do**: both numbers are shown as bags of 10 bottles and loose bottles (4 bags + 1 and 2 bags + 9). Click the bigger pile.
- **Ask**: "Which class collected more?"
- **Why**: (A) Look at the bags first: 4 bags is more than 2 bags, even with only 1 loose bottle. (B) [comparing the ones digit] 9 is more than 1, so 29 is more. (C) [two digits are always equal] Both are two-digit numbers, so they are the same.
- **If wrong**: "Let's open one bag of class A next to the 9 loose bottles of class B. Who has more loose bottles now?"

**2.5 Ten more each time**
- **Scene**: "We build a snow fort. We already have 7 snowballs. Each time a full tray of 10 arrives."
- **Do**: click "a tray arrives" several times. The number shows 7, 17, 27, 37.
- **Ask**: "What stays the same every time?" Options: the last digit / nothing / everything.
- **Why**: (A) We only add full tens, so the loose snowballs stay 7. (B) [adding always changes the last digit] When you add, the last digit always changes. (C) [adding 10 doubles] Adding 10 makes the number twice as big.
- **If wrong**: "Let's look only at the loose snowballs. Did we touch them?"
- **Pattern**: KI-tty asks next: "What do you think comes after 37?" (no wrong answer needed, she just shows 47.)

**2.6 Ten bundles in a box**
- **Scene**: "We tidy the craft corner. Ice-cream sticks are in bundles of 10. When we have 10 bundles, they go into one box."
- **Do**: drag bundles into the box. Counting appears: 10, 20, 30 ... 100. The box closes and shows "100".
- **Ask**: "How many sticks are in the full box?" Options: 100 / 10 / 11.
- **Why**: (A) 10 bundles with 10 sticks each: 10, 20 ... 100. (B) [counting bundles as ones] I can see 10 bundles, so 10. (C) [box plus bundles] 10 bundles and 1 box make 11.
- **If wrong**: "Let's open the box and count the bundles in tens together."
- **Extra line when right**: "And it's also 1 box! That's why 100 has a 1 at the front."

**2.7 Dede's stamp boxes** (peek to 1000)
- **Scene**: "Dede (Grandpa) collects stamps. He has 3 full boxes of 100, no bundles of 10, and 5 single stamps. How do we write that?"
- **Do**: build it with boxes and stamps, then pick the written number from cards.
- **Ask**: "Which number is it?" Options: 305 / 35 / 3005.
- **Why**: (A) The 0 says "no bundles here" and keeps the boxes in the hundreds place: 305. (B) [zero is nothing, leave it out] Zero means nothing, so we can leave it out: 35. (C) [writing as it sounds] "Three hundred five" is 300 and 5, so 3005.
- **If wrong**: "Let's build the number you chose with boxes and bundles. Does it look like Dede's?" The child sees that 35 has only 3 bundles, not 3 boxes.
- **Lehrplan note**: numbers to 1000 may belong to 3rd class. Mark this story "optional" if she has not met hundreds yet.

**Bridges**
- **Life to math**: we bundle things all the time: eggs in boxes, crayons in packs of 10, a 10 Franken note instead of ten 1 Franken coins. KI-tty: "Where do you see packs of 10 at home?"
- **Math to life**: digits have places, so house number 23 is not house number 32, and a phone number with two digits swapped calls someone else.

---

## 4. Module 3: Putting together and taking away

**Big idea**: Adding and taking away undo each other, and filling up to ten is a clever shortcut.

| # | Story | Concept | KI-tty mistake |
|---|---|---|---|
| 3.1 | Give 3 of your 10 apples, then get them back | Taking away and adding undo each other | |
| 3.2 | Children getting on a train carriage | Fill up to 10, then go on | |
| 3.3 | KI-tty gives away 5 of her 32 crayons | Open a bundle; a sense check | yes |
| 3.4 | Marbles: you 9, your cousin 13 | "How many more?" is a difference | |
| 3.5 | How many days to Christmas Eve? | Counting up on a number line | |
| 3.6 | Lokum box: 4 rose and 5 lemon | Number families: 4 + 5 = 9, so 9 − 5 = 4 | |
| 3.7 | Moving one Guetzli: 9 + 6 = 10 + 5 | Moving keeps the total | |
| 3.8 | KI-tty: "Plus always makes more!" (+ 0) | Adding nothing changes nothing | yes |

**3.1 Give and get back** (the parent's example)
- **Scene**: "You have 10 apples. Your friend Mia has none. You give her 3."
- **Do**: click 3 apples; they move to Mia's basket. Then Mia gives them back.
- **Ask**: "You gave 3 and got 3 back. How many do you have now?" Options: 10 / more than 10 / 7.
- **Why**: (A) Giving 3 and getting 3 back cancel each other out, so I'm back at 10. (B) [getting always means more] Getting apples always makes more than before. (C) [taking away is forever] Once you give apples away, they're gone: 7.
- **If wrong**: "Let's watch the 3 apples travel slowly: there... and back." Replay the movement, then count the basket.

**3.2 The train carriage**
- **Scene**: "A train carriage has 10 seats. 8 children are sitting. At the next station, 5 more get on."
- **Do**: drag the 5 children onto seats. The carriage fills at 10; the last 3 go to the next carriage.
- **Ask**: "How many children are on the train now?" Options: 13 / 12 / 85.
- **Why**: (A) 2 children filled the carriage to 10, and 3 went to the next one: 10 and 3 is 13. (B) [counting on from the start number] I count 8, 9, 10, 11, 12, so 12. (C) [writing digits side by side] 8 and 5 make 85.
- **If wrong** (B): "Ooh, the 8 children were already sitting. Let's start counting with the first new child: 9, 10, 11, 12, 13."
- **If wrong** (C): "85 children? The train would be full to the roof! Let's count the seats."

**3.3 KI-tty mistake: "I can't take 5 from 2, so I take 2 from 5!"**
- **Scene**: "KI-tty has 3 bundles of 10 crayons and 2 loose ones: 32. She gives 5 to her friend. KI-tty says: 'I can't take 5 from 2, so I take 2 from 5 instead. 3 left! So I have 33!'"
- **Do**: try to take 5 loose crayons (only 2 there), then untie a bundle and take 5.
- **Ask**: "Is KI-tty right that she has 33?"
- **Why**: (A) No: she gave crayons away, so she can't have more than before. Open a bundle: 12 loose, give 5, 7 loose and 2 bundles is 27. (B) [swapping works, like adding] Yes, you can swap: 5 − 2 is the same as 2 − 5. (C) [it just doesn't work] It's impossible, you can't give 5 when you only see 2.
- **If wrong** (child agrees): KI-tty looks at her pile: "Wait... I gave 5 away and now I have MORE? That's strange. Can you help me open a bundle?"
- **React when right**: "Opening a bundle! Like untying the campfire sticks. And 2 − 5 can't swap, remember the apples in story 3?"

**3.4 How many more?**
- **Scene**: "You have 9 marbles. Your cousin Elif has 13. How many more does Elif have?"
- **Do**: put the marbles in two rows side by side, one partner each. Click the marbles without a partner.
- **Ask**: "How many more does Elif have?" Options: 4 / 13 / 22.
- **Why**: (A) In pairs, the marbles without a partner are the extra ones: 4. (B) [answering with one of the numbers] 13, because Elif has 13. (C) [the word "more" means plus] "More" means add: 9 + 13 is 22.
- **If wrong**: "Let's give every one of your marbles a partner from Elif. Which ones are alone?"

**3.5 Days to Christmas Eve**
- **Scene**: "Today is 17 December. Christmas Eve is the 24th. How many more days?"
- **Do**: a number line strip from 15 to 25. Click jumps: from 17 to 20 (3 small hops), then a big jump to 24 (4).
- **Ask**: "How many days until Christmas Eve?" Options: 7 / 8 / 41.
- **Why**: (A) Jump from 17 up to 20 (3 days), then to 24 (4 days): 7 days. (B) [counting both ends] Count 17, 18, 19, 20, 21, 22, 23, 24: that's 8. (C) [wrong operation] 17 and 24 makes 41.
- **If wrong** (B): "Today is already here, we don't need to wait for it! Let's count the hops, not the numbers."
- **Note**: works for any date; in other seasons the story can use "days until your birthday" with numbers the parent sets. Keep it pre-written for version 1.

**3.6 The Lokum box**
- **Scene**: "Babaanne (Grandma) sends a box of Lokum: 4 rose and 5 lemon. That's 9. You eat all the lemon ones."
- **Do**: sort the 9 pieces by colour, then click the 5 lemon ones to eat.
- **Ask**: "If 4 + 5 = 9, what is 9 − 5?" Options: 4 / 5 / we must count all again.
- **Why**: (A) Taking away the 5 lemon ones leaves the 4 rose ones. Plus and minus belong to one family. (B) [the number taken away is the answer] 5, because we took 5. (C) [every sum is a new problem] It's a new problem, we must count everything again.
- **If wrong**: "Let's put the lemon pieces back, and take them away again, slowly. Which colour is left?"
- **Note**: the family is shown as a small "number house": 9 on the roof, 4 and 5 below.

**3.7 Move one Guetzli**
- **Scene**: "Two plates of Guetzli: 9 on one, 6 on the other. 9 is awkward. KI-tty has an idea: move one Guetzli."
- **Do**: drag one Guetzli from the 6-plate to the 9-plate. Now 10 and 5.
- **Ask**: "Did we change how many Guetzli there are altogether?" Options: same / more / fewer.
- **Why**: (A) We only moved one; nothing came and nothing went. 10 + 5 is the same as 9 + 6: 15. (B) [moving changes the amount] Moving them makes it different. (C) [watching only one plate] The first plate got one more, so there's one more altogether.
- **If wrong**: "Let's count all the Guetzli before and after moving. Did any fall on the floor?"
- **Life hack**: "Adding 9 is like adding 10 and then taking 1 away."

**3.8 KI-tty mistake: "Plus always makes more!"**
- **Scene**: KI-tty has 7 marbles. Her friend says: "I'll give you 0 marbles!" KI-tty jumps: "Yay! Plus makes more! Now I have more!"
- **Do**: the friend's hand opens: empty. Count KI-tty's marbles.
- **Ask**: "Does KI-tty have more now?"
- **Why**: (A) Plus 0 means nothing came, so she still has 7. (B) [plus always makes bigger] Yes, adding always makes more. (C) [zero swallows everything] Plus 0 makes everything 0.
- **If wrong**: KI-tty counts slowly: "1, 2... 7. Hmm, the same as before. What did my friend give me?"
- **Bridge**: (C) comes back in story 5.5 (times 0), where it does make 0.

**Bridges**
- **Life to math**: giving and getting back is like walking to the bakery and back home: you end up where you started. Putting a jacket on and taking it off is an "undo" too.
- **Math to life**: "How many more?" is how you compare heights with a sibling, or count days until your birthday: count up from the smaller one.

---

## 5. Module 4: Double and half

**Big idea**: Double means the same amount again; half means two equal parts, and each one undoes the other.

| # | Story | Concept | KI-tty mistake |
|---|---|---|---|
| 4.1 | Ladybird wings and a mirror | Doubling is the same again | |
| 4.2 | 14 cherries for you and your brother | Halving, by tens and ones | |
| 4.3 | KI-tty: "Half of 7? Impossible!" | 7 apples (cut) vs 7 marbles (one left) | yes |
| 4.4 | Grandma's cookie recipe for 2 trays | Doubling a recipe | |
| 4.5 | The magic copy machine | Halving undoes doubling | |
| 4.6 | Gloves drying after snow play | Even and odd: every second number | |
| 4.7 | Two sleds: 6 and 7 children | Near doubles: 6 + 7 = 6 + 6 + 1 | |

**4.1 Ladybird wings**
- **Scene**: "This ladybird has a magic mirror down the middle. Put spots on one wing, and the mirror does the other."
- **Do**: click to place 4 spots on the left wing. The right wing copies them.
- **Ask**: "How many spots altogether?" Options: 8 / 4 / 6.
- **Why**: (A) The mirror makes the same number again: 4 and 4 is 8. (B) [mirror copies don't count] Mirror spots are not real, so still 4. (C) [double means plus 2] Double means add 2: 6.
- **If wrong**: "Let's count the left wing, then keep counting on the right wing."

**4.2 Cherries for two**
- **Scene**: "You and your brother share 14 cherries fairly."
- **Do**: deal the cherries one for you, one for him. Then KI-tty shows a shortcut: 10 cherries on a twig and 4 loose; halve the twig (5 and 5) and the loose ones (2 and 2).
- **Ask**: "How many does each of you get?" Options: 7 / 12 / 8 and 6.
- **Why**: (A) Half of 10 is 5, half of 4 is 2, so 7 each. (B) [half means take 2 away] Halving means taking 2 away: 12. (C) [half means just two parts] 8 for me and 6 for him; that's two halves.
- **If wrong** (C): "Hmm, is that fair for your brother? Let's put both piles side by side."
- **Note**: the child need not have a brother; the parent corner could let the parent pick "brother / sister / cousin / friend". That is a small feature, flagged in section 12.

**4.3 KI-tty mistake: "Half of 7? Impossible!"**
- **Scene**: "KI-tty and you share 7 apples. KI-tty says: '7 can't be halved. Odd numbers have no half. So I take all of them!'"
- **Do**: deal 3 apples each. One is left. Click the knife on it: it splits into two halves.
- **Compare**: same story next to it with 7 marbles. The last marble can't be cut, so it stays in the middle.
- **Ask**: "Can we halve 7 apples?"
- **Why**: (A) Yes: 3 each, and then we cut the last apple. We get three and a half each. (B) [odd numbers can't be halved] No, odd numbers can never be halved. (C) [half means two parts] Give 4 and 3, that's half.
- **If wrong**: "Let's give one each, one each... look, one is left. What can we do with an apple?"
- **React when right**: "Oh! Apples we can cut. But marbles? A marble stays left over. We'll see more leftovers when we share with friends." (links to story 6.4)

**4.4 Double the recipe**
- **Scene**: "Grandma's cookie recipe for one tray: 2 eggs and 5 spoons of sugar. Guests are coming, we need two trays!"
- **Do**: drag eggs and spoons of sugar into the second bowl until it matches the first.
- **Ask**: "How many spoons of sugar for two trays?" Options: 10 / 6 / 5.
- **Why**: (A) Each tray needs 5, so two trays need 5 and 5: 10. (B) [double means one more] Double means one more: 6. (C) [only some things double] Only the eggs double, sugar stays 5.
- **If wrong**: "Let's look at both bowls side by side. Is the second bowl the same as the first?"

**4.5 The magic copy machine**
- **Scene**: "This machine doubles anything you put in. Its friend, the half machine, splits anything into two equal piles and keeps one."
- **Do**: put 6 stickers into the double machine: 12 come out. Put the 12 into the half machine.
- **Ask**: "What comes out of the half machine?" Options: 6 / 24 / 1.
- **Why**: (A) Halving undoes doubling, so we get back what we put in: 6. (B) [machines always make more] Machines always make more: 24. (C) [half means one] Half means 1.
- **If wrong**: "Let's open the half machine and watch it split the 12 into two piles."
- **Pattern**: KI-tty asks: "Which other things undo each other?" and shows give/get back (3.1) as a picture.

**4.6 Gloves drying**
- **Scene**: "After snow play, everyone's gloves dry on the radiator. Let's hang them in pairs."
- **Do**: for 6, 7, 8 and 9 gloves (one number at a time), drag gloves into pairs.
- **Ask**: "Which numbers leave one glove alone?" Options: 7 and 9 / 6 and 8 / only big numbers.
- **Why**: (A) Every second number leaves one glove without a partner: those are odd numbers. (B) [even numbers are odd] 6 and 8 leave one alone. (C) [size decides] Only big numbers can't make pairs.
- **If wrong**: "Let's look at the line of gloves for 7. Who has no partner?"
- **Pattern**: KI-tty shows 1 to 10 as a row with pairs and lonely gloves: "lonely, pair, lonely, pair..."

**4.7 Two sleds**
- **Scene**: "Two sleds race down the hill. 6 children on one, 7 on the other."
- **Do**: pair each child on sled 1 with a child on sled 2. One child is left.
- **Ask**: "How can a double help with 6 + 7?"
- **Why**: (A) 6 and 6 is 12, plus the extra child is 13. (B) [doubles need equal numbers] Doubles only work if the numbers are the same, so we must count all. (C) [double the bigger] 6 + 7 is double 7: 14.
- **If wrong**: "Let's pair them up again. How many pairs? Who's left over?"

**Bridges**
- **Life to math**: mirrors, butterfly wings, two hands with the same fingers, pairs of shoes and gloves.
- **Math to life**: halving helps you share fairly with a sibling. When something can't be halved (one marble), you need a new idea: cut it if you can, take turns, or put it back.

---

## 6. Module 5: Equal groups

**Big idea**: Times is a quick way to count equal groups: 3 times 4 means 3 groups with 4 in each.

| # | Story | Concept | KI-tty mistake |
|---|---|---|---|
| 5.1 | Bags of Weggli at the bakery | Equal groups and times | |
| 5.2 | KI-tty: "3 Znüni boxes, so it's times!" | Times needs equal groups | yes |
| 5.3 | Snap the chocolate bar | Split a hard times into easy ones | |
| 5.4 | Fingers on gloves, counting in fives | Pattern: 5, 0, 5, 0 | |
| 5.5 | KI-tty: "Times always makes bigger!" (× 1, × 0) | Times 1 and times 0 | yes |
| 5.6 | 12 muffins, many trays | Same total, different groups | |
| 5.7 | Bike wheels and car wheels | Times 4 is double times 2 | |
| 5.8 | Your own times story | Is it times or not? | |

**5.1 Bags of Weggli**
- **Scene**: "At the bakery we buy 4 bags. In each bag there are 3 Weggli."
- **Do**: fill each bag with 3 Weggli. The counting shows 3, 6, 9, 12.
- **Ask**: "How many Weggli altogether?" Options: 12 / 7 / 4.
- **Why**: (A) 4 groups of 3: 3, 6, 9, 12. (B) [adding the two numbers] 4 and 3 is 7. (C) [counting the bags] There are 4 bags, so 4.
- **If wrong**: "Let's open the bags and count every Weggli, bag by bag."
- **React when right**: "We can write that as 4 times 3. 'Times' means 'groups of'."

**5.2 KI-tty mistake: "It's times!"**
- **Scene**: "Three Znüni boxes: one has 3 grapes, one has 5, one has 2. KI-tty: '3 boxes! So it's 3 times something!'"
- **Do**: open the three boxes and line the grapes up next to each box.
- **Ask**: "Can we use times here?" Options: yes / no.
- **Why**: (A) No: times only works when every group has the same number. (B) [any groups mean times] Yes, there are 3 boxes, so it's 3 times. (C) [use the biggest] Yes, just take the biggest box: 3 times 5.
- **If wrong**: KI-tty tries "3 times 5 is 15" and counts the grapes: "1, 2... 10. Hmm, not 15. Are the boxes the same?"
- **React when right**: "Oh, the boxes are different. We just add: 3 + 5 + 2. Times is only for equal groups."

**5.3 Snap the chocolate bar**
- **Scene**: "A chocolate bar has 3 rows of 6 pieces. 3 times 6 is hard. KI-tty: 'I know 3 times 5! Let's snap the bar.'"
- **Do**: drag a snap line after the 5th column. The bar breaks into 3 rows of 5 and 3 rows of 1.
- **Ask**: "Are there still as many pieces as before?" Options: same / fewer / more.
- **Why**: (A) Snapping doesn't eat any pieces: 15 and 3 is 18, the same as the whole bar. (B) [breaking loses pieces] Breaking makes fewer pieces. (C) [more parts means more] Now there are two parts, so more chocolate.
- **If wrong**: "Let's push the two parts back together. Is anything missing?"
- **Life hack**: "When a times is hard, snap it into easy parts."

**5.4 Counting in fives**
- **Scene**: "Gloves on the washing line. Each glove has 5 fingers."
- **Do**: hang gloves one by one (up to 4). The count appears: 5, 10, 15, 20.
- **Ask**: "Look at the last digit. What do you notice?" Options: it goes 5, 0, 5, 0 / it is always 5 / it goes up by 1.
- **Why**: (A) Two fives make a full ten, so the last digit goes 5, 0, 5, 0. (B) [one pattern for all] It's always 5. (C) [counting by ones] It goes up by 1 each time.
- **If wrong**: "Let's read the numbers again and listen only to the end: five, ten, fifteen, twenty."

**5.5 KI-tty mistake: "Times always makes bigger!"**
- **Scene**: KI-tty: "Times makes everything bigger! 1 times 6 must be more than 6!"
- **Do**: show egg boxes with 6 eggs: 3 boxes, 2 boxes, 1 box, 0 boxes. Remove one box at a time and count.
- **Ask**: "Is KI-tty right? How many eggs in 1 box? In 0 boxes?"
- **Why**: (A) 1 group of 6 is just 6, and 0 groups is nothing. Times doesn't always make bigger. (B) [times always makes bigger] Yes, times always makes more. (C) [mixing with plus 0] 0 times 6 is 6, because 0 does nothing.
- **If wrong**: KI-tty looks at the empty table: "0 boxes... where are my eggs? Let's count."
- **Pattern bridge**: KI-tty compares with story 3.8: "Plus 0 changes nothing. Times 0 makes nothing. Times 1 changes nothing. Funny, isn't it?"

**5.6 12 muffins, many trays**
- **Scene**: "We baked 12 muffins. Let's put them on trays in equal rows."
- **Do**: drag muffins into rows on a tray grid. Try rows of 2, 3, 4, 6, then rows of 5.
- **Ask**: "Can 12 muffins make equal rows of 5?" Options: yes / no.
- **Why**: (A) No, rows of 5 make 5, 10, and then 2 muffins are left alone. (B) [any number fits any rows] Yes, any number can make any rows. (C) [uneven is fine] Yes, the last row can be shorter.
- **If wrong**: "Let's fill the rows of 5 and look at the last row. Is it full?"
- **Pattern**: KI-tty collects all working ways: 2 × 6, 3 × 4, 4 × 3, 6 × 2, and notices they come in swapped pairs (link to Module 1, story 5).

**5.7 Wheels**
- **Scene**: "3 bikes stand at the school, and 3 cars in the car park."
- **Do**: count the wheels; the bikes' wheels and the cars' wheels are lined up in two rows.
- **Ask**: "The cars have twice as many wheels. Why?"
- **Why**: (A) A car has 4 wheels, double a bike's 2, so the total doubles too: 6 and 12. (B) [size, not number] Cars are bigger. (C) [bigger number] Because 12 is a bigger number.
- **If wrong**: "Let's look at one bike and one car. How many wheels each?"

**5.8 Your own times story**
- **Scene**: "Now you make one! Pick a container (bag, box, row, plate), pick how many in each, and how many containers."
- **Do**: choose from picture cards and numbers (up to 5 containers, up to 5 in each, so at most 25; or limit to 20 if the screen gets crowded).
- **Ask**: KI-tty sometimes makes the groups unequal on purpose: "Is it still times?"
- **Why**: (A) Only if every container has the same number. (B) [any containers mean times] Yes, as long as there are containers.
- **If wrong**: "Let's count each container. Are they all the same?"

**Bridges**
- **Life to math**: packs and boxes, rows of chairs, legs of animals. KI-tty: "How many paws do 3 cats have? Me and my 2 friends!"
- **Math to life**: when you see equal groups, count in jumps: shoes in twos, fingers in fives, a chocolate bar in rows. And remember: 1 bag of 6 is just 6.

---

## 7. Module 6: Fair sharing

**Big idea**: Sharing fairly means everyone gets the same, and sometimes some are left over.

| # | Story | Concept | KI-tty mistake |
|---|---|---|---|
| 6.1 | 12 Guetzli for 3 friends | Dealing out fairly | |
| 6.2 | Strawberries for 2, 3, 4 or 6 friends | More friends, fewer each | |
| 6.3 | KI-tty: "6 apples for 2 kids is the same as 2 apples for 6 kids!" | Sharing order matters | yes |
| 6.4 | 13 marbles for 4 kids | Leftovers | |
| 6.5 | Samichlaus bags with 3 mandarins each | Making groups of a given size | |
| 6.6 | The egg box puzzle | Sharing undoes times | |
| 6.7 | Sharing with just yourself | Sharing by 1 changes nothing | |

**6.1 Deal the Guetzli**
- **Scene**: "12 Guetzli for 3 friends. Let's be fair."
- **Do**: click plates in turn to deal one Guetzli at a time, or press "deal one round".
- **Ask**: "How many does each friend get?" Options: 4 / 3 / 9.
- **Why**: (A) I dealt one at a time until none were left: 4 each. (B) [answer with the number of friends] 3, because there are 3 friends. (C) [subtracting] 12 take away 3 is 9.
- **If wrong**: "Let's count what's on one plate."

**6.2 More friends, fewer each**
- **Scene**: "12 strawberries. First 2 friends share them. Then 3 friends. Then 4. Then 6."
- **Do**: deal each time; the plates are shown in a row of four pictures.
- **Ask**: "When more friends come, what happens to each share?" Options: fewer / more / the same.
- **Why**: (A) The strawberries stay the same, but more friends share them, so each gets fewer. (B) [more people, more food] More friends means more strawberries each. (C) [nothing changes] Each share stays the same.
- **If wrong**: "Let's look at one plate in each picture. Which plate has the most?"

**6.3 KI-tty mistake: "Sharing is like times, so order doesn't matter!"**
- **Scene**: KI-tty: "In Module 1 we found out that 3 times 2 and 2 times 3 are the same. Sharing is like times. So 6 apples for 2 kids is the same as 2 apples for 6 kids!"
- **Do**: two tables side by side. Left: deal 6 apples to 2 kids. Right: deal 2 apples to 6 kids (the knife is available).
- **Ask**: "Is it the same?" Options: same / different.
- **Why**: (A) No: 6 apples for 2 kids is 3 each; 2 apples for 6 kids is only a small piece each. Like taking away, the order matters. (B) [overgeneralising Module 1] Yes, it's like times: order never matters. (C) [same digits] Yes, both have a 6 and a 2.
- **If wrong**: KI-tty looks at one kid on each side: "This one has 3 whole apples... and this one has a tiny piece. Hmm?"
- **React when right**: "So times can swap, but sharing can't. Just like plus can swap and minus can't!"

**6.4 Leftovers**
- **Scene**: "13 marbles for 4 kids."
- **Do**: deal one round at a time until there are not enough for another round. One marble stays.
- **Ask**: "What about the last marble?" Options: it stays left over / give it to someone / we made a mistake.
- **Why**: (A) It can't be shared fairly, so it stays in the box. Each kid gets 3, and 1 is left over. (B) [fair is flexible] Give it to the youngest, that's still fair. (C) [sharing must come out even] Then we did it wrong and must start again.
- **If wrong** (B): "Then one kid has 4 and the others 3. Is that fair?"
- **If wrong** (C): "Let's deal again... look, again one is left. That's okay! Sometimes there's a leftover."
- **Link**: KI-tty remembers story 4.3: "Apples can be cut. Marbles can't!"

**6.5 Samichlaus bags**
- **Scene**: "We fill Samichlaus bags. Each bag gets 3 mandarins. We have 12 mandarins."
- **Do**: fill bags of 3 until the mandarins run out.
- **Ask**: "How many bags can we fill?" Options: 4 / 3 / 12.
- **Why**: (A) I made groups of 3 until the mandarins ran out: 4 bags. (B) [answer with the group size] 3, because there are 3 in each bag. (C) [one per item] 12 bags, one for each mandarin.
- **If wrong**: "Let's count the bags on the table."
- **Note**: this is the second meaning of division (how many groups), next to sharing (how many in each). KI-tty can say: "We split 12 again! This time we knew how many go in each bag."

**6.6 The egg box puzzle**
- **Scene**: "An egg box has 3 rows of 4 eggs: 12 eggs. Now we put 12 eggs into rows of 4."
- **Do**: the egg box from Module 5 appears. Cover it, then fill rows of 4.
- **Ask**: "If 3 times 4 is 12, how many rows of 4 can 12 eggs make?" Options: 3 / 8 / we must count again.
- **Why**: (A) Times and sharing are a family, like plus and minus: 12 in rows of 4 makes 3 rows. (B) [wrong operation] 12 take away 4 is 8. (C) [every problem is new] It's a new problem, we must count again.
- **If wrong**: "Let's open the egg box and look at the rows."

**6.7 Sharing with just yourself**
- **Scene**: "You have 6 grapes. Everyone else is outside playing. You share them with... just yourself!"
- **Do**: deal the grapes to one plate.
- **Ask**: "How many do you get?" Options: 6 / 1 / 0.
- **Why**: (A) I keep them all: sharing with 1 person changes nothing. (B) [sharing means one each] I get 1. (C) [sharing means giving away] Nothing, I gave them away.
- **If wrong**: "Let's count your plate."
- **Pattern**: KI-tty adds this to her "changes nothing" list: plus 0, minus 0, times 1, sharing by 1.

**Bridges**
- **Life to math**: sharing sweets among friends; making teams in gym class (12 children, teams of 4).
- **Math to life**: more friends means smaller shares, which is why the Sunday Zopf is cut into thinner slices when guests come. And leftovers are normal: you can take turns, keep it for tomorrow, or cut it if you can.

---

## 8. Module 7: Parts of a whole

**Big idea**: A half or a quarter only counts if all the parts are the same size, and more parts means smaller pieces.

Words only: half, quarter, third. No written fractions (see the Lehrplan note in section 1).

**New interaction**: a "cut" tool (click two points on the edge of a shape to cut) and an "overlay" check (drag one piece on top of another to compare sizes).

| # | Story | Concept | KI-tty mistake |
|---|---|---|---|
| 7.1 | Cutting the Sunday Zopf in two | Halves must be equal | |
| 7.2 | KI-tty: "I want a quarter, 4 is more than 2!" | More parts, smaller pieces | yes |
| 7.3 | A sandwich cut straight or from corner to corner | Halves can look different | |
| 7.4 | Pizza puzzle | 4 quarters make a whole | |
| 7.5 | Half of 8 children go sledding | Half of a group | |
| 7.6 | A quarter of 12 Guetzli | A quarter of a group is sharing by 4 | |
| 7.7 | KI-tty: "Half is half!" (small and big cake) | A half depends on the whole | yes |

**7.1 The Sunday Zopf**
- **Scene**: "It's Sunday. You and Mum share the last piece of Zopf. KI-tty cuts it... a bit crooked."
- **Do**: see the two pieces. Drag one on top of the other to compare. Then cut a new one yourself.
- **Ask**: "Are these two halves?" Options: yes / no.
- **Why**: (A) No, halves must be exactly the same size. (B) [two parts are halves] Yes, 2 pieces are always halves. (C) [the bigger half] Yes, and I take the bigger half.
- **If wrong**: "Let's lay one piece on top of the other. Does it fit?"

**7.2 KI-tty mistake: "A quarter is more!"**
- **Scene**: KI-tty: "Do I want half a pizza or a quarter of a pizza? A quarter! 4 is more than 2!"
- **Do**: two same-size pizzas side by side. Cut one into 2 equal pieces, the other into 4. Drag one piece from each next to each other.
- **Ask**: "Which piece is bigger, a half or a quarter?" Options: half / quarter / the same.
- **Why**: (A) Cutting into more pieces makes each piece smaller, so a half is bigger. (B) [bigger number, bigger piece] 4 is bigger than 2, so a quarter is bigger. (C) [a piece is a piece] They're the same, a piece is a piece.
- **If wrong**: KI-tty puts the quarter on the half: "Hmm, my quarter only covers part of the half..."
- **React when right**: "Like the strawberries: more friends, smaller shares!" (links 6.2)

**7.3 The sandwich**
- **Scene**: "Two square sandwiches. One is cut straight down the middle. The other from corner to corner."
- **Do**: cut both. Then rotate and drag one triangle onto the other, and one rectangle onto the other.
- **Ask**: "Are both sandwiches cut into halves?" Options: both / only the straight one / only the corner one.
- **Why**: (A) Yes, both: each is cut into 2 equal pieces. Halves can look different. (B) [only rectangles are halves] Only the rectangle pieces are real halves. (C) [longer looks bigger] The triangles are longer, so they are bigger than a half.
- **If wrong**: "Let's put one triangle on top of the other. Do they fit exactly?"
- **Optional extension**: overlay one triangle half on one rectangle half by cutting and moving a small corner. This may be too hard; keep it optional.

**7.4 Pizza puzzle**
- **Scene**: "The pizza fell apart into quarters! Let's put it back on the plate."
- **Do**: drag the pieces into the round tray until it's full.
- **Ask**: "How many quarters make a whole pizza?" Options: 4 / 2 / 1.
- **Why**: (A) Quarter means cut into 4 equal parts, so 4 quarters fill it. (B) [quarter is like half] 2, a quarter is like a half. (C) [a piece is a whole] 1, a quarter is already a whole piece.
- **If wrong**: "Let's keep adding pieces until there's no hole left."
- **Variation**: the same with thirds (a round cake in 3 equal pieces), if the child is ready.

**7.5 Half the children go sledding**
- **Scene**: "8 children play in the snow. Half go sledding, the other half build a snowman."
- **Do**: drag children to the sled or to the snowman.
- **Ask**: "How many is half of 8 children?" Options: 4 / 2 / you can't halve children.
- **Why**: (A) Split into 2 equal groups: 4 and 4. (B) [half means 2] Half means 2. (C) [halves are only for things you cut] You can't cut children, so there's no half.
- **If wrong** (C): "We won't cut anyone! Half can also mean half of a group. Let's make two equal groups."

**7.6 A quarter of the Guetzli**
- **Scene**: "12 Guetzli for 4 people at the table. Everyone gets a quarter of them."
- **Do**: deal them to 4 plates.
- **Ask**: "How many Guetzli are a quarter of 12?" Options: 3 / 4 / 1.
- **Why**: (A) A quarter means share into 4 equal parts: 3 each. (B) [quarter means 4] A quarter is 4. (C) [quarter means one piece] A quarter is 1 Guetzli.
- **If wrong**: "Let's count what's on one plate."
- **Link**: "That's just like sharing among 4 friends in Module 6!"

**7.7 KI-tty mistake: "Half is half!"**
- **Scene**: "There's a small cake and a big cake. KI-tty gets half of the small cake. You get half of the big one. KI-tty: 'Half is half, we have the same!'"
- **Do**: cut both in half; drag both halves next to each other.
- **Ask**: "Do you and KI-tty have the same amount of cake?" Options: same / different.
- **Why**: (A) No: a half of a big cake is bigger than a half of a small cake. It depends on the whole. (B) [a half is a fixed amount] Yes, a half is always the same.
- **If wrong**: KI-tty puts her piece on yours: "Hmm... yours sticks out on all sides!"

**Bridges**
- **Life to math**: Zopf slices, sharing a pizza, breaking a chocolate bar, half-time in a football match.
- **Math to life**: "Would you like a third or a quarter of the cake?" More pieces means smaller pieces, so the bigger number is the smaller piece. And always ask: half of what?

---

## 9. Module 8: Franken and Rappen

**Big idea**: Coins are bundles you can hold: 100 Rappen make 1 Franken, and different coins can make the same amount.

**Coins used**: 10 Rappen, 20 Rappen, 50 Rappen (½ Fr), 1 Franken, 2 Franken, 5 Franken. The 5 Rappen coin can be added later. Prices are story prices, not real shop prices.

**Art note**: coin sizes must be drawn to scale. To my knowledge the 50 Rappen coin is smaller than the 10 and 20 Rappen coins (about 18 mm against 19 and 21 mm), which story 8.2 relies on. Check the diameters against the Swiss National Bank or Swissmint before drawing.

| # | Story | Concept | KI-tty mistake |
|---|---|---|---|
| 8.1 | Paying 1 Franken in four different ways | Same amount, different coins | |
| 8.2 | KI-tty: "The bigger coin is worth more!" (20 Rp vs 50 Rp) | Value is the number, not the size | yes |
| 8.3 | KI-tty pays 2 Franken 50 for a Grittibänz | Making an amount with mixed coins | |
| 8.4 | Buying a Gipfeli for 1 Franken 40 with 2 Franken | Change: count up | |
| 8.5 | Ten 10 Rappen coins become 1 Franken | 100 Rappen = 1 Franken (bundling) | |
| 8.6 | Saving 2 Franken a week for a 10 Franken toy | Repeated adding, how many groups | |
| 8.7 | KI-tty: "½ Fr? That must be 5 Rappen!" | Half of 100 is 50 | yes |

**8.1 Four ways to pay 1 Franken**
- **Scene**: "A bread roll costs 1 Franken. Four children pay in four different ways."
- **Do**: fill four paying trays side by side: one 1 Franken coin; two 50 Rappen; five 20 Rappen; ten 10 Rappen.
- **Ask**: "Who paid the most?" Options: all the same / the one with 10 coins / the one with 1 coin.
- **Why**: (A) All paid 1 Franken, just with different coins. (B) [number of coins is value] Ten coins are the most money. (C) [one big coin is worth more] The single coin is worth more.
- **If wrong**: "Let's count each tray in Rappen: 10, 20, 30 ... 100."
- **Link**: Module 1 story 2 (paying in a different order).

**8.2 KI-tty mistake: "The bigger coin is worth more!"**
- **Scene**: KI-tty holds a 20 Rappen coin and a 50 Rappen coin. "This one is bigger, so it's worth more! I'll keep the 20 Rappen."
- **Do**: zoom in on both coins (drawn to scale) and click the number on each.
- **Ask**: "Which coin is worth more?" Options: 50 Rappen / 20 Rappen / the same.
- **Why**: (A) The number on the coin tells us its worth, not its size: 50 is more than 20. (B) [bigger is more] Bigger coins are always worth more. (C) [same family] They're the same, both are Rappen.
- **If wrong**: KI-tty: "Let's read the numbers. What does this one say? And this one?"
- **React when right**: "Coins can trick us! Read the number, not the size."

**8.3 The Grittibänz**
- **Scene**: "In the story, a Grittibänz costs 2 Franken 50. KI-tty pays with: 2 Franken, 20 Rappen, 20 Rappen, 10 Rappen."
- **Do**: drag KI-tty's coins onto the counter. A counter adds them up as the child places them: 2 Fr, then 2.20, 2.40, 2.50.
- **Ask**: "Did KI-tty pay enough?" Options: yes / no.
- **Why**: (A) Yes: 20 and 20 and 10 is 50 Rappen, and 2 Franken more makes 2 Franken 50. (B) [an amount needs its own coin] No, 50 Rappen needs a 50 Rappen coin. (C) [too many coins] No, 4 coins is too many.
- **If wrong**: "Let's count only the Rappen coins: 20, 40, 50."
- **Note**: "2 Franken 50" is read aloud; the written "2.50 Fr." can be shown under it if the class uses it.

**8.4 Change for a Gipfeli**
- **Scene**: "A Gipfeli costs 1 Franken 40. You pay with a 2 Franken coin. How much do you get back?"
- **Do**: the shopkeeper counts up: put a 10 Rappen coin (1.50), then a 50 Rappen coin (2 Franken).
- **Ask**: "How much change?" Options: 60 Rappen / 1 Franken / 40 Rappen.
- **Why**: (A) Count up from 1 Franken 40 to 2 Franken: 10 and 50 is 60 Rappen. (B) [ignoring Rappen] 2 minus 1 is 1, so 1 Franken back. (C) [reading the price] 40 Rappen, because the price says 40.
- **If wrong**: "Let's count up like the shopkeeper: 1.40... 1.50... 2 Franken. Which coins did we use?"
- **Link**: counting up from story 3.5.

**8.5 Swap for a Franken**
- **Scene**: "Your piggy bank (Kässeli) has ten 10 Rappen coins. Mum swaps them for a 1 Franken coin."
- **Do**: drag ten 10 Rappen coins into a coin roll. The roll turns into a 1 Franken coin.
- **Ask**: "Did you lose money when 10 coins became 1?" Options: no / yes.
- **Why**: (A) No: 10 times 10 Rappen is 100 Rappen, and that's 1 Franken, like a bundle of ten. (B) [fewer coins, less money] Yes, 10 coins became 1 coin. (C) [different money] Yes, Franken and Rappen are different money.
- **If wrong**: "Let's swap back and count in tens: 10, 20 ... 100 Rappen."
- **Link**: the campfire bundles (2.1).

**8.6 Saving up**
- **Scene**: "You get 2 Franken pocket money (Sackgeld) every week. A toy costs 10 Franken."
- **Do**: each click is one week: drop a 2 Franken coin into the Kässeli. The total shows 2, 4, 6, 8, 10.
- **Ask**: "How many weeks do you need to save?" Options: 5 / 10 / 2.
- **Why**: (A) Every week 2 more: 2, 4, 6, 8, 10 is 5 weeks. (B) [answer with the price] 10 weeks, because it costs 10. (C) [answer with the amount] 2 weeks, because I get 2.
- **If wrong**: "Let's count the coins in the Kässeli. One coin is one week."
- **Link**: groups of 2 (Module 5) and "how many groups" (story 6.5).

**8.7 KI-tty mistake: "Half a Franken is 5 Rappen!"**
- **Scene**: KI-tty reads the coin: "It says ½ Fr. Half of a Franken. Half of 10 is 5... so it's 5 Rappen!"
- **Do**: put 100 Rappen as ten 10 Rappen coins on the table. Split them into two equal piles.
- **Ask**: "How many Rappen is half a Franken?" Options: 50 / 5 / 12.
- **Why**: (A) 1 Franken is 100 Rappen. Half of 100 is 50. (B) [halving the wrong number] Half of 10 is 5, so 5 Rappen. (C) [reading the symbol as digits] ½ has a 1 and a 2, so 12 Rappen.
- **If wrong**: "Let's count one pile: 10, 20, 30, 40, 50."
- **React when right**: "So the small coin is half a Franken. Halves again!" (links Module 4 and 7)
- **To verify**: that the 50 Rappen coin shows "½ Fr." on its face. I believe it does; check before drawing.

**Bridges**
- **Life to math**: coins are bundles: ten 10 Rappen make a Franken, like ten sticks make a bundle. Paying in any order gives the same total (Module 1).
- **Math to life**: when you pay, check your change by counting up like the shopkeeper. And read the number, not the size of the coin.

---

## 10. Later candidates (not detailed)

| Module | Why later | A note worth keeping |
|---|---|---|
| Time and clocks | Needs its own careful design | **Language trap**: German "halb drei" means 2:30, but Turkish "üç buçuk" means 3:30. A bilingual child can mix them up. This deserves a story of its own, where KI-tty mixes up the two languages and the child helps. Also: SBB departure boards use 24-hour time. |
| Measuring (cm, m, kg) | Uses place value and adding | Start with body measures (hand span, steps), then show why everyone needs the same ruler. |
| Shapes and symmetry | Different competence area ("Form und Raum") | Reuse the mirror from story 4.1 and the overlay tool from Module 7. |
| Number patterns | Better woven into every module | Each module already has a pattern story (2.5, 4.6, 5.4, 5.6). |

---

## 11. Threads across modules

These threads are how the child learns to spot patterns and analogies, the parent's main goal. KI-tty could keep a "pattern notebook" screen where each thread grows as stories are done.

| Thread | Stories | What the child can notice |
|---|---|---|
| Order: can we swap? | Module 1 (all), 2.3, 3.3, 6.3 | Plus and times can swap; minus, sharing, codes and digits cannot |
| Undo | 3.1, 3.6, 4.5, 6.6, 8.5 | Plus/minus, double/half, times/sharing undo each other |
| Changes nothing | 3.8, 5.5, 6.7 | Plus 0, minus 0, times 1, sharing by 1 leave things as they are; times 0 makes nothing |
| Bundles | 2.1, 2.6, 3.3, 8.5 | Tens, hundreds and 100 Rappen are all "pack ten into one" |
| Fair and equal | 4.2, 4.3, 6.1, 6.4, 7.1 | Fair means equal parts; leftovers are allowed |
| More parts, smaller pieces | 6.2, 7.2 | Sharing among more, or cutting into more, gives smaller shares |

### All KI-tty mistakes in one place

| Story | KI-tty says | Real misconception it is based on |
|---|---|---|
| 1.7 (existing) | 7 − 3 is the same as 3 − 7 | Overgeneralising swapping from addition |
| 1.15 | The bigger number must go first | Turning a counting-on strategy into a rule |
| 2.3 | 23 and 32 are the same | Ignoring place value |
| 3.3 | 32 − 5: take 2 from 5 instead | "Smaller from larger" subtraction bug |
| 3.8 | Plus always makes more (even + 0) | "Adding makes bigger" |
| 4.3 | Half of 7 is impossible | "Odd numbers have no half" |
| 5.2 | Any groups mean times | Times without equal groups |
| 5.5 | Times always makes bigger (× 1, × 0) | "Multiplying makes bigger" |
| 6.3 | Sharing 6 among 2 = sharing 2 among 6 | Overgeneralising swapping to division |
| 7.2 | A quarter is more than a half | Bigger number means bigger piece |
| 7.7 | Half is always half | Ignoring the whole |
| 8.2 | Bigger coin, more money | Size of coin equals value |
| 8.7 | ½ Fr is 5 Rappen | Halving the wrong unit |

### How KI-tty reacts when the child agrees with her mistake

The child has not failed; she trusted her friend. KI-tty never says "we were both wrong". Instead she starts checking, sounding curious: "Hmm, let's check that together." The objects then show the truth (count, untie, overlay), and KI-tty discovers it with the child: "Oh! I was wrong. Thank you for checking with me!"

---

## 12. Open questions for the parent

1. **Which class is she in, and which math book does the class use?** This decides whether to include numbers to 1000 (2.7), written prices (8.3) and thirds (7.4).
2. **Decide step**: is it okay to change it from "same / different" to a small list of choices (section 0)? This affects the data files.
3. **Family names in stories**: the stories use Mum, Dede, Babaanne, a brother and a cousin. Should the parent corner let you pick names and family members (for example brother or sister), or should the stories stay generic?
4. **Christmas and Samichlaus stories** (1.12, 2.2, 3.5, 6.5, 8.3): fine for your family, or should there be neutral versions too?
5. **Order of Modules 7 and 8**: money could also come right after Module 3 if she meets Franken and Rappen at school earlier.
6. **Facts to verify before drawing**: Swiss coin diameters (8.2) and the "½ Fr." marking on the 50 Rappen coin (8.7).

## 13. Totals

| Part | Stories |
|---|---|
| Module 1 expansion | 5 |
| Module 2 | 7 |
| Module 3 | 8 |
| Module 4 | 7 |
| Module 5 | 8 |
| Module 6 | 7 |
| Module 7 | 7 |
| Module 8 | 7 |
| **Total new stories** | **56** |
