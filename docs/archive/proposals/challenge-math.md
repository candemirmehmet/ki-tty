> **Archived 2026-12-04.** Superseded by [SPEC.md v0.4](../../SPEC.md) and the [catalogue](../../catalogue.md). Where this file disagrees with them (names, family, rules, scope), they win. Kept as source material and history.

# KI-tty: Challenging mathematics for an advanced 8 to 10 year old (proposal)

Status: **proposal, for discussion**. Nothing here changes SPEC.md, an ADR or another catalogue
until it is approved. All child-facing lines are drafts (ADR-0015).
Date: 2026-12-04

## 0. Why this document exists, and how to read it

The parent's message: "3 + 5 is very, very trivial for my daughter." The existing math catalogue
(`math-modules.md`) is well built, but nearly every story is one step, one representation and one
right answer. For this child that is an engine idling at 2,000 rpm. This document adds **steeper
hills** without breaking any principle: no timers, no scores, no competition, everything
pre-written, about 20 objects on screen at most.

The core design idea: **difficulty comes from depth, not from bigger numbers or speed.** A problem
gets harder when it needs more steps, an unknown in an unusual place, working backwards, finding
all solutions, deciding that something is impossible, or explaining why something is always true.

**Contents**

1. The difficulty ladder (Warm-up, Climb, Steep, Summit) and the shape of a session
2. Review of M1 to M8: how to raise each module, 5 problems each (40 problems)
3. Eight new modules M9 to M16, 6 problems each (48 problems)
4. "KI-tty is wrong" at advanced level: 10 misconception stories
5. Checking answers without AI: answer formats, several solutions, comparing strategies
6. Lehrplan 21 and other facts I am not sure of
7. Open questions for the parent
8. Totals

**Problem format used throughout**

| Field | Meaning |
|---|---|
| ID and level | e.g. `M3-S` = Module 3, Steep. W = Warm-up, C = Climb, S = Steep, Su = Summit |
| Situation | The everyday scene KI-tty tells |
| On screen | What she does: click, drag, type a number, arrange, build |
| Question | What KI-tty asks, short |
| Answer | Answer format (codes below, defined in section 5) and the correct answer(s). "Expected slip" names a typical wrong answer that gets its own targeted reaction |
| Hints | 2 or 3, each more helpful than the last, never the answer at once |
| KI-tty | Her reaction when the child gets there |
| At home | A "look for it at home" mission (Climb and above) |

**Answer format codes** (details in section 5): `NUM` type a number; `CHOICE` pick one; `MULTI`
pick all that fit; `ORDER` arrange in order; `SORT` drag cards into groups; `BUILD` place
objects, the app checks a rule; `GRID` fill a grid under rules; `EXPR` build a calculation from
tiles; `LIST` find all solutions; `WHY` pick a reason; `PROOF` arrange the steps of an argument;
`MYWAY` her own explanation, not checked, then `COMPARE` with worked strategies of KI-tty and her
friends.

---

## 1. The difficulty ladder

### 1.1 Four levels, mapped to the engine

| Level | rpm | How it should feel | What makes a problem this hard | Hints | Share of a session |
|---|---|---|---|---|---|
| **Warm-up** | about 2,000 | Confident, quick, "I know this". It switches on the idea the session will use. | One step. Familiar situation and picture. Answer reached by a known method. | Rarely needed | 1 or 2 problems |
| **Climb** | about 4,000 | Real thinking. A short pause, a plan, then "aha". **The target zone.** | 2 or 3 steps, or one twist: the unknown sits in the middle or at the start; one step of working backwards; a small "find all" (up to about 6); extend a pattern and say the rule; pick the useful facts from extra information; check whether a claim is always true. | Sometimes 1 | 2 or 3 problems |
| **Steep** | about 6,000 | Unfamiliar. She has to choose a strategy (draw it, make a table, work backwards, try a smaller case, guess and improve). May need two attempts. | 3 or more steps, combining two ideas; a new representation (bar model, number line below zero, base 5); finding all solutions **and** knowing she has them all; generalising beyond the cases she tried; an argument with a picture. | Often 1 or 2 | 0 or 1 problem |
| **Summit** | about 8,000 | Very hard, optional, may take several sessions or days. Fine not to finish. | Needs a real insight, not just effort; proving that something is impossible; finding a rule for any number; a classic puzzle that many adults find hard. | Up to 3, then "park it" | Optional door, never required |

**Not a difficulty lever:** bigger numbers alone, more problems of the same kind, speed. A
three-digit addition is not harder thinking than a two-digit one; it is longer writing.

### 1.2 The dials a problem writer can turn

Each dial raises difficulty on its own. A Climb turns one dial; a Steep turns two or three; a
Summit turns one dial to the end.

| Dial | Low | High |
|---|---|---|
| Steps | One | Four or more, each depending on the last |
| Where the unknown is | At the end (3 + 5 = ?) | At the start (? − 17 = 28) or hidden twice (box + box + 3 = 15) |
| Direction | Forwards | Backwards (undo the story from the end) |
| Picture | Real objects | Diagram, bar model, table, symbol |
| Information | Exactly what is needed | Extra facts to ignore, or "can you even tell?" |
| Solutions | One | Several; all of them; none (prove impossible) |
| Generality | This case | Every case: "does it always work? why?" |
| Explanation | Pick a reason | Arrange an argument; explain in her own words |
| Familiarity | A known story type | A new kind of problem she has never seen |

### 1.3 The shape of a session: a Bergbahn ride

A Swiss picture fits the rpm idea and needs no numbers on screen: a mountain railway (Bergbahn)
with stations. The child sees where she is on the mountain, never a score.

| Station | Level | What happens |
|---|---|---|
| Talstation (valley) | Warm-up | 1 or 2 quick problems on today's idea. If she flies through, KI-tty says "Weiter hoch?" and moves on. |
| Mittelstation | Climb | 2 or 3 problems. The heart of the session. |
| Grat (ridge) | Steep | 0 or 1 problem, offered, not forced: "Da oben wird es steil. Willst du?" |
| Gipfel (summit) | Summit | A door with a summit problem. She can open it, look, and **pin it in her Gipfelbuch** (summit book) to come back to on another day. Her partial work is saved. |

**Rules that keep it safe without scores or timers**

1. **Every session starts low.** Even on a great day, the first problem is a Warm-up. It wakes up the idea and gives a confident start.
2. **She steers.** After each Climb or Steep problem, KI-tty asks how the hill felt, with three pictures: a flat road, a nice hill, a wall. "Flat" twice in a row offers the next level up; "wall" offers a different problem at the same level, then a second try. Nothing is shown as a number.
3. **Hints are asked for, not pushed.** A small "Tipp?" button is always there; KI-tty offers it herself only after two wrong commits. Hint 1 is a question or a strategy ("What if you start at the end?"). Hint 2 is a representation ("Let's draw it as a bar."). Hint 3 does the first step. No hint gives the answer.
4. **Stuck is fine.** After hint 3 she can "park it in the Gipfelbuch" or "see how a friend started a similar problem" (a worked example of a **different** problem with the same idea).
5. **No two Steeps in a row** without a Climb in between, and never a Steep in calm mode unless she asks.
6. **Summits are never required** and never block anything. KI-tty sometimes admits she is still stuck on one herself: "Den knacke ich auch noch nicht. Morgen vielleicht!" This models that hard problems take days.
7. **What the parent sees** (parent corner, not the child): which hills she climbed, how many hints she used, which summits are pinned, and her own explanations (`MYWAY`). This shows understanding without testing.

**A warning about 8,000 rpm.** Gifted children can be perfectionists; a wall that feels like
failure can make them avoid the app. Signs to watch for: three "wall" ratings in one session,
closing the app mid-problem, guessing quickly without thinking. Then the app should drop to Climb
for the rest of the session, and KI-tty should praise the effort and the strategy, not the
result.

---

## 2. Module review: raising M1 to M8

The existing stories in `math-modules.md` stay as they are. For this child they become **Warm-up
material** (and gentle repetition). Each module below gets a direction for raising it and five new
problems: one Warm-up, two Climb, one Steep, one Summit.

### M1 Does the order matter?

**How to raise it:** from "plus and times can swap" to **why** and **when**: a rule for all four
operations, finding that one counterexample is enough to say "not always", brackets as "do this
first", order in everyday processes and undoing in reverse.

#### M1-W Swap or not? (Warm-up)
- **Situation:** KI-tty's calculator shows three cards: 8 + 5, 8 × 5, 8 − 5.
- **On screen:** click a "swap" button on each card; the numbers change places and the result shows.
- **Question:** "On which cards did swapping keep the result?"
- **Answer:** `MULTI`. Correct: 8 + 5 and 8 × 5.
- **Hints:** (1) "Look at the result before and after each swap." (2) "Which card got a different answer?" (Not "no answer at all": 5 − 8 is −3, see M10. Fixed after kids-panel-a.)
- **KI-tty:** "Plus and times don't mind the order. Minus does. Let's find out about sharing, too!"

#### M1-C1 The swap detective (Climb)
- **Situation:** KI-tty built a "swap machine": put in two numbers and an operation, it shows both orders side by side. KI-tty tried 4 − 4 and 4 − 4: "Same! So minus can swap!"
- **On screen:** pick two number tiles (1 to 20) and one of +, −, ×, ÷, as often as she likes. Division results that are not whole show in words ("a quarter", "less than one").
- **Question:** "For which operations does swapping **never** change the result?" Then: "Is KI-tty right that minus can swap?"
- **Answer:** `MULTI` (+ and ×), then `WHY`. Correct reason: "One example where it fails, like 7 − 3 and 3 − 7, is enough to say 'not always'." Wrong reasons: "It worked once, so it always works." / "Minus can swap if the numbers are small."
- **Hints:** (1) "Try each operation with two different numbers." (2) "Can you find one pair where the two results are different?" (3) "Try 8 and 2 with sharing."
- **KI-tty:** "Oh! 4 − 4 only worked because both numbers were the same. One 'no' beats many 'yes'. You are a real swap detective."
- **At home:** Find something at home where the order does not matter, and something where it really does.

#### M1-C2 The morning routine (Climb)
- **Situation:** Weekday morning before school. KI-tty wants to save time by doing things in any order.
- **On screen:** six cards, each a pair of actions: socks / shoes; brush teeth / comb hair; put Znüni in the bag / close the bag; put on cap / put on scarf; wash hands / dry hands; pour milk / drink milk. Drag each card into "can swap" or "cannot swap". Then a second question with three picture cards.
- **Question:** "Which pairs can swap?" Then: "KI-tty put on socks, then shoes. To take them off, what comes first?"
- **Answer:** `SORT`. Can swap: teeth / hair; cap / scarf. Cannot swap: the other four. Then `CHOICE`: shoes off first. `WHY`: "Undoing goes backwards: the last thing you did comes off first."
- **Hints:** (1) "Act it out in your head: what happens if you do the second one first?" (2) "Could you dry your hands before washing them? Would it make sense?"
- **KI-tty:** "Undo goes backwards, like rewinding a film! Wait... is that true for plus and minus too? 5 + 3 − 3..."
- **At home:** Find a recipe step at home that cannot swap, and one that can.

#### M1-S Make 24 (Steep)
- **Situation:** On a rainy Sunday Dede plays a number game: four number cards, make exactly 24.
- **On screen:** cards 2, 3, 4, 5, tiles for + − × and brackets. Build a calculation; the app evaluates it.
- **Question:** "Make 24 using each card once. Can you find two different ways?"
- **Answer:** `EXPR`, target 24, each number exactly once. Two ways count as different if their in-between results differ. Known: 2 × (3 + 4 + 5); (5 + 3 − 2) × 4. Any correct expression is accepted.
- **Hints:** (1) "24 is 4 times what? 2 times what? 3 times what?" (2) "If one card multiplies at the end, can the other three make the rest?" (3) "Try 4 × something: can 2, 3 and 5 make 6?"
- **KI-tty:** "Two ways to 24! And the brackets told us what to do first. Without them, 2 × 3 + 4 + 5 is only 15."
- **At home:** Play "Make 24" with four playing cards or dice with your family.

