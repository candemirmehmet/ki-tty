# KI-tty: Curriculum catalogue

| | |
|---|---|
| **Status** | Authoritative index, 2026-12-04. Owner decisions of 2026-12-04 applied |
| **Replaces for lookup** | the archived proposals in [archive/proposals/](archive/proposals/) |
| **Spec** | [SPEC.md](SPEC.md) v0.5, section 9 (curriculum) and section 10 (version 1) |

This file says which modules exist, what each is about, and where its tasks are. It does not hold
task text: every reference points to the archived file that does. Where an archived file disagrees
with this catalogue or with SPEC.md (names, family, levels, merges, safety), this catalogue and
SPEC.md win. The three version 1 threads are written out in detail in
[content/v1-threads.md](content/v1-threads.md).

## 1. Global rules

- **Levels:** Weg / yol, Hügel / tepe, Berg / dağ, Gipfel / zirve. The sources say Warm-up, Climb,
  Steep, Summit (W, C, S, Su); read them as these four, in that order. Gipfel is optional, offered
  after a Berg, at most one per session (SPEC section 4).
- **Names and family:** Mama, Papa, Dede, Babaanne; friends **Lina and Deniz** everywhere; real
  friends' names may appear. No cousins, siblings, aunts, Grosi or Oma (owner decision 2026-12-04); the owner may add names later.
  The real cat at home is only observed, never tested (SPEC section 9).
- **Missions:** real pocket money may be used; no calculator; anything beyond round-tipped
  children's scissors is an adult step.
- **Safety:** SPEC section 12 holds the house rules (in SPEC v0.5 safety is section 12; section 9
  carries the family rules). S4.5 bread mould is screen-only; S5.4 compass uses a straightened
  paperclip.
- **One strategy toolbox:** [content/strategy-toolbox.md](content/strategy-toolbox.md), 13 tools
  (ZE, SW, ZI, AU, VE, LI, MU, KS, RP, RW, WB, GL, EX). The 12 strategy names in
  real-world-missions.md are dropped (mapping in section 7).
- **Agreed fixes from the review:** every "why" distractor at Hügel and above must be tempting; the
  original math-modules.md stories are a Weg pool, keep 1 or 2 per module as skippable recall.
- **Purpose labels** (purpose-and-motivation.md section 2): Werkzeug (tool), Training, Staunen
  (wonder); the first is the main one.

## 2. How to read the tables

| Key | File (all in archive/proposals/ unless noted) | Task id form |
|---|---|---|
| cm | challenge-math.md | M1-W, M1-C1, M1-S, M1-Su; W1 to W10 = "KI-tty is wrong" |
| mm | math-modules.md | story numbers 11 to 15 (M1), 2.1 to 8.7 |
| cs | challenge-science.md | S1.W, S1.C1, S1.S, S1.Su; K1 to K10 = "KI-tty is wrong" |
| st | science-and-thinking.md | 1.1 to 8.4 (base scenarios) |
| cl | challenge-language.md | L1.1 (Weg) to L1.5 (Gipfel); D1 to D10 = "KI-tty is wrong" |
| lm | language-modules.md | Part A: A1.1 to A6.6; Part B: B1 to B10 (original Module 1 text) |
| tb | [content/strategy-toolbox.md](content/strategy-toolbox.md) (live, not archived) | ZE-W, ZE-H1, ZE-B1, ZE-G (W, H, B, G = the four levels) |
| G | [reviews/2026-12-04-gemini-review.md](reviews/2026-12-04-gemini-review.md) section 8 | scenarios G1 to G16 |
| MV- | modality-movement.md | MV-W, MV-C, MV-S, MV-U (Weg to Gipfel) |
| H- | modality-hands.md | H-W, H-C, H-S, H-SU |
| V- | modality-voice.md (its ids carry no prefix there) | V-W, V-C, V-ST, V-SU |
| MI | real-world-missions.md | MI01 to MI15 |

"wrong:" marks an unlevelled "KI-tty is wrong" story. "to write" means no source task exists yet.
Status: **v1** (in content/v1-threads.md), later, or merged.

## 3. Math

