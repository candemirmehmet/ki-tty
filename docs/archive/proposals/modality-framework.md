> **Archived 2026-12-04.** Superseded by [SPEC.md v0.4](../../SPEC.md) and the [catalogue](../../catalogue.md). Where this file disagrees with them (names, family, rules, scope), they win. Kept as source material and history.

# KI-tty: Multimodal framework (proposal)

Status: **proposal, for discussion**. Nothing here changes SPEC.md until it is approved.
Date: 2026-12-04
Ties together: `modality-movement.md`, `modality-hands.md`, `modality-voice.md` (written in
parallel) and the challenge ladder files (`challenge-*.md`).

This document is the frame. The three modality documents say *how* to move, use the hands and
use the voice. This one says *why* several channels, *which* channel suits which idea, *how* to
combine and rotate them, *how* to notice what she likes without labelling her, and *how* to make
the learning last without quizzes or scores.

How claims are marked:
- **Research** names the concept and the researchers. No study or number here is invented.
- **Rule of thumb** marks a design choice that is sensible and consistent with the research but
  not itself tested. These can and should be changed after watching her use the app.

---

## 1. Learning styles and multimodal learning, honestly

### 1.1 For the parent, in plain words

You wrote: "There are different learning techniques, like kinetic learning: the child moves and
learns; some learn by handwriting, some talk to themselves." Your instinct, to use many channels,
is right and well supported. The *label* behind it needs one correction.

The popular idea goes like this: each child is a "visual", "auditory" or "kinaesthetic" learner,
and she learns best when teaching matches her type. Researchers have tested this many times. The
short answer is: **children do have preferences, but matching teaching to a preferred style has
not been shown to make them learn more.** What helps is something slightly different and better
news: **almost every child learns more when the same idea reaches her through several channels,
and when she does something active with it** (moves it, says it, draws it, explains it).

So the plan is not "find her style and feed it". It is "give every big idea several doors, let her
choose a door sometimes, and make sure she walks through more than one".

Three things you already noticed are real, just under other names:
- **"The child moves and learns."** True for everyone when the movement *maps onto the idea*:
  walking along a number line on the floor, jumping in groups of three. This is called embodied
  cognition. Moving for its own sake is a good break, but it does not teach by itself.
- **"Some learn by handwriting."** Writing and drawing by hand help memory and, for young
  children, letter learning. That holds for every child, not only some.
- **"Some talk to themselves."** Talking to yourself while thinking (private speech) is normal and
  useful at 8, especially on hard problems. Saying things out loud also makes them easier to
  remember. Let her do it; never shush it.

### 1.2 What the evidence says about learning styles

**Research.** Harold Pashler, Mark McDaniel, Doug Rohrer and Robert Bjork reviewed the learning
styles literature in 2008 ("Learning Styles: Concepts and Evidence", *Psychological Science in
the Public Interest*). Their key points:

- To show that style matching works, a study must sort learners by style, teach each group in
  several ways, and find a **crossover**: visual learners do best with visual teaching *and*
  auditory learners do best with auditory teaching. This is the "meshing hypothesis".
- Very few studies used that design. Of those that did, most found no crossover, and some found
  the opposite of what the hypothesis predicts.
- Their conclusion: there was **no adequate evidence base** to justify assessing learning styles
  and matching teaching to them in general education.
- What they did *not* claim: that people have no preferences, or that all teaching methods are
  equal. They pointed out that the best channel often depends on the **content** (geography wants
  a map; a melody wants sound).

Other work points the same way: Frank Coffield and colleagues' 2004 review of learning style
models for the UK Learning and Skills Research Centre found most instruments weak on reliability
and validity, and a later test by Laura Rogowsky, Barbara Calhoun and Paula Tallal (2015) found no
benefit from matching auditory or visual preference in adults' comprehension. Daniel Willingham
summarises the practical consequence well: **match the channel to the content, not to the child.**

Honest limits of this summary: absence of evidence for meshing is not proof that no child ever
benefits from a particular channel, and individual differences in *prior knowledge*, *interest*
and *working memory* do matter a lot. They are just not the same thing as a fixed sensory style.

### 1.3 What is well supported

