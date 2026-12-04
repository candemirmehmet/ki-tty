# KI-tty: Master Specification (v1.0)

* **Status:** Active Source of Truth (supersedes `SPEC.md` v0.3 and all `docs/proposals/*.md` drafts)
* **Date:** 2026-12-04
* **Target User:** 8-year-old girl in Switzerland (Lehrplan 21), far ahead in reasoning, bilingual in Swiss Standard German (school) and Turkish (family).

---

## 1. Purpose & Core Principles

KI-tty is an offline, zero-pressure bilingual learning web app guided by **KI-tty** the cat. Its goal is to teach deep thinking—patterns, strategies, real-world connections, and *why* things work—rather than rote drills.

1. **Discover first, name later.** She manipulates, compares, or tests first; formal terms arrive only afterwards.
2. **Steeper means deeper, never bigger.** Challenge comes from multi-step reasoning, working backwards, parity/invariants, fair-test design, counterexamples, and generalising—never larger numbers or longer writing.
3. **Purpose first.** Every module opens with a genuine problem and is honestly labelled **Werkzeug / alet** (useful tool), **Training / antrenman** (trains a thinking move), or **Staunen / merak** (wonder).
4. **The approach is the point.** A compact **Werkzeuggürtel / alet kemeri** (Strategy Toolbelt) runs across all subjects so she sees the same thinking move crack math, language, science, and everyday problems.
5. **KI-tty is a peer, not a teacher.** At *Hügel* and above, when KI-tty puts on her **"Ideen-Hut" (Claim Badge)**, she is right ~50% of the time and subtly wrong ~50% of the time. Normal UI instructions never contain tricks.
6. **Many ways in, zero labels.** Every big idea is met across at least 3 channels (including $\ge 1$ away-from-screen and $\ge 1$ generative/productive task) before its *Gipfel*. She is never labelled a "visual" or "movement" learner.
7. **Zero pressure, zero scores.** No timers, points, stars, streaks, percentages, or completion tallies anywhere. Praise targets strategy and persistence, never ability/intelligence.
8. **Strict Metacognitive Cap (Anti-Bureaucracy Rule).** At most **one** meta-prompt per task (either a skippable *Plan* tool pick before a *Berg*, OR a *Compare ways* step after—never both) and **one** 5-second reflection at session end.

---

## 2. Characters & World Rules (Canonical)

* **Mascot:** **KI-tty** (layered SVG animated with Motion). Speaks like a warm, witty older cousin on *Berg/Gipfel* (minimal *"Schnurr!"* repetition).
* **Family Allowed in Stories:** **Mama / Anne**, **Papa / Baba**, **Dede**, **Babaanne**, plus a real household cat (observation only, never tested on). **Zero cousins or siblings** in authored stories unless explicitly added by the parent.
* **Friends Allowed in Stories:** Standardized across all modules to **Lina** and **Deniz** (plus parent-configured friend names stored locally).

---

## 3. Platform, Privacy & Audio Architecture

* **Stack:** React, Motion (`motion/react`), TypeScript, Vite, packaged as an offline-first static PWA targeting **Chrome on macOS** (trackpad + keyboard).
* **Zero Runtime AI / Zero Network:** All stories, hints, and rule-based checkers run 100% locally from pre-compiled static files. Zero network requests after load.
* **Input Accessibility:** Every drag interaction must also work via **click-to-pick-up, click-to-place** and **keyboard navigation** (`Tab`, arrows, `Space`, `Enter`). Minimum target size: `48x48 px`.
* **Undo vs. Attempt History:** Free **Undo / Reset** is always available *before* she clicks Commit/Check. Once committed, attempts remain visible on her path without shame.
* **Narration Pipeline (`ADR-0019` updated):** Pre-generated offline audio per line, plus optional parent-recorded overrides for stress/irony/tongue-twisters.
  * **Pitch Guardrail:** Target $F_0$ is **220–235 Hz** (natural child/older-sibling range—never 300 Hz, to prevent vowel formant distortion in Turkish).
  * **Skippable Speech:** Fast readers can read ahead or click past narration immediately; quiet problem cards on *Berg/Gipfel* do not force slow line-by-line audio.
* **Microphone (`Decision 10`):** Off by default (enabled in Parent Corner). **Listen-back in RAM only**: she records, compares with KI-tty, and audio is wiped from memory on screen exit. Zero saved voice files in v1. No camera.

---

## 4. Challenge Ladder & Session Engine