| ID | Title DE / TR | Big idea | Purpose | Weg | Hügel | Berg | Gipfel | Channels, extras | Status |
|---|---|---|---|---|---|---|---|---|---|
| **M1** | Spielt die Reihenfolge eine Rolle? / Sıra önemli mi? | Some things can be swapped, some cannot; brackets say what comes first | Werkzeug, Training | lm B1-B10 (original Module 1), mm 11-15, cm M1-W | cm M1-C1, cm M1-C2 | cm M1-S | cm M1-Su (replace, see fixes) | V-C1 | **v1** (confirmed) |
| **M2** | Zehnerbündel / Onluk demetler [CHECK] | Ten ones make a bundle; where a digit stands says what it counts | Werkzeug | mm 2.1-2.7, cm M2-W | cm M2-C1, cm M2-C2, tb WB-H | cm M2-S | cm M2-Su, tb RP-G | H-W2 | later |
| **M3** | Dazutun und Wegnehmen / Toplama ve çıkarma | Adding and taking away undo each other; differences, making ten | Werkzeug | mm 3.1-3.8, cm M3-W, tb WB-W, tb GL-W | cm M3-C1, cm M3-C2, tb GL-H | cm M3-S | cm M3-Su | MV-S1, MV-U1, V-C2; wrong: cm W8 | later |
| **M4** | Verdoppeln und Halbieren / İki katı ve yarısı | Double and half undo each other; odd and even | Werkzeug | mm 4.1-4.7, cm M4-W | cm M4-C1, cm M4-C2 | cm M4-S | cm M4-Su, tb VE-G | MV-W1, V-W4, V-SU2; MI03 opener | later |
| **M5** | Gleiche Gruppen / Eşit gruplar | Times counts equal groups; arrays, factors, primes without the word | Werkzeug | mm 5.1-5.8, cm M5-W, tb ZE-W, tb SW-W | cm M5-C1, cm M5-C2, tb ZE-H1 | cm M5-S, tb ZE-B1, tb KS-B | cm M5-Su | MV-C2, MV-U2, H-C1, H-S3, V-W1 | later |
| **M6** | Gerecht teilen / Adil paylaşım | Fair shares, leftovers and ratios (for every 2, 3) | Werkzeug, Staunen | mm 6.1-6.7, cm M6-W, tb KS-W | cm M6-C1, cm M6-C2, tb VE-H | cm M6-S | cm M6-Su, tb ZI-G | MV-S2, V-ST4 | later |
| **M7** | Teile eines Ganzen / Bütünün parçaları | A part only counts if the parts are equal; parts of parts | Werkzeug | mm 7.1-7.7, cm M7-W, tb EX-W | cm M7-C1, cm M7-C2 | cm M7-S, tb WB-B | cm M7-Su | H-C2, V-ST1; wrong: cm W1 | later |
| **M8** | Franken und Rappen / Frank ve Rappen | Coins are bundles you can hold; many ways to pay one amount | Werkzeug | mm 8.1-8.7, cm M8-W | cm M8-C1, cm M8-C2, G4 (unit prices) | cm M8-S, tb LI-B | cm M8-Su | H-W1, H-C3, H-S2; MI02 finale, MI15 | later |
| **M9** | Rätselkisten und Waagen / Gizemli kutular ve teraziler [CHECK] | Equals means balances; unknowns in boxes, working backwards | Training, Werkzeug | cm M9-W, tb RP-W, tb RW-W | cm M9-C1, cm M9-C2, tb ZI-H, tb RP-H | cm M9-S1, cm M9-S2 | cm M9-Su, G10 | wrong: cm W5 | later |
| **M10** | Unter null / Sıfırın altı | Numbers below zero: thermometer, lift, cold nights | Werkzeug | cm M10-W | cm M10-C1, cm M10-C2 | cm M10-S1, cm M10-S2 | cm M10-Su, G7 | MV-C1; MI09, MI13 | later |
| **M11** | Wie viele Möglichkeiten? / Kaç farklı yol var? [CHECK] | Count every possibility, none missing and none twice | Werkzeug, Training | cm M11-W, tb LI-W | cm M11-C1, cm M11-C2, tb LI-H | cm M11-S1, cm M11-S2 | cm M11-Su, tb LI-G | MI14 finale | later |
| **M12** | Logikdetektiv (old) | Merged |  |  |  |  |  |  | merged into **T3** |
| **M13** | Wachsende Muster (old) | Merged |  |  |  |  |  |  | merged into **T1** |
| **M14** | Augenmass / Göz kararı | Guess roughly first, then check: can this answer be right? Orders of magnitude (from X7) | Werkzeug | cm M14-W, cs X7.W, tb AU-W, tb VE-W | cm M14-C1, cm M14-C2, cs X7.C1, cs X7.C2, tb AU-H | cm M14-S1, cm M14-S2, cs X7.S, tb AU-B | cm M14-Su, cs X7.Su, tb AU-G |  | later (absorbs X7) |
| **M15** | Zeit und Masse / Zaman ve ölçüler | Clock time, durations, timetables, measures; halb drei is 2:30, üç buçuk is 3:30 | Werkzeug | cm M15-W | cm M15-C1, cm M15-C2, tb RW-H | cm M15-S1, cm M15-S2, G5 (time zones) | cm M15-Su, tb SW-G | MV-W4, MV-C4, MV-C5, MV-S3, V-C7; wrong: cm W2, cm W9; MI06 finale, MI01 | later |
| **M16** | Formen und Raum / Şekiller ve mekân [CHECK] | Shapes, nets, symmetry, folding, space | Werkzeug, Staunen | cm M16-W | cm M16-C1, cm M16-C2 | cm M16-S1, cm M16-S2, G6, tb EX-B | cm M16-Su, tb GL-G | MV-C3, MV-S4, H-C4, H-S1, H-SU1; wrong: cm W4, cm W6, cm W10; MI05 opener | later |