| Idea | What it says | Researchers | What it means for KI-tty |
|---|---|---|---|
| **Dual coding** | Words and images are held in partly separate systems; an idea stored both ways is easier to recall. | Allan Paivio | Every big idea gets a picture or object *and* words (spoken by KI-tty, said by her). |
| **Multimedia principles** | People learn more from words plus pictures than words alone; narration plus picture beats on-screen text plus picture; remove decoration that competes with the point; let the learner control the pace. | Richard Mayer; cognitive load theory by John Sweller | KI-tty speaks while the picture moves; little text during explanations; no jokes during the Decide step (seductive details effect, Shannon Harp and Mayer); she clicks to go on. |
| **Embodied cognition, gesture** | Thinking is grounded in action. Children who gesture while explaining a math idea learn more and keep it longer; whole-body movement that maps onto number magnitude improves number sense. | Susan Goldin-Meadow, Susan Wagner Cook; Arthur Glenberg; Martin Fischer, Korbinian Moeller and Hans-Christoph Nuerk ("walk the number line"); Myrto Mavilidi and Fred Paas (movement integrated with the task) | Movement must be *integrated*: the body acts out the structure (groups, order, size). Mavilidi's work shows integrated movement helps more than unrelated movement. |
| **Concreteness fading** | Start concrete (objects), move to pictures, then symbols; keep the link visible. | Jerome Bruner (enactive, iconic, symbolic); Emily Fyfe, Nicole McNeil and colleagues | Matches the approach already in ADR-0007. Real objects first, screen pictures next, numbers and words last. |
| **Manipulatives, with a warning** | Objects help when guidance links them to the idea; very realistic or fun objects can distract from what they stand for. | Kira Carbonneau and colleagues (meta-analysis); Nicole McNeil and David Uttal ("Should you show me the money?"); Judy DeLoache (dual representation) | Real Franken are great for M8 but tempting as "treasure": say what they stand for. Plain cups and beans often beat toys. |
| **Production effect** | Words said aloud are remembered better than words read silently, most clearly when some items are said and others not. | Colin MacLeod, Noah Forrin | Say aloud the *key* sentence, not everything. Saying everything removes the contrast. |
| **Private speech** | Children's self-talk supports planning and problem solving, and is more frequent on hard tasks. | Lev Vygotsky; Laura Berk; Adam Winsler | The app can invite "say it to yourself" on Steep problems. |
| **Generative learning** | Learners remember and transfer more when they produce something: summarise, map, draw, imagine, self-test, self-explain, teach, enact. | Logan Fiorella and Richard Mayer (eight generative strategies); Michelene Chi (self-explanation) | Every story has a production moment. "Your turn" is already one. |
| **Learning by teaching, protégé effect** | Children try harder for a teachable character than for themselves, and learn from explaining to it. | Catherine Chase, Doris Chin, Marily Oppezzo, Daniel Schwartz (teachable agents) | KI-tty being wrong, and forgetting, uses this directly. |
| **Handwriting and drawing** | For young children, writing letters by hand supports letter recognition more than typing; drawing a word or idea improves recall. | Karin James; Marieke Longcamp; Jeffrey Wammes and colleagues (drawing effect) | Turkish letters ç, ş, ğ, ı, ö, ü written by hand on paper; drawing as a report-back. |
| **Retrieval practice** | Pulling something out of memory strengthens it more than seeing it again. Even a failed attempt helps if the answer follows. | Henry Roediger, Jeffrey Karpicke; Nate Kornell and Robert Bjork | KI-tty forgets and asks her. No quiz form needed. |
| **Spacing** | The same total practice, spread over days, is remembered much longer than massed in one go. | Hermann Ebbinghaus; Nicholas Cepeda and colleagues | Big ideas come back across days and weeks. |
| **Interleaving** | Mixing problem types forces the learner to choose the method, which improves later performance, including with 4th graders in math. | Doug Rohrer, Kelli Taylor | Mixed-up review hills. |
| **Variation and comparison** | Seeing an idea in varied contexts, and comparing contrasting cases side by side, reveals what is essential. | Ference Marton (variation theory); Dedre Gentner (analogical comparison); Bethany Rittle-Johnson and Jon Star | Already the heart of the `compare` story type. Channels add a further kind of variation. |
| **Desirable difficulties** | Some difficulty during learning (spacing, retrieval, interleaving, generating) slows it down but makes it last; what feels easy can be an illusion of learning. | Robert and Elizabeth Bjork | The parent should not judge a channel by how smooth it feels. |
| **Universal Design for Learning** | Offer multiple means of engagement, representation, and action and expression, for *every* learner. | CAST | The honest version of "learning styles": many channels for everyone, choice built in. |
| **Expertise reversal** | Support that helps beginners can slow down more advanced learners. | Slava Kalyuga, John Sweller | She is far ahead: fade the scaffolding and the concrete steps faster, and offer the harder entry earlier. |