#### M1-Su The hardest 24 (Summit)
- **Situation:** Dede: "This one: 3, 3, 8, 8. Many grown-ups never find it."
- **On screen:** as M1-S. The Gipfelbuch saves her attempts.
- **Question:** "Make 24 with 3, 3, 8, 8."
- **Answer:** `EXPR`, target 24. The only known solution uses a piece smaller than one: 8 ÷ (3 − 8 ÷ 3). (8 shared by 3 is 2 and two thirds; 3 minus that is one third; 8 contains 24 thirds.)
- **Hints:** (1) "The easy ways get stuck at 22, 25 or 27. Try making a number smaller than one." (2) "Share 8 pizzas among 3 children. How much does each get?" (3) "3 minus 2 and two thirds is one third. How many thirds of a pizza are in 8 pizzas?"
- **KI-tty:** "A third of a pizza helped us make 24! That's a real summit. I am so proud of how long you kept trying."
- **At home:** Ask a grown-up to try 3, 3, 8, 8. Give them your hint 1, but not the answer.
- **Note:** beyond typical age content, because it needs thirds as numbers. Keep it optional.

### M2 Bundles of ten

**How to raise it:** past 1000, place value as a **system** (any bundle size), the leading zero,
and counting in other bases as a game: aliens with one hand (base 5), and lamps worth 1, 2, 4, 8
(base 2).

#### M2-W The warehouse (Warm-up)
- **Situation:** A warehouse packs screws: crates of 1000, boxes of 100, bags of 10, single screws.
- **On screen:** a shelf with 2 crates, an empty box shelf, 7 bags and 3 singles. Type the number.
- **Question:** "How many screws are on the shelf?"
- **Answer:** `NUM`: 2073. Expected slip: 273 ("Where did the empty box shelf go? Who keeps its place?").
- **Hints:** (1) "Count crates, boxes, bags and singles one after the other." (2) "There are no boxes. What digit says 'nothing here'?"
- **KI-tty:** "The 0 guards the place of the boxes. Thank you, little 0!"

#### M2-C1 Biggest and smallest (Climb)
- **Situation:** KI-tty's bike lock has four wheels. She has the digit cards 0, 3, 7, 9.
- **On screen:** drag the cards into four slots, twice.
- **Question:** "Make the biggest and the smallest four-digit number."
- **Answer:** `NUM` twice: 9730 and 3079. Expected slip: 0379 ("Is that really a four-digit number, if it starts with an empty place?").
- **Hints:** (1) "Which place is worth the most? Which card should go there?" (2) "For the smallest, the first place must be small, but can it be 0?"
- **KI-tty:** "The biggest card goes where it is worth the most. And 0 can hide anywhere except at the front!"
- **At home:** Look at your house number and a phone number. Which digit is worth the most?

#### M2-C2 Pencils in boxes (Climb)
- **Situation:** The school orders 1,350 pencils. They come in boxes of 10.
- **On screen:** a picture shows 1 crate (1000), 3 boxes of 100 and 5 bags of 10, all made of pencil boxes. Type the number.
- **Question:** "How many boxes of 10 pencils is that?"
- **Answer:** `NUM`: 135. Expected slip: 35 ("Only the bags? Look inside the crate and the boxes too.").
- **Hints:** (1) "How many boxes of 10 are in 100 pencils?" (2) "And in 1000 pencils?" (3) "100 boxes and 30 boxes and 5 boxes..."
- **KI-tty:** "1,350 is 135 tens. Just cover up the last 0 and you see it!" (She checks the trick with another number before believing it.)
- **At home:** Find a pack of 10 at home (eggs in 10, crayons). How many packs would 200 be?

#### M2-S The alien with one hand (Steep)
- **Situation:** A friendly alien from planet Fünf visits. Aliens have one hand with five fingers, so they bundle in fives.
- **On screen:** 13 stars. KI-tty bundles them in fives: 2 bundles and 3 singles. The alien writes "23". Then a new pile of 19 stars to bundle and write.
- **Question:** "How does the alien write 19 stars?" Then: "What does the alien's '100' mean in our stars?"
- **Answer:** `NUM`: 34, then `NUM`: 25. Expected slip for the second: 100 ("In the alien's number, what does the 1 at the front count?").
- **Hints:** (1) "Make as many bundles of five as you can." (2) "How many bundles of five can the alien have before it ties them into a big bundle?" (3) "A big bundle is five bundles of five."
- **KI-tty:** "The alien never writes the digit 5! Can you guess why?" (Follow-up `WHY`: "Five singles always become a bundle.")
- **At home:** Count the cutlery in a drawer in bundles of five, like the alien. How would the alien write it?
- **Note:** other bases are not typical school content at this age (section 6). Here they deepen place value, not replace it.

#### M2-Su Lamp numbers (Summit)
- **Situation:** KI-tty finds a strange lamp board in the attic: a row of lamps. The rightmost is worth 1, each lamp is worth double the one to its right: 32, 16, 8, 4, 2, 1.
- **On screen:** click lamps on and off; the board shows the total.
- **Question:** "Show 13. Then show Mama's age, 37. What is the biggest number this board can show?"
- **Answer:** `BUILD` (13 = 8 + 4 + 1; 37 = 32 + 4 + 1), then `NUM`: 63. Then `WHY`: "Each lamp is worth 1 more than all the smaller lamps together."
- **Hints:** (1) "Start with the biggest lamp that is not too big." (2) "Turn on all lamps from 1 to 8. What do you get? Compare with the next lamp." (3) "1 + 2 + 4 + 8 is 15, one less than 16."
- **KI-tty:** "Every number has exactly one lamp pattern! Computers count like this, only with millions of lamps."
- **At home:** Make the "mind-reading cards" trick with a parent (cards 1, 2, 4, 8, 16: "Is your number on this card?"). The parent corner has a printable sheet.
- **Note:** Mama's age is a placeholder the parent can change.

### M3 Putting together and taking away

**How to raise it:** the unknown anywhere, working backwards through several steps, net change,
and sum puzzles where she must place numbers under rules (magic triangle, magic square).

#### M3-W Number family (Warm-up)
- **Situation:** KI-tty worked out 38 + 25 = 63 on her slate.
- **On screen:** two empty boxes: 25 + 38 = ? and 63 − 25 = ?
- **Question:** "Can you fill both without working them out from scratch?"
- **Answer:** `NUM`: 63 and 38.
- **Hints:** (1) "Which numbers are the same as KI-tty's?" (2) "Minus undoes plus."
- **KI-tty:** "One calculation, and we got two more for free!"

#### M3-C1 The bus to Bern (Climb)
- **Situation:** A bus arrives in Bern. 17 people get off, 28 stay on.
- **On screen:** a bus picture with bundles of people (tens as rows of seats). Type the number.
- **Question:** "How many people were on the bus before Bern?"
- **Answer:** `NUM`: 45. Expected slip: 11 ("If only 11 were on the bus, could 17 get off?").
- **Hints:** (1) "Were there more or fewer people before Bern?" (2) "The 17 got off. Put them back on the bus."
- **KI-tty:** "To go back in the story, we undo it: getting off becomes getting on."
- **At home:** On your next bus or tram ride, count who gets on and off at one stop.

#### M3-C2 The magic triangle (Climb)
- **Situation:** Babaanne has a triangle tray with six spots for sweets, three on each side, the corners shared. The sweets are numbered 1 to 6.
- **On screen:** drag the numbers 1 to 6 onto the six spots. Each side shows its sum.
- **Question:** "Can you make every side add up to 9?" Bonus: "And every side 12?"
- **Answer:** `GRID` with rule "each side sums to 9, each number once". One solution: corners 1, 2, 3; middles 6 (between 1 and 2), 4 (between 2 and 3), 5 (between 3 and 1). Bonus: corners 4, 5, 6.
- **Hints:** (1) "The corner numbers count twice. Small or big numbers in the corners?" (2) "Try 1, 2 and 3 in the corners."
- **KI-tty:** "Small corners for a small sum, big corners for a big sum! The corners are the secret."
- **At home:** Draw a triangle with six circles on paper and try the side sum 10 or 11.

#### M3-S The train from Zürich (Steep)
- **Situation:** A train leaves Zürich. In Olten 12 people get off and 9 get on. In Bern 20 get off and 6 get on. Now there are 31 people in the carriage.
- **On screen:** a track with stations; she can move backwards from Bern to Zürich and type a number at each station. A bar model tool is available.
- **Question:** "How many people were in the carriage when it left Zürich?"
- **Answer:** `NUM`: 48. Then `COMPARE`: KI-tty undid each station backwards (31 − 6 + 20 = 45, 45 − 9 + 12 = 48); Emre worked out the whole change first (17 fewer people altogether, so 31 + 17 = 48).
- **Hints:** (1) "Start at the end, where you know the number." (2) "Going back through Bern: the 6 who got on get off again, the 20 come back." (3) "Before Bern there were 45."
- **KI-tty:** "Two ways, one answer! Which way would you use with ten stations?"
- **At home:** Make up a backwards train story for a parent and check their answer.
- **Note:** story numbers, not real passenger counts.

#### M3-Su The magic square (Summit)
- **Situation:** An old Turkish tile in Dede's house has nine squares. Each row, column and diagonal of numbers adds to the same total.
- **On screen:** a 3 × 3 grid; drag 1 to 9. Line sums appear around the edge.
- **Question:** "Put 1 to 9 so every row, column and diagonal adds to 15. Then: which number must be in the middle, and why?"
- **Answer:** `GRID` (any magic square with sum 15; all have 5 in the middle). Then `CHOICE`: 5. Then `PROOF` (arrange): "The four lines through the middle together make 4 × 15 = 60." / "They use every number once, which is 45, plus the middle three extra times." / "60 − 45 = 15, so three middles make 15." / "So the middle is 5." One distractor card: "5 is in the middle of 1 to 9, so it must go in the middle."
- **Hints:** (1) "Which pairs of numbers make 10? Where could they sit?" (2) "Put a number in the middle and try the lines through it." (3) "The middle number is in four lines. The corners in three. The others in two."
- **KI-tty:** "We didn't just find it, we proved it! The distractor card sounded nice, but it was not a reason."
- **At home:** Ask whether anyone in your family knows a magic square. There is a famous one in an old picture called "Melencolia I".

### M4 Double and half

**How to raise it:** chains of doubling (fast growth), halving backwards, odd and even with
proof by picture, multiplying by doubling (an old Egyptian method), and a doubling surprise.

#### M4-W The doubling chain (Warm-up)
- **Situation:** KI-tty's magic copy machine doubles everything that goes in.
- **On screen:** 3, 6, 12, 24, then two empty boxes.
- **Question:** "What comes next, and next?"
- **Answer:** `NUM`: 48 and 96.
- **Hints:** (1) "Double 24: double 20 and double 4."
- **KI-tty:** "Six steps from 3 and we are near 100. Doubling is fast!"

#### M4-C1 The disappearing Guetzli (Climb)
- **Situation:** Every evening, Lena eats half of the Guetzli left in her tin. After three evenings, 2 Guetzli are left.
- **On screen:** a tin and three evenings on a timeline; she can step backwards and type a number for each evening.
- **Question:** "How many Guetzli were in the tin at the start?"
- **Answer:** `NUM`: 16. Expected slips: 8 (one evening only) and 6 ("adding 2 each evening": "Did she eat 2 each evening, or half?").
- **Hints:** (1) "Go back one evening. If half is 2, how many were there?" (2) "Undo halving by doubling."
- **KI-tty:** "16, 8, 4, 2. Going back in time, half turns into double!"
- **At home:** Fold a paper in half three times. How many layers? Unfold and count.

#### M4-C2 Odd plus odd (Climb)
- **Situation:** KI-tty sorts socks into pairs. "An odd pile has one lonely sock."
- **On screen:** a pair builder: pick two odd numbers (up to 9), see them as sock pairs plus one lonely sock each, then join the piles.
- **Question:** "Is odd plus odd always odd, always even, or sometimes each?"
- **Answer:** `CHOICE`: always even. `WHY`: "Each odd pile has one lonely sock. Two lonely socks make a new pair." Distractors: "I tried three times and it was even." / "Odd plus odd must be odd."
- **Hints:** (1) "Try 3 + 5 and 7 + 1. What about the lonely socks?" (2) "What happens when the two lonely socks meet?"
- **KI-tty:** "Trying three times made us guess. The lonely socks made us sure. That's the difference between a guess and a reason!"
- **At home:** Check the sock drawer. Is the number of socks odd or even? What does that tell you?