Notes:

- The mm pool (56 stories) and lm B1 to B10 are Weg material for this child: keep 1 or 2 per module as skippable recall; the cm ladders are the real modules.
- M1 is v1. Its Gipfel needs a new showcase task: cm M1-Su (3, 3, 8, 8) needs fractions (see fixes).
- G4 unit prices sits in M8 at Hügel; the owner allowed M8 or M14, so it can move to M14 without other changes.
- The halb drei / üç buçuk trap appears four times (cm M15-W, cm M15-C1, MV-C5, V-C7): use one per level, not four of the same.
- Overlaps to settle when building: cm M14-S2 and cs X7.Su (both heartbeats); tb KS-B and cm M5-C2 (snapping a chocolate bar); tb GL-W and cm W8 (age gap); V-SU2 and cm M4-C2 (odd plus odd); tb EX-B and cm W4 (fixed fence); cm M3-Su and cs T1.C2 (magic square).
- Ahead-of-school topics (negative numbers, primes, other bases, decimals, cube numbers) stay at Berg and Gipfel.

## 4. Thinking and data

| ID | Title DE / TR | Big idea | Purpose | Weg | Hügel | Berg | Gipfel | Channels, extras | Status |
|---|---|---|---|---|---|---|---|---|---|
| **T1** | Muster-Detektiv / Örüntü dedektifi | Find the rule, test it; five examples are not a proof (absorbs M13 growing patterns) | Training, Staunen | st 7.1-7.6, cs T1.W, cm M13-W, tb MU-W | cs T1.C1, cs T1.C2, cm M13-C1, cm M13-C2 | cs T1.S, cm M13-S1, cm M13-S2 | cs T1.Su, cm M13-Su, tb MU-G, tb KS-G, tb RW-G | H-SU4; wrong: cm W3 (after M13-C2) | later |
| **T2** | Wie hängt das zusammen? / Bu nasıl bağlantılı? [CHECK] | Analogies, chains of cause and effect; together is not because | Training, Werkzeug | st 8.1-8.4, cs T2.W | cs T2.C1, cs T2.C2 | cs T2.S | cs T2.Su | wrong: cs K4; movement pattern P11 (no scenario) | later |
| **T3** | Logik-Detektiv / Mantık dedektifi [CHECK] | From true clues to certain answers: if-then, truth-tellers and liars, ruling out, "can't tell" | Training | cm M12-W, cs X6.W, tb ZI-W | cm M12-C1, cm M12-C2, cs X6.C1, cs X6.C2 | cm M12-S1, cm M12-S2, cs X6.S, G9 (duplicate of M12-S2) | cm M12-Su, cs X6.Su |  | later (M12 + X6) |
| **T4** | Algorithmen / Algoritmalar | Exact step-by-step instructions, loops that stop, halving the search | Werkzeug, Training | to write | G8 (literal Znüni robot) | to write | G16 (binary search, 5 questions) | nearest existing: cm M4-S (an algorithm), movement P11 | later (new, Gemini gap) |
| **D1** | Daten und Zufall / Veri ve şans | Collect, show and read data; chance has no memory; fair and unfair games | Werkzeug, Training | to write (v1-threads.md) | G1 (unfair dice game) | G2 (five heads; merge with cm W7), G3 (mystery LEGO bag) | to write (v1-threads.md) | wrong: cm W7 (after four heads, tails is due); borrow cs X2.C2, X2.S, S4.C2, T2.C2; MI07, MI13 | **v1** (confirmed) |

Notes:

- T3 = cm M12 + cs X6. G9 (three swapped Znüni boxes) repeats cm M12-S2 (three wrong labels): build one.
- T1 absorbs cm M13. cm W3 (the circle that breaks the doubling pattern) comes after cm M13-C2. cs T1.Su (number machine) and cm M13-S2 (secret rule machine) overlap.
- D1 is new from Gemini's gaps. Its Weg and Gipfel are written in content/v1-threads.md. G2 and cm W7 are the same gambler's fallacy idea: one task. Data tasks in other modules (cs X2.C2, X2.S, S4.C2, T2.C2) stay where they are and may be borrowed.
- T4 is new from Gemini's gaps and has no Weg or Berg task yet.

## 5. Science