### 1.4 What this means for the request

1. **Keep the many channels.** That is the strongest part of the parent's idea.
2. **Drop the label.** No "movement learner", "visual learner" in the app, the parent corner, or
   conversation with her. Labels narrow what a child tries (section 4).
3. **Let the content pick the candidate channels; let her pick among them.** Fractions want
   paper folding; plurals want rhythm; magnets want hands; order of operations wants the body.
4. **Make her produce, not only receive.** Moving, saying, drawing and teaching all count.
5. **Use channels for lasting memory**: the same idea, met again later in another channel, is
   both spacing and variation.

---

## 2. The modality palette

Eight channels. Short codes are used in later sections and in the data model.

| Code | Channel | What it looks like in KI-tty | Especially good for | Fits these ideas | Watch out |
|---|---|---|---|---|---|
| `screen` | **See and manipulate on screen** | Drag, deal, split, turn, compare two versions side by side; KI-tty narrates | Precise comparisons, things too big, small, slow or dangerous for home (simulation), instant "what if", tidy pictures before symbols | M1 compare pairs, M2 bundles, M7 equal parts, S2 simulation, T1 patterns, L2 word bricks | Becomes passive clicking; never the only channel in a session |
| `body` | **Move the body** | Walk a number line taped on the floor, jump in groups, become the shadow, stand where the verb parks | Order, size, direction, grouping, sequence; a rest between hard problems | M1 order (socks before shoes), M2 tens as big steps, M4 doubles as mirror moves, M5 jump in groups, S3 shadows, L4 word order with children as words | Movement must map onto the idea; space and safety at home; calm alternative needed |
| `hands` | **Hands on paper and objects** | Beans in cups, folding paper, building with blocks, writing and drawing, home experiments | Concreteness, equal parts, measuring, writing letters, drawing to explain | M5 egg boxes and muffin trays, M6 dealing, M7 folding, M8 real coins, S2 to S5 experiments, Turkish writing | Toys that distract from what they stand for; materials must be ready (parent corner list) |
| `voice` | **Speak and listen** | Say the key sentence aloud, explain to KI-tty, retell, listen to KI-tty, private speech on hard problems | Remembering key rules (production effect), self-explanation, oral language, Turkish speaking | Every Why step, L1 to L6, retelling stories, "teach KI-tty" | v1 does not record or analyse speech (privacy, no AI); report-back is a tap. `modality-voice.md` decides details |
| `rhythm` | **Music and rhythm** | Clap the skip counting, chant the -ler/-lar ending, a cat song for a sequence | Fixed sequences, counting patterns, sound patterns in language, mood | M5 counting in fives, M4 doubles, L1 vowel harmony, T1 repeating patterns as sound, seasons cycle | **Research:** song helps memory for exact wording and sequences; it does not create understanding, and "music makes you smarter" claims are weak. Use for *what to remember*, after the *why* |
| `story` | **Story and imagination** | KI-tty's scenes, "imagine you are a drop of water", her own stories in "your turn" | Meaning and motivation, mental simulation, holding a problem in mind, links to life | Every scene, S1 water cycle, T2 analogies, L6 words on journeys | Charming details can bury the point; keep the math or science at the centre of the plot |
| `together` | **With a parent or sibling** | Teach Mama what she found, play the sharing game with a sibling, Turkish phone call with grandparents | Explaining (teaching), talk about math and language, scaffolding, warmth | Fair sharing, money and shopping, experiments, Turkish conversation | Depends on adult time; must be optional and short; the adult asks, does not tell |
| `outside` | **Nature and the real world** | "Look for it this week" missions, shadows at noon and evening, snow and salt, shopping with Franken, train station | Transfer to real life, noticing, motivation; a restful setting | S1 snow and ice, S3 shadows, S4 plants, M5 equal groups in windows and legs, M8 shopping, L6 station words (Perron, Billett) | Weather and season; never required; describe waiting in words, not timers |