#### M4-S Egyptian multiplying (Steep)
- **Situation:** KI-tty read that people in old Egypt multiplied using only doubling and adding.
- **On screen:** a doubling table that she fills: 1 → 12, 2 → 24, 4 → 48, 8 → 96. Then she ticks the rows to use and types the total.
- **Question:** "Use the table to work out 13 × 12."
- **Answer:** `BUILD` (tick rows 8, 4, 1, which make 13) then `NUM`: 156.
- **Hints:** (1) "Which numbers in the left column add up to 13?" (2) "8 + 4 + 1 = 13. Which right-hand numbers go with them?" (3) "96 + 48 + 12."
- **KI-tty:** "The left column is like the lamp board! Every number can be made from 1, 2, 4, 8."
- **At home:** Show a parent how to work out 11 × 15 the Egyptian way.

#### M4-Su The pocket-money offer (Summit)
- **Situation:** A rich, slightly silly uncle offers KI-tty two deals for 15 days. Deal A: 10 Franken every day. Deal B: 1 Rappen on day 1, 2 Rappen on day 2, 4 on day 3, always double.
- **On screen:** a two-column table with days; she fills in what each deal has given **in total** so far (in Rappen). Bundled pictures, no loose coins.
- **Question:** "Which deal gives more in 15 days? On which day does deal B first have more in total?"
- **Answer:** `CHOICE`: deal B (32,767 Rappen, about 327 Franken, against 150 Franken). Then `NUM`: day 14 (A: 14,000 Rappen; B: 16,383 Rappen. On day 13, A has 13,000 and B only 8,191).
- **Hints:** (1) "Remember: 10 Franken is 1,000 Rappen." (2) "Look at B's totals: 1, 3, 7, 15, 31. Each is one less than...?" (3) "B's total is always one less than the next day's gift."
- **KI-tty:** "Deal B looked tiny for 10 days and then shot past! Doubling starts slow and ends huge."
- **At home:** Tell a grown-up about the two deals. Which would they pick, before you tell them?

### M5 Equal groups

**How to raise it:** arrays and rectangles, splitting a multiplication (distributive law), numbers
that make only one rectangle (primes, named later), and the locker puzzle that only square numbers
solve.

#### M5-W One more group (Warm-up)
- **Situation:** 6 egg boxes with 8 eggs each make 48. The farmer adds one more egg to each box.
- **On screen:** an array picture, 6 rows of 8, then a ninth column appears.
- **Question:** "How many eggs now?"
- **Answer:** `NUM`: 54.
- **Hints:** (1) "6 × 8 is 48. How many new eggs came in?"
- **KI-tty:** "No need to start again: one more of each is 6 more."

#### M5-C1 Chairs for the school concert (Climb)
- **Situation:** 24 chairs must be set up in rows, each row equally long, no chair left over.
- **On screen:** a grid drawing (not 24 separate objects); she drags the corner of a rectangle to make shapes with 24 squares. A single long row counts. A 3 by 8 and an 8 by 3 count as the same.
- **Question:** "How many different rectangles can you make with 24 chairs?"
- **Answer:** `LIST` of rectangles (1 × 24, 2 × 12, 3 × 8, 4 × 6), then `NUM`: 4. Expected slip: 3, if she leaves out the long row ("Is one long row a rectangle too?").
- **Hints:** (1) "Start with 1 row, then 2 rows, then 3 rows..." (2) "Does 5 rows work? Why not?" (3) "When can you stop looking?"
- **KI-tty:** "After 4 × 6 the rectangles just turn around. That's how we know we found them all!"
- **At home:** Find a rectangle pattern at home: tiles, a chocolate bar, a window. How many rows and columns?

#### M5-C2 Snapping a big chocolate bar (Climb)
- **Situation:** A big chocolate bar has 7 rows of 14 pieces.
- **On screen:** a grid drawing; she drags a "snap line" to split it, then types the parts and the total.
- **Question:** "How many pieces altogether? Snap it to make it easy."
- **Answer:** `NUM`: 98. Snaps that make it easy: 7 × 10 + 7 × 4 = 70 + 28, or 7 × 7 + 7 × 7. Any snap is accepted if the parts add up.
- **Hints:** (1) "Which times tables do you know well? 7 × 10?" (2) "Snap after the tenth column."
- **KI-tty:** "A hard times becomes two easy ones. Snap!"
- **At home:** At the shop, find a bar or pack that you could count by snapping.

#### M5-S Lonely numbers (Steep)
- **Situation:** KI-tty notices that 7 chairs can only stand in one long row. "Poor lonely 7!"
- **On screen:** a 2 to 30 number board. The rectangle tool from M5-C1 is available for any number. She marks the lonely numbers.
- **Question:** "Which numbers from 2 to 30 can only make one long row?" Then: "Is there a lonely even number apart from 2?"
- **Answer:** `MULTI`: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29. Then `CHOICE`: no. `WHY`: "Every even number can stand in 2 rows."
- **Hints:** (1) "If a number is in the 2, 3 or 5 times table, it can make 2, 3 or 5 rows." (2) "Cross out numbers that can make 2 rows, then 3 rows, then 5 rows." (3) "What is left?"
- **KI-tty:** "Mathematicians call lonely numbers 'Primzahlen' / 'asal sayılar'. Nobody knows a pattern that predicts them all!"
- **At home:** Is your age, your house number or your shoe size a lonely number?
- **Note:** the method in hint 2 is the Sieve of Eratosthenes; name it only after she has done it.

#### M5-Su The 20 cupboards (Summit)
- **Situation:** In the Turnhalle there are 20 closed cupboards. Child 1 opens every cupboard. Child 2 changes every 2nd cupboard (open to closed, closed to open). Child 3 changes every 3rd. And so on, up to child 20.
- **On screen:** 20 cupboard doors. She can run each child step by step, or skip ahead.
- **Question:** "Which cupboards are open at the end? With 100 cupboards and 100 children, how many would be open? Why?"
- **Answer:** `MULTI`: 1, 4, 9, 16. Then `NUM`: 10. Then `WHY`: "A cupboard is changed once for each rectangle partner. Only square numbers have one partner that is itself, so they are changed an odd number of times."
- **Hints:** (1) "Which children touch cupboard 6? And cupboard 9?" (2) "Look at the open ones: 1, 4, 9, 16. What kind of rectangles do they make?" (3) "6 is touched by 1, 2, 3, 6: they come in pairs. 9 is touched by 1, 3, 9: 3 has no partner."
- **KI-tty:** "Square numbers! The rectangle from M5-C1 came back to help us. Ideas connect!"
- **At home:** Show a parent the open doors pattern for 10 cupboards with paper cups upside down.

### M6 Fair sharing

**How to raise it:** what a remainder means in the situation (round up or down), sharing with a
difference, sharing in a ratio with the Singapore bar model, and a classic sharing puzzle.

#### M6-W Guetzli for more friends (Warm-up)
- **Situation:** 24 Guetzli on a plate.
- **On screen:** bundles of Guetzli; deal them to 4 plates, then to 8 plates.
- **Question:** "How many each for 4 friends? For 8 friends?"
- **Answer:** `NUM`: 6, then 3.
- **Hints:** (1) "Twice as many friends... more or fewer each?"
- **KI-tty:** "Double the friends, half each!"

#### M6-C1 Cable car and Guetzli bags (Climb)
- **Situation:** A school class of 27 children goes up the mountain. A cabin holds 4 children. Later, the teacher packs 27 Guetzli in bags of 4.
- **On screen:** a cable car diagram with cabin trips; then a bag-packing scene.
- **Question:** "How many cabin trips are needed? How many full bags of Guetzli?"
- **Answer:** `NUM`: 7 trips, then 6 full bags. Expected slip: 6 trips ("And the 3 children still at the bottom?").
- **Hints:** (1) "27 shared into fours: how many full fours, and how many left?" (2) "Can 3 children stay at the bottom? Can 3 Guetzli make a full bag?"
- **KI-tty:** "Same sum, 27 ÷ 4, but two different answers! The story tells us what to do with the leftovers."
- **At home:** How many trips would your family need with a car that has 4 free seats, for 10 people?

#### M6-C2 Unfair on purpose (Climb)
- **Situation:** Lena and Emre share 20 marbles. Lena is older, so she gets 4 more than Emre.
- **On screen:** two bars and 20 marbles shown as two bundles of 10; she drags marbles or splits bars.
- **Question:** "How many marbles does each get?"
- **Answer:** `BUILD` / `NUM`: Emre 8, Lena 12. Expected slip: 10 and 14 ("Count them: is that still 20?"); 6 and 10 (16 only).
- **Hints:** (1) "First give Lena her 4 extra marbles. How many are left to share fairly?" (2) "16 shared by 2."
- **KI-tty:** "Take away the difference first, then share fairly. Clever!"
- **At home:** Share a snack with someone so one person gets 2 more. Check it is right.

#### M6-S For every 2, 3 (Steep)
- **Situation:** Emre and Lena pick 25 cherries together. For every 2 cherries Emre gets, Lena gets 3.
- **On screen:** the bar model: Emre's bar has 2 equal blocks, Lena's has 3. She drags 25 cherries (5 bundles of 5) into the blocks.
- **Question:** "How many cherries does each get?"
- **Answer:** `NUM`: Emre 10, Lena 15. Expected slip: Emre 2, Lena 3 ("What about the other 20 cherries?").
- **Hints:** (1) "How many blocks are there altogether?" (2) "25 cherries in 5 equal blocks: how many in each block?"
- **KI-tty:** "Blocks first, cherries second. The bar model is a thinking tool we will use again!"
- **At home:** In a recipe, find something like "2 cups of flour for every 1 cup of milk". Double it.

#### M6-Su The 17 camels (Summit)
- **Situation:** An old story told in many countries: a father leaves 17 camels to three children. The oldest gets half, the middle one a third, the youngest a ninth. They cannot share 17 like that. A wise traveller lends them her own camel.
- **On screen:** 17 camels (plus 1 borrowed, 18 on screen). She deals them out: half, a third, a ninth.
- **Question:** "How many camels does each child get? How many are left? Why does the trick work?"
- **Answer:** `NUM`: 9, 6, 2; 1 left over (the borrowed camel goes back). Then `WHY`: "Half, a third and a ninth do not make the whole herd. Something is always left over, so the father's plan never shared everything." Distractor: "The traveller made a magic camel."
- **Hints:** (1) "Half of 18, a third of 18, a ninth of 18." (2) "Add the three shares. Compare with 18." (3) "If half, a third and a ninth made the whole herd, would anything be left?"
- **KI-tty:** "Each child got a bit more than their share of 17, and the traveller got her camel back. The father's plan had a hole in it!"
- **At home:** Tell the camel story to someone. Do they find the trick?
- **Note:** uses fractions in words only. The story is often told about Nasreddin Hoca; check this attribution before using the name.

### M7 Parts of a whole

**How to raise it:** comparing parts, finding the whole from a part, halves that look different
(cut and rearrange), a part of a part, and the tangram as a fraction puzzle. Still words only,
no fraction notation.

#### M7-W Third or quarter? (Warm-up)
- **Situation:** The Sunday Zopf is cut. KI-tty can have a third or a quarter.
- **On screen:** two equal Zopfs, one cut in 3, one in 4. Click the bigger piece.
- **Question:** "Which piece is bigger?"
- **Answer:** `CHOICE`: a third.
- **Hints:** (1) "Fewer pieces from the same Zopf: bigger or smaller pieces?"
- **KI-tty:** "More pieces, smaller pieces. I take the third!"

#### M7-C1 The quarter tin (Climb)
- **Situation:** A quarter of the Guetzli in a tin is 5 Guetzli.
- **On screen:** a tin divided into 4 equal sections, one section shows 5 Guetzli, the rest are hidden under a lid.
- **Question:** "How many Guetzli are in the whole tin?"
- **Answer:** `NUM`: 20. Expected slip: 9 or 1 ("Is a quarter one of four equal parts?").
- **Hints:** (1) "How many quarters make a whole tin?" (2) "Every quarter has the same number."
- **KI-tty:** "From a part to the whole: four times the quarter!"
- **At home:** Find a quarter of something at home (a quarter of the eggs, a quarter hour). How big is the whole?