| ID | Title DE / TR | Big idea | Purpose | Weg | Hügel | Berg | Gipfel | Channels, extras | Status |
|---|---|---|---|---|---|---|---|---|---|
| **S1** | Wasser, Eis und Dampf / Su, buz ve buhar | Water changes form; warmth moves from warmer to colder | Werkzeug, Staunen | st 1.1-1.6, cs S1.W | cs S1.C1, cs S1.C2, tb EX-H | cs S1.S, tb VE-B, tb GL-B | cs S1.Su | V-W3, V-W6, V-C5, V-SU3; wrong: cs K5, cs K9 | later |
| **S2** | Schwimmt es oder sinkt es? / Yüzer mi, batar mı? | Floating depends on material and shape, not on weight alone | Werkzeug, Staunen | st 2.1-2.6, cs S2.W | cs S2.C1, cs S2.C2 | cs S2.S | cs S2.Su | H-W5, V-ST3; wrong: cs K10 | later |
| **S3** | Licht und Schatten / Işık ve gölge | Light goes straight; shadows follow the sun's height | Werkzeug | st 3.1-3.5, cs S3.W | cs S3.C1, cs S3.C2 | cs S3.S, G12 (shadow scaling) | cs S3.Su | MV-C9, H-C8, V-C8 | later |
| **S4** | Was brauchen Pflanzen? / Bitkilerin nelere ihtiyacı var? | What plants need to sprout and to grow, tested fairly | Werkzeug | st 4.1-4.5 (4.5 screen-only), cs S4.W | cs S4.C1, cs S4.C2 | cs S4.S | cs S4.Su | MV-S6, MV-S7, H-C9, V-ST6; wrong: cs K3; MI07 | later |
| **S5** | Magnete / Mıknatıslar | Magnets push and pull, through things; the Earth is a magnet | Werkzeug, Staunen | st 5.1-5.5 (5.4 paperclip), cs S5.W | cs S5.C1, cs S5.C2 | cs S5.S | cs S5.Su |  | later |
| **S6** | Mein Körper, KI-ttys Körper / Benim vücudum, KI-tty'nin vücudu | The body as a team: heart, lungs, senses | Werkzeug | st 6.1-6.5, cs S6.W | cs S6.C1, cs S6.C2 | cs S6.S | cs S6.Su | MV-W2, MV-W5 | later |
| **X1** | Fair-Test-Detektivin / Adil deney dedektifi [CHECK] | Change one thing, keep the rest the same, repeat | Werkzeug, Training | cs X1.W | cs X1.C1, cs X1.C2, G11 (mittens in the sun) | cs X1.S | cs X1.Su, tb ZE-G | H-S6; MI07, MI11 | later |
| **X2** | Messkoffer / Ölçüm çantası [CHECK] | Measure carefully, keep tables, draw honest charts | Werkzeug | cs X2.W | cs X2.C1, cs X2.C2 | cs X2.S | cs X2.Su, tb WB-G | feeds D1 | later (renamed from Werkzeugkiste) |
| **X3** | Erde und Himmel über der Schweiz / İsviçre'den yer ve gök [CHECK] | Day, year, moon and seasons seen from Switzerland | Werkzeug, Staunen | cs X3.W | cs X3.C1, cs X3.C2 | cs X3.S, tb MU-B | cs X3.Su | MV-U3; wrong: cs K2, cs K6; links G5 | later |
| **X4** | Maschinen und Kräfte / Makineler ve kuvvetler | Levers, pulleys, slopes, friction: what you gain and what you pay | Werkzeug | cs X4.W | cs X4.C1, cs X4.C2 | cs X4.S, tb RP-B | cs X4.Su | H-SU3; wrong: cs K1, cs K7; MI11 opener | later |
| **X5** | Tiere passen zu ihrem Zuhause / Hayvanlar yaşadıkları yere uyar [CHECK] | Bodies fit their homes; change over many generations; watch the cat, never test her | Werkzeug, Staunen | cs X5.W | cs X5.C1, cs X5.C2 | cs X5.S (fix first), tb SW-B | cs X5.Su | wrong: cs K8 | later |
| **X6** | Logik und Deduktion (old) | Merged |  |  |  |  |  |  | merged into **T3** |
| **X7** | Schätzen (old) | Merged |  |  |  |  |  |  | merged into **M14** |

Notes:

- X2 is renamed Messkoffer / Ölçüm çantası [CHECK]; the old name Werkzeugkiste clashed with the toolbelt.
- Every science scenario must work fully on screen; the home experiment is an invitation, never a gate (science-and-thinking.md section 0).
- Lehrplan 21 placements are unverified (challenge-science.md 7.2); Gemini places magnetism in NMG.5.2, not checked.

## 6. Language