### 4.1 The Four Slopes
Levels describe the **terrain**, never the child.

| Internal ID | DE Name | TR Name | Target Experience | Help / Lantern Rule |
| :--- | :--- | :--- | :--- | :--- |
| `warmup` | **Weg** | **yol** | Quick recall of an earlier Climb (~90%+ first try). Always skippable via *"Ich bin schon warm" / "Ben zaten ısındım"*. | Never stuck |
| `climb` | **Hügel** | **tepe** | Cruising band (8–12 min/session). 2–3 steps, working backwards, plausible misconceptions. | Lantern glows softly after 90s **on-screen** idle |
| `steep` | **Berg** | **dağ** | 1–2 per session. Multi-step unfamiliar problem, strategy choice, finding all solutions. | Lantern glows after 180s **on-screen** idle |
| `summit` | **Gipfel** | **zirve** | Optional peak (max 1/session, 2–3/week, offered after *Berg*). Proofs of impossibility, general rules. | Requested only; **Basislager** (park for later) offered |

* **Away-From-Screen Idle Rule:** Whenever a task's active channel has `awayFromScreen: true`, the invisible inactivity clock for the hint lantern **must be paused**, and `Space` acts as *"Ich bin zurück" / "Geri geldim"* while replaying the core question.

### 4.2 Session Arc (15–25 minutes, task-counted, no visible clock)
1. **Arrive:** 1-click energy check (Full / Normal / Tired). *Tired* switches on **Calm Mode** (`prefers-reduced-motion` style, seated/silent twins, no *Berg/Gipfel*).
2. **Weg (Warm-up):** 1–2 spaced-retrieval items ("KI-tty forgot..."), skippable in one click.
3. **Hügel (Climb):** Core discovery and explanation tasks.
4. **Peak (Optional Fork):** *Berg*, or *Gipfel* if unlocked and chosen.
5. **Cool-down:** Guaranteed-success creation or *Zwillinge* (strategy transfer) card + 1 rotating reflection question. Stops after 2 "red-line" signals (rapid random guessing, repeated deep hints).

### 4.3 Adaptation & Progress Without Numbers
* **Corridor Adaptation:** Tracked **independently per subject** (never push written Turkish to *Berg* just because Math is at *Gipfel*). After 2–3 clean successes, KI-tty *proposes* a steeper slope; she *decides*. Hill steepness check (*flach / guter Hügel / Wand*) appears **at most once per session** when a level shift is considered.
* **Wanderkarte & Gipfelbuch:** Visual trail map of big ideas explored, **Basislager** for parked *Gipfel* puzzles, and her **Gipfelbuch** storing her own written/built explanations and rare *"Damals und heute"* comparisons. Zero counters or empty-slot grids.

---

## 5. Multimodal Channels & Strategy Toolbelt

### 5.1 Eight Channels
`screen`, `body`, `hands`, `voice`, `rhythm`, `story`, `together`, `outside`.
* Every `body` task ships with a `seated` twin; every `voice` task ships with a `silent` twin sharing the **exact same checkable answer** so the app never polices offline behaviour.
* Never require fake confirmation gates (e.g., no locked keypad until *"I have drawn it"* is clicked).

### 5.2 Version 1 Core Toolbelt (7 Tools; Block 2 holds remaining 4)
Introduced only after she uses a move unnamed twice:
1. `ZE` **Zerlegen / Parçala** (Saw — break into easy parts)
2. `ZI` **Zeichnen / Çiz** (Pencil — sketch bars, lines, arrows)
3. `LI` **Liste machen / Liste yap** (Compartment box — systematic list)
4. `MU` **Muster suchen / Örüntü ara** (Magnifying glass — spot what repeats/grows)
5. `KS` **Kleine Schwester / Küçük kardeş** (Matryoshka — solve a smaller case first)
6. `RW` **Rückwärts / Sondan başla** (Wool ball — unwind from the end)
7. `VE` **Kann das sein? / Bu olabilir mi?** (Spirit level — sanity-check against reality)
*(Reserved for Block 2 once v1 is proven: `SW` Bildiğinden başla, `WB` Başka gözle bak, `GL` Ne aynı kalıyor?, `EX` Uçları dene).*

---

## 6. Consolidated Curriculum & v1 Vertical Slice

