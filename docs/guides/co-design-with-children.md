# Designing KI-tty with real children: a practical guide

| | |
|---|---|
| **Status** | Proposal, for the project owner to accept, change or reject |
| **Date** | 2026-12-04 |
| **Expert view** | Child-computer interaction and designing with children |
| **Related** | [ADR-0005](../adr/0005-ki-tty-cat-mascot.md) (she chooses KI-tty's design), [ADR-0015](../adr/0015-content-review-gates.md) (review gates), [ADR-0018](../adr/0018-visual-and-interaction-style.md) (the prototype exists to judge it), [challenge-and-modality-synthesis.md](../archive/proposals/challenge-and-modality-synthesis.md), [prototype/README.md](../../prototype/README.md) |

## Why this exists

The owner asked: "Involve experts, even children, to get their opinion and understand how they
think. All of us are adults; we need empathy and input from them."

Everything in the project so far was written by adults or by AI agents imitating adults: eight
expert proposals, and now simulated child personas. This guide is about the step none of them can
replace: watching and listening to **real children**, starting with the daughter, and turning what
they do into changes in the spec and the stories.

It draws on established practice in child-computer interaction: Allison Druin's **Cooperative
Inquiry** and her four roles for children in design (user, tester, informant, design partner);
Mike Scaife and Yvonne Rogers' **informant design**; Janet Read and Stuart MacFarlane's
**Fun Toolkit**; Libby Hanna, Kirsten Risden and Kirsten Alexander's **guidelines for usability
testing with children**; the work of Panos Markopoulos, Mathilde Bekker, Wolmet Barendregt and
colleagues on **evaluating children's interactive products**; and Laura Lundy's **model of
children's participation** built on Article 12 of the UN Convention on the Rights of the Child.

The home setting changes some things. This is not a research study: there is no ethics board, no
sample, no statistics. One family, one child, a few friends. That is enough to find most of what
matters, as long as the parent watches what children **do**, not only what they **say**.

## Contents

1. What simulated child personas can and cannot tell us
2. The daughter as design partner
3. A playtest protocol for the parent (with a printable observation sheet)
4. Friends, cousins and classmates
5. Ethics and privacy, in practice
6. Turning observations into decisions
7. Decisions for the owner

---

## 1. What simulated child personas can and cannot tell us

### 1.1 The honest summary

An AI-written persona ("Mia, 8, loves horses, gets frustrated quickly") is an **adult's idea of a
child**, written by a model trained mostly on adults writing about children. It can be a useful
thinking tool. It is **not evidence** about any real child, and certainly not about this one.

Human-made personas in design (Alan Cooper's tradition) have always been composites built from
real interviews and observation. An AI persona skips that step: it is built from text, not from
watching children. So it carries the stereotypes in that text, and it cannot surprise us the way a
child does.

### 1.2 What personas are good for

| Use | Why it works |
|---|---|
| **Generating hypotheses** | "A perfectionist child might refuse the Summit after one failure" is a good question to watch for. It becomes an item on the observation sheet, not a conclusion |
| **Covering temperaments** the family has not met yet | The anxious child, the rusher, the child who hates reading. Useful before inviting friends, so the design does not only fit the daughter |
| **Spotting obviously babyish or adult wording** | A first filter: a persona can flag "Schnurr! Genau!" after every easy answer, or a sentence no 8-year-old would say. The real check is still her face |
| **Stress-testing edge cases** | "What if she clicks every answer in turn?" "What if she drags all apples into one basket?" Cheap to generate, then test |
| **Rehearsing questions** | Trying out interview questions on a persona shows which ones are leading or confusing before asking a real child |
| **Widening the adult view** | A persona can voice a reaction the adult authors did not think of, as long as it is treated as a guess |

### 1.3 Where personas fail

| Limit | What it means for KI-tty |
|---|---|
| **They reflect adult ideas of children** | Simulated children tend to be articulate, cooperative, reflective and consistent. Real 8-year-olds are often none of these in a test. They say "gut" and mean nothing, or "langweilig" and mean "I am hungry" |
| **They cannot show real confusion** | Confusion shows in the body before words: a hand hovering over the trackpad, re-reading, a glance at the parent. A persona can only describe confusion it was told to expect |
| **They cannot show real boredom** | Boredom shows as speed, random clicks, slumping, looking at the window, playing with the cat sound instead of the task. A persona that "finds it boring" is guessing |
| **They cannot show real delight** | The unprompted laugh, "nochmal!", replaying the sneeze ten times, telling Mama about it at dinner. Delight cannot be simulated; it can only be observed |
| **They do not know her** | She is bilingual (Swiss German school, Turkish family), far ahead in reasoning, 8 in emotional regulation, uses a Mac trackpad. No persona has her history, her jokes, her teacher or her grandparents |
| **They tend to agree with the designer** | Models are inclined to give the answer the prompt seems to want. Ask a persona "is KI-tty funny?" and it will usually find her funny. This is the same bias children have towards a parent, only stronger and invisible |
| **They cannot show the trackpad, the voice or the timing** | Whether Anna's and Yelda's voices sound right, whether dragging an apple is fiddly, whether KI-tty falling asleep after 30 seconds is charming or annoying: these are physical and only show on her Mac |
| **They cannot be surprised, and cannot surprise** | The most valuable moments in design with children are the ones nobody predicted: the child who wants KI-tty to have a little brother, or who uses the fish as a hat. Druin's lab built its whole method around this |

### 1.4 Rules for using persona output in this project

1. **Label every persona finding `SIM`** in the observation log (section 6). A `SIM` item can open
   a question; only an observation of a real child (`OBS`) or something a real child said (`SAID`)
   can close it.
2. **Turn persona findings into "watch for" items** on the observation sheet, phrased neutrally:
   not "she will find the wrong reasons silly" but "watch how quickly she picks the reason, and
   whether she reads the wrong ones at all".
3. **Never change the design on a persona's word alone** when a real child can be asked within a
   week. Exception: plain wording fixes that any adult would also make.
4. **When a real child contradicts a persona, the child wins.** Note it; it says something useful
   about the limits of the persona.

---

## 2. The daughter as design partner

### 2.1 Which role, and why

Druin describes four roles a child can have in design:

| Role | The child | KI-tty example |
|---|---|---|
| **User** | Uses the finished product; adults study the results | Using the app; the parent reads the weekly letter |
| **Tester** | Tries prototypes; adults watch and ask | Playtesting stories 1 and 7 |
| **Informant** | Is consulted at chosen points in the process (Scaife and Rogers) | Choosing KI-tty's design (ADR-0005), naming the levels |
| **Design partner** | An equal member of the team throughout, with ideas that shape the product | Inventing stories, KI-tty's mistakes, the map, the jokes |

For her, the recommendation is **design partner where it is fun, tester and informant where it is
practical**. She will not want to be a partner in everything, and she should not be. Some
decisions are hers (KI-tty's look, the map, jokes, names). Some are shared (which stories are fun,
which hills feel right). Some stay with adults (safety, facts, privacy, what is age-appropriate).
Tell her honestly which is which. Pretending a decision is hers when it is not is what Roger
Hart's "ladder of participation" calls tokenism, and children notice.

### 2.2 Ten ways to involve her

Each idea has its method, what it tells the parent, and what she needs.

#### 1. KI-tty design studio (informant, design partner)

ADR-0005 already says 2 or 3 KI-tty designs are drawn and she picks one. Go further:

- **She draws her own KI-tty first**, before seeing the adult designs. Her drawing shows what she
  thinks KI-tty is: a baby, a big sister, a cartoon, a real cat. Then she sees the 2 or 3 options
  and picks, mixes or redraws.
- **She draws KI-tty's moods** (curious, thinking, confused, happy, sleepy) and adds one the adults
  forgot. Children often add moods like "cheeky" or "embarrassed", which are exactly KI-tty's
  "I was wrong" moments.
- **She names things:** KI-tty's sounds, the hiking map, the summit book, the levels (open question
  in the synthesis, section 5F), KI-tty's friends Lina and Deniz.
- **She chooses the map's drawing style** (the synthesis already recommends this).

What it tells you: how she sees KI-tty's age and personality. If she draws KI-tty younger than
herself, the "older sibling" tone may need to change. If her KI-tty is very different from all
adult designs, take her drawing seriously as the starting point.

#### 2. Bags of stuff: a level made of paper (design partner)

**Bags of stuff** is a low-tech prototyping technique from Druin's Kidsteam at the University of
Maryland: a bag of craft materials and one design question. Children build, then explain.

- **The question:** "Build a hill for KI-tty. What does KI-tty ask, what can you move, what happens
  when someone is wrong?"
- **The bag:** paper, sticky notes, scissors, tape, pipe cleaners, a few LEGO bricks, coins, paper
  cups, stickers, a printed KI-tty, a printed empty screen frame the size of the Mac screen.
- **Afterwards she "plays the app" with the parent.** Either she is the computer and Papa plays,
  or the reverse (paper prototyping, as described in Carolyn Snyder's book *Paper Prototyping*).
  When Papa plays, he should get things wrong on purpose and see how she wants the app to react.

What it tells you: what she thinks a good problem looks like, how hard she makes it, how she wants
mistakes handled, and which interactions (drag, click, build) feel natural to her.

#### 3. Stump KI-tty: she invents a hard problem (informant, design partner)

Two versions:

- **"Find a problem KI-tty cannot solve."** She invents a puzzle for KI-tty. The difficulty she
  chooses is a direct, honest read of where her own "4,000 rpm" is. Some of her problems can become
  real stories (with her permission, credited inside the family: "Ein Rätsel von ...").
- **"Make KI-tty wrong."** She writes a "KI-tty is wrong" story: KI-tty says something confidently
  wrong, and she writes how a child would prove it. This shows which misconceptions she thinks are
  believable, and whether she can explain why they are wrong. It is also very hard thinking: to
  invent a convincing mistake you must understand the idea well.

#### 4. The story test with "Sportreporter" think-aloud (tester)

Classic think-aloud (Ericsson and Simon's protocol, adapted by Clayton Lewis for usability) asks
people to say everything they think while working. For children this is unnatural and often
fades after a minute; Markopoulos, Bekker and colleagues discuss this at length, and Donker and
Markopoulos compared think-aloud with interviews and questionnaires for children. Three
adaptations that fit her and the project:

- **Sportreporter / Radio-Reporterin:** she comments on her own playing like a football
  commentator ("Und sie nimmt den Apfel, und ... Tor!"). Silly, which makes it easier. It fits
  the "Boxenfunk" self-talk routine already in the design (synthesis section 1.5).
- **Explain to KI-tty:** she explains her choice to a plush or paper KI-tty next to the laptop.
  This is what the app asks of her anyway.
- **Show me afterwards (retrospective):** after she plays, she shows the parent how it works, as
  if teaching. Where she skips, hesitates or explains wrongly, the design is unclear.

Do not insist on talking. If she goes quiet because she is concentrating, that is data too.

#### 5. Chief tester / Chef-Testerin / Baş testçi (tester)

Give testing a role she can be proud of, so that finding problems feels like her job, not like
criticising Papa.

- She draws her own **tester ID card** (name, photo or drawing, "Chef-Testerin von KI-tty").
- She keeps a **Fehler-Fänger** notebook (bug catcher; Turkish: "Hata avcısı" [CHECK]) where she
  draws or writes anything that is broken, strange, boring or too easy.
- **No counting.** Problems are not tallied, earned or rewarded; the project's no-scores principle
  applies here too. What she gets is a real effect: "Du hast gesagt ..., darum habe ich ...
  geändert" (section 2.4).

#### 6. Sticker map feedback sheet (tester)

Instead of a rating scale, print one small picture per step of the story (screenshots of the
prototype's steps; the `?step=` addresses in the prototype README make this easy). She puts
stickers on the pictures:

| Sticker | German | Turkish |
|---|---|---|
| Cat paw | Nochmal! | Bir daha! |
| Question mark | Hä? Das verstehe ich nicht | Anlamadım |
| Snail | Langweilig oder zu langsam | Sıkıcı ya da çok yavaş [CHECK] |
| Feather | Zu leicht | Çok kolay |
| Mountain | Schwer, aber gut | Zor ama güzel [CHECK] |
| Laughing face | Lustig! | Komik! |
| Light bulb | Ich habe eine Idee | Bir fikrim var |

Why stickers on pictures instead of smiley ratings: Read and MacFarlane observed that children
tend to give very positive answers on smiley scales such as the Smileyometer, and a scale with a
"best" end feels like a grade, which the project rules out. Placing stickers on pictures of
moments is closer to Barendregt and Bekker's **picture cards** method, where children place cards
to report problems, and it asks about the app, not about her. The Fun Toolkit's **Again-Again
table** ("would you do this again?") is the one Fun Toolkit tool that fits well; the cat-paw
sticker is that question.

Note that there is no "bad" sticker for her and no sticker that means "I failed". The snail and
the feather are about the app.

#### 7. A letter from KI-tty (fictional inquiry)

Christian Dindler and Ole Sejer Iversen's **fictional inquiry** sets up a story world in which
children help solve a problem. KI-tty writes her a letter (printed, or read aloud by Papa):

> "Liebe Chef-Testerin, ich habe ein Problem. Manche Kinder finden meine Rätsel zu leicht. Und
> wenn ich Fehler mache, weiss ich nicht, ob das lustig ist oder doof. Kannst du mir helfen?
> Deine KI-tty"
>
> "Sevgili Baş testçi, bir sorunum var. Bazı çocuklar bilmecelerimi çok kolay buluyor. Hata
> yaptığımda bunun komik mi yoksa saçma mı olduğunu bilmiyorum. Bana yardım eder misin?
> KI-tty'n" [CHECK]

She answers by drawing, writing or dictating. Children often say through a character what they
would not say directly to a parent.

#### 8. Comic panels: what does KI-tty say next? (design partner)

**Comicboarding** (Moraveji and colleagues) gives children comic strips with empty speech
bubbles. Print three panels of a story moment (KI-tty's plate is empty in story 7) and let her fill
in KI-tty's and the child's lines. This is a direct source of natural wording in both languages,
and of jokes written by a child, which the project's principle 8 asks for.

#### 9. Role reversal: she is KI-tty (design partner)

She plays KI-tty; Papa plays a child who makes mistakes. How she reacts to "his" mistakes is how
she thinks KI-tty should react. If she is stricter or gentler than the stories, that is worth
knowing. It also shows what she thinks a "friend, not a teacher" sounds like.

#### 10. Take a feature home: the week of noticing (informant)

After a session, she gets one small mission: "Wenn du diese Woche etwas siehst, das KI-tty lernen
sollte, zeichne es." / "Bu hafta KI-tty'nin öğrenmesi gereken bir şey görürsen çiz." [CHECK]. This
feeds the "life bridges" the project wants (Znüni, the train, grandparents) from her own life
instead of from adult guesses.

### 2.3 How often, how long, and keeping it play

| Activity | How often | How long |
|---|---|---|
| Design session (ideas 1, 2, 3, 7, 8, 9) | At most once a week, only when she wants to | 20 to 40 minutes, stop while it is still fun |
| Playtest of something new (ideas 4, 5, 6) | When there is something new to test, not more than once or twice a week | One app session (15 to 25 minutes, matching the synthesis) plus 5 minutes of stickers or talk |
| Week of noticing (idea 10) | Occasionally | Whenever she likes |

Keeping it play, not work:

- **She can say "not today", with no consequence and no disappointment shown.** Never tie it to
  screen time, sweets, outings or anything she wants.
- **Never right after school, never when tired or hungry,** never when a friend is waiting to play.
- **Change the activity each time.** Drawing one week, building the next, testing the next.
- **She leads, Papa is the apprentice.** Sit at her level (Druin's team sat on the floor with the
  children and avoided teacher-like behaviour). Papa asks her to explain, not the reverse.
- **Short beats long.** Ending with "Schade, schon fertig" is a success; ending with a sigh is not.
- **Real materials, real effect.** Children lose interest quickly when nothing they say changes
  anything.

### 2.4 Closing the loop: show her what changed

Laura Lundy's model says participation needs **space** (a safe place to speak), **voice** (help to
express a view), **audience** (someone who listens) and **influence** (the view is acted on, or
she is told why not). The last one is the one adults forget.

After each change that came from her, tell her, specifically:

- "Du hast gesagt, dass KI-tty zu oft 'Schnurr! Genau!' sagt. Jetzt sagt sie verschiedene Sachen.
  Hör mal." / "KI-tty'nin çok sık 'Mırr! Aynen!' dediğini söylemiştin. Şimdi farklı şeyler söylüyor.
  Dinle bak." [CHECK the Turkish rendering of "Schnurr! Genau!"]
- When an idea is not used: "Deine Idee mit ... habe ich nicht eingebaut, weil ... Aber ich habe
  sie aufgeschrieben." / "... fikrini eklemedim, çünkü ... Ama not ettim." [CHECK]

This is also the strongest motivation the project has without rewards: she sees that KI-tty is
partly hers.

---

## 3. A playtest protocol for the parent

The first target is the current prototype (Module 1, stories 1 and 7), whose job is to judge
ADR-0018 with her. The same protocol works for every later prototype.

### 3.1 Before the session

**Decide what you want to learn.** Write down 3 to 5 questions, phrased as things you can see.
For the current prototype, these come straight from the project documents:

| # | What to find out | Where it comes from |
|---|---|---|
| H1 | Is Module 1 only a warm-up for her? Watch speed, sighs, random clicks | Synthesis section 3, point 6 |
| H2 | Are the wrong "why" options too obviously silly? Does she even read them? | Synthesis section 3, point 6 |
| H3 | Does "Schnurr! Genau!" become annoying on repetition? | Synthesis section 3, point 6 |
| H4 | Does she connect with KI-tty? Does she talk to her, laugh at her, want to see her again? | ADR-0005 "Revisit when" |
| H5 | Do Anna's and Yelda's voices sound right to her, in both languages? | ADR-0019, prototype README |
| H6 | Is the slapstick (tumbling apples, empty plate) funny or babyish to her? | Principle 7, ADR-0018 |
| H7 | Does she find the extras on her own (purr, sneeze, sleeping KI-tty, DE/TR switch, calm mode)? Are they delightful or distracting? | Prototype README |
| H8 | In story 7, does she correct KI-tty confidently, hesitantly, or not at all? | ADR-0007 |
| H9 | Is dragging apples on the trackpad easy or fiddly? | ADR-0010 |

Add any `SIM` items from the personas here as neutral "watch for" items.

**Prepare the setting.**

- Her Mac, her usual place, Chrome open on `dist/index.html`, sound on, nothing else running.
- **Try the whole prototype yourself first** so no bug surprises you. Know the `?step=` addresses
  so you can jump back to a moment later.
- The printed observation sheet (section 3.6), a pen, and the sticker sheet.
- Sit **beside and slightly behind her**, not opposite. She should not be able to read your notes
  easily, and you should see her face and the screen.
- At most one observer (Papa or Mama). Siblings elsewhere, or playing their own game.
- If you want a recording, see section 5 first. The default is **no recording**: paper notes.

**Ask her, do not inform her** (assent, section 5). Something like:

> "Ich habe etwas gebaut und weiss noch nicht, ob es gut ist. Du bist die Expertin. Ich teste
> nicht dich, ich teste KI-tty. Wenn etwas nicht klappt oder langweilig ist, ist das KI-ttys
> Fehler, und du hilfst mir, wenn du es mir sagst. Du kannst jederzeit aufhören. Möchtest du?"
>
> "Bir şey yaptım ama iyi mi bilmiyorum. Uzman sensin. Seni değil, KI-tty'yi test ediyorum. Bir
> şey çalışmazsa ya da sıkıcı olursa bu KI-tty'nin hatası, bana söylersen bana yardım etmiş
> olursun. İstediğin zaman bırakabilirsin. İster misin?" [CHECK]

Give her a **stop card**: a red card or a sticker on the laptop she can tap without explaining
("Pause" / "Mola").

### 3.2 During the session

**Phase 1, free exploration (about 3 to 5 minutes).** No instructions beyond "Los geht's".
Let her click wherever she wants. This shows what she notices first and what she ignores.

**Phase 2, the stories.** Let her play story 1, then story 7, at her own pace. If she asks
"What do I do?", answer with a question first:

- "Was denkst du?" / "Sen ne düşünüyorsun?"
- "Was würdest du machen, wenn ich nicht da wäre?" / "Ben burada olmasaydım ne yapardın?"

Help only after a long silence and visible frustration, and then with the smallest possible nudge
("Schau mal oben" / "Yukarıya bir bak"). Note the moment: every place you had to help is a design
problem, not a child problem.

**Phase 3, the extras.** If she did not find them herself, now you may point: "Klick mal dreimal
schnell auf KI-tty" / "KI-tty'ye üç kere hızlıca tıkla". Note which ones she had found alone.

**What to watch.** Children show far more than they say. These signs are a simplified version of
the breakdown indicators used in the DEVAN method (Vermeeren and colleagues) and in Barendregt
and Bekker's work on children's computer games:

| Sign | Code | What it may mean |
|---|---|---|
| Hesitates, hand hovers, cursor wanders | **H** | Unclear what to do, or unsure of the answer. Note which |
| Smiles, laughs, repeats something for fun | **S** | Delight. Note exactly what caused it |
| Looks away, at you, out of the window | **A** | Lost, bored, or looking for reassurance. Note which |
| Clicks quickly or randomly, tries every answer | **R** | Bored, guessing, or the task is unclear. Very important signal |
| Asks "warum?" / "neden?" | **W** | Curiosity (good) or a gap in the explanation |
| Says "langweilig" / "sıkıcı", sighs, slumps | **B** | Too easy, too slow, or tired. Check against speed |
| Asks you for help | **Q** | Interface problem or difficulty. Write her exact words |
| Talks to KI-tty, corrects her, answers back | **T** | Connection with the character (H4) |
| Gets faster and more confident | **F** | The step is becoming easy; candidate for a steeper route |
| Wants to stop, uses the stop card, fidgets a lot | **X** | Stop or pause now. Note what came just before |
| Does something unexpected | **U** | Write it down in full. These are the most valuable notes |

**Write her exact words** in quotation marks, in the language she used. A child's own phrase
("KI-tty ist ein bisschen dumm, aber lieb") is worth more than the parent's summary of it.

**Do not:**

| Do not | Why | Instead |
|---|---|---|
| Help too early | You learn nothing about the design, and she learns that you will rescue her | Wait. Count silently to ten in your head before saying anything |
| Praise ("Super!", "Toll!") | She starts performing for you and avoids risky clicks; it also turns the test into a test of her | Neutral sounds: "Mhm", "Aha" / "Hı hı", "Anladım" |
| Show disappointment (sigh, frown, "Oh, really?") when she dislikes something | She will hide the next problem to protect your feelings | Treat every complaint as a gift: "Danke, das ist wichtig" / "Teşekkürler, bu önemli" |
| Ask "Did you like it?" / "Hat es dir gefallen?" | Almost every child says yes to a parent; the answer tells you nothing | Ask about specific moments (section 3.3) |
| Ask leading questions ("Was the button hard to find?") | She will agree with whatever you suggest | "Was hast du hier gesucht?" / "Burada ne arıyordun?" |
| Correct her maths or her answers | She is testing the app, not doing homework | Note the wrong answer; it may show a confusing story |
| Explain why you designed it this way | It turns feedback into a debate she cannot win | Write down your urge to explain; that is often a sign the design is unclear |
| Fill every silence | Silence is often concentration | Wait |
| Take notes like a teacher grading | It feels like a test | Tell her: "Ich schreibe auf, was KI-tty falsch macht" / "KI-tty'nin neyi yanlış yaptığını yazıyorum" |
| Run the test longer than planned because it is going well | Fatigue erases the good ending | Stop on a high point |

### 3.3 After the session (5 to 10 minutes, then let her go)

First the **sticker map** (section 2.2, idea 6), because it needs no words. Then a few open
questions. Pick 3 or 4, not all. Ask in the language she is using at that moment.

| Purpose | German | Turkish |
|---|---|---|
| What stood out | Was ist dir aufgefallen? | Ne dikkatini çekti? |
| Where she had to think | Wo musstest du am meisten überlegen? | En çok nerede düşünmen gerekti? |
| Where it was unclear | Gab es eine Stelle, wo du nicht wusstest, was du tun sollst? | Ne yapacağını bilmediğin bir yer oldu mu? |
| Steepness, about the hill not about her | Welcher Teil war flach, welcher ein schöner Hügel, welcher eine Wand? | Hangi kısım düz, hangisi güzel bir tepe, hangisi duvar gibiydi? [CHECK] |
| Humour | Was war lustig? Was war komisch? | Ne komikti? Ne tuhaftı? |
| Again-again | Welchen Teil würdest du nochmals spielen? | Hangi kısmı bir daha oynamak isterdin? |
| KI-tty | Was würdest du KI-tty gerne sagen? | KI-tty'ye ne söylemek isterdin? |
| Story 7 | Was hast du gedacht, als KI-tty gesagt hat, 7 minus 3 ist gleich wie 3 minus 7? | KI-tty 7 eksi 3 ile 3 eksi 7 aynı dediğinde ne düşündün? [CHECK] |
| Her power | Wenn du die Chefin von KI-tty wärst, was würdest du ändern? | KI-tty'nin şefi sen olsaydın neyi değiştirirdin? [CHECK] |
| Telling others | Was würdest du einer Freundin über KI-tty erzählen? | Bir arkadaşına KI-tty'yi nasıl anlatırdın? |
| Teach-back | Kannst du mir zeigen, wie das geht? | Bana nasıl yapıldığını gösterir misin? |
| A specific moment | Hier hast du kurz gewartet. Was hast du da gedacht? | Burada biraz bekledin. Ne düşünüyordun? |
| Voices | Wie klingt KI-tty für dich? | KI-tty'nin sesi sana nasıl geliyor? [CHECK] |

When she gives a short answer ("gut", "iyi"), follow up gently once: "Erzähl mal mehr" / "Biraz
daha anlat". If nothing comes, let it go.

End warmly, without praise for the answers: "Danke, Chef-Testerin. Das hilft KI-tty sehr." /
"Teşekkürler, Baş testçi. Bu KI-tty'ye çok yardımcı oluyor." [CHECK]

**Later, alone (10 minutes, same day):** fill gaps in your notes while you remember, and write
the three moments that surprised you most. Then log them (section 6).

**The strongest signal comes days later.** Does she ask to play again, mention KI-tty at dinner,
tell a friend, draw KI-tty unprompted? Note it. That is the Again-Again table in real life.

### 3.4 Watching the voice and the two languages

- Switch language once during the session, or let her find the DE/TR switch. Watch whether she
  prefers one, laughs at one, or corrects the voice's pronunciation.
- If she corrects a Turkish or German word, write the exact word: it goes straight to gate 1 and
  gate 3 of ADR-0015.
- Watch whether she reads the text, listens, or both. If she skips the text, the voice carries the
  story; if she reads ahead and waits for the voice, the voice may be too slow.

### 3.5 Who runs the session

Papa built the app; she knows it. That makes honest criticism harder (section 5.4). If possible,
let **Mama or another trusted adult** run some sessions while Papa is out of the room, and compare
what she says to each.

### 3.6 Printable observation sheet

Print this page. One sheet per session.

---

**KI-tty playtest** &nbsp;&nbsp; Date: ________ &nbsp;&nbsp; Child (nickname): ________ &nbsp;&nbsp; Run by: ________

Version / step tested: ____________________ &nbsp;&nbsp; Language(s): DE / TR / both

Her mood before (tick): ☐ fresh ☐ OK ☐ tired ☐ hungry ☐ reluctant &nbsp;&nbsp; Assent asked: ☐ yes &nbsp; Stop card shown: ☐ yes

**Watch for today (3 to 5):**
1. ______________________________________________
2. ______________________________________________
3. ______________________________________________

**Codes:** H hesitates · S smiles, laughs · A looks away · R random or fast clicking · W asks why ·
B "boring", sighs · Q asks for help · T talks to KI-tty · F faster, confident · X wants to stop ·
U unexpected

| Step / screen | Code | What I saw (her exact words in quotes) | Did I help? How? |
|---|---|---|---|
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |

**Extras found by herself:** ☐ purr ☐ sneeze ☐ sleeping KI-tty ☐ DE/TR switch ☐ calm mode ☐ counting by clicking a basket

**Sticker map:** paw on ________ · ? on ________ · snail on ________ · feather on ________ ·
mountain on ________ · laugh on ________ · idea on ________

**Her best quote:** "______________________________________________"

**Three surprises:**
1. ______________________________________________
2. ______________________________________________
3. ______________________________________________

**How it ended:** ☐ she wanted more ☐ natural end ☐ she stopped (what came before? __________)

**Days later:** asked to play again? ☐ · mentioned KI-tty? ☐ · drew or told someone? ☐ · notes: ________

---

---

## 4. Friends, cousins and classmates

One child, however close, is one child. A few others protect the design from fitting only her,
and they will find different problems.

### 4.1 Who to invite

Aim for **2 to 4 children**, chosen for variety, not for being clever:

| Variety | Why |
|---|---|
| **A younger child (about 6 or 7)** | Tests the Weg level, the wording and whether the trackpad interactions are manageable. If a 6-year-old can follow story 1, the interface is clear |
| **An older child (about 10 or 11)** | Tests whether anything feels babyish, and whether the Gipfel is truly hard. Older children are often blunt about "Kinderkram" |
| **Different temperaments** | A quiet child, a lively one, one who gives up quickly, one who does not like maths. The persona list can help decide which temperaments are missing |
| **Language mix** | A cousin who speaks Turkish tests the Turkish voice and text; a school friend who does not tests whether the German alone stands on its own |
| **Girls and boys** | KI-tty should not only work for one kind of child, especially if the app is ever shared |

**Classmates:** invite through their parents privately, not through the school or the teacher, and
keep it a playdate, not a school matter. The teacher conversation (ADR-0015 gate 4) is a separate
thing about curriculum.

**Cousins abroad:** the prototype is a single file that runs offline. A relative in Turkey can play
it with their parent at home and fill in the observation sheet. Their notes come back by message;
the app itself sends nothing.

### 4.2 Group session format (60 to 75 minutes, with a break)

| Part | Time | What happens | Method |
|---|---|---|---|
| Arrival and snack | 10 min | Snack before, not as a reward. Everyone gets a name sticker and a tester ID card to decorate | |
| Welcome and assent | 5 min | "We are testing KI-tty, not you. You can stop any time and go and play." Show the stop card | Assent (section 5) |
| Pairs play | 15 min | Children play in **pairs of friends** at the laptop (or two laptops), talking to each other while they play | **Constructive interaction** (co-discovery), studied with children by Als, Jensen and Skov. Pairs who already know each other talk more freely than strangers |
| Teach a friend | 10 min | One child who has played teaches another who has not | **Peer tutoring** (Höysniemi, Hämäläinen and Turkki): where the explanation goes wrong, the design is unclear |
| Break | 5 to 10 min | Real play, outside if possible | |
| Sticky notes | 10 min | Everyone puts sticky notes on a big printout of the story screens: green "I like", pink "I do not like", yellow "idea". Drawing counts as writing | **Sticky noting** from Druin's Cooperative Inquiry; younger children draw |
| Big paper ideas | 10 to 15 min | One big sheet, "What should KI-tty do next?" Each child adds to the others' drawings | **Big Paper** and **Mixing Ideas** (Guha and colleagues), which combines each child's idea into a group idea so no single idea "wins" |
| Goodbye | 5 min | Thank everyone. Tell them you will show them later what changed because of their ideas | Lundy's "influence" |

Two adults are ideal: one runs it, one takes notes. Use the observation sheet per pair.

### 4.3 Making sure nobody feels slow

The daughter is far ahead. In a group, this can make others feel slow and can push her into the
role of "the clever one", which the psychology proposal warns against (synthesis section 3, point
2: never frame the goal as "make smart children smarter").

- **Never compare, never race.** No "who finished first", no showing one child's answer to the
  group, no turn-taking on puzzles in front of others.
- **Each pair chooses its own hill.** The ladder already lets children choose the level; in a
  group, choosing is private to the pair.
- **Open tasks over single-answer tasks.** Inventing a KI-tty mistake, drawing a hill, writing
  KI-tty's next line, choosing a voice: there is no "faster" or "right" in these.
- **Roles that are not about speed:** illustrator, sound designer (KI-tty's noises), voice actor
  (reading KI-tty's lines aloud with feeling), bug catcher, story writer, "Witze-Chefin" (joke
  chief). Every role is equally needed.
- **The daughter is not the helper or the expert in front of her friends.** If she wants to teach,
  pair her for peer tutoring with a friend her own age, not with the youngest child, and let the
  friend teach her something too (the friend's KI-tty drawing, the friend's joke).
- **Language as a strength, not a test.** A Turkish-speaking cousin can be the "Turkish expert";
  a German-only friend can judge whether the German jokes work.
- **Thank every child for the same thing:** their ideas and their honesty, never their speed or
  their answers.
- **If a child struggles:** that is a finding about the app (the Weg level is not gentle enough),
  never about the child. Do not let the struggle show in front of others; move that pair to a
  drawing task without comment.

### 4.4 What to tell the other parents

A short message, in their language, before the playdate (template in section 5.2). Afterwards,
offer them a short summary of what their child said, in their child's words, if they want it.
Parents often enjoy this, and it builds trust for a second session.

---

## 5. Ethics and privacy, in practice

This is a family project, not a study, so no ethics board applies. The principles still do, and
they are simple. UNICEF's **Ethical Research Involving Children** (ERIC) compendium, by Anne
Graham, Mary Ann Powell, Nicola Taylor, Donnah Anderson and Robyn Fitzgerald, is a readable
reference if the owner wants more depth.

### 5.1 The five essentials

1. **Parents consent, children assent.** A parent says yes for their child. The child also says
   yes, in their own words, before every session. Either "no" means no.
2. **Assent is ongoing.** A child who said yes at the start can stop at any moment, without giving
   a reason, without a sad face from the adult, and still gets the snack and the thanks. Watch for
   a "no" that is not spoken: turning away, going quiet, fidgeting, looking at the door. Ask:
   "Möchtest du eine Pause?" / "Mola ister misin?"
3. **No recordings without consent,** both the parent's and the child's. The default is paper
   notes. If a recording is ever made (for example a short video to see a hesitation again), it
   stays on the family's device, is not shared, and is deleted once the notes are written. This
   matches decision 10 in the synthesis: no saved recordings in the app's first version.
4. **Nothing leaves the device.** The prototype runs offline and sends nothing (ADR-0003). Keep
   the testing the same: no photos of other children in a family chat or on social media, no
   uploading of drawings, no cloud forms for feedback.
5. **No pressure to like the app** (section 5.4).

### 5.2 A consent message for other parents

Short, honest, no legal language. Adapt and translate:

> "We are building a small learning app for our daughter, with a cat called KI-tty. We would love
> [child] to try it with her for about an hour during a playdate, and to hear what [child] thinks:
> what is fun, what is boring, what is confusing. We test the app, not the children: there are no
> right answers. We take paper notes using first names only, nothing is recorded or photographed,
> and nothing leaves our house. [Child] can stop any time and just play. If you want, we will tell
> you afterwards what [child] said. You can change your mind at any time, also afterwards, and we
> will throw away the notes. Is that OK?"

Keep the reply (a message is enough).

### 5.3 Notes, names and AI tools

- **Use nicknames in all notes** (for example "Friend A, 7"), never full names, schools or
  addresses.
- **Keep other children's notes out of any shared place.** If the project repository is ever pushed
  to a remote (GitHub or similar), friends' observations should not be in it. Keep them in a local
  folder outside the repository, or summarised without any identifying detail.
- **AI agents and children's words.** The project uses AI agents to draft content. If observation
  notes are given to an agent to turn into changes, use nicknames, leave out other children's
  identifying details, and only include other children's words if their parents agreed. For the
  daughter, the parents decide; nicknames are still a good habit.
- **Delete when done.** Once an observation has become a decision (section 6), the raw notes about
  other children can be shredded. Keep the decision, not the child.
- **Ideas and drawings by other children:** if a friend's KI-tty drawing or joke goes into the app,
  ask the friend and their parent first, and credit it the way the friend wants (or not at all).

### 5.4 "But Papa made it"

Children want to please their parents. Read and MacFarlane's observation that children give very
positive ratings applies even more when the person asking built the thing. Practical counters:

- **Make criticism the job.** "Chef-Testerin" and "Fehler-Fänger" frame finding problems as the
  goal (section 2.2, idea 5).
- **Make KI-tty the one who is wrong.** "Das ist KI-ttys Fehler" lets her criticise without
  criticising Papa.
- **React to criticism with visible gratitude,** never with explanation or defence.
- **Trust behaviour over words.** If she says "toll" while clicking randomly, the clicking is the
  answer.
- **Let someone else ask sometimes** (section 3.5).
- **Never make her use or like the app.** If she does not want to play with KI-tty, that is the most
  important finding of all, and it must be safe for her to show it. The psychology proposal makes
  the same point about the parent letting her choose easy routes without comment.

### 5.5 Physical safety

Home experiments already follow ADR-0014. In group sessions: no small magnets near young children,
scissors with a supervising adult, check allergies before the snack.

---

## 6. Turning observations into decisions

Observations are only useful if they change something. This is a lightweight loop that fits one
parent's time and connects to the existing review gates.

### 6.1 Log every observation, the same day

One line per observation. A plain table in a local file is enough (suggested place:
`docs/playtests/log.md` for the daughter's sessions; friends' notes outside the repository, see
section 5.3).

| ID | Date | Who | Version / step | Evidence | What was seen or said | Tag | Hypothesis |
|---|---|---|---|---|---|---|---|
| P-001 | 2026-12-06 | D (8) | proto, s1why | OBS | Picked reason (a) within a second, did not read (b) or (c), said "Das ist ja klar" | too easy | H2 confirmed: wrong reasons are too silly |
| P-002 | 2026-12-06 | D (8) | proto, idle | OBS | Woke KI-tty five times on purpose, laughed each time | delight | Keep the sleeping KI-tty; maybe a different wake-up each time |
| P-003 | 2026-12-04 | persona "Lena" | M1 | SIM | "The apples tumbling is babyish" | humour | Test H6 with the daughter and an older child |

The rows above are invented to show the format; they are not observations.

**Evidence labels:**

| Label | Meaning | Can it close a question? |
|---|---|---|
| **OBS** | A real child did it, seen by the parent | Yes |
| **SAID** | A real child said it | Yes, but check against what she did |
| **ADULT** | An adult's opinion (parent, teacher, native speaker, expert proposal) | For facts, language and safety, yes. For fun and fit, only together with OBS |
| **SIM** | A simulated persona's opinion | No. It can only open a question |

**Tags:** confusion, too easy, too hard, boredom, delight, humour, language, voice, interaction
(trackpad, drag), character (KI-tty), bug, idea, wellbeing (stress, upset, wants to stop).

### 6.2 Decide once a week (20 minutes)

Look at the week's log and sort each item into one of five decisions:

| Decision | When | Rule of thumb |
|---|---|---|
| **Fix now** | A clear problem with an obvious fix | Seen in two sessions or two children, or seen once together with an `X` (she wanted to stop, got upset) |
| **Test again** | Seen once, unclear cause | Add it to the next session's "watch for" list |
| **Idea backlog** | A child's idea, not a problem | Keep it; tell the child it was written down |
| **No change** | Contradicted by other observations, or a one-off with a clear outside cause (tired, hungry) | Write the reason in one line |
| **Escalate to a decision** | The observation questions a principle or an ADR | Goes to the owner as a numbered decision, like section 5 of the synthesis |

**Wellbeing first.** Any sign of real distress (tears, "ich bin dumm", "ben aptalım") is acted on
at once and never waits for a second sighting. The psychology proposal's "red line" moments
(guessing, giving up, tears) are the same signal.

**Delight is a finding too.** Things that work should be protected from later "improvements":
mark them "keep" so a future change does not remove them.

### 6.3 Where each decision goes

| Kind of change | Where it is written | Review |
|---|---|---|
| Wording, a reaction line, a joke | The story's data file and the language proposal | Back through gates 1 to 3 of ADR-0015 (native check, parent approval, voice test), because new text is unreviewed text |
| Level of a story (Weg, Hügel, Berg, Gipfel) | The rebuilt catalogue (synthesis section 7, step 3) | Gate 2 |
| Interaction or visual style | A note against ADR-0018, or a change to it | Owner decision |
| KI-tty's look or personality | ADR-0005 and the tone guide (language-modules.md, Part C) | Owner decision; ADR-0005 already names "the child does not connect with the cat in the first test sessions" as a reason to revisit |
| A new rule for all stories | SPEC.md, principles (section 3) and acceptance criteria (section 13) | Owner decision |
| Something expensive to reverse | A new ADR | Owner decision |
| A new story idea from a child | The idea backlog, then the normal story pipeline | All five gates |

### 6.4 How playtesting fits the review gates (ADR-0015)

The five gates ask **"is this story correct?"**: language, parent approval, voice, curriculum,
facts. They protect the child from mistakes she cannot detect, so they come **before** she sees a
story. Playtesting asks a different question: **"does this story work for a real child?"**: is it
clear, fun, steep enough, kind enough. Only a child can answer it, and only **after** the gates.

Two options for the owner (section 7):

- **Option A, a sixth step for new kinds of things only.** Every new story type, interaction or
  character behaviour (a new answer format, the hiking map, the Boxenfunk routine, a new level of
  KI-tty mistakes) is playtested with at least one child before it is used widely. Ordinary new
  stories in a proven format are not, so review does not become a bigger bottleneck than ADR-0015
  already warns about.
- **Option B, playtests outside the gates.** Playtesting stays an informal habit and feeds the log;
  the gates remain as they are.

In both options, **a change that comes out of a playtest goes back through the gates** if it
changes text, voice or facts.

### 6.5 A short summary for the record

After each session, add three lines to the log: what was tested, the most important finding, what
will change. Over a few weeks this becomes the honest history of how real children shaped KI-tty,
and it is the source for the weekly "here is what changed because of you" moment with the
daughter.

---

## 7. Decisions for the owner

Each has a recommendation; none is decided.

| # | Decision | Recommendation |
|---|---|---|
| C1 | Accept the evidence labels (OBS, SAID, ADULT, SIM) and the rule that `SIM` alone never closes a question | Yes |
| C2 | Make the daughter a design partner for KI-tty's look, the map, level names and jokes (answers synthesis section 5F, "Should she help name the levels and design the map?") | Yes, and tell her which decisions are hers |
| C3 | First playtest: the current prototype, with the H1 to H9 list and the observation sheet | Yes, before more stories are built in the current style |
| C4 | Design session rhythm: at most once a week, only when she wants | Yes |
| C5 | Invite 2 to 4 other children (one younger, one older, mixed temperaments and languages) once the first sessions with the daughter are done | Yes, after 2 or 3 sessions with her |
| C6 | Recordings during playtests | None by default; paper notes only |
| C7 | Playtesting and ADR-0015: Option A (a sixth step for new kinds of things) or Option B (outside the gates) | Option A |
| C8 | Where friends' notes are kept | Outside the repository, nicknames only, shredded once decided |
| C9 | Someone other than Papa runs some sessions | Yes, when possible |

## Sources named in this guide

All are established, published work; titles are given so they can be looked up.

- Allison Druin: "Cooperative inquiry: developing new technologies for children with children"
  (CHI 1999) and "The role of children in the design of new technology" (Behaviour and Information
  Technology, 2002). Kidsteam, University of Maryland Human-Computer Interaction Lab: bags of stuff,
  sticky noting, big paper.
- Mona Leigh Guha and colleagues: Mixing Ideas, a technique for working with young children as
  design partners.
- Mike Scaife and Yvonne Rogers: informant design.
- Janet Read and Stuart MacFarlane: the Fun Toolkit (Smileyometer, Again-Again table, Fun Sorter).
- Libby Hanna, Kirsten Risden and Kirsten Alexander: "Guidelines for usability testing with
  children" (interactions, 1997).
- Panos Markopoulos, Janet Read, Stuart MacFarlane and Johanna Höysniemi: *Evaluating Children's
  Interactive Products* (2008).
- Afke Donker and Panos Markopoulos: a comparison of think-aloud, questionnaires and interviews for
  testing usability with children.
- Benedikte Als, Janne Jensen and Mikael Skov: think-aloud compared with constructive interaction
  in usability testing with children.
- Johanna Höysniemi, Perttu Hämäläinen and Laura Turkki: peer tutoring in evaluating physically
  interactive games with children.
- Wolmet Barendregt and Mathilde Bekker: the picture cards method and problem indicators in
  children's games; Arnold Vermeeren and colleagues: DEVAN.
- Christian Dindler and Ole Sejer Iversen: fictional inquiry.
- Neema Moraveji and colleagues: comicboarding.
- Carolyn Snyder: *Paper Prototyping* (2003).
- K. Anders Ericsson and Herbert Simon: verbal protocols (think-aloud); Clayton Lewis: think-aloud
  in usability.
- Roger Hart: *Children's Participation: From Tokenism to Citizenship* (UNICEF, 1992), the ladder of
  participation.
- Laura Lundy: "'Voice' is not enough" (British Educational Research Journal, 2007), the model of
  space, voice, audience and influence; UN Convention on the Rights of the Child, Article 12.
- Anne Graham, Mary Ann Powell, Nicola Taylor, Donnah Anderson and Robyn Fitzgerald: *Ethical
  Research Involving Children* (UNICEF Office of Research Innocenti, 2013).
- Alan Cooper: personas in interaction design.