Two notes:
- **Language is a dimension, not a channel.** German and Turkish run across all eight. Explaining
  something in the other language is a strong form of retrieval and variation, but it is a stretch
  and should be offered, not required. Turkish speaking pairs naturally with `together`
  (grandparents) and Turkish writing with `hands`.
- **The screen is the hub, not the whole.** KI-tty lives on the screen: she starts the story,
  sends her away to move, build or look, and welcomes her back with a report-back. That keeps the
  app at the centre without keeping the child in front of it.

---

## 3. Design rules

### 3.1 Combining channels in a story and a module

1. **Content picks the candidates.** Each big idea lists the 3 or 4 channels that genuinely fit its
   structure (section 2). A channel that does not map onto the idea is not added "for variety".
   (Research: Pashler and colleagues; Willingham; Mavilidi on integrated movement.)
2. **Three channels before a Summit.** Every big idea is met in **at least three channels** before
   its Summit, and among them **at least one away from the screen** and **at least one where she
   produces** (says, draws, builds, teaches). *Rule of thumb*, built on dual coding, variation and
   generative learning.
3. **Never only screen.** Every session contains at least one away-from-screen block, even if only
   two minutes. *Rule of thumb.*
4. **Concrete, then picture, then symbol.** Early stories in a module lean on `hands` and `body`;
   later ones on `screen` and symbols. Because she is far ahead, fade fast, but return to the
   concrete whenever she is stuck. (Research: Bruner; Fyfe and McNeil; Kalyuga on expertise
   reversal.)
5. **One new thing at a time.** A new channel, material or interaction is first met on a Warm-up or
   Climb with an easy idea, never on a Steep or Summit together with a new idea. (Research:
   cognitive load theory.)
6. **Every story has a production moment**: she says the key sentence, draws, builds or teaches
   KI-tty. Say aloud only the key sentence, not every line. (Research: production effect;
   Fiorella and Mayer.)
7. **Screen economy** (Mayer): KI-tty narrates while the picture moves; short on-screen text except
   where reading is the goal; slapstick belongs to the React step, not the Decide step; she
   controls the pace.
8. **Hard problems come in two or three channels, and she chooses.** On Steep and Summit the *same*
   problem, with the same reasoning, is offered as for example "on screen", "with your cups" or
   "with your feet". The choice changes the medium, never the difficulty. (Research:
   self-determination theory, Edward Deci and Richard Ryan; Erika Patall's meta-analysis on choice
   found benefits for motivation, strongest when options are few.)
9. **Every away-from-screen block has a report-back and a calm alternative.** Report-back: she
   comes back and taps, picks a number, drags a picture of what she built, or a parent confirms.
   Calm alternative: a seated, quiet version for tired evenings (calm mode).

### 3.2 Rotating channels in a session

The session follows the engine. Each phase has a natural channel family (*rule of thumb*):

| Phase | rpm | Load | Channel family | Purpose |
|---|---|---|---|---|
| Warm-up | about 2,000 | low | `body`, `rhythm`, `voice` | Get moving, retrieve something old (KI-tty forgets), no new idea |
| Climb | about 4,000 | target | `hands` then `screen`, with `story` | The new idea, concrete first |
| Pit stop | idle | very low | `body` or `rhythm` or `outside` (window) | Rest between hard parts, 1 to 2 minutes |
| Steep | about 6,000 | high | her choice of 2 or 3 channels | The harder variant, comparison, KI-tty is wrong |
| Summit (optional) | about 8,000 | limit | her choice, plus `voice` to explain | Transfer, invent, explain to someone |
| Cool-down | idle | low | `story`, `hands` (draw), `together` | Your-turn creation, say what she found, life mission |

Rules for switching:
- **Switch between problems, never inside one.** Changing channel in the middle of a problem costs
  attention (Research: task-switching costs, Stephen Monsell). Finish the problem, then switch.