#### M7-C2 Which are halves? (Climb)
- **Situation:** KI-tty paints squares for a poster. Some are half painted, she says. Are they?
- **On screen:** four squares: (a) cut corner to corner, one triangle painted; (b) cut into 4 small squares, two opposite ones painted; (c) the middles of the four sides joined to make a tilted square inside, painted; (d) a triangle from the two bottom corners to the middle of the right side, painted. She can cut and move pieces to check.
- **Question:** "Which squares are exactly half painted?"
- **Answer:** `MULTI`: a, b, c. Not d (it is a quarter).
- **Hints:** (1) "Cut the painted part out and see if it covers the unpainted part." (2) "In (c), fold the four corner triangles inwards. Where do they land?"
- **KI-tty:** "Halves can look totally different! Same size, different shape."
- **At home:** Fold a square paper in half in as many different ways as you can.

#### M7-S A part of a part (Steep)
- **Situation:** A chocolate bar with 12 squares. Mia eats half of it. Then Emre eats a third of what is left.
- **On screen:** a 12-square grid drawing; she shades Mia's and Emre's squares.
- **Question:** "How many squares are left? What part of the whole bar is that?"
- **Answer:** `NUM`: 4. Then `CHOICE`: a third. Expected slip: "a sixth" (that is Emre's part).
- **Hints:** (1) "First do Mia: half of 12." (2) "Emre takes a third of what is left, not of the whole bar." (3) "4 squares out of 12: how many fours fit in 12?"
- **KI-tty:** "A third of a half is not a third of the whole. Always ask: a part of what?"
- **At home:** Cut a slice of bread into parts and then a part of a part. Ask a parent to name it.

#### M7-Su The tangram square (Summit)
- **Situation:** KI-tty finds a tangram: a big square cut into 7 pieces (2 big triangles, 1 medium triangle, 2 small triangles, 1 small square, 1 parallelogram).
- **On screen:** the pieces can be dragged, turned and laid on top of each other.
- **Question:** "What part of the big square is each piece? Start with the small square."
- **Answer:** `CHOICE` per piece: big triangle a quarter; medium triangle, small square and parallelogram each an eighth; small triangle a sixteenth. The key step: two small triangles cover exactly the small square, the medium triangle and the parallelogram.
- **Hints:** (1) "How many big triangles fit in the big square?" (2) "Lay two small triangles on the small square." (3) "How many small triangles would cover the whole big square?"
- **KI-tty:** "Three different shapes, all the same size. Size and shape are not the same thing!"
- **At home:** Cut a tangram from paper with a parent (the parent corner has a template). Make a cat!

### M8 Franken and Rappen

**How to raise it:** fewest coins, best deals, finding **all** ways to pay, and amounts that are
impossible with certain coins (a first proof that something can never work).

#### M8-W At the kiosk (Warm-up)
- **Situation:** A Gipfeli costs 1 Franken 80 and a juice 3 Franken 40.
- **On screen:** coins shown as bundles; type Franken and Rappen.
- **Question:** "How much together?"
- **Answer:** `NUM` (Fr and Rp fields): 5 Fr 20.
- **Hints:** (1) "80 Rappen and 40 Rappen are more than 1 Franken."
- **KI-tty:** "120 Rappen is 1 Franken and 20 Rappen. Bundle the Rappen!"

#### M8-C1 Fewest coins (Climb)
- **Situation:** KI-tty's purse is heavy. She wants to pay 3 Franken 70 with as few coins as possible. She has plenty of every coin: 10 Rp, 20 Rp, 50 Rp, 1 Fr, 2 Fr, 5 Fr.
- **On screen:** drag coins onto a paying tray; it shows the total.
- **Question:** "Pay exactly 3 Fr 70 with the fewest coins."
- **Answer:** `BUILD`: total 370 Rp with 4 coins (2 Fr, 1 Fr, 50 Rp, 20 Rp). If she uses 5 or more coins with the right total, KI-tty says: "That's right money! Can you swap some coins for one bigger coin?"
- **Hints:** (1) "Start with the biggest coin that fits." (2) "After 3 Franken, what is the biggest coin for the 70 Rappen?"
- **KI-tty:** "Biggest coin first, then the next. Four coins!"
- **At home:** Next time you pay, plan the fewest coins before you open the purse.

#### M8-C2 The bakery deal (Climb)
- **Situation:** One Gipfeli costs 1 Fr 40. A bag of 3 costs 3 Fr 60. The family wants 4.
- **On screen:** coins in bundles, two price tags, a basket.
- **Question:** "What is the cheapest way to buy 4 Gipfeli? How much does it cost?"
- **Answer:** `CHOICE`: a bag of 3 and 1 single. `NUM`: 5 Fr (against 5 Fr 60 for 4 singles).
- **Hints:** (1) "How much does one Gipfeli cost inside the bag?" (2) "Compare 4 singles with 1 bag and 1 single."
- **KI-tty:** "Bags are cheaper per Gipfeli, but only if we need that many!"
- **At home:** Find a "pack" price and a "single" price in a shop or a flyer. Which is cheaper per piece?
- **Note:** story prices, not real prices.

#### M8-S All the ways to pay 1 Franken (Steep)
- **Situation:** A machine takes only 10, 20 and 50 Rappen coins. KI-tty wants to know all the ways to put in exactly 1 Franken.
- **On screen:** a list builder: each row is one way (how many 50s, 20s, 10s). The app checks each row and removes doubles.
- **Question:** "Find all the ways. How do you know you have them all?"
- **Answer:** `LIST`: 10 ways (two 50s: 1 way; one 50: 3 ways; no 50: 6 ways). Then `WHY`: "I started with the most 50s, then went down step by step."
- **Hints:** (1) "Start with the biggest coin. How many 50s can you use at most?" (2) "With one 50, you need 50 more from 20s and 10s. How many 20s can you use: 0, 1, 2?" (3) "With no 50s, try 5 twenties, 4 twenties, 3..."
- **KI-tty:** "A tidy list is a 'nothing is missing' machine!"
- **At home:** In how many ways can you pay 50 Rappen with real coins at home?

#### M8-Su The impossible amounts (Summit)
- **Situation:** A broken machine only gives 20 Rappen and 50 Rappen coins, as many as you like.
- **On screen:** a board of amounts from 10 to 200 Rappen in steps of 10. She marks the ones she can pay exactly, using a coin tray to test.
- **Question:** "Which amounts can you **never** pay exactly? Why does everything above 40 Rappen work?"
- **Answer:** `MULTI`: 10 and 30 Rappen. Then `PROOF` (arrange): "40 works (two 20s) and 50 works (one 50)." / "From 40, adding 20 again and again gives 60, 80, 100..." / "From 50, adding 20 gives 70, 90, 110..." / "So every amount from 40 up is reached." Distractor: "Amounts that end in 30 never work." (130 = 50 + 20 + 20 + 20 + 20 works.)
- **Hints:** (1) "Try every amount up to 100. Which are stuck?" (2) "If you can make 40 and 50, what does one more 20 give?" (3) "Two chains: 40, 60, 80... and 50, 70, 90..."
- **KI-tty:** "We proved that 30 is impossible, and that nothing above 40 is. Proving 'never' is the hardest kind of maths!"
- **At home:** Ask a parent to find an amount you cannot pay with only 2 Fr and 5 Fr coins.

---

## 3. New modules for advanced children

Eight new modules, numbered M9 to M16 to continue the math catalogue. Each has a big idea and a
full ladder: 1 Warm-up, 2 Climb, 2 Steep, 1 Summit.

| # | Module | Big idea (child-friendly) | Builds on |
|---|---|---|---|
| M9 | Mystery boxes and balances | A balance stays level if you do the same on both sides, and a box can hide a number we can find. | M3, M4 |
| M10 | Below zero | Numbers go on below zero, like floors under the ground and winter temperatures. | M3 |
| M11 | How many ways? | A tidy list or a tree finds every possibility and tells you none is missing. | M5, M8-S |
| M12 | Logic detective | From a few clues you can be certain, if you check every case. | T1, T2 |
| M13 | Growing patterns | A pattern becomes a rule when you can say why it works, not just that it worked so far. | T1, M4, M5 |
| M14 | Good guess | A clever estimate gets close fast, and tells you when an answer cannot be right. | M2, M5 |
| M15 | Time and measures | Hours have 60 minutes, not 100; the two languages tell half past differently. | M3, M6 |
| M16 | Shapes and space | Shapes keep secrets: mirror lines, folds, hidden faces and squares inside squares. | M7 |

Overlap note: M12 and M13 sit between math and the thinking modules T1 and T2. They could also
become T3 and T4. That is a question for the parent (section 7).

### M9 Mystery boxes and balances (early algebra)

**Big idea:** A balance stays level if you do the same on both sides, and a box can hide a number
we can find.

**New interaction:** a balance scale. Mystery boxes (all boxes in one problem weigh the same) and
apples (1 each) can be dragged on and off; the scale tilts. Taking the same thing off both sides
keeps it level.

#### M9-W One box (Warm-up)
- **Situation:** At the market, KI-tty puts a mystery box and 3 apples on one side. 8 apples balance it.
- **On screen:** the scale; she can take apples off both sides.
- **Question:** "How many apples does the box weigh?"
- **Answer:** `NUM`: 5.
- **Hints:** (1) "Take 3 apples off each side. Is it still level?"
- **KI-tty:** "Same off both sides, and the box is alone. 5!"

#### M9-C1 Two boxes (Climb)
- **Situation:** 2 mystery boxes and 3 apples balance 15 apples.
- **On screen:** the scale.
- **Question:** "How much does one box weigh?"
- **Answer:** `NUM`: 6. Expected slip: 12 ("That's both boxes. And one?").
- **Hints:** (1) "First get the boxes alone on their side." (2) "Two equal boxes weigh 12. Share fairly."
- **KI-tty:** "First take away, then share. The order matters, like socks and shoes!"
- **At home:** With a kitchen scale and two equal things (two apples, two packs), find the weight of one without weighing it alone.

#### M9-C2 The fruit riddle (Climb)
- **Situation:** Babaanne's fruit bowl puzzle card: apple + apple = 10; apple + pear = 13; pear + banana = 15.
- **On screen:** three picture lines; empty boxes under each fruit.
- **Question:** "How much is a banana worth?"
- **Answer:** `NUM`: 7 (apple 5, pear 8).
- **Hints:** (1) "Which line has only one kind of fruit?" (2) "Now you know the apple. Which line uses the apple?"
- **KI-tty:** "One line opened the next, like dominoes!"
- **At home:** Make a fruit riddle for a parent with three lines.

#### M9-S1 Boxes on both sides (Steep)
- **Situation:** 3 boxes and 2 apples balance 1 box and 10 apples.
- **On screen:** the scale. Boxes can also be taken off both sides.
- **Question:** "How much does one box weigh?"
- **Answer:** `NUM`: 4. Check: 3 × 4 + 2 = 14 and 4 + 10 = 14.
- **Hints:** (1) "Can you take a box off both sides?" (2) "Now 2 boxes and 2 apples balance 10 apples." (3) "Take the 2 apples off both sides."
- **KI-tty:** "We took a mystery off both sides without knowing what it was. That is a real algebra trick!"
- **At home:** Ask a parent to make a balance puzzle with boxes on both sides for you.

#### M9-S2 KI-tty reads your mind (Steep)
- **Situation:** KI-tty: "Think of a number. Double it. Add 6. Halve it. Take away the number you first thought of. Your answer is 3!"
- **On screen:** she types a start number; the steps run with her number. Then the same steps run with a mystery box: box box, box box + 6, box + 3, 3.
- **Question:** "Try three numbers. Does it always give 3? Why?"
- **Answer:** `CHOICE`: always 3. Then `PROOF` (arrange the box pictures in order with captions): "Two boxes." / "Two boxes and 6." / "Half: one box and 3." / "Take away the box: 3." Distractor: "It's 3 because 6 halved is 3, and the number does not matter because it is small."
- **Hints:** (1) "Do the steps with a box instead of a number." (2) "What is half of two boxes and 6?" (3) "Whatever is in the box, you take it away at the end."
- **KI-tty:** "The box shows that your number disappears. That's why the trick works for every number, even a million!"
- **At home:** Do the trick on a parent. Then change "add 6" to "add 10". What answer will they get?

#### M9-Su Three scales (Summit)
- **Situation:** Three shapes on three scales: circle + square = 9; square + triangle = 11; circle + triangle = 12.
- **On screen:** three balance pictures that can be combined (drag one scale's contents onto another scale to "add" them).
- **Question:** "What is each shape worth?"
- **Answer:** `NUM` three times: circle 5, square 4, triangle 7.
- **Hints:** (1) "Put all three scales together. How many of each shape are there now?" (2) "Two circles, two squares and two triangles weigh 32. So one of each weighs...?" (3) "One of each is 16. The first scale has circle and square. What is left for the triangle?"
- **KI-tty:** "Putting everything together made it simpler. Sometimes the hard way round is the short way!"
- **At home:** Write three "shape scales" for a parent with your own secret numbers.

### M10 Below zero (negative numbers)

**Big idea:** Numbers go on below zero, like floors under the ground and winter temperatures.

**New interaction:** a vertical number line used as a lift shaft or thermometer; drag KI-tty or the
red line up and down. A minus key on the number entry.

#### M10-W The lift (Warm-up)
- **Situation:** KI-tty is on floor 2 of a department store and goes down 3 floors to the car park.
- **On screen:** a lift panel with buttons from −3 to 5; drag the lift down.
- **Question:** "Which floor is she on now?"
- **Answer:** `NUM`: −1.
- **Hints:** (1) "Count the floors as you go down: 1, 0, ..."
- **KI-tty:** "Below the ground floor the numbers carry on, with a little minus in front!"
- **Note:** Swiss lifts label basement floors differently (−1, U, UG). Check what she sees.

#### M10-C1 Winter in Davos (Climb)
- **Situation:** In the morning in Davos it is −7 °C. In the afternoon it is 4 °C.
- **On screen:** a thermometer; drag the red line from morning to afternoon and count.
- **Question:** "How many degrees warmer is the afternoon?"
- **Answer:** `NUM`: 11. Expected slip: 3 ("Did you go past zero? Count the steps below zero too.").
- **Hints:** (1) "How many degrees from −7 up to 0?" (2) "And from 0 up to 4?"
- **KI-tty:** "Zero is a stop on the way, not the end of the line!"
- **At home:** Look at the weather forecast for a mountain village. How far apart are the morning and afternoon temperatures?

#### M10-C2 Coldest to warmest (Climb)
- **Situation:** Five mountain huts report their temperature: −5, 2, −1, 0, −10.
- **On screen:** five hut cards to arrange on a thermometer.
- **Question:** "Put the huts in order from coldest to warmest."
- **Answer:** `ORDER`: −10, −5, −1, 0, 2. Expected slip: −1 placed as the coldest ("Is −10 °C colder or warmer than −1 °C?").
- **Hints:** (1) "Which hut would you need the warmest jacket for?" (2) "Further below zero means colder."
- **KI-tty:** "Below zero, the bigger number is the colder one! Brrr."
- **At home:** Check the freezer thermometer if you have one, or look up the freezer temperature with a parent.

#### M10-S1 KI-tty's lift adventure (Steep)
- **Situation:** KI-tty rode the lift: up 5 floors, down 7, up 3. She ended on floor −2.
- **On screen:** the lift shaft; she can run the trip backwards.
- **Question:** "Which floor did she start on?"
- **Answer:** `NUM`: −3. Check: −3, up 5 is 2, down 7 is −5, up 3 is −2.
- **Hints:** (1) "Go backwards: the last ride was up 3. Undo it." (2) "Undo means go the other way." (3) "Altogether she went up 8 and down 7. Is she higher or lower than at the start?"
- **KI-tty:** "Working backwards works below zero too!"
- **At home:** In a lift, plan a trip with three rides that ends where it started.

#### M10-S2 The cold night (Steep)
- **Situation:** In the evening it was some temperature. In the night it dropped by 9 degrees to −4 °C. During the next day it rose by twice as much as it had dropped.
- **On screen:** a thermometer with evening, night and next afternoon markers.
- **Question:** "What was the temperature in the evening? And in the afternoon the next day?"
- **Answer:** `NUM`: 5 °C, then 14 °C.
- **Hints:** (1) "Start from what you know: −4 in the night." (2) "Dropping by 9 from the evening led to −4. Go back up 9." (3) "Twice as much as 9 is 18. From −4, up 18."
- **KI-tty:** "We went backwards and forwards on one thermometer!"
- **At home:** For one week, write down the morning temperature. Which day had the biggest change?

#### M10-Su Adding all the floors (Summit)
- **Situation:** A very tall hotel has floors from −10 to 12 (with a floor 0). KI-tty wants to add all the floor numbers.
- **On screen:** the floor numbers as cards; she can pair cards and remove pairs.
- **Question:** "What do all the floor numbers add up to?"
- **Answer:** `NUM`: 23. Then `WHY`: "−1 and 1, −2 and 2, up to −10 and 10 cancel each other. Only 11 and 12 are left."
- **Hints:** (1) "What is 3 + (−3)? Up 3 and down 3." (2) "Find a partner for each minus floor." (3) "Which floors have no partner?"
- **KI-tty:** "Twenty floors disappeared in pairs! Only 11 and 12 had no partner."
- **At home:** Ask a parent to add −5, −4, ..., 4, 5, 6. Can they see the shortcut?
- **Note:** adding negative numbers is not typical at this age (section 6). The pairs picture keeps it concrete.

### M11 How many ways? (combinatorics)

**Big idea:** A tidy list or a tree finds every possibility and tells you none is missing.

**New interaction:** a list builder that rejects doubles, a tree diagram that grows when she clicks,
and a dot board to draw lines between dots.

#### M11-W Outfits (Warm-up)
- **Situation:** KI-tty has 2 T-shirts (red, blue) and 3 trousers (jeans, green, black).
- **On screen:** drag a T-shirt and trousers onto KI-tty; save each outfit to a row.
- **Question:** "How many different outfits?"
- **Answer:** `LIST` then `NUM`: 6.
- **Hints:** (1) "Keep the red T-shirt on and change the trousers."
- **KI-tty:** "Each T-shirt goes with 3 trousers: 2 times 3!"

#### M11-C1 Two scoops (Climb)
- **Situation:** The Gelateria has 4 flavours: vanilla, chocolate, strawberry, pistachio. KI-tty wants two different scoops in a cup (the order in the cup does not matter).
- **On screen:** a list builder of cups. If she makes vanilla-chocolate and chocolate-vanilla, KI-tty says: "In a cup, these taste the same!"
- **Question:** "How many different cups can she choose?"
- **Answer:** `LIST` then `NUM`: 6. Expected slip: 12 (both orders counted).
- **Hints:** (1) "Start with all cups that have vanilla." (2) "Next, chocolate cups without vanilla (already counted)." (3) "Then strawberry with...?"
- **KI-tty:** "3 with vanilla, 2 new with chocolate, 1 new with strawberry: 3 + 2 + 1!"
- **At home:** At the ice cream shop, count the flavours. How many two-scoop cups could you make?

#### M11-C2 Handshakes at the birthday party (Climb)
- **Situation:** 5 children meet at a birthday party. Each child shakes hands with every other child once.
- **On screen:** 5 dots (one per child); she draws a line for each handshake.
- **Question:** "How many handshakes are there?"
- **Answer:** `NUM`: 10. Expected slip: 20 ("Does Lena-Emre count again as Emre-Lena?") or 25.
- **Hints:** (1) "The first child shakes 4 hands. How many new handshakes for the second child?" (2) "4 + 3 + 2 + 1."
- **KI-tty:** "The same pattern as the ice cream cups! Handshakes and scoops are cousins."
- **At home:** At your next family meal, how many "Prost" / "Şerefe" glass clinks are needed if everyone clinks with everyone?

#### M11-S1 Who sits where? (Steep)
- **Situation:** Three friends sit on a bench of three seats. Then a fourth friend comes, and there are four seats.
- **On screen:** a tree builder: first seat, then second, then third. For four friends a tree that she can expand partly.
- **Question:** "How many ways can 3 friends sit? And 4 friends?"
- **Answer:** `LIST`: 6. Then `NUM`: 24. Expected slip for 4: 8 or 12.
- **Hints:** (1) "How many friends can sit on the first seat? Then how many are left for the second?" (2) "For 4 friends: 4 choices for the first seat, and then the 3 others sit in 6 ways." (3) "4 times 6."
- **KI-tty:** "One more friend and the ways multiply by 4! Imagine a whole class..."
- **At home:** Count how many ways your family could sit at the dinner table. Try it with real chairs.

#### M11-S2 Ways to school (Steep)
- **Situation:** In the old town, streets form a grid. KI-tty's home is in the top-left corner, her school 3 blocks to the right and 2 blocks down. She always walks right or down, never back.
- **On screen:** a 3 × 2 block grid; she draws routes. Each corner can show a number she types.
- **Question:** "How many different shortest routes are there?"
- **Answer:** `NUM`: 10. Then `COMPARE`: Mia drew all 10 routes; KI-tty wrote at each corner the number of ways to reach it (the sum of the corner above and the corner to the left).
- **Hints:** (1) "How many ways to reach the corners along the top edge? Only one each." (2) "To reach a corner, you come from above or from the left." (3) "Add the two numbers before it."
- **KI-tty:** "Writing numbers on corners is faster than drawing every route. That pattern of numbers even has a name: Pascal's triangle."
- **At home:** Draw your way to school or to the shop. Is there more than one shortest way?

#### M11-Su The big party (Summit)
- **Situation:** After a big family party, Babaanne says: "There were 45 handshakes and everyone shook hands with everyone once."
- **On screen:** the handshake table from M11-C2, which she can extend (2 people: 1, 3 people: 3, 4 people: 6, 5 people: 10...).
- **Question:** "How many people were at the party?"
- **Answer:** `NUM`: 10. Then `WHY`: "With 10 people, everyone shakes 9 hands; 10 × 9 = 90, but each handshake is counted twice, so 45."
- **Hints:** (1) "Continue the table: each new person shakes hands with everyone already there." (2) "1, 3, 6, 10, 15... what is added each time?" (3) "Or: every person shakes hands with everyone except themselves. Each handshake has two people."
- **KI-tty:** "From 45 back to 10 people. You worked the pattern backwards!"
- **At home:** How many handshakes would there be in your class?

### M12 Logic detective

**Big idea:** From a few clues you can be certain, if you check every case.

**New interaction:** a clue grid with ticks and crosses; "case cards" that split a problem into
"if A is true" and "if A is false". Cat Island characters: **Ehrlich-Katzen / Doğrucu kediler**
always tell the truth; **Flunker-Katzen / Yalancı kediler** always say something false. (Names to be
checked by native speakers.)

#### M12-W Who has which pet? (Warm-up)
- **Situation:** Lena, Emre and Noa each have one pet: a cat, a dog, a fish. Clue 1: Lena is allergic to animal fur. Clue 2: Noa's pet does not bark.
- **On screen:** a 3 × 3 tick grid.
- **Question:** "Who has which pet?"
- **Answer:** `GRID`: Lena fish, Noa cat, Emre dog.
- **Hints:** (1) "Which pets have fur? Which pet can Lena have?"
- **KI-tty:** "Two clues, and I'm sure! Detective KI-tty and her assistant..."

#### M12-C1 Animal Sudoku (Climb)
- **Situation:** A 4 × 4 puzzle at the back of the Znüni box. Each row, each column and each 2 × 2 box has each of cat, dog, fish, bird once (numbers 1 to 4 for the checker).
- **On screen:** a 4 × 4 grid with 9 given cells; drag animals in. Givens (rows, 1 to 4): row 1: 1, 2, _, 4; row 2: _, 4, 1, _; row 3: _, 1, 4, _; row 4: 4, _, _, 1.
- **Question:** "Fill the grid."
- **Answer:** `GRID` (rule: rows, columns, boxes all different). Unique solution: 1 2 3 4 / 3 4 1 2 / 2 1 4 3 / 4 3 2 1.
- **Hints:** (1) "Find a row or box where only one animal is missing." (2) "Row 1 is missing only one animal."
- **KI-tty:** "No guessing needed: each step was certain."
- **At home:** Find a Sudoku for children in a newspaper or magazine and try the first few cells.

#### M12-C2 "I am a Flunker-cat" (Climb)
- **Situation:** On Cat Island, Mimi says: "I am a Flunker-cat."
- **On screen:** two case cards: "If Mimi is an Ehrlich-cat..." and "If Mimi is a Flunker-cat...". She drags the right ending to each.
- **Question:** "Can any cat on the island say this?"
- **Answer:** `CHOICE`: no cat can say it. Case endings: an Ehrlich-cat would be lying, which she never does; a Flunker-cat would be telling the truth, which she never does.
- **Hints:** (1) "Try: if Mimi is honest, is her sentence true?" (2) "Now try: if Mimi always fibs, is her sentence true or false?"
- **KI-tty:** "Both cases break! So nobody on the island can say it. Mimi must be a visitor!"
- **At home:** Play "Ehrlich or Flunker" with a parent: they say three sentences, you decide if they are a truth-teller or a fibber.

#### M12-S1 Two cats at the gate (Steep)
- **Situation:** Two cats, Pasha and Luna, guard a gate. Pasha says: "We are both Flunker-cats."
- **On screen:** case cards for Pasha, then for Luna.
- **Question:** "What kind of cat is Pasha? And Luna?"
- **Answer:** `CHOICE` twice: Pasha is a Flunker-cat, Luna is an Ehrlich-cat.
- **Hints:** (1) "Could Pasha be honest? Then his sentence would be true. Would that be possible?" (2) "So Pasha fibs, and his sentence is false. What does 'not both Flunker' mean?" (3) "If Pasha is a Flunker and they are not both Flunkers..."
- **KI-tty:** "Pasha told us the truth by fibbing! Logic is sneaky."
- **At home:** Make up a Cat Island puzzle for someone in your family.

#### M12-S2 Three wrong labels (Steep)
- **Situation:** KI-tty has three boxes labelled "Treats", "Toys" and "Treats and toys". A naughty cousin swapped the labels so that **every** label is wrong. KI-tty may open only one box and look inside.
- **On screen:** three boxes; she chooses one to open; the app then lets her relabel.
- **Question:** "Which box should she open to know what is in all three?"
- **Answer:** `CHOICE`: the box labelled "Treats and toys". Then `BUILD` relabel for the shown contents (for example, it holds treats: then "Toys" is mixed and "Treats" is toys).
- **Hints:** (1) "The label is wrong. So what can the 'Treats and toys' box really hold?" (2) "It holds only one kind. Open it and see which." (3) "Now the 'Toys' box can't be toys, and can't be what you just found."
- **KI-tty:** "The wrong labels were clues too!"
- **At home:** Set up three boxes or cups at home with wrong labels and try it on a parent.

#### M12-Su Three cats and a mystery (Summit)
- **Situation:** Three cats on Cat Island: A, B and C. A says: "B is a Flunker-cat." B says: "A and C are the same kind."
- **On screen:** case cards that can branch twice (if A is honest / if A fibs).
- **Question:** "What kind of cat is C? Can you know?"
- **Answer:** `CHOICE`: C is a Flunker-cat (we cannot know A and B, but C is certain). Cases: A honest, so B fibs, so A and C are different, so C fibs. A fibs, so B is honest, so A and C are the same, so C fibs.
- **Hints:** (1) "Try the case 'A is honest' to the end." (2) "Now try 'A fibs' to the end." (3) "Compare what each case says about C."
- **KI-tty:** "We don't know A or B, but we know C for sure! Two roads, one destination."
- **At home:** Tell a grown-up this puzzle. Do they find C?

### M13 Growing patterns (generalisation)

**Big idea:** A pattern becomes a rule when you can say why it works, not just that it worked so far.

#### M13-W Matchstick squares (Warm-up)
- **Situation:** KI-tty lays matchsticks: 1 square uses 4, 2 squares in a row use 7, 3 squares use 10.
- **On screen:** a matchstick picture; she adds the next square.
- **Question:** "How many matchsticks for 4 squares?"
- **Answer:** `NUM`: 13.
- **Hints:** (1) "How many new sticks does each new square need?"
- **KI-tty:** "Each new square shares one stick, so it needs only 3 more."

#### M13-C1 Ten squares (Climb)
- **Situation:** The same matchstick row, but now with 10 squares.
- **On screen:** only the first 3 squares are drawn; a table (squares, sticks) to fill.
- **Question:** "How many sticks for 10 squares, without building them all?"
- **Answer:** `NUM`: 31. Then `COMPARE`: KI-tty counts 4 for the first square plus 3 for each of the other 9; Mia counts 3 for every square plus 1 at the start; Emre counts top sticks, bottom sticks and upright sticks (10 + 10 + 11).
- **Hints:** (1) "4 for the first, then +3, +3, ..." (2) "How many 'plus 3' steps from 1 square to 10 squares?"
- **KI-tty:** "Three ways to see it, one answer. Which way would work fastest for 100 squares?"
- **At home:** Build the matchstick or toothpick row at home and count your way.

#### M13-C2 Odd numbers make squares (Climb)
- **Situation:** KI-tty lays tiles in L shapes: 1 tile, then an L of 3, then an L of 5 around it.
- **On screen:** a growing square of tiles (up to 5 × 5 = 25 tiles as a grid drawing); she drags the next L.
- **Question:** "What is 1 + 3 + 5 + 7 + 9? Then: what are the first ten odd numbers added together, without adding?"
- **Answer:** `NUM`: 25, then 100.
- **Hints:** (1) "Look at the shape the tiles make each time." (2) "Five L shapes make a square with which side?" (3) "Ten L shapes make a 10 by 10 square."
- **KI-tty:** "Odd numbers are secretly building squares!"
- **At home:** Build the L shapes with Lego, coins or buttons.

#### M13-S1 The staircase (Steep)
- **Situation:** KI-tty builds a staircase from blocks: 1 block, then a step of 2, then 3. A staircase with 4 steps uses 10 blocks.
- **On screen:** a staircase drawing; she can copy the staircase, turn it upside down and push the two together.
- **Question:** "How many blocks does a staircase with 10 steps use?"
- **Answer:** `NUM`: 55. Then `WHY`: "Two staircases make a rectangle of 10 by 11 = 110. One staircase is half: 55."
- **Hints:** (1) "Copy the staircase and turn the copy upside down." (2) "Put them together. What shape do you get?" (3) "How long and how high is the rectangle?"
- **KI-tty:** "A boy named Gauss is said to have used this trick at school to add 1 to 100. Can you work out that answer too?" (Bonus `NUM`: 5050.)
- **At home:** Ask a parent to add 1 to 20. Then show them the staircase trick.

#### M13-S2 The secret rule machine (Steep)
- **Situation:** KI-tty's rule machine shows: 2, 5, 10, 17, 26, ...
- **On screen:** the numbers; a "differences" row she can fill in under them.
- **Question:** "What is the next number? Can you say the rule?"
- **Answer:** `NUM`: 37. Then `CHOICE` among rules: "a square number plus 1" (correct: 1 + 1, 4 + 1, 9 + 1, 16 + 1, 25 + 1, 36 + 1); also acceptable as `CHOICE`: "add the next odd number: +3, +5, +7, +9, +11".
- **Hints:** (1) "How much does it grow each time?" (2) "The jumps are 3, 5, 7, 9. What comes next?" (3) "Compare the numbers with 1, 4, 9, 16, 25."
- **KI-tty:** "Two rules, one pattern. And now we know why: the odd jumps build squares, like in the L shapes!"
- **At home:** Make your own rule machine and let a parent guess the rule.

#### M13-Su The odd triangle (Summit)
- **Situation:** KI-tty writes the odd numbers in rows: row 1: 1; row 2: 3, 5; row 3: 7, 9, 11; row 4: 13, 15, 17, 19.
- **On screen:** the triangle; she can add each row and write the sums at the side.
- **Question:** "Add each row. What do you notice? What is the sum of row 10, without writing row 10?"
- **Answer:** `NUM` per row (1, 8, 27, 64), then row 5 (125), then row 10: 1000. Then `CHOICE`: "the row number times itself times itself again".
- **Hints:** (1) "Find the sums of rows 1 to 4. Do you know any of these numbers?" (2) "Row 3 has 3 numbers, and its middle number is 9. 3 times 9?" (3) "1 = 1 × 1 × 1, 8 = 2 × 2 × 2, 27 = 3 × 3 × 3..."
- **KI-tty:** "These are cube numbers, like building a cube from small cubes! 1000 small cubes make a 10 by 10 by 10 cube."
- **At home:** Build the cube for row 2 (8 cubes) with dice or sugar cubes.

### M14 Good guess (estimation and "is this reasonable?")

**Big idea:** A clever estimate gets close fast, and tells you when an answer cannot be right.

**Answer checking:** estimates are accepted within a range written in the data (section 5).

#### M14-W How tall is the door? (Warm-up)
- **Situation:** KI-tty measures the classroom door "by eye".
- **On screen:** three cards: 2 m, 20 m, 20 cm. KI-tty stands next to the door for scale.
- **Question:** "Which height makes sense?"
- **Answer:** `CHOICE`: 2 m.
- **Hints:** (1) "How tall is a grown-up? Can a grown-up walk through a door?"
- **KI-tty:** "20 m would be a door for a giraffe tower!"

#### M14-C1 The sweets jar (Climb)
- **Situation:** A jar of sweets at a school fair. Guess how many.
- **On screen:** the jar drawn in 6 equal layers; one layer can be zoomed in to count (18 sweets).
- **Question:** "About how many sweets are in the jar?"
- **Answer:** `NUM` with range: 90 to 130 accepted (6 × 18 = 108). Outside the range KI-tty asks: "How many layers? How many in one layer?"
- **Hints:** (1) "Count one layer only." (2) "How many layers are there?"
- **KI-tty:** "Count a little, then multiply. That's how clever guessers guess."
- **At home:** Estimate the number of pasta pieces in a handful, then count. How close were you?

#### M14-C2 KI-tty's homework (Climb)
- **Situation:** KI-tty did her homework very fast. Some answers are clearly wrong.
- **On screen:** five cards: 298 + 405 = 603; 49 + 52 = 101; 7 × 38 = 166; 1000 − 1 = 999; 25 × 4 = 1000.
- **Question:** "Which answers can't be right? Find them without working them out exactly."
- **Answer:** `MULTI`: 298 + 405 = 603; 7 × 38 = 166; 25 × 4 = 1000. Then `WHY`: "Round the numbers: 300 + 400 is about 700; 7 × 40 is 280; 25 × 4 is like 4 quarters of 100."
- **Hints:** (1) "Round each number to an easy one." (2) "298 is almost 300."
- **KI-tty:** "A quick guess catches big mistakes. I'll always check with a round guess from now on!"
- **At home:** At the shop, guess the total of three items before the till shows it.

#### M14-S1 Gipfeli in a year (Steep)
- **Situation:** KI-tty wonders how many Gipfeli her family eats in a whole year.
- **On screen:** three steps to fill: Gipfeli per week (her own guess), weeks in a year (52), total. She may round 52 to 50.
- **Question:** "About how many Gipfeli does your family eat in a year?"
- **Answer:** `NUM`, checked for **consistency with her own inputs**: the total must be within 10 percent of her weekly number × 52 (or × 50). Then `ORDER`: arrange the steps she used.
- **Hints:** (1) "Start small: how many in one week?" (2) "How many weeks in a year?" (3) "50 is an easy number to multiply by."
- **KI-tty:** "We didn't know the answer, but we built it from things we know. That's called a Fermi question!"
- **At home:** Ask a parent to check your weekly number. Was your guess close?

#### M14-S2 Heartbeats in a day (Steep)
- **Situation:** KI-tty feels her heart beating. "How many beats in a whole day?"
- **On screen:** steps: beats per minute (about 90 for a child, given), minutes in an hour (60), hours in a day (24). Three answer cards.
- **Question:** "About how many times does your heart beat in a day?"
- **Answer:** `CHOICE`: about 100,000 (exact with 90: 129,600). Other cards: about 1,000; about 10,000,000. Then `WHY`: "90 × 60 is about 5,000 in an hour; 24 hours is about 5,000 × 24, more than 100,000."
- **Hints:** (1) "First find the beats in one hour." (2) "90 × 60: think 9 × 6 and add two zeros." (3) "About 5,000 an hour. A day has 24 hours. More or less than 100,000?"
- **KI-tty:** "More than a hundred thousand, and your heart never takes a break!"
- **At home:** With a parent, count your pulse for 1 minute at rest, then after jumping. How different?
- **Note:** 90 per minute is a rough resting value for a child; check with a parent or a reliable source.

#### M14-Su A million seconds (Summit)
- **Situation:** KI-tty: "A million seconds! That must be more than a year!"
- **On screen:** steps: seconds in a minute, in an hour, in a day; a bundle diagram for large numbers; three answer cards.
- **Question:** "How long is a million seconds?"
- **Answer:** `CHOICE`: about 12 days (1,000,000 ÷ 86,400 is a bit more than 11.5). Other cards: about 1 day; about 1 year. Bonus `CHOICE`: a thousand million seconds is about 32 years.
- **Hints:** (1) "How many seconds in one hour? 60 × 60." (2) "About 3,600 in an hour, so in a day 3,600 × 24. Round it." (3) "A day has about 90,000 seconds, nearly 100,000. How many days for 1,000,000?"
- **KI-tty:** "A million seconds is not even two weeks! But a thousand million is longer than Mama has been alive (maybe)."
- **At home:** Ask a parent to guess how long a million seconds is. Most grown-ups guess wrong!

### M15 Time and measures

**Big idea:** Hours have 60 minutes, not 100; the two languages tell half past differently; recipes
and measures scale.

**New interaction:** an analogue clock with draggable hands that shows digital time underneath, and
a timeline ruler for durations.

#### M15-W Halb drei (Warm-up)
- **Situation:** Mama says in German: "Wir gehen um halb drei."
- **On screen:** drag the clock hands.
- **Question:** "Show 'halb drei' on the clock."
- **Answer:** `BUILD`: 2:30 (hour hand between 2 and 3, minute hand on 6).
- **Hints:** (1) "'Halb drei' means half way to three."
- **KI-tty:** "In German, half is always half way to the next hour!"

#### M15-C1 KI-tty mixes up the languages (Climb)
- **Situation:** Babaanne calls in Turkish: "Saat üç buçukta geliyoruz." KI-tty tells Mama in German: "Sie kommen um halb drei!"
- **On screen:** two clocks: one for what Babaanne meant, one for what KI-tty said. She sets both, then picks the right German sentence.
- **Question:** "Did KI-tty pass the message on correctly? What should she say in German?"
- **Answer:** `BUILD` 3:30 for Babaanne and 2:30 for KI-tty's words; `CHOICE`: "Sie kommen um halb vier." `WHY`: "Turkish 'buçuk' adds half an hour after the hour; German 'halb' means half an hour before the next hour."
- **Hints:** (1) "'Üç buçuk' is three and a half. Set it on the first clock." (2) "German 'halb' points to the next hour. Half to which hour is 3:30?"
- **KI-tty:** "Oh no, I'd have had Mama waiting a whole hour early! Thank you, little translator."
- **At home:** Say three times in German and Turkish to a parent and let them set a clock. Try to trick them!
- **Note:** check the Turkish sentence and Swiss German forms ("halbi drü") with native speakers.

#### M15-C2 The train to Bern (Climb)
- **Situation:** The family takes the train. It leaves Zürich at 14:48 and arrives in Bern at 15:34 (story times, not a real timetable).
- **On screen:** a departure board and a timeline ruler from 14:00 to 16:00; she can jump to the next full hour.
- **Question:** "How long is the train ride?"
- **Answer:** `NUM` (minutes): 46. Expected slip: 86 or 54 ("from 14:48 to 15:00 is how many minutes? An hour has 60, not 100.").
- **Hints:** (1) "First jump to 15:00. How many minutes is that?" (2) "Then from 15:00 to 15:34."
- **KI-tty:** "12 minutes to the full hour, then 34 more. Hours are bundles of 60!"
- **At home:** On the next train, bus or car trip, write down the start and end time. How long was it?

#### M15-S1 Late for swimming? (Steep)
- **Situation:** The swimming lesson ends at 17:15 and lasts 45 minutes. The way to the pool takes 25 minutes. Getting ready takes 10 minutes.
- **On screen:** a timeline she builds backwards from 17:15 with blocks of 45, 25 and 10 minutes.
- **Question:** "When must you start getting ready?"
- **Answer:** `NUM` (time): 15:55. Check: 15:55 + 10 = 16:05; + 25 = 16:30; lesson 16:30 to 17:15.
- **Hints:** (1) "Start at the end: when does the lesson begin?" (2) "The lesson begins at 16:30. Now go back 25 minutes." (3) "From 16:05, go back 10 minutes, past the full hour."
- **KI-tty:** "Planning backwards, like our train from Zürich!"
- **At home:** Plan a real morning with a parent: when must you get up to be at school on time?

#### M15-S2 Pancakes for everyone (Steep)
- **Situation:** Babaanne's pancake recipe for 4 people: 200 g flour, 3 eggs, 4 dl milk. There are 9 eggs in the fridge, and plenty of flour and milk.
- **On screen:** recipe card with a "times" slider; egg cartons.
- **Question:** "For how many people can you cook with all 9 eggs? How much flour and milk do you need?"
- **Answer:** `NUM`: 12 people; 600 g flour; 12 dl milk (or 1.2 l, accepted as 12 dl).
- **Hints:** (1) "How many times 3 eggs is 9 eggs?" (2) "Then everything is that many times as much." (3) "3 times 200 g, 3 times 4 dl."
- **KI-tty:** "The eggs decided how big the recipe can get!"
- **At home:** Halve or double a real recipe with a parent and cook it.

#### M15-Su The clock hands meet (Summit)
- **Situation:** At 12:00 both clock hands point straight up, on top of each other. KI-tty wonders: "How often in a whole day do the hands lie exactly on top of each other?"
- **On screen:** a clock she can run fast forward; it can pause and show when the hands overlap.
- **Question:** "How many times in 24 hours do the hands lie on top of each other?"
- **Answer:** `NUM`: 22. Expected slip: 24 ("Watch carefully between 11 and 1 o'clock.").
- **Hints:** (1) "Start with 12 hours, from midday to midnight." (2) "Is there a meeting between 1 and 2? Between 11 and 12?" (3) "In 12 hours they meet 11 times, because the meeting after 11 is at 12."
- **KI-tty:** "Not 24, not 12: 22! The minute hand has to run a bit further each time to catch the hour hand."
- **At home:** Find a clock with hands at home. Around what time after 1 o'clock do the hands meet?

### M16 Shapes and space

**Big idea:** Shapes keep secrets: mirror lines, folds, hidden faces and squares inside squares.

**New interaction:** a mirror tool, folding animation, and a 3D cube that can be turned with the
arrow keys or by dragging.

#### M16-W Two flags (Warm-up)
- **Situation:** The Swiss flag and the Turkish flag hang side by side.
- **On screen:** a mirror line she can place and turn on each flag; the mirrored half shows whether it matches.
- **Question:** "How many mirror lines does each flag have?"
- **Answer:** `NUM`: Swiss flag 4 (it is square and the cross has equal arms); Turkish flag 1 (across the middle, left to right).
- **Hints:** (1) "Try a line from corner to corner on the Swiss flag."
- **KI-tty:** "Four for Switzerland, one for Turkey. Both beautiful!"
- **Note:** check the official design of both flags before drawing; the Turkish flag answer depends on the exact star position.

#### M16-C1 Which nets make a cube? (Climb)
- **Situation:** KI-tty wants to fold a paper box (a cube) for a present.
- **On screen:** six nets of 6 squares: (a) a cross; (b) a row of 4 with one square above the first and one below the first; (c) two rows of 3, the second shifted so they overlap by one square; (d) a 2 by 3 rectangle; (e) a row of 4 with two squares above the first two; (f) a staircase of three pairs. After she commits, each net folds in an animation.
- **Question:** "Which nets fold into a closed cube?"
- **Answer:** `MULTI`: a, b, c, f. Not d (a 2 by 3 rectangle) and not e.
- **Hints:** (1) "Choose one square as the floor. Fold the others up in your head." (2) "Do two squares land on the same side?"
- **KI-tty:** "There are 11 different cube nets. Maybe you can find them all one day."
- **At home:** Unfold a small cardboard box carefully. What does its net look like?

#### M16-C2 The secret of the dice (Climb)
- **Situation:** On a normal dice, opposite faces always add up to 7.
- **On screen:** a cube net with 1, 2 and 3 filled in; she drags 4, 5, 6 onto the empty squares. A fold animation checks it.
- **Question:** "Where do 4, 5 and 6 go?"
- **Answer:** `GRID` with rule "opposite faces sum to 7" (the app knows which squares are opposite when folded).
- **Hints:** (1) "Which square ends up opposite the 1 when folded?" (2) "In a row of three squares, the first and the third are opposite."
- **KI-tty:** "1 and 6, 2 and 5, 3 and 4. A dice always keeps its 7s!"
- **At home:** Check a real dice. Do the opposite faces really add to 7?

#### M16-S1 Squares in squares (Steep)
- **Situation:** KI-tty draws a 3 by 3 grid. "Nine squares!" Mia says: "There are more."
- **On screen:** a 3 by 3 grid, then a 4 by 4 grid; she highlights squares of each size (the app lists them so she can see none is counted twice).
- **Question:** "How many squares in the 3 by 3 grid? And in the 4 by 4 grid?"
- **Answer:** `NUM`: 14 (9 + 4 + 1), then 30 (16 + 9 + 4 + 1).
- **Hints:** (1) "Count the small squares, then the 2 by 2 squares, then the big one." (2) "How many places can a 2 by 2 square sit in a 3 by 3 grid?" (3) "Do you see a pattern in 9, 4, 1?"
- **KI-tty:** "Square numbers again! They keep visiting us."
- **At home:** Count all the squares on a chess board (8 by 8). The answer is surprisingly big.

#### M16-S2 Fold and cut (Steep)
- **Situation:** KI-tty folds a square paper in half, then in half again. She cuts out a small circle in the middle of the folded paper, not touching any edge.
- **On screen:** a folding animation; three pictures of the unfolded paper with 1, 2 or 4 holes. Then a second cut: a notch at the corner where both folds meet.
- **Question:** "How many holes when she unfolds it? And with the notch at the folded corner?"
- **Answer:** `CHOICE`: 4 holes; then 1 hole (in the middle of the paper).
- **Hints:** (1) "How many layers of paper are there after two folds?" (2) "The folded corner is the middle of the paper. How many layers meet there as one?"
- **KI-tty:** "Four layers, four holes, but the middle is one point. Folding makes mirror lines!"
- **At home:** Try both cuts with a parent and scissors. Then make a snowflake.

#### M16-Su The painted cube (Summit)
- **Situation:** A big cube made of 27 small cubes (3 by 3 by 3) is dipped in red paint. Then it falls apart into the 27 small cubes.
- **On screen:** a 3D cube that can be turned and taken apart layer by layer (the 9-cube layers keep it under 20 objects).
- **Question:** "How many small cubes have 3 red faces? 2? 1? None?"
- **Answer:** `NUM` four times: 8, 12, 6, 1 (they add up to 27).
- **Hints:** (1) "Where are the cubes with the most paint? Count the corners." (2) "Each edge of the big cube has one cube that is not a corner." (3) "How many edges does a cube have? How many faces? And who is hiding in the middle?"
- **KI-tty:** "8 + 12 + 6 + 1 = 27. Every little cube counted, none forgotten!"
- **At home:** Build a 2 by 2 by 2 cube from sugar cubes or Lego. How many faces would be painted on each small cube?

---

## 4. "KI-tty is wrong" at advanced level

Ten misconceptions that clever children still hold. Each is a short story in the existing
"KI-tty mistake" format: KI-tty is confidently wrong, the child checks with objects or pictures,
KI-tty discovers the truth with her.

| # | Misconception | Story idea | What the child does | KI-tty when corrected |
|---|---|---|---|---|
| W1 | **Times always makes bigger** (with halves) | Pizza night for 6 children. KI-tty: "Each child gets half a pizza. 6 times a number is always more than 6, so we need more than 6 pizzas! Order 7." | Drag half pizzas onto 6 plates; join halves into whole pizzas: 3. | "6 times a half is 3. Times a part makes smaller! Phew, 7 pizzas would have been a lot of leftovers." |
| W2 | **A longer number is always bigger** (with decimals) | Height marks on the door frame. KI-tty: "Emre is 1.15 m and Lena is 1.5 m. 115 is bigger than 15, so Emre is taller!" | Place both heights on a metre stick split into 10 cm bands. Lena reaches 1 m 50 cm, Emre 1 m 15 cm. | "1.5 is 1 m and 5 bands of 10 cm. Longer to write is not longer to stand!" |
| W3 | **A pattern that works 5 times always works** | Circle and dots: with 1, 2, 3, 4, 5 dots on a circle (all joined), KI-tty counts 1, 2, 4, 8, 16 regions. "Doubling! 6 dots: 32 regions!" | Count regions on the pre-drawn 6-dot circle by clicking each region once (it changes colour; clicking a coloured region again does nothing, so nothing is counted twice). Result: 31. (Clarified after kids-panel-a: a double count would "confirm" 32.) | "31! The pattern lied to me. Five 'yes' are not a proof. Only a reason is." |
| W4 | **Same fence, same garden** | KI-tty has 16 m of fence for a garden for her rabbit. "Any shape I make with 16 m has the same space inside!" | Build rectangles with 16 fence pieces on a grid: 4 by 4 (16 squares), 5 by 3 (15), 6 by 2 (12), 7 by 1 (7). | "Same fence, very different gardens! The square gives my rabbit the most room." |
| W5 | **"=" means "the answer comes next"** | KI-tty fills the box: 8 + 4 = ☐ + 5. She writes 12. | Put 8 + 4 on one side of the balance and 12 + 5 on the other: it tips. Find what balances: 7. | "Equals means 'balances', not 'here is the answer'. My scale was very crooked!" |
| W6 | **A turned square is not a square** | KI-tty sees a square tile set on its corner. "That's a diamond, not a square anymore!" | Rotate the tile; measure sides and corners with the overlay tool. | "Same four equal sides, same square corners. Turning doesn't change what it is. I just tilted my head." |
| W7 | **After many heads, tails is due** | KI-tty flips a 1 Franken coin. Heads 4 times. "Now tails must come, it's its turn!" | Run the coin machine many times; the app shows that after 4 heads, the next flip is heads about as often as tails. | "The coin has no memory! It doesn't know what it did before." |
| W8 | **The age gap changes** | KI-tty is 6, Babaanne is 60. "She's 10 times older. Next year she'll still be 10 times older!" | Move both ages forward on a double timeline: 7 and 61, 8 and 62. | "10 times was only true once. But the gap, 54 years, never changes!" |
| W9 | **Time subtraction like normal numbers** | The film starts at 10:50 and ends at 11:10. KI-tty: "1110 minus 1050 is 60. One hour!" | Move the minute hand from 10:50 to 11:10 and count: 10 + 10. | "20 minutes! Hours are bundles of 60, not 100. My popcorn was for nothing." |
| W10 | **Double the sides, double the area** | KI-tty's blanket is a 2 by 2 square of patches. "For a blanket twice as big each way, I need twice as many patches: 8." | Build the 4 by 4 blanket from patches: 16. | "Twice as long and twice as wide is four times as much. My blanket needs 16 patches!" |

Notes:

- W3 replaces any temptation to "prove" with examples in M13. It should come after M13-C2, so she has seen a pattern that does work and one that does not.
- W7 needs a short simulation; it is the first chance and data story in the catalogue (the "data and chance" area is still open, see `review-request.md` section 4).
- W2 needs decimal metres. If she has not met them, use cm only: 150 cm and 115 cm, where the misconception is weaker. Check with her teacher.

---

## 5. Checking answers without AI

Everything is pre-written. The app never judges free text. It can still check much richer answers
than "pick one of three" with a **small fixed library of checkers** written once in code. After
that, every new problem is data only (ADR-0011). This library is a one-time engineering cost the
parent and developer should decide on (section 7).

### 5.1 Answer formats

| Code | What she does | What the app checks | Example data |
|---|---|---|---|
| `NUM` | Types a number (minus key and Fr / Rp fields available) | Exact value, or a value in a range for estimates | `{"type":"num","accept":[156]}`, `{"type":"num","range":[90,130]}` |
| `CHOICE` | Picks one card | One correct id | as SPEC section 8 Decide |
| `MULTI` | Picks all cards that fit | The exact set | `{"type":"multi","correct":["a","b","c"]}` |
| `ORDER` | Arranges cards | The exact order, or several accepted orders | `{"type":"order","accept":[["-10","-5","-1","0","2"]]}` |
| `SORT` | Drags cards into groups | Each card in its group | `{"type":"sort","groups":{"swap":["teeth","cap"]}}` |
| `BUILD` | Places objects (coins, lamps, apples, clock hands) | A **property**, not one picture: total value, number of coins, time shown | `{"type":"build","rule":"coinSum","target":370,"maxCoins":4}` |
| `GRID` | Fills a grid or shape | A named rule: all different in rows and columns, equal line sums, opposite faces sum to 7 | `{"type":"grid","rule":"magicSquare","sum":15}` |
| `EXPR` | Builds a calculation from tiles | Exact arithmetic (with fractions), each number used once, result equals target | `{"type":"expr","numbers":[2,3,4,5],"target":24,"count":2}` |
| `LIST` | Adds rows to a list of solutions | Each row valid, doubles removed (with "same if swapped" rules), compared with the known full set | `{"type":"list","rule":"coinWays","target":100,"coins":[10,20,50]}` |
| `WHY` | Picks a reason | One correct reason, others are real misconceptions (as now) | as SPEC section 8 Why |
| `PROOF` | Arranges statement cards into an argument | Order of the needed cards; one distractor card must be left out | `{"type":"proof","steps":["s1","s2","s3","s4"],"distractors":["d1"]}` |
| `MYWAY` | Types or draws her own explanation | **Not checked.** Saved on the device for the parent corner | `{"type":"myway"}` |
| `COMPARE` | After she has committed, sees 2 or 3 worked strategies | She marks "like mine", "new to me", or spots KI-tty's mistake | `{"type":"compare","strategies":["kitty","mia","emre"]}` |

**Consistency checks.** For a Fermi question (M14-S1) the checker uses her own inputs: is the total
close to her weekly guess × 52? The answer is "right" if it follows from what she said, not if it
matches a number the app made up.

**Expected slips.** Each problem lists typical wrong answers with their own reaction (for example
11 in M3-C1: "If only 11 were on the bus, could 17 get off?"). Any other wrong answer gets a gentle
general reaction and the hint offer. This is where the pre-written approach is strongest: a real
misconception gets a real, specific answer.

### 5.2 Problems with several correct answers

1. **Any correct answer is accepted.** The checker tests the rule, not one stored answer (M3-C2, M8-C1, M1-S).
2. **"Is there another one?"** After a correct answer, KI-tty may ask for a different one. "Different" is defined in the data (M1-S: different in-between results).
3. **"Find them all."** `LIST` problems compare with the known full set. The app could show empty slots while she works, but that is a visible count of progress, close to a score (ADR-0007). My suggestion: she first says "I think I have all of them". Only then KI-tty says "One is still hiding" or "You have them all!", followed by "How do you know?" (`WHY`: "I made a tidy list"). The parent decides (section 7).
4. **"Can you prove there are no more?"** For Steep and Summit, a `PROOF` or `WHY` step asks why the list is complete or why something is impossible (M5-C1, M8-S, M8-Su).

### 5.3 Explanations and strategies

The rule is **commit first, compare after**. She gives her answer and, where asked, her reason. Only
then does the app show worked strategies.

- **Worked strategies from friends.** KI-tty, Mia and Emre each show a short, animated way of solving it (for example M3-S: backwards station by station, against "total change first"). One strategy is sometimes KI-tty's flawed one, and she can spot the flaw. She marks which is like hers and which she would like to try next time. Nothing is ranked.
- **Arranging an argument** (`PROOF`) is the step between "pick a reason" and "say it in your own words". It trains what a proof is: steps that follow from each other. The distractor card is always a plausible non-reason ("5 is in the middle of 1 to 9").
- **Her own words** (`MYWAY`): optional, with sentence starters ("First I...", "I know it always works because..."). Not checked, never judged. The parent reads them in the parent corner and can talk about them at dinner. Voice recording instead of typing would help a young writer, but needs microphone access on the device; keep it local and decide separately.

### 5.4 Fitting this into the existing engine

- The Decide step already became "a choice of 2 or 3" (SPEC section 8). These formats extend that step to "an answer of a given type".
- Hints become a list of 2 or 3 lines per problem in the text file, shown in order on request.
- The `level` (W, C, S, Su) becomes a field on each story, so the session planner (section 1.3) can choose.
- The Gipfelbuch needs a small amount of saved state per pinned problem (her list rows, her grid). On the device only (SPEC section 3, principle 7).

---

## 6. Lehrplan 21 and other facts I am not sure of

I have not checked the official Lehrplan 21 document for any of this. What follows is my belief,
marked by confidence.

**Fairly sure**

- Lehrplan 21 has three cycles; Zyklus 1 is Kindergarten to 2nd class, Zyklus 2 is 3rd to 6th class.
- Mathematics is organised in "Zahl und Variable", "Form und Raum" and "Grössen, Funktionen, Daten und Zufall", with action aspects that include something like "Operieren und Benennen", "Erforschen und Argumentieren" and "Mathematisieren und Darstellen". **Check the exact names.** The second aspect is where most problems in this document belong: they practise exploring and arguing more than calculating.

**Not sure (believed from common practice, not checked)**

- Negative numbers (M10), brackets and order of operations (M1-S), prime numbers (M5-S), other number bases (M2-S, M2-Su), decimals in measures (W2) and cube numbers (M13-Su) are probably not taught in 2nd or 3rd class. They appear here as **enrichment**, not as school content. Nothing in this document should be presented to her as "what you will need at school".
- Numbers to 1000 in 3rd class, the times tables in 2nd and 3rd class, reading full and half hours in Zyklus 1, durations and 24-hour time in Zyklus 2.
- Combinatorics, simple logic and estimation may appear in Swiss textbooks as "Knobelaufgaben" or in the "Erforschen und Argumentieren" aspect; I do not know where exactly.
- I do not claim any problem here matches a particular Känguru der Mathematik level. The style is inspired by such competitions, not copied from them.

**Other facts to check before building**

- Turkish flag symmetry (M16-W): depends on the exact star position in the official design.
- Swiss lift labels for basement floors (M10-W).
- Turkish time phrases (M15-C1) and the Swiss German "halbi drü": check with native speakers. Some German regions say "viertel vier" for 3:15; it probably does not matter in Switzerland but is worth knowing.
- The 17 camels story attribution to Nasreddin Hoca (M6-Su).
- Resting heart rate for an 8-year-old (M14-S2): I used about 90 per minute as a round value.
- 3, 3, 8, 8 (M1-Su): I believe 8 ÷ (3 − 8 ÷ 3) is the only solution with + − × ÷ and brackets; worth a quick check.
- All prices and train times are story values, not real ones.

---

## 7. Open questions for the parent

1. **Bergbahn picture.** Is the mountain railway with stations a good image for the four levels, or would you prefer something else (a bike on hills, matching your rpm idea)? Either way, no numbers on screen.
2. **Who chooses the level?** My suggestion: the app proposes (Warm-up first, then Climb), she steers with "flat / nice hill / wall". Should she also be able to jump straight to a Steep?
3. **"Find them all" progress.** Show empty slots (a visible count, close to a score) or only "one is still hiding" after she says she is done (section 5.2)?
4. **Checker library.** The richer formats (`EXPR`, `GRID`, `LIST`, `BUILD` with rules, `PROOF`) need a one-time set of checkers in code. Worth it for v2? Which first? My order: `NUM` with ranges, `MULTI`, `ORDER`, `BUILD` (coins, clock), then `GRID`, `LIST`, `EXPR`.
5. **M12 and M13: math or thinking?** Keep them as M12 and M13, or move them to the thinking modules as T3 and T4?
6. **Enrichment beyond school.** Negative numbers, primes, other bases and cube numbers are probably ahead of her class. Fine as enrichment, or do you want to keep closer to school content to avoid boredom in class later? (Gifted children often enjoy being ahead in depth, for example more ways and more reasons, rather than ahead in topics.)
7. **Her own explanations.** Type, draw, or record her voice (on the device only)?
8. **Order of new modules.** My suggestion, by how well they build on what exists: M9 balances, M11 how many ways, M15 time, M13 patterns, M12 logic, M16 shapes, M14 estimation, M10 below zero.

---

## 8. Totals

| Part | Problems |
|---|---|
| M1 to M8 review (5 each: 1 W, 2 C, 1 S, 1 Su) | 40 |
| M9 to M16 new (6 each: 1 W, 2 C, 2 S, 1 Su) | 48 |
| "KI-tty is wrong" stories (section 4) | 10 |
| **Total** | **98** |

By level (ladder problems only): 16 Warm-up, 32 Climb, 24 Steep, 16 Summit.