### 6.1 Deduplicated Roadmap
* **Math (`M1–M14`):** `M1` Order & Operations, `M2` Place Value & Bases, `M3` Add/Subtract & Inverses, `M4` Double/Half & Parity, `M5` Arrays & Primes, `M6` Fair Sharing & Remainders, `M7` Parts of a Whole (words only), `M8` Franken, Rappen & Unit Prices, `M9` Balances & Mystery Boxes, `M10` Below Zero, `M11` How Many Ways?, `M14` Augenmass (Estimation — merges `X7`), `M15` Time & Measures (`halb drei` vs `üç buçuk`), `M16` Shapes & Projections.
* **Thinking & Data (`T1–T4`):** `T1` Muster-Detektiv (merges `M13`), `T2` Analogies & Causality, `T3` Logik & Algorithmen (merges `M12` & `X6` + literal robot debugging), `T4` Daten & Zufall (Dice sums, sampling, coin memory).
* **Science (`S1–S6`, `X1–X5`):** `S1` Water/Ice/Vapour, `S2` Float/Sink, `S3` Light/Shadows, `S4` Plants (`S4.5` bread mould **screen-only**), `S5` Magnets (`NMG.5.2`; blunt paperclip compass only), `S6` Body Systems (pulse via 15s KI-tty counting song), `X1` Fair-Test Detective, `X2` **Messkoffer** (renamed from *Werkzeugkiste*), `X3` Earth & Sky, `X4` Machines & Forces, `X5` Adaptation.
* **Language (`L1–L14`):** `L1` Vowel Harmony, `L2` Word Lego, `L3` Turkish Suffix Train, `L4` Verb Parking & Focus (*nur/sadece*), `L5` Articles & Politeness (*Sie/siz*), `L6` Travelling Words & False Friends, `L7` Cases Compared, `L8` Riddles, `L9` Idioms & Translation, `L10` Roots, `L11` Storytelling, `L12` Inference, `L13` Rhythm & Stress, `L14` Gentle Turkish Writing (weekly thread, never pushed).

### 6.2 Version 1 Vertical Slice Scope (Release Target)
Build and playtest **3 complete vertical threads (~16 tasks total)** across all 4 slopes (`Weg` to `Gipfel`) and 4 channels (`screen`, `body`, `hands`, `voice`) before authoring further modules:
1. **Math Thread:** `M1` Order, Operations & Invariants (4 slopes).
2. **Thinking/Data Thread:** `T3/T4` Swapped Znüni Boxes & Unfair Dice (4 slopes).
3. **Bilingual Thread:** `L1/L14` Chameleon Suffixes & Dot-Rescue Postcard (4 slopes).

---

## 7. Rule-Based Checkers & Parent Corner

* **Supported Checker Types:** `CHOICE`, `MULTI`, `NUM` (exact, range, or self-consistent Fermi formula), `ORDER`, `SORT`, `BUILD` (property rules: coin sum/count, balance, clock hands, pair difference), `EXPR` (arithmetic tile evaluator without requiring fraction notation), `LIST` (order-independent solution set), `PROOF` (ordered steps + distractor exclusion), `TYPED_TR` (Turkish `toLocaleLowerCase('tr')` + missing-diacritic gentle nudge), `FREE_COMPARE` (ungraded creation compared side by side with KI-tty, Lina, and Deniz).
* **Parent Corner (Behind 3-second hold gate):**
  * **Weekly Thinking Letter:** Local rule-generated narrative summarizing ideas explored, strategies chosen, *Gipfelbuch* entries, red-line moments, and one dinner-table question—**zero percentages, scores, or "push harder" sliders**.
  * **Preparation Shelf:** Upcoming home materials, printable A4 templates (with hand-drawn fallbacks), and toggles for Language, Narration Speed, Calm Mode, Movement Space, and RAM Listen-Back Mic.

---

## 8. Acceptance Criteria (v1 Gate)

- [ ] `tools/lint_content` passes with **zero** errors (`ß`, ASCII stand-ins for Turkish letters, em/en dashes, banned C5 ability-praise words, missing `say` overrides on symbols, schema violations).
- [ ] All v1 stories approved by native German/Turkish reviewers and tested with generated `220–235 Hz` audio on the target Mac.
- [ ] Offline PWA works in Chrome on macOS with Wi-Fi disabled; DevTools Network tab shows zero requests after initial load.
- [ ] Every interactive step is completable via trackpad drag, click-to-place, and keyboard alone (`>= 48 px` targets).
- [ ] Hint inactivity clock pauses automatically during `awayFromScreen: true` steps.
- [ ] Free Undo works prior to Commit; zero scores, timers, or completion counts appear anywhere in child or parent views.