- **A switch is a rest only if the load drops.** A hard problem in a new channel is not a break.
  The pit stop is easy on purpose: clap the pattern from the warm-up, stretch like KI-tty, look out
  of the window for something round. (Research, suggestive: short physical activity breaks improve
  children's attention afterwards, for example Charles Hillman's work; attention restoration in
  natural settings, Rachel and Stephen Kaplan, Marc Berman.)
- **No channel as the primary channel twice in a row** within a session. *Rule of thumb.*

### 3.3 Rotating across a week

*Rules of thumb*:
- Every channel appears at least once a week; `screen` is never the main channel of more than
  half of the sessions.
- At least one `outside` mission and one `together` moment per week.
- At least one review hill per week (section 5).
- A big idea's Summit sits in a later session than its first Climb, so spacing comes for free.

---

## 4. Choice and noticing preferences, without labelling her

### 4.1 Choice

- **When she chooses:** on Steep and Summit problems (rule 8), on the Warm-up activity, and on the
  form of a your-turn creation (build on screen, draw on paper, act it out).
- **How many options:** two or three. More becomes a chore. (Research: Patall on choice;
  *rule of thumb* for the exact number.)
- **The menu is fixed by the content, the order by her history.** Preferences may change which
  option is shown first. They never remove an option. Once a week the app suggests a channel she
  has not picked lately ("KI-tty wants to try it with her paws today"), without pressure.

### 4.2 What the app notices (offline, on the device, no scores)

The app keeps simple **events** in local storage, never a score and never a profile:

| Event | Why it is useful |
|---|---|
| Channel offered, channel chosen | What she reaches for |
| She asked for "again" or "another one" | Enjoyment |
| Your-turn creation: how many pieces she used, whether she made a second one | Depth and ownership |
| She chose the home version of an experiment | Willingness to go off screen |
| She returned to a story on her own later | Pull, the best sign there is |
| Review outcome in words: "came back easily", "needed a reminder", "needed the replay" | Spacing (section 5), shown to the parent in words only |

No timing is shown or used to judge. Nothing leaves the device (SPEC principle 7).

### 4.3 What the parent sees

In the parent corner, a short **"Lately"** list: recent choices with story names, "things she made"
(her creations), and "came back easily / needed a reminder" per big idea. No chart ranking
channels, no type. A one-line note on the page: *"Children's preferences shift. Keep offering
everything; use what she loves as a way in."*

### 4.4 What the parent can notice, away from the app

Enjoyment and depth are different, and both matter. (Research: Bjork on illusions of fluency; a
preferred channel is not always the one where most is learned.)

| Signs of depth | Signs of enjoyment only |
|---|---|
| She explains without being asked | She clicks fast and guesses |
| She links it to life: "That's like the Weggli bags!" | She replays only for the slapstick |
| She invents a variation or asks her own question | She stops when the funny part is over |
| She sticks with a hard problem, talks to herself | |
| She teaches a sibling or KI-tty | |

Three questions for the parent, once a week, kept in a free-text note in the parent corner:
*Where did she go deep this week? What did she bring up outside the app? What did she avoid?*

### 4.5 How to talk about it with her

Describe the action, not the person. "You really got into the clapping today" rather than "you are
a music learner". (Research: Andrei Cimpian and Carol Dweck found that generic, person-level praise
for young children, "you are a good drawer", led to more helpless reactions after mistakes than
praise about the action, "you did a good job drawing". Claudia Mueller and Dweck found a similar
pattern for praise of intelligence versus effort.) A label also gives her a reason to skip
channels she thinks are "not hers", which is the opposite of what helps.

---

## 5. Learning that lasts: retrieval, spacing and interleaving inside the story engine

No quiz screens, no scores. The mechanisms below look like story, not testing.

1. **KI-tty forgets.** At the Warm-up, KI-tty has forgotten something she learned with the child
   days ago: "I forgot. When I add, does the order matter? I want to give Papa's apples first..."
   The child re-explains or re-does it. This is retrieval practice wrapped in the protégé effect.
   If the child cannot recall, KI-tty opens her **memory box**: a 20-second replay of the original
   scene, and the same question comes back later in the session. (Research: Kornell and Bjork,
   failed retrieval followed by the answer still helps.)