| ID | Title DE / TR | Big idea | Purpose | Weg | Hügel | Berg | Gipfel | Channels, extras | Status |
|---|---|---|---|---|---|---|---|---|---|
| **L1** | Eins und viele / Bir ve çok | Turkish endings change their vowel to match (vowel harmony); German plurals have many patterns | Training, Staunen | lm A1.1-A1.6, cl L1.1 | cl L1.2, cl L1.3, cl D4, tb MU-H, G15 (politeness, later) | cl L1.4, cl D3 | cl L1.5 | H-S4, V-C4, V-SU1 | **v1** (confirmed) |
| **L2** | Wörter-Lego / Kelime Legosu | In a compound the last brick is the boss (Hundehaus, Haushund) | Werkzeug | lm A2.1-A2.6, cl L2.1 | cl L2.2, cl L2.3, cl D7, tb SW-H | cl L2.4, tb ZE-B2 | cl L2.5 | H-W4 | later |
| **L3** | Der Wort-Zug / Kelime treni | Turkish adds wagons in a fixed order; one word can be a sentence | Werkzeug | lm A3.1-A3.6, cl L3.1 | cl L3.2, cl L3.3 | cl L3.4, cl D10 | cl L3.5 | MV-C7, MV-U4, H-SU2, V-ST5 | later |
| **L4** | Wo parkiert das Tu-Wort? / İş kelimesi nereye park eder? [CHECK] | The German verb parks in place two or at the end; the Turkish verb at the end | Werkzeug, Training | lm A4.1-A4.6, cl L4.1 | cl L4.2, cl L4.3, cl D9, tb KS-H, G13 (focus word nur) | cl L4.4, tb ZI-B (keep oral) | cl L4.5 | MV-C8, V-C3 | later |
| **L5** | Hüte für Wörter / Kelimelerin şapkası | Der, die, das are the word's hat, not boy or girl | Werkzeug | lm A5.1-A5.6, cl L5.1 | cl L5.2, cl L5.3 | cl L5.4 | cl L5.5 |  | later |
| **L6** | Wörter auf Reisen / Yolculuğa çıkan kelimeler | Travelling words, false friends, sound-alikes; a clue is not a proof | Werkzeug, Staunen | lm A6.1-A6.6, cl L6.1 | cl L6.2, cl L6.3, cl D2 | cl L6.4 | cl L6.5 |  | later |
| **L7** | Kleine Wegweiser / Küçük yol işaretleri | German cases and Turkish case endings compared (wo or wohin) | Training, Werkzeug | cl L7.1 | cl L7.2, cl L7.3 | cl L7.4, cl D5 | cl L7.5 | MV-C6, MV-S5, H-C5 | later |
| **L8** | Wörter mit Geheimfach / Gizli çekmeceli kelimeler | Riddles and wordplay: words with a secret drawer | Staunen, Training | cl L8.1, cl D8 | cl L8.2, cl L8.3 | cl L8.4 | cl L8.5 |  | later |
| **L9** | Bilder in der Sprache / Dildeki resimler | Idioms and proverbs: same meaning, other pictures; word by word fails | Werkzeug | cl L9.1 | cl L9.2, cl L9.3, cl D1, cl D6 | cl L9.4 | cl L9.5 | translation puzzles stay inside L9 | later |
| **L10** | Wort-Detektivin / Kelime dedektifi | Word families, prefixes, roots and where words come from | Werkzeug | cl L10.1 | cl L10.2, cl L10.3 | cl L10.4, tb RW-B | cl L10.5 |  | later |
| **L11** | Die Geschichtenkette / Hikâye zinciri | Telling and retelling: order, because, but, shorter, a new ending | Werkzeug | cl L11.1 | cl L11.2, cl L11.3 | cl L11.4 | cl L11.5 | H-S5 | later |
| **L12** | Zwischen den Zeilen / Satır arasında | Reading between the lines: inference, feelings, clues that disagree | Werkzeug | cl L12.1 | cl L12.2, cl L12.3 | cl L12.4 | cl L12.5 | V-C6; G13 also fits here | later |
| **L13** | Reim und Trommel / Kafiye ve davul | Rhyme, syllables, rhythm and word stress in both languages | Staunen, Werkzeug | cl L13.1 | cl L13.2, cl L13.3 | cl L13.4 | cl L13.5, tb EX-G | MV-W3, V-W2, V-ST2; needs parent recordings (decision 12) | later |
| **L14** | Buchstaben mit Zubehör / Aksesuarlı harfler | Writing Turkish letters with their accessories (ç, ş, ğ, ı, ö, ü) for real readers | Werkzeug | cl L14.1 | cl L14.2, cl L14.3, G14 (duplicate of H-C7) | cl L14.4 | cl L14.5 | H-W3, H-W6, H-C6, H-C7, V-W5; weekly thread, never pushed; MI08 | later |

Notes:

- challenge-language.md renames L1 to L6 at the higher levels (L1 becomes Das Chamäleon-System, and so on); the base titles above stay the module names.
- G15 (politeness: Sie and -siniz treat one person like many) is placed in L1 because its idea is one-and-many; Gemini suggested L5 or L6. Not part of the v1 thread.
- G13 (moving "nur" changes the meaning) is placed in L4 (word position) and also fits L12.
- Written Turkish (L14) is a weekly thread, never pushed. Etymologies in cl L6.3, L6.5 and L10.5 need a dictionary check.

## 7. Missions

All missions are Werkzeug by nature: a real outcome. Each has one Hügel, one Berg and one Gipfel step in its "The hard thinking" part; the Weg step is always the linked module's own warm-up.

