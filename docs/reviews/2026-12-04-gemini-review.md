## 1. Overall Verdict

**What is exceptionally strong:** Pedagically, KI-tty is miles ahead of commercial edtech. Grounding learning in discovery before naming, contrasting Swiss Standard German with heritage Turkish as an intellectual superpower, replacing extrinsic points/streaks with a Swiss mountain metaphor (*Weg, Hügel, Berg, Gipfel*), using a fallible peer mascot (*KI-tty*) to trigger the protégé effect, and insisting on "Steeper means deeper, never bigger numbers" is research-backed gifted education at its best. Equally impressive is your engineering discipline: zero runtime AI, full offline privacy, strict Architecture Decision Records (ADRs), and a multi-agent build pipeline.

**What worries me most:** You are caught in **spec-generation inflation** on the engineering side and **metacognitive suffocation** on the child's side. Fifteen AI expert and simulated-child proposals have expanded your repository to ~235,500 words across 48 files, 37+ proposed modules, ~500 scenarios, and 160+ unverified `[CHECK]` items, while the working prototype still has only two Warm-up stories from Module 1. In the 2026 AI-coding landscape, feeding 235k words of overlapping proposals to coding agents causes **context collapse** and **attention dilution**. Meanwhile, if every expert's pet ritual (energy check, warm-up, problem-first opener, *Boxenfunk* 4-step self-talk, *Welches Werkzeug?* belt picker, confidence check, *Why* step, 3-friend method comparison, hill steepness rating, *Wo braucht man das?* card, and cool-down reflection) lands in the UI, a sharp 8-year-old will drown in pop-ups before she gets to think. You do not need more conceptual frameworks; you need ruthless consolidation, automated deterministic checks, and one playable vertical slice tested on your daughter this week.

---

## 2. Vibe Coding vs. Spec-Driven Development: Agents & Process Upgrade

You noted in `ADR-0001` that you are using KI-tty to learn how to move from pure "vibe coding" (prompt, run, eyeball) to **Spec-Driven Development (SDD)**. In 2026 practice, the strongest solo builders do not abandon vibe coding; they **separate where vibe coding belongs from where SDD belongs**.

### Where to Vibe Code vs. Where to Enforce Specs

| Layer | Best Mode | Why |
| --- | --- | --- |
| **SVG animations, physics feel, slapstick gags, sound effects, map visuals** | **Vibe Coding** (fast conversational loops in an isolated `/sandbox` route) | You cannot specify "funny apple-tumble timing" in Markdown. Iterate visually by feel in 15 minutes, then extract the winning React/Motion component. |
| **Story Engine, TypeScript schemas, rule-based checkers, offline storage, a11y** | **Strict SDD** (`SPEC.md` + JSON Schema as source of truth) | Prevents hallucinated props, broken keyboard navigation, and state bugs across sessions. |
| **Bilingual scenario authoring & audio generation** | **Data Pipeline + Deterministic Gates** (not code agents) | Treat stories like compiled assets: Markdown draft -> Linter -> Human Gate -> JSON + MP3 build.

 |

### Upgrading Your Agent Pipeline (`ADR-0017`)

Right now, your `/ki-tty-build` pipeline runs five sequential agents (`planner` -> `splitter` -> `coder` -> `reviewer` -> `tester`), all on a heavy session model. That works for code, but it leaves three blind spots: **context overload**, **using expensive LLMs for mechanical text rules**, and **no bridge from Markdown proposals to compiled story JSON**. Refine your architecture with these four changes:

1. **Replace LLM rule-checking with a Zero-Token Deterministic Linter (`tools/lint_content.py` — Pre-Agent Hook):**
Never pay an LLM reviewer to hunt for `ß` or em dashes. Run a fast Python/Node pre-commit script that automatically fails any Markdown or JSON file containing:
* `ß` in German strings, or em/en dashes anywhere;
* Forbidden praise/pressure words from Tone Guide C5 (`schlau`, `klug`, `Genie`, `zeki`, `akıllı`, `dahi`, `falsch`, `yanlış`, `schnell`, `çabuk`);
* Spoken `text` without a `say` override when symbols (`+`, `−`, `×`, `½`, `CHF`) appear;
* Speech bubbles exceeding word limits (e.g., >12 words DE / >10 words TR at Weg/Hügel) or missing schema keys.




2. **Add a Context Compactor Step (`ki-tty-archivist` — Run Once Per Milestone):**
Coding agents perform best when repository steering files (`CLAUDE.md` and `SPEC.md`) stay compact and unambiguous (under ~200–300 lines for steering rules). Create an archivist workflow whose sole job after you make decisions is to **update `SPEC.md`, write the accepted ADR, and move all superseded `docs/proposals/*.md` brainstorming files into `docs/archive/**` so `ki-tty-planner` and `ki-tty-coder` never read conflicting "proposed" drafts.
3. **Add a Pedagogical Red-Team Agent (`ki-tty-pedagogy-critic` — Content Track Only):**
Separate *code* building from *story* authoring into a second command (`/ki-tty-story <module>`). Have a fresh-context critic agent check drafted stories strictly for: (a) **distractor quality** ("Would a smart 8-year-old eliminate options B and C in 1 second because they sound silly?"), (b) **lead-in bloat** ("Can KI-tty's intro be cut by 50% so the child acts within 5 seconds?"), and (c) **bilingual calques** (German syntax accidentally translated into unnatural Turkish).
4. **Add a Story Compiler & Audio Builder Script (`tools/compile_story.ts`):**
Instead of hand-editing three separate JSON files per module (`structure.json`, `de.json`, `tr.json`), keep **one human-readable YAML/Markdown source file per module** where DE and TR lines sit side by side for easy parent review, and have a deterministic build script split them into typed JSON, validate them against a **Zod / TypeScript schema**, and invoke `kitty_voice.py` only for lines whose text hash changed.

---

## 3. Contradictions and Overlaps Across Documents

Before your coding agents write another line of engine code, resolve these specific clashes in your repository:

* **Outdated Spec vs. Accepted Synthesis (`docs/SPEC.md` Sections 7, 8, 10 vs. `challenge-and-modality-synthesis.md`):** `SPEC.md` v0.3 still specifies 22 single-level modules, 4 rigid story types, Decide steps of 2–3 choices, and a Parent Corner showing "which stories are done", whereas the Synthesis and `ADR-0020` commit to 4 slopes per idea, 13–15 rich answer formats (`NUM`, `EXPR`, `BUILD`, `LIST`, `PROOF`), and a weekly narrative letter with **no completion counts**.
* **Violations of the "No Cousin / No Sibling" Rule (`challenge-and-modality-synthesis.md` "Decided so far" vs. multiple files):** You explicitly decided *"Family in stories: Mama, Papa, Dede and Babaanne, plus friends. No cousin, and no other relatives unless the owner names them"*. Yet cousins and brothers still appear in `math-modules.md` (3.4 "cousin Elif", 4.2 "your brother"), `purpose-and-motivation.md` (M3 "4 cousins", M6, L3, L5, L11, Section 4.1), and `co-design-with-children.md` (Section 4).
* **Conflicting Friend Names (`strategy-toolbox.md` vs. `math-modules.md` & `challenge-math.md`):** Synthesis and `strategy-toolbox.md` use **Lina and Deniz**, `math-modules.md` uses **Lena, Emre, Noa, and Mia**, and `challenge-math.md` uses **Mia and Emre**. Standardize on Lina and Deniz (plus real friends' names if desired).
* **Undo Button Contradiction (`challenge-psychology.md` Section 4.1 vs. `challenge-and-modality-synthesis.md` Section 7.6):** Psychology states *"No 'undo all' or restart button that wipes her attempts"*, while Synthesis concludes from the panels that *"Perfectionists need an undo before committing"*. **Fix:** Allow free undo/reset of objects *before* pressing "Check/Commit", and keep committed attempts visible as constructive steps on the path.
* **Saved Voice Notes vs. Memory-Only Microphone (`challenge-psychology.md` Sections 3.3, 7 & `purpose-and-motivation.md` vs. Synthesis Decision 10):** Psychology and Purpose propose saving local voice notes inside the *Gipfelbuch*, directly violating Decision 10 (*"listen-back only... kept in memory, never saved... No saved recordings in the first version"*).
* **Invisible Clock vs. Away-From-Screen Tasks (`challenge-psychology.md` Section 5.1 vs. `modality-framework.md`):** Psychology lights the hint lantern after 1–2 minutes of screen inactivity at *Hügel*. When a task sends her away from the Mac to fold paper or count beans in cups, 2 minutes of screen inactivity means she is **working**, not stuck! Disable the inactivity lantern whenever an away-from-screen channel is active.
* **Duplicate Modules & Competing Strategy Lists:** Estimation exists as both `M14` and `X7`; Logic exists as both `M12` and `X6`; `real-world-missions.md` defines 12 strategies competing with `strategy-toolbox.md`'s 13 tools; Science `X2` ("Werkzeugkiste") collides with the strategy "Werkzeuggürtel".
* **Spoken-Line Limits vs. Steep Problem Statements (`SPEC.md` Section 5 & `language-modules.md` C3 vs. `challenge-psychology.md` Section 9):** Strict 10-word DE / 8-word TR limits with auto-playing narration work for *Weg*, but cripple *Berg/Gipfel* logic puzzles and frustrate fast 8-year-old readers. Separate **KI-tty's spoken bubble** (short, skippable) from **quiet task cards** on screen (readable without forced audio).



---

## 4. Age Fit and Steepness Review

* **Where it is too easy or babyish:**
* **70% of the original Part 5 math catalogue (`M1–M4`):** Fifteen stories on $2 + 3 = 3 + 2$, bundling 14 campfire sticks (`2.1`), or giving away 3 of 10 apples (`3.1`) are Kindergarten/1st-class material. For a child where $3 + 5$ is trivial, playing through these will brand KI-tty as a "baby app" on day one. Compress original `M1–M5` into single skippable *Weg* recall items and start her at *Hügel*.


* **Silly "Why" distractors:** Options like *"Whoever gives first gives more"*, *"The shadow is tired in the evening"*, or *"Boats float because they're happy on water"* require zero mathematical or scientific thought. She will spot the serious-sounding adult sentence every time by surface tone alone. Every distractor at *Hügel* and above must sound like a plausible scientific or mathematical rule (e.g., *"Heavy things push down harder, so the heavier object always sinks"*).


* **Catchphrase fatigue:** Hearing *"Schnurr! Genau!"* / *"Mır mır! Bildin!"* on every question grates quickly at age 8. Reserve cat sounds for genuine slapstick or rare breakthroughs, and let KI-tty speak like a witty 11-year-old cousin/friend on *Berg* and *Gipfel*.




* **Where "harder" stops being useful (Over-steep / Wrong kind of hard):**
* **The `3, 3, 8, 8 -> 24` Summit (`review-request.md` Section 4):** The unique solution is $8 \div (3 - 8/3) = 24$. That requires subtracting a fraction from a whole number and dividing by a fraction ($8 \div \frac{1}{3}$), violating your own rule against fraction notation (`M7`) and rewarding an obscure arithmetic trick rather than structural insight. Replace it with `Make 24 from 1, 3, 4, 6` or `2, 3, 5, 12` (multiple clean solutions) or prove *why* `2, 2, 2, 2` cannot make 24.


* **Nested Turkish relative clauses as analytical tasks (`ZI-B` in `strategy-toolbox.md`):** Contrasting *Kedinin kovaladığı köpek* (`-dik` object participle with genitive subject) vs. *Kediyi kovalayan köpek* (`-en` subject participle) is brilliant orally with pictures, but way too dense if she has to read/parse the morphology analytically. Keep Turkish tasks anchored in ear-intuition, storytelling, humour, and short meaningful writing (cards/labels), never heavy grammar terminology.


* **Where "harder" stops paying off at age 8:** Avoid formal algebraic manipulation ($2x + 5 = 17$), formal fraction arithmetic algorithms, memorizing the four German cases by Latin name without communicative need, and combinatorics formulas ($n!$). Instead, go as deep as she wants into **parity/invariants, pigeonhole reasoning ("If 13 pigeons sit in 12 holes..."), bar models, fair-test design, counterexamples, and algorithmic debugging**.



---

## 5. Pedagogy and Psychology Risks

* **Metacognitive Overload (The Biggest UX Risk):** Asking a child to rate her energy, pick a strategy before starting, talk through 4 *Boxenfunk* steps, rate her confidence before submitting, explain *why*, compare 3 friends' methods, and rate hill steepness turns play into bureaucracy. **Hard cap:** At most **one** meta-moment per problem (either a *Plan* tool pick before a *Berg*, OR a *Compare ways* after, never both) and **one** 5-second reflection at session end.


* **The "Bespoke App" Pressure Trap:** Even with zero points or timers, an 8-year-old knows her parent built KI-tty specifically for her. If she senses you are watching whether she picks *Berg* or *Gipfel*, she will either perform anxiously or avoid the app altogether. Keep your promise in Synthesis Decision 2: never sit behind her during normal play, never ask what level she picked, and let KI-tty occasionally suggest a cosy *Weg/Hügel* day herself so stepping down is normalized.


* **Deliberate KI-tty Mistakes:** Having KI-tty be wrong 50% of the time in announced *"Stimmt das? Beweise es!"* challenges at *Hügel/Berg* is gold. Having KI-tty make random unannounced mistakes during ordinary *Weg* instructions will erode trust in the interface. Visually distinguish **"KI-tty's Idea/Bet"** (e.g., KI-tty puts on a detective hat or holds up a lightbulb bubble) so your daughter knows when she is evaluating a claim versus reading instructions.


* **Purpose Messages (`purpose-and-motivation.md`):** Labelling modules *Werkzeug*, *Training*, or *Staunen* is honest and refreshing. However, keep career cards (*"A bank clerk..."*, *"A road maintenance worker..."*) occasional; for an 8-year-old, **immediate agency** (spotting a wrong restaurant bill, winning a dinner-table game against Papa, writing Babaanne a secret joke) is ten times more motivating than adult jobs.



---

## 6. Errors, Safety Fixes, and Confident `[CHECK]` / `[VERIFY]` Resolutions

### Critical Technical & Safety Fixes

1. **Voice Pipeline Pitch Error (`ADR-0019` — `300 Hz` target pitch):** Shifting adult TTS voices (especially a male Turkish Piper model at ~110–130 Hz) up to a fundamental frequency ($F_0$) of **300 Hz** shifts pitch by more than an octave, producing severe "chipmunk" formant distortion that warps Turkish rounded/back vowels (`ı/i`, `o/ö`, `u/ü`). A natural 9–11-year-old child's speaking $F_0$ is **215–245 Hz**. Lower the target pitch to ~225 Hz, use macOS native `Yelda` (female) with minimal pitch shift (+1 to +2 semitones max), and rely on pacing/intonation rather than high frequency for youthfulness.


2. **Cut Home Bread Mould (`S4.5` in `science-and-thinking.md`):** Make `S4.5` **screen-only**. Incubating damp bakery bread in a warm cupboard cultures unknown household moulds (potentially *Aspergillus*) and bacteria; 8-year-olds squeeze or open zip bags out of curiosity.


3. **Compass Needle (`S5.4` in `science-and-thinking.md`):** Replace the sharp sewing needle on the home card with a **straightened steel paperclip** or slice of cork with a blunt paperclip taped across it; wet sewing needles in kitchen sinks are an unnecessary puncture hazard.



### Verified Factual `[VERIFY]` Items

| Topic & File | Verified Fact | Confidence |
| --- | --- | --- |
| **Swiss coin sizes & markings (`M8`, `8.2`, `8.7`)** | Official Swiss National Bank specs: **50 Rp is 18.20 mm** (2.20 g), physically smaller than both **10 Rp (19.15 mm)** and **20 Rp (21.05 mm)**, and is stamped **`½ Fr.`**, never `50`. | 100% |
| **Magnetic coins (`S5.1`)** | Current 10 Rp, 20 Rp, 50 Rp, 1 Fr, 2 Fr, and 5 Fr coins are 75% Cu / 25% Ni (5 Rp is Cu-Al-Ni) and **do not stick** to household magnets (pure nickel 10/20 Rp coins were withdrawn in 2004), whereas Euro 1, 2, and 5 cent coins are copper-plated steel and stick strongly. | 99% |
| **Lehrplan 21 Math action aspects (`strategy-toolbox.md` 8.4)** | Exact official German terms: **Operieren und Benennen**, **Erforschen und Argumentieren**, **Mathematisieren und Darstellen**. | 100% |
| **Lehrplan 21 NMG Magnetism (`science-and-thinking.md` 3)** | **Error in draft:** Magnetism is **not** in NMG.3 or NMG.4; it sits in **NMG.5.2** (*Elektrische und magnetische Phänomene sowie deren technische Anwendungen*). | 100% |
| **Lehrplan 21 Jobs/Work (`purpose-and-motivation.md` 1.5)** | Confirmed: **NMG.6** (*Arbeit, Produktion und Konsum*) covers exploring workplaces and goods in Zyklus 1 & 2. | 100% |
| **Schneehase vs. Feldhase ears (`SW-B`)** | Confirmed (Allen's rule / *Allensche Regel*): the Alpine *Schneehase* (*Lepus timidus*) has shorter ears than the lowland *Feldhase* (*Lepus europaeus*) to reduce heat loss. | 99% |
| **Cahit Arf (`purpose-and-motivation.md` 4.5)** | Confirmed on the reverse of the **10 TL banknote** (since 2009) alongside the Arf invariant, binary digits, arithmetic progressions, and an abacus. | 100% |
| **Turkish flag symmetry (`Synthesis` 6)** | The Turkish flag has **1 horizontal line of symmetry** running left-to-right through the centre; one point of the 5-pointed star points straight left toward the centre of the inner crescent circle. | 98% |
| **Swiss lift basement buttons (`M10`, `purpose` 2.1)** | Ground floor is **`E`** (*Erdgeschoss*), **`P`** (*Parterre*), or **`0`**; underground floors are labelled **`UG`** (`1. UG`, `2. UG`) or **`-1`, `-2**`. | 95% |

### Turkish & Swiss German `[CHECK]` Resolutions (95–100% Confidence)

* **Math & Grammar Terms (`A1.2`, `strategy-toolbox.md`):** **`örüntü`** is the exact Turkish Ministry of Education (MEB) primary math term for pattern. For vowels (`A1.2`), Turkish schools teach **`ünlü (sesli) harf`**; use *sesli harf* in dialogue (transparent: "voiced letter") and name *ünlü* at the end. In Swiss schools, 2nd/3rd class typically uses *Selbstlaut* (before *Vokal*), *Tu-Wort / Verb*, and *Nomen* (confirm article colours with her teacher, though blue/red/green for *der/die/das* is standard).
* **Fix unnatural Turkish calques in `language-modules.md` & `purpose-and-motivation.md`:**
* `A4` *"Hareket kelimesi"* -> Replace with **`iş kelimesi`** or **`eylem kelimesi`** (name it **`fiil / eylem`** at the end); *hareket kelimesi* sounds translated.
* `A4.3` *"Almancayı Türkçe park yeriyle konuşmuşum"* -> Replace with **`Aa! Almanca cümlede kelimeyi Türkçedeki yere park etmişim!`**
* `A6.2` *"aysberg"* -> Cut *aysberg* (Turkish uses *buzdağı*). Use **`şalter`** (*Schalter*) and **`otoban`** (*Autobahn*), or **`fermuar` / `bilet` / `kamyon**` for French cousins.
* `B5 / B6` *"3 sıra sandalye"* -> Because the module title is *"Sıra önemli mi?"* (*sıra* = order/turn AND row/desk), write **`3 dizi sandalye`** ("3 rows of chairs") so she does not confuse the two meanings of *sıra*.
* `B7` *"3 balıkla 7 balık yenmez"* -> Grammatically fine, but **`Elimde 3 balık varken 7 balık yiyemem`** (already in your Right reaction!) is much clearer for the Why card too.
* `B10` *"Kendi hikâyeni uydur"* -> *Uydurmak* implies fibbing/making up nonsense. Use **`Kendi hikâyeni kur!`**
* `purpose-and-motivation.md` `#13` -> The joke *"Mein Name klingt nach Computer"* (`KI-tty`) falls flat in Turkish because AI is *YZ (Yapay Zekâ)*. Adapt the Turkish line playfully: **`Adımdaki KI Almancada yapay zekâ demek, ama ben gerçek bir kediyim; benim de kafa yormam lazım! Miyav.`**
* `strategy-toolbox.md` Turkish tool names -> Keep `Parçala` (ZE), `Çiz` (ZI), `Liste yap` (LI), `Örüntü ara` (MU), `Küçük kardeş` (KS), `Tahmin et, dene, düzelt` (RP), `Sondan başla` (RW), `Göz kararı` (AU), `Bu olabilir mi?` (VE). Improve three: SW -> **`Bildiğinden başla`**, WB -> **`Başka gözle bak`** (idiomatic for changing perspective, still fits the glasses icon), EX -> **`Uçları dene`** ("Try the extremes"). `evlerimizdekiler` (`ZE-B2`) and `gözlükçülerden` (`RW-B`) are 100% natural, grammatical Turkish.



---

## 7. What to Cut Now

1. **Cut ~50 of the 66 original `Part 5` math stories (`M1–M8`) as standalone lessons:** Keep only 1–2 per module as skippable *Weg* warm-ups; use the `challenge-math.md` and `strategy-toolbox.md` tasks as the real modules.


2. **Merge duplicate modules immediately:** Fold `X6` (Logic) and `M12` (Logic) into **`T3 Logik-Detektiv`**; fold `M13` (Growing patterns) into **`T1 Muster-Detektiv`**; fold `X7` (Estimation) into **`M14 Augenmass`**; drop `real-world-missions.md`'s 12 strategy names and use `strategy-toolbox.md` exclusively; rename `X2` from *Werkzeugkiste* to **`Messkoffer`**.


3. **Cut the Toolbelt down from 13 to 7 core tools for Version 1:** Launch with **Säge (`Zerlegen`), Bleistift (`Zeichnen`), Sortierkasten (`Liste machen`), Lupe (`Muster suchen`), Kleine Schwester, Wollknäuel (`Rückwärts`), and Wasserwaage (`Kann das sein?`)**. Hold back abstract Olympiad tools (*Was bleibt gleich?*, *Ganz gross, ganz klein*, *Wechselbrille*) until Block 2 so the belt feels sharp, not cluttered.
4. **Cut forced "I drew it" gates and per-hill steepness ratings:** Only ask *"How steep was that?"* when the engine is considering offering a level jump (at most once per session), and never make her click a fake confirmation button before showing comparison drawings.


5. **Cut v1 release scope to a 3-Thread Vertical Slice:** Instead of shipping 15 flat stories of `M1`, ship **1 Math thread (`M1` Order & Operations across 4 slopes), 1 Thinking/Data thread, and 1 Bilingual Language thread (`L1` or `L2`)** — ~15–18 rich tasks total across 3 channels. That tests the whole engine with 1/20th of the review burden.

---

## 8. Missing Ideas & 16 New Scenarios

### Four High-Value Gaps in Your Current Curriculum

1. **Data, Chance & Expected Fairness** (flagged as "still thin" in your brief): sampling, distribution sums (why 7 beats 2 with two dice), and debunking the gambler's fallacy.


2. **Algorithmic & State-Machine Thinking:** giving instructions to a literal-minded robot/cat, spotting infinite loops, and binary search (20 Questions).
3. **Proportional Reasoning in Everyday Swiss Shopping:** Migros/Coop unit prices ("per 100 g") where package size tricks shoppers.
4. **Pragmatics & Focus in Both Languages:** how moving a single word like *nur* changes sentence meaning, and how Turkish `-lar/-iniz` vs. German *Sie* encode politeness.

### 16 New Scenarios (Mostly *Hügel* & *Berg*, 3 *Gipfel*, 9 Away-From-Screen)

*(All German text uses Swiss Standard spelling with zero `ß`; all Turkish uses full Turkish orthography; `[CHECK]` marks nuances to listen-test with your family voice).*

#### Scenario 1 — D1 Data & Chance: The Unfair Dice Game

* **Level:** Climb (*Hügel*) | **Purpose:** *Werkzeug* & *Training* | **Strategy:** *Liste machen* (LI)
* **Way of learning:** `together` / `hands` (roll 2 real dice 20 times with Papa/Mama, tallying sums on paper; **report-back:** click the 3 tallest columns on screen; **seated/silent twin:** fast 20-roll simulator on screen).
* **Learning objective:** Understand that when adding two dice, 7 happens most often because more pairs make 7 than 2 or 12.
* **Everyday situation:** On a rainy Sunday, KI-tty invents a board game: KI-tty wins a point on sum 2 or 12, and you win a point on sum 7. KI-tty boasts she has two winning numbers and you only have one!
* **What she does:** Rolls two dice (red and blue so `(1,6)` and `(6,1)` look distinct) and fills a grid of pairs, or tallies 20 rolls.
* **KI-tty's question:** *DE:* "Ich habe zwei Zahlen, du nur eine! Wer hat die besseren Chancen?" / *TR:* "Benim iki sayım var, senin tek sayın! Kimin şansı daha çok?"
* **Choices:** KI-tty (2 und 12) / Du (die 7) **(correct)** / Beide genau gleich
* **Why options:**
* **(a) Correct:** *DE:* Für die 7 gibt es sechs Paare, für 2 und 12 zusammen nur zwei. / *TR:* 7 için altı farklı çift var, 2 ve 12 için toplam sadece iki çift var.
* **(b) Misconception:** *DE:* Jede Summe von 2 bis 12 kommt genau gleich oft vor. / *TR:* 2'den 12'ye kadar her toplam eşit sayıda çıkar.
* **(c) Misconception:** *DE:* Zwei Gewinnzahlen sind immer mehr wert als eine. / *TR:* İki kazanan sayı her zaman tek sayıdan daha iyidir.


* **KI-tty's reactions:**
* *Right:* *DE:* "Oh! Mein roter und mein blauer Würfel machen sechs Mal die 7, aber nur einmal 1 + 1 und einmal 6 + 6! Meine Falle ist nach hinten losgegangen." / *TR:* "Aa! Kırmızı ve mavi zarım altı farklı yoldan 7 yapıyor, ama 1 + 1 ve 6 + 6 sadece birer kere! Kendi tuzağıma düştüm."
* *Gentle:* *DE:* "Hmm, färben wir einen Würfel rot und einen blau. Wie viele Paare findest du für die 2? Und wie viele für die 7?" / *TR:* "Hmm, bir zarı kırmızı, birini mavi yapalım. 2 için kaç çift bulabiliyorsun? Peki 7 için?"


* **Is KI-tty wrong here?** Yes (assumes two target outcomes beat one without counting underlying combinations).
* **Life bridge:** Next time you play a board game with two dice (like *Siedler von Catan*), check which numbers have the biggest dots on the board!

#### Scenario 2 — D1 Data & Chance: Five Heads in a Row!

* **Level:** Steep (*Berg*) | **Purpose:** *Training* | **Strategy:** *Kann das sein?* (VE)
* **Way of learning:** `hands` / `voice` (flip a real 1-Franken coin 10 times and explain aloud to KI-tty; **report-back:** choose choice + why on screen; **silent twin:** animated 1-Franken coin flip).
* **Learning objective:** Recognize that a fair coin has no memory (debunking the gambler's fallacy).
* **Everyday situation:** Deciding who gets the last piece of Sunday Zopf, Papa flips a 1-Franken coin four times and gets Helvetia (heads) all four times. KI-tty shouts: "Pick Zahl (number) next! Now Zahl *must* come!"
* **What she does:** Inspects the two sides of the coin, tests flips after streaks in a simulation table, and commits her prediction.
* **KI-tty's question:** *DE:* "Viermal Helvetia hintereinander! Kommt beim fünften Wurf eher die Zahl?" / *TR:* "Üst üste dört kere resim geldi! Beşinci atışta sayı gelme şansı daha mı yüksek?"
* **Choices:** Ja, Zahl ist jetzt dran / Nein, beide Seiten sind genau gleich wahrscheinlich **(correct)** / Helvetia kommt wieder, die Münze hat Glück
* **Why options:**
* **(a) Correct:** *DE:* Die Münze hat kein Gedächtnis. Jeder Wurf fängt neu bei halb und halb an. / *TR:* Paranın hafızası yoktur. Her atış yeniden yarı yarıya başlar.
* **(b) Misconception:** *DE:* Nach viermal Helvetia muss die Münze ausgleichen. / *TR:* Dört resimden sonra paranın durumu eşitlemesi gerekir.
* **(c) Misconception:** *DE:* Die Helvetia-Seite ist vom Werfen wärmer geworden. / *TR:* Resim tarafı atıldıkça ısındığı için hep o gelir.


* **KI-tty's reactions:**
* *Right:* *DE:* "Stimmt ja, Metall kann sich nichts merken! Woher sollte der Franken wissen, was vorher war?" / *TR:* "Doğru ya, metal bir şey hatırlayamaz ki! Para az önce ne geldiğini nereden bilsin?"
* *Gentle:* *DE:* "Hmm, schau dir den Franken genau an. Hat sich die Münze nach den vier Würfen irgendwie verändert?" / *TR:* "Hmm, paraya dikkatle bak. Dört atıştan sonra paranın bir yeri değişti mi?"


* **Is KI-tty wrong here?** Yes (acts out the gambler's fallacy).
* **Life bridge:** Ask Mama or Papa at dinner: "If a coin lands on Zahl 5 times in a row, what do you bet on next?" See if you catch a grown-up!

#### Scenario 3 — D1 Data & Chance: The Mystery LEGO Bag

* **Level:** Steep (*Berg*) | **Purpose:** *Werkzeug* | **Strategy:** *Augenmass* (AU) & *Raten, prüfen, verbessern* (RP)
* **Way of learning:** `hands` / `together` (parent puts 10 LEGO bricks of 2 colours secretly into a sock; child draws 1, notes colour, puts it back, shakes, 20 times; **report-back:** pick the hidden mix; **screen twin:** mystery cloth bag on screen).
* **Learning objective:** Estimate an unknown population mix by sampling repeatedly with replacement.
* **Everyday situation:** KI-tty packed 10 fruit sweets into a dark bag (only red cherry and yellow lemon) and forgot how many of each! You may only pull one, look, and drop it back in.
* **What she does:** Draws 5 times (too uncertain), then 20 times (e.g., 16 red, 4 yellow), and predicts the 10-sweet mix inside.
* **KI-tty's question:** *DE:* "Aus 20 Zügen waren 16 rot und 4 gelb. Welche Mischung steckt wohl im Sack?" / *TR:* "20 çekişte 16 kırmızı, 4 sarı çıktı. Torbada sence hangi karışım var?"
* **Choices:** 5 rote und 5 gelbe / Ungefähr 8 rote und 2 gelbe **(correct)** / 10 rote und 0 gelbe
* **Why options:**
* **(a) Correct:** *DE:* Es gab ein paar gelbe, also nicht null, aber viel mehr rote als gelbe, ungefähr viermal so viele. / *TR:* Sarı çıktığına göre sıfır olamaz; ama kırmızı sarıdan yaklaşık dört kat fazla çıktı.
* **(b) Misconception:** *DE:* Es könnten keine gelben drin sein, das war nur Zufall. / *TR:* İçinde hiç sarı olmayabilir, şans eseri çıkmıştır.
* **(c) Misconception:** *DE:* Es sind 16 rote im Sack, weil ich 16 Mal rot gezogen habe. / *TR:* 16 kere kırmızı çektiğime göre torbada 16 kırmızı vardır.


* **KI-tty's reactions:**
* *Right:* *DE:* "Genau! Weil du jedes Bonbon zurückgelegt hast, konntest du dasselbe mehrmals ziehen. 8 zu 2 passt super!" / *TR:* "Aynen öyle! Her şekeri geri koyduğun için aynı şekeri birkaç kez çekmiş oldun. 8'e 2 çok iyi uyuyor!"
* *Gentle:* *DE:* "Hmm, im Sack sind insgesamt nur 10 Stück, und mindestens ein gelbes hast du gesehen!" / *TR:* "Hmm, torbada toplam sadece 10 tane var ve en az bir sarı gördün!"


* **Is KI-tty wrong here?** No.
* **Life bridge:** That is how soup cooks test salt: stir well, taste one spoon, and know how the whole pot tastes!

#### Scenario 4 — M8/M14 Shopping Math: The Migros Berry Trick

* **Level:** Climb (*Hügel*) | **Purpose:** *Werkzeug* | **Strategy:** *Zerlegen* (ZE) & *Wechselbrille* (WB)
* **Way of learning:** `screen`
* **Learning objective:** Compare value for money by scaling both packages to a common unit (100 g).
* **Everyday situation:** At the supermarket, small strawberry punnets (200 g) are on action for 3 Franken, while the big family box (500 g) costs 8 Franken. KI-tty grabs the big box: "Grosspackung ist immer billiger!"
* **What she does:** Splits both boxes into 100-gram baskets on screen to see what 100 g (or 1,000 g) costs each way.
* **KI-tty's question:** *DE:* "200 Gramm für 3 Franken oder 500 Gramm für 8 Franken: Wo bekommst du mehr Beeren fürs Geld?" / *TR:* "200 gramı 3 frank mı, 500 gramı 8 frank mı: Hangisinde paran karşılığında daha çok çilek alırsın?"
* **Choices:** Die kleinen Schalen (200 g für 3 Franken) **(correct)** / Die grosse Schale (500 g für 8 Franken) / Beide kosten genau gleich viel pro 100 Gramm
* **Why options:**
* **(a) Correct:** *DE:* Fünf kleine Schalen sind 1000 Gramm für 15 Franken; zwei grosse sind 1000 Gramm für 16 Franken. / *TR:* Beş küçük kutu 15 franga 1000 gram eder; iki büyük kutu ise 16 franga 1000 gram eder.
* **(b) Misconception:** *DE:* 3 Franken ist kleiner als 8 Franken, darum gewinnt immer das kleinere Preisschild. / *TR:* 3 frank 8 franktan az olduğu için küçük fiyat etiketi her zaman daha ucuzdur.
* **(c) Misconception:** *DE:* Grosse Packungen im Laden sind pro Gramm immer günstiger. / *TR:* Marketlerdeki büyük paketler gram başına her zaman daha ucuzdur.


* **KI-tty's reactions:**
* *Right:* *DE:* "Oha! Auf 1000 Gramm gerechnet sparst du mit den kleinen Schalen einen ganzen Franken! Ich schaue ab jetzt aufs Kleingedruckte." / *TR:* "Vay! 1000 grama tamamlayınca küçük kutularla tam 1 frank kâr ediyorsun! Artık etiketteki küçük yazılara bakacağım."
* *Gentle:* *DE:* "Hmm, 200 Gramm und 500 Gramm kann man schlecht direkt vergleichen. Mach aus beiden 1000 Gramm!" / *TR:* "Hmm, 200 gramla 500 gramı doğrudan karşılaştırmak zor. İkisini de 1000 grama tamamla bakalım!"


* **Is KI-tty wrong here?** Yes ("family size is always cheaper per gram").
* **Life bridge:** Next shopping trip, find the tiny "pro 100 g" price on two cheese or chocolate shelves with Mama or Papa!

#### Scenario 5 — M15/X3 Time & Sky: Calling Dede in Winter and Summer

* **Level:** Steep (*Berg*) | **Purpose:** *Werkzeug* | **Strategy:** *Was ich schon weiss* (SW) & *Zeichnen* (ZI)
* **Way of learning:** `screen`
* **Learning objective:** Combine Swiss/Turkish half-hour phrasing (`halb vier` vs `dört buçuk`) with seasonal time-zone shifts (+2h winter, +1h summer).
* **Everyday situation:** In winter, Istanbul is 2 hours ahead of Switzerland; in summer, Switzerland turns clocks forward 1 hour while Türkiye never changes its clocks. In July, Dede messages: *"Saat dört buçukta görüntülü arayacağım!"*
* **What she does:** Moves two linked clocks (Swiss clock and Dede's Istanbul clock) for July (+1h gap) and matches `dört buçuk` (4:30 TR).
* **KI-tty's question:** *DE:* "Es ist Juli. Dede ruft um 'dört buçuk' Istanbul-Zeit an. Wann klingelt es bei dir in der Schweiz?" / *TR:* "Temmuz ayındayız. Dede İstanbul saatiyle dört buçukta arayacak. İsviçre'de telefon saat kaçta çalar?"
* **Choices:** Um halb vier (15:30 Uhr) **(correct)** / Um halb drei (14:30 Uhr) / Um halb fünf (16:30 Uhr)
* **Why options:**
* **(a) Correct:** *DE:* Dört buçuk ist 16:30 Uhr, und im Sommer ist die Schweiz nur 1 Stunde zurück: 15:30 Uhr, also halb vier! / *TR:* Dört buçuk 16:30 demektir; yazın İsviçre sadece 1 saat geridedir, yani 15:30 (Almanca halb vier)!
* **(b) Misconception:** *DE:* Dört buçuk heisst 15:30 Uhr, minus 1 Stunde gibt 14:30 Uhr. / *TR:* Dört buçuk 15:30 demektir, 1 saat çıkarınca 14:30 olur.
* **(c) Misconception:** *DE:* Die Türkei ist immer 2 Stunden voraus, auch im Juli. / *TR:* Türkiye Temmuz'da da her zaman 2 saat ileridedir.


* **KI-tty's reactions:**
* *Right:* *DE:* "Doppelfalle geknackt! Türkisch 'dört buçuk' ist 16:30, und eine Stunde zurück landet genau auf Schweizer 'halb vier'!" / *TR:* "Çifte tuzağı çözdün! Türkçe dört buçuk 16:30, bir saat geri gidince tam Almanca 'halb vier' (15:30) oluyor!"
* *Gentle:* *DE:* "Hmm, klären wir zuerst Dedes Uhr: Ist 'dört buçuk' halb vier oder halb fünf?" / *TR:* "Hmm, önce Dede'nin saatini netleştirelim: Dört buçuk 15:30 mu, yoksa 16:30 mu?"


* **Is KI-tty wrong here?** No (trap trail marked with *Achtung, Doppelfalle!*).
* **Life bridge:** Check the World Clock on a parent's phone right now (in December) vs. what you will see in summer!

#### Scenario 6 — M16 Spatial Reasoning: Three Shadows, How Many Cubes?

* **Level:** Steep (*Berg*) | **Purpose:** *Werkzeug* & *Staunen* | **Strategy:** *Ganz gross, ganz klein* (EX)
* **Way of learning:** `hands` (build on a 2x2 square drawn on paper using real LEGO bricks or sugar cubes; **report-back:** enter fewest and most cubes on screen; **screen twin:** interactive 2x2 isometric cube builder).
* **Learning objective:** Deduce that 2D front and side projections do not uniquely fix a 3D building, and find both the maximum and minimum cube counts.
* **Everyday situation:** An architect shows KI-tty a building on a 2x2 base. Looking straight from the front, both columns look 2 cubes tall. Looking straight from the right side, both columns also look 2 cubes tall. KI-tty buys 8 cubes: "Es muss ein voller 2x2x2-Würfel sein!"
* **What she does:** Places stacks of 0, 1, or 2 cubes on a 2x2 grid while watching the front and side silhouettes stay 2x2.
* **KI-tty's question:** *DE:* "Braucht man wirklich 8 Würfel, oder geht genau dasselbe Schattenbild auch mit viel weniger Würfeln? Was ist das Minimum?" / *TR:* "Gerçekten 8 küp şart mı, yoksa aynı önden ve yandan görünüm çok daha az küple de olur mu? En az kaç küp yeter?"
* **Choices:** Man braucht immer alle 8 Würfel / Mindestens 6 Würfel / Mindestens 4 Würfel (zwei Türme schräg gegenüber) **(correct)**
* **Why options:**
* **(a) Correct:** *DE:* Zwei 2er-Türme schräg gegenüber decken jede Reihe und jede Spalte ab: 2 + 2 = 4 Würfel! / *TR:* Çapraz köşelere konan ikişer küplük iki kule hem her satırı hem her sütunu 2 boyunda gösterir: toplam 4 küp!
* **(b) Misconception:** *DE:* Jede der vier Stellen auf dem Boden braucht mindestens einen Würfel. / *TR:* Zemindeki dört karenin hepsinde en az bir küp durmalıdır.
* **(c) Misconception:** *DE:* Wenn ein Turm fehlt, sieht man sofort eine Lücke im Schatten. / *TR:* Tek bir kule bile eksilse gölgede hemen boşluk görünür.


* **KI-tty's reactions:**
* *Right:* *DE:* "Zwei Plätze bleiben komplett leer, und trotzdem sehen beide Schatten voll aus! Du hast die Hälfte meiner Würfel gespart." / *TR:* "İki kare tamamen boş kalıyor ama iki gölge de tam dolu görünüyor! Küplerimin yarısını kurtardın."
* *Gentle:* *DE:* "Hmm, bau einen 2er-Turm vorne links. Welche Reihe und welche Spalte brauchen jetzt noch einen zweiten 2er-Turm?" / *TR:* "Hmm, sol öne 2 küplük bir kule koy. Şimdi hangi satır ve sütunun bir 2'lik kuleye daha ihtiyacı kaldı?"


* **Is KI-tty wrong here?** Yes (assumes full silhouettes require a solid 8-cube block).
* **Life bridge:** Shine a torch from two sides onto a LEGO creation in the evening and let Papa guess what shape hides in the middle!

#### Scenario 7 — M9/M10 Invariance Summit: The Broken Swiss Lift

* **Level:** Summit (*Gipfel*) | **Purpose:** *Training* & *Staunen* | **Strategy:** *Was bleibt gleich?* (GL)
* **Way of learning:** `body` (tape floor tiles `-2` (`2. UG`), `-1` (`1. UG`), `0` (`E`), `1`, `2`, `3`, `4` in the hallway and hop `+4` forward or `-2` back; **report-back:** pick Yes/Impossible + proof order; **seated twin:** animated lift panel).
* **Learning objective:** Use even/odd parity as an invariant to prove that starting on an odd floor and moving by even jumps can never land on floor 0.
* **Everyday situation:** KI-tty is in the laundry room at `1. UG` (`-1`). The lift buttons are broken: only the **"4 floors up" (`+4`)** button and the **"2 floors down" (`-2`)** button work (inside a 10-floor building with 3 basements). She wants to get out at `Erdgeschoss` (`0`).
* **What she does:** Hops along the hallway floor line from `-1` using `+4` and `-2`, notices which floors she visits (`-3, -1, 1, 3, 5...`), and assembles a proof.
* **KI-tty's question:** *DE:* "Ich starte im 1. UG (-1) mit den Knöpfen +4 und -2. Komme ich irgendwann ins Erdgeschoss (0)?" / *TR:* "1. bodrum kattan (-1) sadece +4 ve -2 tuşlarıyla zemin kata (0) çıkabilir miyim?"
* **Choices:** Ja, nach 7 Fahrten / Nein, niemals, egal wie oft du drückst **(correct)** / Nur wenn das Haus hoch genug ist
* **Why options:**
* **(a) Correct:** *DE:* -1 ist ungerade. Mit geraden Sprüngen (+4 und -2) lande ich für immer auf ungeraden Zahlen, und 0 ist gerade! / *TR:* -1 tek sayıdır. Çift zıplamalarla (+4 ve -2) sonsuza kadar tek sayılarda kalırım; oysa 0 çifttir!
* **(b) Misconception:** *DE:* Ich habe es zehnmal probiert und 0 nicht getroffen, also geht es wohl nicht. / *TR:* On kere denedim ve 0'a gelemedim, demek ki olmuyor.
* **(c) Misconception:** *DE:* +4 ist grösser als -2, darum fährt der Lift immer nur höher. / *TR:* +4, -2'den büyük olduğu için asansör hep yukarı gider.


* **KI-tty's reactions:**
* *Right:* *DE:* "Ein echter Beweis! Ich muss nicht tausendmal fahren, um es zu wissen: Ungerade bleibt mit geraden Schritten für immer ungerade. Ich nehme die Treppe!" / *TR:* "Gerçek bir kanıt! Bilmek için bin kere basmama gerek yok: Tek sayıya çift adımlar eklenirse hep tek kalır. Merdivenden çıkıyorum!"
* *Gentle:* *DE:* "Hmm, schreib alle Stockwerke auf, die du erreichst: -3, -1, 1, 3, 5... Was haben alle diese Zahlen gemeinsam?" / *TR:* "Hmm, ulaşabildiğin tüm katları yaz: -3, -1, 1, 3, 5... Bu sayıların hepsinin ortak noktası ne?"


* **Is KI-tty wrong here?** No (fellow climber stuck in the basement).
* **Life bridge:** What if the buttons were `+3` and `-2` instead? Walk it in the hallway!

#### Scenario 8 — T3 Algorithmic Thinking: KI-tty's Literal Znüni Robot

* **Level:** Climb (*Hügel*) | **Purpose:** *Werkzeug* | **Strategy:** *Zerlegen* (ZE) & *Kann das sein?* (VE)
* **Way of learning:** `body` / `together` (act out the 4-step butter-bread program with a parent playing the literal robot at the kitchen table — closed butter tub, buttering with the knife handle; **report-back:** fix the card sequence on screen; **screen twin:** animated robot cat making a mess).
* **Learning objective:** Spot hidden assumptions and missing loop-stopping conditions in step-by-step instructions.
* **Everyday situation:** KI-tty programs a kitchen robot to prepare Znüni bread: `1. Take knife. 2. Put knife in butter. 3. Spread on bread. 4. Repeat step 2 and 3.` Crash! The butter lid is still closed, and once open, the robot spreads the *entire block* of butter forever!
* **What she does:** Inserts missing state cards (`Open butter lid`) and replaces `"Repeat forever"` with a clear stopping test (`Repeat 2 times` or `Until bread is thinly covered`).
* **KI-tty's question:** *DE:* "Mein Roboter hört nicht mehr auf zu streichen, der ganze Butterblock ist weg! Was fehlt in meinem Programm?" / *TR:* "Robotum tereyağı sürmeyi bırakmıyor, koca paket bitti! Programımda ne eksik?"
* **Choices:** Eine klare Stopp-Bedingung und 'Deckel öffnen' **(correct)** / Ein grösseres Brot / Der Roboter ist zu dumm zum Kochen
* **Why options:**
* **(a) Correct:** *DE:* Ein Computer rät nichts dazu: Er braucht jeden Zwischenschritt und muss genau wissen, wann Schluss ist. / *TR:* Bilgisayar hiçbir şeyi kendiliğinden tahmin etmez: Her ara adımı ve tam olarak ne zaman duracağını bilmelidir.
* **(b) Misconception:** *DE:* Man muss nur 'Streich vernünftig!' hinschreiben. / *TR:* Sadece 'Düzgün sür!' yazmak yeterlidir.
* **(c) Misconception:** *DE:* Die Reihenfolge der Karten war rückwärts. / *TR:* Kartların sırası tamamen tersti.


* **KI-tty's reactions:**
* *Right:* *DE:* "Aha! Ohne Stopp-Regel läuft 'Wiederhole' bis ans Ende der Welt! Genau so entstehen echte Computer-Fehler." / *TR:* "Aha! Durma kuralı olmazsa 'Tekrarla' komutu sonsuza kadar çalışır! Gerçek bilgisayar hataları da tam böyle oluyor."
* *Gentle:* *DE:* "Hmm, lies Karte 4 genau wie eine Maschine, die nicht selber denkt. Wo steht dort, wann sie aufhören soll?" / *TR:* "Hmm, 4. kartı hiç düşünmeyen bir makine gibi oku. Orada ne zaman duracağı yazıyor mu?"


* **Is KI-tty wrong here?** Yes (writes an underspecified infinite loop).
* **Life bridge:** Play "Brush-Teeth Robot" with Papa tonight: give him exact voice commands while he does *literally* what you say!

#### Scenario 9 — T3 Logic & Information: Three Swapped Znüni Boxes

* **Level:** Steep (*Berg*) | **Purpose:** *Training* | **Strategy:** *Rückwärts* (RW)
* **Way of learning:** `screen` (with optional `hands` twin using 3 opaque cups and sticky notes).
* **Learning objective:** Use negative information ("every label is lying") to deduce the contents of three boxes by drawing just a single item from the "Mixed" box.
* **Everyday situation:** Cheeky KI-tty swapped the labels on all three closed Znüni boxes: `"Äpfel"`, `"Baumnüsse"`, and `"Gemischt"` (apples + walnuts). **Every single box now has the wrong label!** You may peek at **just one piece** from **one box** without looking inside.
* **What she does:** Chooses which box to draw one piece from, sees what comes out (e.g., an apple from `"Gemischt"`), and drags the true labels onto all three boxes.
* **KI-tty's question:** *DE:* "Alle drei Etiketten lügen! Aus welcher Dose musst du genau ein Stück ziehen, um alle drei sicher zu kennen?" / *TR:* "Üç etiketin üçü de yanlış! Tek bir parça çekip üç kutuyu da kesin olarak bilmek için hangi kutuyu seçmelisin?"
* **Choices:** Die Dose mit dem Etikett 'Gemischt' **(correct)** / Die Dose mit dem Etikett 'Äpfel' / Mit nur einem Zug ist das unmöglich
* **Why options:**
* **(a) Correct:** *DE:* 'Gemischt' lügt, also ist dort nur eine Sorte drin! Ziehe ich einen Apfel, ist das die Apfeldose, und die anderen zwei stehen sofort fest. / *TR:* 'Karışık' etiketi yalan söylüyor, yani içinde tek çeşit var! Elma çıkarsa o elma kutusudur; diğer ikisi de tek yolla yerleşir.
* **(b) Misconception:** *DE:* Wenn ich aus 'Äpfel' eine Nuss ziehe, weiss ich sofort alles. / *TR:* 'Elma' yazandan ceviz çekersem hepsini hemen bilirim. *(Counter-check: could still be Walnuts OR Mixed!)*
* **(c) Misconception:** *DE:* Für drei Dosen muss man mindestens in zwei Dosen schauen. / *TR:* Üç kutu için en az iki kutuya bakmak şarttır.


* **KI-tty's reactions:**
* *Right:* *DE:* "Was für ein Zug! Weil 'Äpfel' nicht Gemischt sein kann, nein warte: 'Baumnüsse' kann nicht Nüsse sein, also muss 'Baumnüsse' Gemischt sein! Alles fällt wie Dominosteine!" / *TR:* "Ne hamle ama! 'Ceviz' yazan kutu ceviz olamayacağına göre 'Karışık' olmak zorunda kalıyor! Hepsi domino taşı gibi çözüldü!"
* *Gentle:* *DE:* "Hmm, probieren wir deinen Zug aus 'Äpfel': Du ziehst eine Nuss. Könnte diese Dose jetzt 'Nüsse' ODER 'Gemischt' sein?" / *TR:* "Hmm, 'Elma' kutusundan çekmeyi deneyelim: Diyelim ceviz çıktı. Bu kutu şimdi 'Ceviz' mi yoksa 'Karışık' mı? İkisi de olabilir!"


* **Is KI-tty wrong here?** Yes (bets you need at least 2 peeks).
* **Life bridge:** Set this exact 3-cup puzzle up after dinner with coins (`10 Rp`, `20 Rp`, `Gemischt`) and stump your family!

#### Scenario 10 — M9/T3 Summit: Three Stones to Weigh Everything from 1 g to 13 g

* **Level:** Summit (*Gipfel*) | **Purpose:** *Staunen* & *Training* | **Strategy:** *Kleine Schwester* (KS) & *Wechselbrille* (WB)
* **Way of learning:** `screen` (interactive two-pan balance scale where stones can go on the **right pan** OR **left pan alongside the object**).
* **Learning objective:** Discover that placing weights on *both* sides of a balance allows subtraction as well as addition, unlocking powers of 3 (`1, 3, 9`).
* **Everyday situation:** At an old market in Bursa, a spice seller weighs every whole gram from `1 g` up to `13 g` using a two-pan balance and **only three brass stones**! KI-tty tries `1 g, 2 g, 4 g` and gets stuck at `8 g`.
* **What she does:** Tests how to weigh `2 g` using `1 g` and `3 g` (putting `1 g` on the spice pan so `spice + 1 = 3`!), then chooses the third stone to reach `13 g`.
* **KI-tty's question:** *DE:* "Du darfst Steine auf beide Waagschalen legen! Welche drei Steine wiegen jedes Gewicht von 1 bis 13 Gramm?" / *TR:* "Taşları terazinin iki kefesine de koyabilirsin! 1'den 13 grama kadar her ağırlığı tartan üç taş hangileridir?"
* **Choices:** 1 g, 2 g und 10 g / 1 g, 3 g und 9 g **(correct)** / 1 g, 4 g und 8 g
* **Why options:**
* **(a) Correct:** *DE:* Mit 1 und 3 schaffe ich 1, 2 (3 minus 1), 3 und 4. Mit 9 dazu schaffe ich 9 minus 4 = 5 bis 9 plus 4 = 13! / *TR:* 1 ve 3 ile 1, 2 (3 eksi 1), 3 ve 4'ü tartarım. 9'u ekleyince 9 eksi 4 = 5'ten 9 artı 4 = 13'e kadar hepsi çıkar!
* **(b) Misconception:** *DE:* Steine dürfen nur auf die leere Schale, also kommt man höchstens bis 7 Gramm. / *TR:* Taşlar sadece boş kefeye konabilir, o yüzden üç taşla en çok 7 grama çıkılır.
* **(c) Misconception:** *DE:* Mit 1, 2 und 10 komme ich auf 1 + 2 + 10 = 13, also gehen auch alle Zahlen dazwischen. / *TR:* 1, 2 ve 10 toplam 13 ettiği için aradaki tüm sayıları da tartar. *(Fails on 5 g and 6 g!)*


* **KI-tty's reactions:**
* *Right:* *DE:* "Ein Stein auf der Gewürz-Seite zieht sein Gewicht ab! 5 Gramm ist einfach 9 rechts und 3 + 1 links. Magisch!" / *TR:* "Baharat kefesine konan taş ağırlıktan düşüyor! 5 gram için sağa 9, sola baharatla birlikte 3 + 1 koymak yetiyor. Büyüleyici!"
* *Gentle:* *DE:* "Hmm, versuch mit deiner Auswahl genau 5 Gramm zu wiegen. Klappt das? Und wie kannst du mit 3 g und 1 g genau 2 g messen?" / *TR:* "Hmm, seçtiğin taşlarla tam 5 gramı tartmayı dene. Oluyor mu? Peki 3 g ve 1 g ile 2 gramı nasıl tartarsın?"


* **Is KI-tty wrong here?** No.
* **Life bridge:** Bonus question for your *Gipfelbuch*: What fourth stone would take the spice seller all the way to 40 grams?

#### Scenario 11 — S1/X1 Winter Fair Test: Black Mitten vs. White Mitten in the Sun

* **Level:** Climb (*Hügel*) | **Purpose:** *Werkzeug* | **Strategy:** *Was bleibt gleich?* (GL)
* **Way of learning:** `outside` / `hands` (two equal ice cubes under a sheet of black paper vs. white paper on a sunny windowsill; **report-back:** tap what changed + spot the flaw in KI-tty's unfair setup; **screen twin:** sunny Swiss balcony simulation).
* **Learning objective:** Identify both the physical effect (dark surfaces absorb more sunlight warmth) and the fair-test rule (same material, thickness, and spot).
* **Everyday situation:** Walking in winter sun, your dark jacket feels warm on your back while white snow stays cold. KI-tty tests why: she puts a big ice cube under thick black wool in the sun and a tiny ice cube under thin white tissue paper in the shade!
* **What she does:** Fixes KI-tty's three unfair differences on screen (cube size, material thickness, sun spot), then observes which cube melts faster under sunlight.
* **KI-tty's question:** *DE:* "Alles ist jetzt genau gleich, nur die Farbe ist schwarz oder weiss in der Sonne. Welcher Eiswürfel schmilzt schneller?" / *TR:* "Şimdi her şey eşit, güneşte sadece kağıtların rengi siyah ve beyaz. Hangi buz daha çabuk erir?"
* **Choices:** Unter dem schwarzen Papier **(correct)** / Unter dem weissen Papier / Beide genau gleich schnell, Papier ist Papier
* **Why options:**
* **(a) Correct:** *DE:* Weiss wirft viel Sonnenlicht zurück; Schwarz schluckt das Licht und wird warm. / *TR:* Beyaz güneş ışığının çoğunu geri yansıtır; siyah ise ışığı emer ve ısınır.
* **(b) Misconception:** *DE:* Schwarzes Papier macht auch im dunklen Schrank von selber Wärme. / *TR:* Siyah kağıt karanlık dolapta bile kendi kendine ısı üretir.
* **(c) Misconception:** *DE:* Unter Schwarz ist mehr Schatten, darum bleibt es dort kälter. / *TR:* Siyahın altı daha karanlık gölge olduğu için daha soğuk kalır.


* **KI-tty's reactions:**
* *Right:* *DE:* "Genau! Und im dunklen Schrank wären beide gleich schnell geschmolzen, wie bei der Wollsocke in S1!" / *TR:* "Tam üstüne bastın! Karanlık dolapta olsalardı ikisi de aynı hızda erirdi; farkı güneş ışığı yaratıyor!"
* *Gentle:* *DE:* "Hmm, fass an einem sonnigen Tag ein dunkles und ein weisses Auto vorsichtig an (oder probier es am Fensterbrett). Welches wird in der Sonne warm?" / *TR:* "Hmm, güneşli pencere önünde siyah ve beyaz kağıda elinle dokun. Güneşte hangisi ısınıyor?"


* **Is KI-tty wrong here?** Yes (sets up a 3-flaw unfair test first).
* **Life bridge:** Why do houses in hot seaside towns in Türkiye often have white walls, while Swiss solar panels on roofs are dark?

#### Scenario 12 — S3/X4 Shadows & Scaling: Doubling Giant KI-tty on the Wall

* **Level:** Steep (*Berg*) | **Purpose:** *Staunen* & *Werkzeug* | **Strategy:** *Muster suchen* (MU) & *Raten, prüfen, verbessern* (RP)
* **Way of learning:** `hands` (torch taped still on a table, a 5 cm LEGO figure or cut-out, and a folded paper strip as ruler; **report-back:** pick where the figure stands to double the shadow; **screen twin:** optical bench slider).
* **Learning objective:** Discover that shadow size depends on the *ratio* of distances from the torch, not subtracting a fixed number of steps.
* **Everyday situation:** Making shadow theatre before bed, a 5 cm paper cat held halfway between the torch (at 0) and the wall (at 4 paper-lengths) casts a 10 cm shadow! KI-tty wants a giant 20 cm cat: "Ich gehe einfach ein kleines Stück näher zur Wand!"
* **What she does:** Moves the cut-out closer to the torch vs. closer to the wall, measuring distances `1, 2, 4` from the torch.
* **KI-tty's question:** *DE:* "Die Lampe steht bei 0, die Wand bei 4. Bei Platz 2 ist der Schatten doppelt so gross (10 cm). Wo muss die Figur hin, damit der Schatten viermal so gross (20 cm) wird?" / *TR:* "Fener 0'da, duvar 4'te. Kat 2'deyken gölge iki katı (10 cm) oluyor. Gölgenin dört katı (20 cm) olması için figür nereye gelmeli?"
* **Choices:** Zu Platz 3 (näher zur Wand) / Zu Platz 1 (halb so nah an die Lampe) **(correct)** / Das geht nur mit einer stärkeren Lampe
* **Why options:**
* **(a) Correct:** *DE:* Näher an der Lampe blockiert die Figur einen viel breiteren Lichtkegel; halber Abstand zur Lampe verdoppelt den Schatten! / *TR:* Fenere yaklaştıkça figür çok daha geniş bir ışık hunisini kapatır; fenere uzaklık yarıya inince gölge iki katına çıkar!
* **(b) Misconception:** *DE:* Näher an der Wand wächst der Schatten, weil die Wand gross ist. / *TR:* Duvara yaklaştıkça gölge büyür, çünkü duvar büyüktür.
* **(c) Misconception:** *DE:* Eine hellere Lampe macht grössere Schatten. / *TR:* Daha parlak bir fener daha büyük gölge yapar.


* **KI-tty's reactions:**
* *Right:* *DE:* "Ich bin in die falsche Richtung gelaufen! An der Wand schrumpfe ich auf 5 cm, nahe an der Lampe werde ich ein Wand-Tiger!" / *TR:* "Ters yöne gitmişim! Duvara yaslanınca kendi boyuma küçülüyorum, fenere yaklaşınca dev bir kaplan oluyorum!"
* *Gentle:* *DE:* "Hmm, halt deine Hand ganz dicht an die Wand und dann nahe vor die Lampe. Wann wird die Schattenhand riesig?" / *TR:* "Hmm, elini önce duvara yapıştır, sonra fenere yaklaştır. Gölge el ne zaman devleşiyor?"


* **Is KI-tty wrong here?** Yes (moves toward the wall instead of toward the light source).
* **Life bridge:** Put on a 2-minute shadow play where a tiny mouse grows bigger than a giant cat just by stepping backward toward the lamp!

#### Scenario 13 — L4/L12 German Focus Detective: One Little "Nur", Three Stories

* **Level:** Climb (*Hügel*) | **Purpose:** *Werkzeug* | **Strategy:** *Wechselbrille* (WB)
* **Way of learning:** `voice` (listen-back mic: read the 3 sentences stressing the word after *nur*, then match each sentence to its hidden cartoon scene; **silent twin:** click each sentence to hear KI-tty read it and match to scenes).
* **Learning objective:** Recognize how moving the focus word *nur* (and *sadece* in Turkish) completely changes the unspoken background story.
* **Everyday situation:** Three notes use the exact same four words, just moving **nur**:
1. **Nur** Lina füttert heute die Katze.
2. Lina füttert **nur** heute die Katze.
3. Lina füttert heute **nur** die Katze.


* **What she does:** Drags each sentence to the matching background truth: (A) Tomorrow Papa feeds the cat again; (B) The fish and the hamster get nothing from Lina; (C) Deniz and Papa do not feed the cat.
* **KI-tty's question:** *DE:* "Gleiche Wörter, nur 'nur' wandert! Welcher Satz heisst: Morgen muss wieder jemand anderes füttern?" / *TR:* "Kelimeler aynı, sadece 'nur' (sadece) yer değiştiriyor! Hangi cümle 'Yarın kediyi başkası besleyecek' demektir?"
* **Choices:** Nur Lina füttert heute die Katze / Lina füttert nur heute die Katze **(correct)** / Lina füttert heute nur die Katze
* **Why options:**
* **(a) Correct:** *DE:* 'Nur' beleuchtet wie eine Taschenlampe immer genau das Stück direkt dahinter: hier 'heute'! / *TR:* 'Nur' (Türkçede 'sadece') el feneri gibi tam arkasından gelen kelimeyi aydınlatır: burada 'bugün'ü!
* **(b) Misconception:** *DE:* Alle drei Sätze bedeuten genau dasselbe, weil die Wörter gleich sind. / *TR:* Kelimeler aynı olduğu için üç cümlenin anlamı da tıpatıp aynıdır.
* **(c) Misconception:** *DE:* Das erste Wort im Satz ist immer das wichtigste. / *TR:* Cümledeki ilk kelime her zaman en önemlisidir.


* **KI-tty's reactions:**
* *Right:* *DE:* "Wie ein Scheinwerfer! Und auf Türkisch macht 'sadece' genau denselben Trick: Sadece bugün!" / *TR:* "Tıpkı sahne ışığı gibi! Türkçede 'sadece' kelimesi de birebir aynı numarayı yapıyor: Sadece bugün!"
* *Gentle:* *DE:* "Hmm, lies laut: 'nur heute'. Wenn es NUR heute ist, was ist dann morgen?" / *TR:* "Hmm, sesli oku: 'sadece bugün'. Eğer SADECE bugünse, yarın ne olur?"


* **Is KI-tty wrong here?** No.
* **Life bridge:** Try moving *sadece* in *"Ben sadece pazar günü Zopf yerim"* in three places with Mama or Papa and laugh at how the meaning flips!

#### Scenario 14 — L14 Turkish Dot-Rescue: KI-tty's Funny Postcard to Babaanne

* **Level:** Climb (*Hügel*) | **Purpose:** *Werkzeug* (Family connection) | **Strategy:** *Kann das sein?* (VE)
* **Way of learning:** `hands` (write 4 rescued Turkish words on a real postcard or notebook page with coloured dots/hats, max 4 words of writing; **report-back:** tap the 3 missing Turkish marks on screen; **screen twin:** drag dots/cedillas onto KI-tty's postcard).
* **Learning objective:** Experience playfully why Turkish diacritics (`ö, ü, ş, ç, ğ, ı`) distinguish real word pairs rather than being decoration.
* **Everyday situation:** KI-tty wrote Babaanne a winter postcard without her Turkish glasses on: *"Sevgili Babaanne, dışarıda **kar** var, sobada **kör** yanıyor, dalda **küs** ötüyor!"* Babaanne laughs on the phone: "A blind person is burning in the stove, and an angry sulking thing is singing on the branch?!"
* **What she does:** Taps words to hear Yelda read both versions (`kör` = blind vs `kor` = glowing ember; `küs` = sulking vs `kuş` = bird; `kar` = snow is already right!) and rescues the dots/tails.
* **KI-tty's question:** *DE:* "Hilfe, ich habe aus Glut ('kor') 'blind' ('kör') und aus Vogel ('kuş') 'beleidigt' ('küs') gemacht! Welche Version stimmt für den Winterbrief?" / *TR:* "İmdat! Kor yerine 'kör', kuş yerine 'küs' yazmışım! Kış mektubu için hangi düzeltme doğru?"
* **Choices:** kar, kor, kuş **(correct)** / kär, kör, küş / kar, kör, kuş
* **Why options:**
* **(a) Correct:** *DE:* Im Türkischen machen Punkte und Häkchen ein ganz anderes Wort: 'kor' ist Glut und 'kuş' ist Vogel; 'kar' (Schnee) braucht nichts! / *TR:* Türkçede noktalar ve çengeller bambaşka bir kelime yapar: 'kor' ateştir, 'kuş' hayvandır; 'kar' ise zaten doğrudur!
* **(b) Misconception:** *DE:* Auf jeden Buchstaben im Türkischen gehören zur Sicherheit Punkte. / *TR:* Türkçede garanti olsun diye her harfin üstüne nokta konur.
* **(c) Misconception:** *DE:* Punkte sind nur Verzierung, man versteht es auch ohne. / *TR:* Noktalar sadece süstür, olmasa da aynı şey anlaşılır.


* **KI-tty's reactions:**
* *Right:* *DE:* "Puh, kein Blinder im Ofen und kein schmollender Ast! Ein kleiner Haken unter dem s macht aus 'küs' einen Vogel!" / *TR:* "Oh be, sobada kimse yanmıyor, daldaki de küsmemiş! Küçük bir çengel ve noktalar mektubu kurtardı!"
* *Gentle:* *DE:* "Hmm, hör beide Paare noch einmal an: {tr:kor, kör} und {tr:kuş, küs}. Welches sitzt auf dem Ast und singt?" / *TR:* "Hmm, çiftleri tekrar dinle: kor / kör ve kuş / küs. Dalda ötüp şarkı söyleyen hangisi?"


* **Is KI-tty wrong here?** Yes (over-dotted `kor` and mixed up `ü/u` and `s/ş`).
* **Life bridge:** Draw a funny two-panel cartoon for Babaanne showing a *küs kuş* ("a sulking bird") and send or show it to her!

#### Scenario 15 — L5/L6 Bilingual Politeness Detective: One Person Treated Like Many!

* **Level:** Climb (*Hügel*) | **Purpose:** *Werkzeug* | **Strategy:** *Muster suchen* (MU)
* **Way of learning:** `screen`
* **Learning objective:** Discover the shared cross-linguistic metaphor of politeness: both Turkish (`siz` / `-iniz`) and German (`Sie`) address one respected person using a plural form, though in different ways.
* **Everyday situation:** At the bakery, the neighbour greets one woman: *"Guten Morgen, brauchen **Sie** noch etwas?"* In Istanbul, a shopkeeper greets Babaanne alone: *"Hoş geldin**iz**, **siz** ne alırsınız?"* KI-tty looks behind Babaanne for invisible people!
* **What she does:** Compares familiar singular (`du brauchst` / `sen hoş geldin`), true plural (`ihr` or `sie brauchen` / `siz hoş geldiniz`), and polite singular side by side.
* **KI-tty's question:** *DE:* "Babaanne ist ganz allein im Laden. Warum sagt der Verkäufer 'siz' (ihr), und warum sagt man auf Deutsch 'Sie' mit grossem S?" / *TR:* "Babaanne dükkânda tek başına. Satıcı neden çoğul gibi 'siz' diyor, Almancada da neden büyük S ile 'Sie' deniyor?"
* **Choices:** Der Verkäufer sieht doppelt / Beide Sprachen machen eine einzelne Person aus Höflichkeit sprachlich 'grösser' (Mehrzahl-Form) **(correct)** / Höfliche Wörter sind immer länger, weil Erwachsene langsam reden
* **Why options:**
* **(a) Correct:** *DE:* Türkisch nimmt die 'ihr'-Form ('siz'), Deutsch die 'sie alle'-Form ('Sie' grossgeschrieben), um Respekt zu zeigen. / *TR:* Saygı göstermek için Türkçe 'siz' (çoğul 2. kişi), Almanca ise büyük harfli 'Sie' (çoğul 3. kişi) kalıbını kullanır.
* **(b) Misconception:** *DE:* 'Sie' mit grossem S heisst immer eine Frau ('sie'). / *TR:* Büyük S ile yazılan 'Sie' sadece kadınlar için kullanılır.
* **(c) Misconception:** *DE:* Nur Deutsch hat eine Höflichkeitsform. / *TR:* Sadece Almancada nezaket kalıbı vardır.


* **KI-tty's reactions:**
* *Right:* *DE:* "Darum hat Deutsch drei verschiedene 'sie': sie (ein Mädchen), sie (viele Leute) und Sie (höflich, auch an einen Mann)! Kein Wunder, dass ich verwirrt war!" / *TR:* "Demek bu yüzden Almancada bir erkeğe bile büyük harfle 'Sie' deniyor! İki dil de saygı duyduğu kişiyi çoğul gibi büyütüyor!"
* *Gentle:* *DE:* "Hmm, sagst du zu einem Herrn an der Kasse auch 'Brauchen Sie eine Tüte?' Ist dieser Herr eine Frau, oder ist es das höfliche Sie?" / *TR:* "Hmm, kasadaki bir amcaya da Almanca 'Brauchen Sie...?' deniyor mu? O zaman bu 'Sie' kadın demek mi, yoksa nezaket mi?"


* **Is KI-tty wrong here?** Yes (searches behind Babaanne for extra shoppers and confuses feminine *sie* with polite *Sie*).
* **Life bridge:** Notice who in your Turkish family gets *sen* vs. *siz* (or special titles like *Teyze / Amca*), and compare with who gets *du* vs. *Sie* in Switzerland!

#### Scenario 16 — Cross-Subject Summit (Math + Language): Crack Any Secret in 5 Questions!

* **Level:** Summit (*Gipfel*) | **Purpose:** *Werkzeug* & *Training* | **Strategy:** *Zerlegen* (ZE) & *Ganz gross, ganz klein* (EX)
* **Way of learning:** `together` / `voice` (play 1–32 mystery number or a 16-word bilingual card grid aloud with Papa/Mama in at most 5 Yes/No questions; **report-back:** test your question strategy against KI-tty's sneaky "worst-case" chooser on screen; **silent twin:** on-screen 16-animal / 32-number sieve).
* **Learning objective:** Discover binary search: halving the remaining possibilities with each Yes/No question guarantees finding 1 item among 32 in 5 questions, even against the unluckiest case.
* **Everyday situation:** KI-tty hides a treasure under one of 32 numbered stones (`1` to `32`). You only get **5 Yes/No questions**! Deniz asks *"Ist es die 7?"* first; KI-tty says *"Nein!"* and grins because 31 stones are still left.
* **What she does:** Picks questions from a builder (`Ist sie grösser als 16?`, `Ist sie gerade?`, `Ist es die 7?`) while watching how many stones get greyed out whether KI-tty answers *Ja* or *Nein*.
* **KI-tty's question:** *DE:* "32 Steine, nur 5 Ja/Nein-Fragen! Welche erste Frage garantiert dir, dass du den Schatz immer findest, auch ohne Glück?" / *TR:* "32 taş ve sadece 5 Evet/Hayır sorusu! Hiç şansa bırakmadan hazineyi her seferinde bulmanı hangi ilk soru garantiler?"
* **Choices:** 'Ist es meine Glückszahl 7?' / 'Ist die Zahl grösser als 16?' (oder 'Ist sie gerade?') **(correct)** / 'Liegt sie zwischen 1 und 5?'
* **Why options:**
* **(a) Correct:** *DE:* Halbieren wirft garantiert 16 Steine raus, egal ob Ja oder Nein! 32 -> 16 -> 8 -> 4 -> 2 -> 1 in genau 5 Fragen! / *TR:* Yarıya bölmek, cevap Evet de olsa Hayır da olsa kesinlikle 16 taşı eler! 32 -> 16 -> 8 -> 4 -> 2 -> 1: tam 5 soruda biter!
* **(b) Misconception:** *DE:* 'Ist es die 7?' ist besser, weil ich sofort fertig bin, wenn es klappt. / *TR:* '7 mi?' demek daha iyidir, çünkü tutarsa tek soruda biter.
* **(c) Misconception:** *DE:* Bei 32 Steinen braucht man ohne Glück mindestens 16 Fragen. / *TR:* 32 taşta şansın yaver gitmezse en az 16 soru gerekir.


* **KI-tty's reactions:**
* *Right:* *DE:* "32, 16, 8, 4, 2, 1! Fünfmal halbieren schlägt jedes Versteck! Und mit 10 Fragen würdest du sogar eine Zahl unter über 1000 Steinen finden!" / *TR:* "32, 16, 8, 4, 2, 1! Beş kez yarıya bölmek her saklanma yerini yakalar! Üstelik 10 soruyla 1000 taşın içinden bile kesin bulursun!"
* *Gentle:* *DE:* "Hmm, was passiert im Pech-Fall nach 'Liegt sie zwischen 1 und 5?', wenn KI-tty 'Nein' sagt? Dann bleiben 27 Steine für nur noch 4 Fragen!" / *TR:* "Hmm, '1 ile 5 arasında mı?' dediğinde KI-tty 'Hayır' derse ne olur? Kalan 4 soru için hâlâ 27 taş kalır!"


* **Is KI-tty wrong here?** No.
* **Life bridge:** Challenge Papa at dinner: tell him to think of **any number from 1 to 100**, and bet him you can find it in **at most 7 Yes/No questions**!

---

## 9. Your Top 10 Changes, Ranked

1. **Freeze new proposal files and build one Vertical Slice now:** Stop adding Markdown modules; merge accepted decisions into `SPEC.md`, archive the 15 proposal files so coding agents do not suffer context collapse, and build **one** multi-level thread (`Weg` to `Gipfel` across 3 channels) to test with your daughter this week.
2. **Add a deterministic zero-token linter (`tools/lint_content.py`) before any LLM review:** Automate checks for `ß`, missing Turkish characters, em/en dashes, banned ability-praise words (`schlau`, `zeki`), bubble length, and schema validity so session-model agents focus purely on logic and code.
3. **Cap metacognitive prompts to one per problem:** Never stack energy check + *Boxenfunk* + tool picker + confidence rating + hill rating on the same task, or bureaucracy will kill her flow state.
4. **Fix the 300 Hz voice pitch target in `ADR-0019`:** Lower `kitty_voice.py`'s target fundamental frequency from 300 Hz to ~220–235 Hz and keep native female Turkish (`Yelda`) close to natural pitch so Turkish vowels are not distorted into chipmunk speech.
5. **Compress 70% of the original `Part 5` math stories into skippable Warm-ups:** Do not make a child for whom $3+5$ is trivial click through 15 stories on $2+3=3+2$; start her at *Hügel* (`Climb`) and upgrade all "Why" distractors from silly jokes to tempting misconceptions.
6. **Replace the `3, 3, 8, 8 -> 24` Summit and cut home bread mould (`S4.5`):** `3, 3, 8, 8` requires fraction division ($8 \div (3 - 8/3)$) that breaks your no-fraction-notation rule, and incubating warm damp bread in bags at home is an avoidable health risk (keep `S4.5` screen-only).
7. **Disable the inactivity hint-lantern clock during away-from-screen tasks:** An invisible 2-minute idle timer on the laptop will misfire every time she steps away to fold paper, hop hallway tiles, or count real Franken coins.
8. **Visually badge "KI-tty's Claim" vs. standard UI instructions:** Give KI-tty a clear "detective bet / lightbulb" frame whenever she makes a 50/50 true-or-false claim so your daughter loves proving her wrong without distrusting normal directions.
9. **Add Data/Chance, Algorithmic Debugging, and Unit-Price Proportions (Scenarios 1–4, 8, 16):** These fill the biggest conceptual gaps in your curriculum with genuinely high-ceiling reasoning that needs zero advanced school notation.
10. **Standardize characters, fix the `NMG.5.2` & Turkish `[CHECK]` items, and purge stray cousins:** Lock in **Lina and Deniz** (plus Mama, Papa, Dede, Babaanne), fix `science-and-thinking.md`'s magnetism code to `NMG.5.2`, and apply the Turkish phrasing fixes (`dizi` vs `sıra`, `iş kelimesi`, `Kendi hikâyeni kur`) before generating audio.

For a concise walkthrough on structuring your repository rules and task loops as you refine `/ki-tty-build`, check out this [practical guide to Spec-Driven Development with Claude Code](https://www.youtube.com/watch?v=yH-qzlkzPbs). It directly illustrates how to keep spec files lean, prevent intent drift across multi-agent sessions, and balance rapid prototyping with strict acceptance gates.