2. **Mixed-up review hills.** About once a week, the road on the map goes over a hill with mixed
   signs: 4 to 6 short problems from 2 or 3 earlier modules, mixed. The work is *choosing the
   idea*: "Is this times, or sharing, or plus?" Problems must look alike on the surface so that
   choosing matters. Each problem may use a different channel. (Research: Rohrer and Taylor on
   interleaving.)
3. **Callbacks to old stories.** Old characters, objects and places return in new stories: the
   Weggli bags of M5 could come back in M6 Fair sharing, Dede's stamp boxes of M2 in M8 (proposed
   links, not yet in the catalogue). KI-tty
   names the link: "Hey, that's like...". (Research: Gentner on analogical comparison; variation.)
4. **Her creations come back.** A your-turn story she made appears a week later as a puzzle for
   her, or KI-tty asks: "Can you explain your story to me again? I forgot how it worked."
   Generation plus retrieval, and it shows her that her work matters.
5. **Life missions are spaced retrieval in the real world.** "Look for it this week" missions are
   due a few days after the story, not the same day.
6. **Same idea, new channel.** When an idea comes back, it comes in a channel she has not used for
   it yet. That is spacing, retrieval and variation at once.

**Scheduling** (*rule of thumb*): each big idea has a small memory record. It is due again after
about 1 session, then about 3 days, about 1 week, about 3 weeks. "Needed a reminder" shortens the
next gap; "came back easily" lengthens it. **Research honesty:** the evidence that spacing works is
very strong; the evidence for any exact schedule, or for expanding over equal gaps, is mixed
(Cepeda and colleagues: the best gap depends on how long you want to remember; Karpicke and
Roediger found equal spacing can do as well). The numbers above are a starting point, not a
finding.

The challenge ladder files decide how difficulty moves up and down; this section only decides when
old ideas come back and in what form.

---

## 6. Data model sketch (brief)

Channels are data, not code (ADR-0011). Additions to the module structure file, shown as YAML for
readability. Text stays in the per-language text files as today.

```yaml
# per big idea (module level)
bigIdeas:
  - id: m5.equal-groups
    channelsFit: [hands, body, rhythm, screen, outside]   # candidates (rule 1)
    summitNeeds: { minChannels: 3, awayFromScreen: 1, production: 1 }   # rule 2

# per story
- story: m5.3-chocolate-bar
  bigIdea: m5.equal-groups
  rpm: steep                       # warmup | climb | steep | summit
  callbackTo: [m5.1-weggli]        # old story KI-tty refers to
  options:                         # 1 = fixed channel, 2 or 3 = she chooses (rule 8)
    - channel: screen
      steps: [...]                 # existing step list
    - channel: hands
      awayFromScreen: true
      materials: [paper-bar-template, child-scissors]
      safety: none                 # none | together | grown-up-step (SPEC section 9)
      parentNeeded: false
      setting: indoor              # indoor | outdoor | either
      reportBack: drag-picture     # none | tap-choice | number-pick | drag-picture | parent-confirm
      calmAlternative: screen      # option used in calm mode
  production: say-key-line         # say-key-line | draw | build | teach-kitty | none
```

Engine-side, in local storage, per big idea: `lastMet`, `channelsMet`, `lastReview`
(`easy | reminder | replay`), `nextDue`. Per event: story, channel offered, channel chosen. No
scores, nothing leaves the device. `modality-movement.md`, `modality-hands.md` and
`modality-voice.md` may add channel-specific fields (for example space needed, or which line to
say aloud).

---

## 7. One-week example plan

Assumption for the example: M1 to M4 are done, M5 Equal groups is the current math module, L1
plurals and S2 float or sink are running alongside, T1 is mixed in. Story numbers refer to
`math-modules.md`, `science-and-thinking.md` and `language-modules.md`. Times are approximate and
never shown to her.