| ID | Title DE / TR | Real outcome | Modules | Placement | Status |
|---|---|---|---|---|---|
| **MI01** | Ab zu Dede und Babaanne / Dede ile Babaanne'ye yolculuk | Trip plan: timetable, call times, packing list, gift budget, phrase book | M15, M8, L14, X3 | finale or thread before a real trip | later |
| **MI02** | Unser Flohmarktstand / Bit pazarı tezgâhımız | A real stand: prices, change float, bilingual sign | M8, T3, L | finale of M8 | later |
| **MI03** | Sonntagszopf für sechs / Altı kişilik örgü çörek | A Zopf (or börek) for 6 and a brunch timeline; oven is an adult step | M4, M5, M15, S | opener of M4 or M5 | later |
| **MI04** | Mein Geburtstagsfest / Doğum günü partim | A party that fits a budget (with tb ZE-H2) | M8, M6, T3, L11 | thread, 3 weeks before the birthday | later |
| **MI05** | Eine Katzenecke für KI-tty / KI-tty için kedi köşesi | Scale plan and cardboard cat house; the real cat is only observed | M15, M16, X5 | opener of M16 | later |
| **MI06** | Mit dem Zug nach Luzern / Trenle Luzern'e | Day-trip plan with a change, travelled by the family | M15, T1, L | finale of M15 | later |
| **MI07** | Das Bohnen-Experiment / Fasulye deneyi | Fair test over 3 weeks: table, chart, poster | X1, X2, D1, S4 | thread | later |
| **MI08** | Ein Bilderbuch für Dede und Babaanne / Dede ve Babaanne için resimli kitap | Folded picture book in Turkish | L14, L11, M16 | thread (can be the weekly Turkish thread) | later |
| **MI09** | Unsere Wanderung / Yürüyüş planımız | Hike plan: segments, height, time, water, clothes | M15, M10, X3 | finale | later |
| **MI10** | Das Familienkochbuch / Aile yemek kitabı | Family recipes in two languages with real measures | M15, L, S1 | thread | later |
| **MI11** | Die Murmelbahn / Bilye yolu [CHECK] | Marble run that lands the marble in a cup | X4, X1, M15, L7 | opener of X4 | later |
| **MI12** | Ein Paket nach Istanbul / İstanbul'a bir paket | Real parcel with a letter and a customs list | M15, M8, L14 | finale | later |
| **MI13** | Schlitteln am Samstag? / Cumartesi kızak var mı? | Weekend advice from her own measurements | M10, D1, X2 | thread, winter | later |
| **MI14** | Ein Plan für Besuch / Misafir için bir harita | Map and directions for Dede and Babaanne's visit | M15, M16, M11, L14 | finale of M11 | later |
| **MI15** | Mein Sparplan / Birikim planım | Savings plan from real pocket money | M8, M6, T1 | thread | later |

Notes:

- MI01 depends on whether a real trip to Istanbul is planned (open decision 29). Missions run one
  weekly thread at a time (decision 28, recommended).
- Practice numbers carry a "look it up together" card (real-world-missions.md section 5). No
  calculator: estimates and checks are done by hand.
- **Strategy names:** use the toolbox codes. Mapping of the dropped mission strategies: Zerlegen = ZE;
  Zuerst schätzen = AU; Rückwärts planen = RW; Runden und zurechtrücken = AU with GL; Ganze Dinge
  zählen = VE; Tabelle oder Zeichnung = ZI; Gang runter = KS; Gleiche Einheit = WB; Zweiter Weg zur
  Kontrolle = VE plus comparing ways (toolbox section 6); Alle finden, sicher sein = LI. Engpass
  finden and Puffer einplanen have no toolbox tool: they stay as mission steps without a tool name.

## 8. Version 1

Three threads, each from Weg to Gipfel in at least three channels, written in
[content/v1-threads.md](content/v1-threads.md): **M1** (math, confirmed), **D1** (thinking or data,
recommended) and **L1** (language, recommended). D1 and L1 wait for the owner's confirmation
(SPEC section 10). Everything else in this catalogue is "later".

## 9. Placements made in this index (owner may move them)

- G4 unit prices in M8 (owner allowed M8 or M14).
- G15 politeness in L1, not L5 or L6 as Gemini suggested.
- G13 "nur" in L4 rather than L12.
- tb tasks are placed in the module whose idea they practise (for example tb AU-G in M14, tb ZI-W in
  T3, tb ZE-H2 with MI04); the toolbox itself stays organised by tool.
- Engpass finden and Puffer einplanen (mission strategies) get no toolbox tool.
- Grosi, Oma and Teyze become Babaanne, Dede, Mama or Papa, chosen per story: a scene that needs German (reading German numbers aloud) or a Swiss setting (Zopf, Wähe) uses Mama or Papa.

## 10. Fixes still to make in source tasks before they are built