| | Warm-up (2,000) | Climb (4,000) | Pit stop | Steep (6,000) | Summit (8,000, optional) | Cool-down | Main channels |
|---|---|---|---|---|---|---|---|
| **Mon** (20 min) | `body`: KI-tty forgot M4 doubles; mirror moves, she copies KI-tty's 3 hops on the other leg (3 min) | `hands` then `screen`: M5 5.1 Weggli bags, first with 4 cups and 12 beans, then on screen; she says "4 groups of 3" (8 min) | stretch like a cat (1 min) | `screen`: T1 7.2 How many cat legs? (link to times) (5 min) | | `story`: KI-tty tells where the Weggli went; mission: "count equal groups at home: egg boxes, windows" (3 min) | hands, screen, body |
| **Tue** (15 min, calm evening) | `voice`: KI-tty forgot "is 3 Znüni boxes always times?"; she explains (2 min) | `screen`: L1 A1.1 one apple, many apples, both languages (5 min) | | `rhythm` or `screen`, her choice: L1 A1.2 -ler and -lar; chant "elma-lar, kedi-ler" with claps, or sort the words on screen (5 min) | | `hands`: draw a fantasy animal and its plural for the mission book (3 min) | voice, rhythm, screen, hands |
| **Wed** (25 min) | `rhythm`: clap counting in fives, M5 5.4 gloves pattern 5, 0, 5, 0 (3 min) | `hands`: S2 2.1 big apple and tiny coin, home version in a bowl (Together); report-back: tap what floated (10 min) | look out of the window: find something that would float (1 min) | `screen`: M5 5.2 KI-tty is wrong: "3 Znüni boxes, so it's times!" (unequal boxes) (6 min) | | `together`: she teaches Mama why unequal boxes are not times; parent confirms (4 min) | hands, together, rhythm |
| **Thu** (20 min) review hill | **Review hill**, mixed, each problem in a different channel: M1 order (body: socks before shoes, act it out), M2 bundles (screen: 34 or 43?), M4 half of 7 (hands: 7 beans), M5 times or not times (screen) (8 min) | `screen` then `hands`: M5 5.3 snap the chocolate bar, then fold a paper bar (6 min) | jump 3 groups of 2 (1 min) | | | `voice` and `story`: L1 A1.3 KI-tty says "kedilar"; she corrects her with the rhythm from Tuesday (5 min) | mixed, hands, voice |
| **Fri** (25 min) | `body`: KI-tty forgot "times means groups of"; she jumps 4 groups of 3 on floor tiles, KI-tty counts along (3 min) | `screen`: M5 5.6 12 muffins, many trays (6 min) | cat stretch (1 min) | | **Summit**, her choice of `screen`, `hands` (egg box and 0 or 1 egg per cup) or `body` (groups of zero children): M5 5.5 KI-tty "Times always makes bigger!" with times 1 and times 0; she explains aloud to KI-tty (8 min) | `story`: your turn M5 5.8 "your own times story", drawn on paper or built on screen; weekend `outside` mission: "find groups outside: legs, wheels, petals" (5 min) | body, hands or screen, outside |

Checks against the rules:
- **Three channels before the Summit:** equal groups was met in `hands` (Mon, Wed), `screen`
  (Mon, Thu, Fri), `body` (Thu, Fri), `rhythm` (Wed) and `together` (Wed teaching), so the Friday
  Summit is allowed. Production moments: saying "4 groups of 3" (Mon), teaching Mama (Wed).
- **Never only screen:** every session has an away-from-screen block.
- **Choice:** Tue Steep, Fri Summit, Fri your-turn form.
- **Retrieval and spacing:** KI-tty forgets on Mon, Tue, Fri; Thursday's review hill interleaves
  M1, M2, M4 and M5; the Weggli story (Mon) is called back on Fri via the muffins and the mission.
- **Calm evening:** Tuesday is short, seated, and has no Steep beyond a chant.
- **Weekly rotation:** every channel appears; `screen` is the main channel on 2 of 5 days.

---

## 8. Open questions for the parent

1. Is there space at home for floor activities (a taped number line, hopping tiles)?
2. Which materials can live in a fixed "KI-tty box" (cups, beans, paper, coins, a large magnet), so
   away-from-screen blocks need no preparation?
3. Should a sibling or grandparent appear by name in `together` moments (a parent-corner setting)?
4. Should the weekly "try a new channel" nudge exist, or is that too much steering?