- [ ] **math-modules 3.4**: "you 9, your cousin 13" marbles (cousin Elif) becomes Lina or Deniz
- [ ] **math-modules 4.2**: "you and your brother" share 14 cherries becomes a friend or Dede; drop the brother / sister / cousin picker in its note and in section 12
- [ ] **math-modules sections 4 and 5 ("Math to life" lines of M3 and M4)**: "with a sibling" becomes "with a friend"
- [ ] **math-modules story 13 and 3.x (Lena, Emre, Noa, Mia)**: friend names become Lina and Deniz
- [ ] **challenge-math M3-S, M4-C1, M6-C2, M6-S, M7-S, M11-C2, M11-S2, M12-W, M13-C1, M16-S1, W2, 5.1, 5.3**: Lena, Emre, Mia, Noa become Lina and Deniz (a third child: a real friend's name)
- [ ] **challenge-math M12-S2**: "a naughty cousin swapped the labels" becomes a friend or KI-tty
- [ ] **challenge-language L3.2**: "Cousin's birthday" becomes Lina's or Deniz's birthday
- [ ] **challenge-language L6.2 and D2**: Teyze (an aunt) becomes Babaanne
- [ ] **challenge-language L14 intro and L14.5**: the reader "a cousin in Türkiye" becomes Dede and Babaanne, or a real friend the owner names
- [ ] **challenge-language L9.3**: Deniz's Bruder / ağabeyi becomes Lina or Papa (a friend's sibling; owner may keep it)
- [ ] **challenge-science X6.S**: Emre becomes Lina or Deniz
- [ ] **modality-voice V-C6**: Lena and Elif become Lina and Deniz
- [ ] **purpose-and-motivation 2.1 (M3, M6), 2.2 (L3, L5, L11), 4.1**: cousins become friends or Dede and Babaanne
- [ ] **real-world-missions MI04, MI02, overview, section 7**: cousins at the party and a sibling at the stand become friends; close the answered questions
- [x] **strategy-toolbox ZE-W, ZI-W, LI-G, KS-G, RP-H, RW-H, WB-H, 6.2; KS-H** (done 2026-12-04): Grosi and Oma are not in the family: Babaanne or Dede. Mia and Emre in sections 0, 8.2 and 10 become Lina and Deniz. This file is live, not archived
- [ ] **modality-movement P11; science-and-thinking 5.1; challenge-science S2.Su, X4.C2; modality-hands H-S6, section 6**: "parent or sibling" becomes "parent"; "away from younger siblings" becomes "away from small children"
- [ ] **science-and-thinking 2.2, 3.1, 6.1**: silly why distractors ("happy on water", "the shadow is tired", "the heart is tired") become tempting wrong rules
- [ ] **math-modules all stories, language-modules B1 to B10, every task promoted above Weg**: check every why distractor: tempting at Hügel and above
- [ ] **modality-hands H-C1 and pattern P2**: remove the "I have drawn it" unlock gate; drop "Keine Katzenhaare zeichnen!"; drawing is offered, never forced
- [ ] **challenge-science X5.S**: separate one hare changing its coat each season (true) from a group changing over many generations; rewrite KI-tty's line
- [x] **challenge-math W3**: double counting clarified (each region clicks once). Done
- [ ] **challenge-math M1-Su**: 3, 3, 8, 8 is not a showcase Gipfel (needs fractions). Gemini's alternatives 1, 3, 4, 6 and 2, 3, 5, 12 also have only fraction solutions (6 ÷ (1 − 3/4), 12 ÷ (3 − 5/2)); use "prove 2, 2, 2, 2 cannot make 24" (cards may not be joined into 22). Write it in v1-threads.md
- [ ] **science-and-thinking 4.5**: bread mould is screen-only: remove the home card
- [ ] **science-and-thinking 5.4 and house rules**: the compass uses a straightened paperclip by default, no needle
- [ ] **challenge-science X2**: rename Werkzeugkiste to Messkoffer
- [ ] **challenge-math M12, M13; challenge-science X6, X7**: retag tasks to T3, T1, T3 and M14 when built
- [ ] **real-world-missions section 1 and each mission's "Modules and strategies"**: replace the 12 strategy names with toolbox codes (section 7)
- [ ] **strategy-toolbox ZI-B**: keep the Turkish relative clause oral and pictorial, no grammar terms (Gemini section 4)
- [ ] **Gemini scenarios 9 and 14**: scenario 9 has a garbled German line; scenario 14's reaction names only ş, not u
- [ ] **language-modules A4, A4.3, A6.2, B5, B6, B10; purpose-and-motivation answer 13**: Gemini's Turkish wording fixes (iş kelimesi, buzdağı not aysberg, dizi, kur not uydur): owner's native check

## 11. Totals

| Subject | Active modules | Merged rows | v1 |
|---|---|---|---|
| Math | 14 | 2 (M12, M13) | M1 |
| Thinking and data | 5 | | D1 (recommended) |
| Science | 11 | 2 (X6, X7) | |
| Language | 14 | | L1 (recommended) |
| **Modules** | **44** | 4 | 3 |
| Missions | 15 | | |

Indexed tasks per level (each task counted once, where it is placed above):

| Kind | Weg | Hügel | Berg | Gipfel | Total |
|---|---|---|---|---|---|
| Screen and source tasks (level columns) | 203 | 116 | 76 | 61 | 456 |
| of which old Weg pool (mm, lm B) | 66 | | | | 66 |
| Channel tasks (MV-, H-, V-) | 17 | 26 | 19 | 11 | 73 |
| Mission hard-thinking steps | | 15 | 15 | 15 | 45 |
| **All levelled tasks** | **220** | **157** | **110** | **87** | **574** |

Plus 20 unlevelled "KI-tty is wrong" stories (cm W1 to W10, cs K1 to K10) and 30 fix items, 1 done. tb ZE-H2 is listed with MI04 and not counted above.

## 12. Phase 2, Round 1 (2026-12-24)

Round 1: money and the hundred board. The ids are the Phase 2 backlog ids of the design spec (section 7.1), not the module ids of section 3. Titles and child text are drafts until the owner approves them; the Turkish waits for a native reader. X01 adds no step: it is a practice band inside `neighbours`.

| ID | Title DE / TR | Folder | Door | Kit part | What she discovers | Source |
|---|---|---|---|---|---|---|
| B01 | Franken und Rappen / Lira ve kuruş | `money-point` | `zeit-geld` | Money | 100 Rappen make a Franken, so the two digits after the point are Rappen. Claim: 7.50 against 7.05 (steep) | design spec 7.1 row B01 |
| B02 | Rückgeld am Kiosk / Büfede para üstü | `change` | `zeit-geld` | Money, NumberLine | Count up to the next round amount, then to the note; the same as subtracting. Claim: 50 - 37 = 27 | design spec 7.1 row B02 |
| P01 | Einmaleins-Strassen / Yüzlük tabloda çarpım yolları | `times-board` | `mal` | HundredBoard | Each row draws its own picture. Every number in the 4 row is in the 2 row, not the other way round | design spec 7.1 row P01 |
| X01 | Die Zahlenstrasse: die Geldstrasse / Sayı Sokağı: para sokağı | `neighbours` (practice band) | `zahlen` | Money | Change one note into ten across a zero. A "Nur im Kopf" band where the houses fade (a practice band; neighbours stays at 9 steps) | design spec 7.1 row X01 |
| U01 | Weitermachen, wo du warst / Kaldığın yerden devam | shell and kit | Home screen | none (stores the story and its step index) | One tap back to the story and step. Only a step index is stored on the device | design spec 7.1 row U01 |

## 13. Phase 2, Round 2 (2026-12-25)

Round 2: weigh and the first patterns. The ids are the Phase 2 backlog ids of the design spec (section 7.5). Titles and child text are drafts until the owner approves them; the Turkish waits for a native reader. X02 adds no step: the riddle is a practice round inside `balance`, which stays at 7 steps. B04 opens the new Messen door.

| ID | Title DE / TR | Folder | Door, order | Kit part | What she discovers | Curriculum | Source |
|---|---|---|---|---|---|---|---|
| B04 | Ein Kilo auf Omas Küchenwaage / Babaannenin mutfak terazisi (DRAFT) | `kitchen-scale` | `messen` (new), 10 | BalanceScale | Big is not always heavy; 1000 g make 1 kg, from different weights; 750 g with the fewest weights | Lehrplan 21 MA.3.A.1, MA.3.A.2; MEB M.3.3.6.1, M.3.3.6.3 (M.3.3.6.2 not verified) | design spec 7.5 row B04 |
| P02 | Omas Perlenarmband / Babaannenin boncuk bilekliği (DRAFT) | `bead-chain` | `muster`, 62 | Grid, later PatternBoard | The repeating core: bead 20 with a core of 3 looks like bead 2, found without counting. Claim: bead 20 is blue because 20 is even | Lehrplan 21 MA.1.B.1 a, MA.1.B.2 a; MEB not verified | design spec 7.5 row P02 |
| P03 | Der Zahlenzug im Tunnel / Tüneldeki sayı treni (DRAFT) | `number-train` | `muster`, 64 | Grid gap spots, later PatternBoard | The same jump between neighbours; wagon 20 is wagon 1 plus 19 jumps. Claim: wagon 20 is 20 times the jump | Lehrplan 21 MA.1.B.1 b, MA.1.B.2 a; MEB not verified | design spec 7.5 row P03 |
| X02 | Was ist in der Schachtel? / Kutuda ne var? (three boxes, a riddle for KI-tty) | `balance` (practice round) | `geheimzahlen`, 90 | BalanceScale | She picks the hidden number; steep 3? + 2 = 14; she sets a riddle for KI-tty, who sometimes solves it wrongly | Lehrplan 21 MA.1.A.4; MEB not verified | design spec 7.5 row X02 |
| U02 | Meine Pfotenspuren / Pati izlerim (DRAFT) | shell and kit | story tiles | seen helper, PawMark | A quiet paw print on the tiles she opened: nothing to count, no colour for "done". Stored key `ki-tty.seen.<id>` = "1"; only opened is stored | none | design spec 7.5 row U02 |
