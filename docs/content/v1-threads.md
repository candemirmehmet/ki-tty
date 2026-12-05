# KI-tty version 1: three threads, build-ready content

| | |
|---|---|
| **Status** | Draft for the owner and the native reviewers. Every child-facing line passes the five review gates (ADR-0015) before she sees it. Lines marked [CHECK] need a native check first |
| **Date** | 2026-12-04 |
| **Feeds** | The story data files (ADR-0011) and the coding pipeline |
| **Binding** | [SPEC.md](../SPEC.md) v0.5 sections 3 to 7 and 10, [style-guide.md](../style-guide.md), [strategy-toolbox.md](strategy-toolbox.md) |
| **Sources** | [challenge-math.md](../archive/proposals/challenge-math.md) (M1, answer formats in section 5), [challenge-language.md](../archive/proposals/challenge-language.md) (L1), [language-modules.md](../archive/proposals/language-modules.md) (A1, Part B), [modality-movement.md](../archive/proposals/modality-movement.md), [modality-hands.md](../archive/proposals/modality-hands.md), [modality-voice.md](../archive/proposals/modality-voice.md), [the Gemini review](../reviews/2026-12-04-gemini-review.md) scenarios 1 to 3 and 16, [prototype/src/text.ts](../../prototype/src/text.ts) |

**Scenarios and practice (ADR-0022):** every task in this file is a static scenario. Practice
generators sit beside them (first: `m1.swap-or-not` beside M1-W) and supply every later Weg review
and repeat with new numbers. Once a task is transcribed to `content/src/<module>.yaml`, the YAML is
its source and this file keeps a pointer.

## 0. The three threads at a glance

### 0.1 Why these three, and what the owner could pick instead

| Thread | Why it was picked (one line) | One alternative |
|---|---|---|
| **M1 Spielt die Reihenfolge eine Rolle? / Sıra önemli mi?** | The owner already chose it, the two prototype stories become its Weg, and it climbs from 2 + 3 to a real proof without any new notation. | M9 balances and mystery boxes (early algebra with a two-pan scale) |
| **D1 Daten und Zufall / Veri ve şans** | Every review called data and chance the thinnest area; dice, a coin and a sock need no school notation and give her real "I caught a grown-up" moments. | T3 algorithmic thinking: KI-tty's literal Znüni robot (Gemini scenario 8) with binary search (Gemini 16) as Gipfel |
| **L1 Eins und viele / Bir ve çok** | It puts her two languages side by side, the Turkish rule can be found with her own mouth and body, and it ends in a real Turkish card for Dede and Babaanne. | L2 Wörter-Lego (compound words: Hundehaus or Haushund, elma ağacı) |

### 0.2 Tasks per thread and level

| Thread | Weg | Hügel | Berg | Gipfel | Total |
|---|---|---|---|---|---|
| M1 | M1-W | M1-H1, M1-H2 | M1-B1, M1-B2 | M1-G | 6 |
| D1 | D1-W | D1-H1, D1-H2 | D1-B | D1-G | 5 |
| L1 | L1-W | L1-H1, L1-H2 | L1-B1, L1-B2 | L1-G | 6 |
| **All** | 3 | 6 | 5 | 3 | **17** |

### 0.3 Channels per thread

"Away" means away from the screen, with a report-back the app checks and a seated or silent twin.
"Makes" means she produces something (says, draws, builds, writes).

| Thread | Channels used | Away tasks | She makes something in |
|---|---|---|---|
| M1 | screen, hands, together, body, voice | M1-H2 (draws), M1-B1 (real cards with family), M1-B2 (walks the number street) | M1-H2 (a drawn story), M1-B1 (her own calculations), M1-G (explains aloud) |
| D1 | screen, hands, together, voice | D1-H1 (real dice), D1-B (the secret sock), D1-G (draws the dice grid) | D1-H2 (explains aloud), D1-G (designs a fair game) |
| L1 | screen, body, hands, voice | L1-H2 (leans forward or back), L1-B1 (cuts and writes cards), L1-B2 (writes a card) | L1-B1 (writes plurals), L1-B2 (a card for Dede and Babaanne), L1-G (invents an animal) |

### 0.4 Strategy tools used

Version 1 uses exactly the seven core tools decided in SPEC section 18: **ZE** Zerlegen /
Parçala, **ZI** Zeichnen / Çiz, **LI** Liste machen / Liste yap, **MU** Muster suchen / Örüntü ara,
**KS** Kleine Schwester / Küçük kardeş, **RW** Rückwärts / Sondan başla, **VE** Kann das sein? /
Bu olabilir mi?. If the owner keeps all 13 tools, no task changes.

### 0.5 KI-tty's claims at Berg and Gipfel

On hard levels she is right about half the time (SPEC principle 5). Every claim sits in the claim
frame (detective hat).

| Task | Claim | KI-tty is |
|---|---|---|
| M1-B1 | There is also a way where the 4 multiplies at the very end | right |
| M1-B2 | To rewind, undo the steps in the same order | wrong |
| M1-G | With four 3s you cannot make 24 either | wrong |
| D1-B | After 20 draws I can guess better than after 5 | right |
| D1-G | Even against odd is a fair game | right |
| L1-B1 | The first vowel decides the tail | wrong |
| L1-B2 | After a number, Turkish drops the tail | right |
| L1-G | The "with" tail has only two colours, like ler and lar | wrong |

Four right, four wrong. At Hügel, KI-tty's claims (M1-H1, D1-H1, D1-H2) are wrong, as in the
prototype's story 7.

---

## 1. Rules every task follows (engine notes)

1. **Skippable Weg.** Every Weg shows "Ich bin schon warm" / "Ben zaten ısındım". Skipping is never commented on.
2. **Spoken bubble and quiet task card are separate.** The bubble is short (about 10 words German, 8 Turkish at Weg and Hügel). The task card holds the full problem; it is not narrated automatically, and she can play it.
3. **Cat sounds are rare.** In this file "Schnurr!" / "Mır mır!" appears only at four breakthroughs: M1-G, D1-G, L1-H2, L1-G. KI-tty sounds more grown-up at Berg and Gipfel (marked "grown-up" in the mood column).
4. **Claim frame.** Every deliberate claim is shown with the detective hat and the label "KI-tty behauptet" / "KI-tty iddia ediyor" [CHECK]. Instructions are never wrong on purpose.
5. **Why options.** Every distractor at Hügel and above is a tempting misconception. The app shuffles the options; the correct mark is never shown.
6. **Undo** is free until she presses "Prüfen" / "Kontrol et". Committed attempts stay visible as steps on her path.
7. **Hints only when she asks**, in order: strategy, picture, first step. Never the answer. **No idle clock** while an away task is active: the hint lantern stays dark until she presses "Ich bin zurück" / "Döndüm".
8. **At most one meta moment per task** (listed per task) and one short reflection per session (section 6).
9. **Purpose.** Each thread opens with a real problem. Each task names its label (Werkzeug, Training or Staunen / alet, antrenman, merak [CHECK]) and one use she can see now. One career card in the whole version (D1-G).
10. **Microphone** tasks are listen-back only ("Sprechen", "Anhören" / "Konuş", "Dinle"), kept in memory, never saved, off until the parent turns it on. Every voice task works without it.
11. **Never** schlau, klug, zeki, akıllı; no timers, scores, points, stars; no calculator; no "gewinnen" or "Punkte" even inside games (the dice games hand out hazelnuts instead).
12. **Names.** Lina, Deniz, Mama, Papa, Dede, Babaanne. In Turkish lines Mama and Papa are "Anne" and "Baba" (as in the prototype). The real cat at home appears only in observation missions.
13. **Mixed language.** `{tr:...}` inside a German line and `{de:...}` inside a Turkish line are spoken by the other voice (style guide C7). Digits in spoken lines are fine; symbols are not, so bubbles say "plus", "mal" / "artı", "kere".
14. **Task fields** follow SPEC section 11: id, module, level, channel, awayFromScreen, materials, safety, reportBack, calmAlternative (twin), purpose, strategy tool, production, metaMoment, callbackTo.

## 2. Shared interface lines

| Use | DE | TR |
|---|---|---|
| Skip a Weg | Ich bin schon warm | Ben zaten ısındım |
| Check | Prüfen | Kontrol et |
| Undo | Zurück | Geri al |
| Hint | Tipp | İpucu |
| Back from an away task | Ich bin zurück | Döndüm [CHECK] |
| Seated twin | im Sitzen | oturarak |
| Silent twin | leise | sessiz [CHECK] |
| Say the card again | Nochmal hören | Tekrar dinle |
| Claim frame label | KI-tty behauptet | KI-tty iddia ediyor [CHECK] |
| Tool pick | Werkzeug wählen | Alet seç [CHECK] |
| Tool pick, not sure | Ich weiss noch nicht | Henüz bilmiyorum |
| Tool pick, skip | Ich lege los | Hemen başlıyorum [CHECK] |
| Steepness check | flach / schöner Hügel / Wand | düz / güzel tepe / duvar [CHECK] |
| Done explaining aloud | Ich habe es erklärt | Anlattım |
| Microphone | Sprechen / Anhören | Konuş / Dinle |
| Is KI-tty right? | Hat KI-tty recht? | KI-tty haklı mı? |
| Answer buttons for a claim | Ja, sie hat recht / Nein, sie hat nicht recht | Evet, haklı / Hayır, haklı değil |
| Purpose labels | Werkzeug / Training / Staunen | alet / antrenman / merak [CHECK] |

---

## 3. Thread M1: Spielt die Reihenfolge eine Rolle? / Sıra önemli mi?

### 3.0 Opener: Dede's card game (the real problem)

Shown once, before M1-W, and again on the map next to the Gipfel.

- **Card DE:** Dede spielt gern ein Kartenspiel. Vier Karten liegen da, und man muss genau 24 machen. Dede sagt: Mit 2, 3, 4 und 5 geht es. Mit 2, 2, 2 und 2 geht es nie. Am Ende dieses Weges kannst du beides zeigen.
- **Card TR:** Dede bir kart oyunu oynamayı seviyor. Masada dört kart var ve tam 24 yapmak gerekiyor. Dede diyor ki: 2, 3, 4 ve 5 ile olur. 2, 2, 2 ve 2 ile asla olmaz. Bu yolun sonunda ikisini de gösterebileceksin.

| Moment | Mood | DE | TR |
|---|---|---|---|
| Opener | curious | Dede hat ein Rätsel. Dafür brauchen wir Werkzeug. | Dede bir bilmece sordu. Alet lazım. [CHECK] |

How the thread serves the problem: knowing what may swap means fewer tries (M1-H1); brackets say
what comes first (M1-H2); she finds two ways to 24 (M1-B1); working backwards is how good players
think from 24 (M1-B2); and the Gipfel proves Dede's second sentence (M1-G).

### 3.1 M1-W Tauschen oder nicht? / Yer değiştirince ne olur?

| Field | Value |
|---|---|
| Level | Weg / yol, skippable |
| Channel | screen; awayFromScreen: no |
| Purpose | Training. Now: she checks in a second whether a swap is allowed |
| Tool | VE Kann das sein? / Bu olabilir mi? (KI-tty hands it over by name) |
| Production | no |
| Meta moment | none |
| Materials | none |
| callbackTo | prototype stories 1 and 7 |
| Source | challenge-math.md M1-W; prototype/src/text.ts stories 1 and 7 |

**Task card**
- DE: Drei Karten: 8 + 5, 8 × 5 und 8 − 5. Jede Karte hat einen Tausch-Knopf. Klick ihn an: Die Zahlen tauschen den Platz. Bei welchen Karten bleibt das Ergebnis gleich?
- TR: Üç kart var: 8 + 5, 8 × 5 ve 8 − 5. Her kartta bir değiştirme düğmesi var. Tıklayınca sayılar yer değiştiriyor. Hangi kartlarda sonuç aynı kalıyor?

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | curious | Tauschen, schauen, prüfen. Wo bleibt es gleich? | Değiştir, bak, kontrol et. Nerede aynı kalıyor? |
| Right | happy | Plus und mal bleiben gleich. Minus nicht. | Artı ve kere aynı kalıyor. Eksi kalmıyor. [CHECK kere or çarpı] |
| Gentle | thinking | Hmm, schau auf das Ergebnis vor und nach dem Tauschen. | Hmm, değiştirmeden önceki ve sonraki sonuca bak. |

**Interaction.** Three cards. Clicking the swap button animates the numbers changing places and
shows both results. After the swap, 5 − 8 shows a small thermometer at 3 below zero, so the card
never suggests that 5 − 8 has no answer. She selects the cards and presses "Prüfen".

**Answer.** `MULTI`. Correct: {8 + 5, 8 × 5}.

**Why** (light, one step)

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Bei plus und mal sind es dieselben Dinge, nur anders herum gezählt. | Artıda ve kerede aynı şeyler var, sadece tersten sayılıyor. [CHECK] | Genau. Dieselben Äpfel, andere Reihenfolge. | Aynen. Aynı elmalar, farklı sıra. |
| misconception | Tauschen ändert nie etwas. Das war doch bei den Äpfeln so. | Yer değiştirmek hiçbir şeyi değiştirmez. Elmalarda öyleydi. | Hmm, schau auf die Minus-Karte. Ist es dort auch gleich? | Hmm, eksi kartına bak. Orada da aynı mı? |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Schau auf das Ergebnis vor und nach dem Tauschen. | Değiştirmeden önceki ve sonraki sonuca bak. |
| 2 | picture | Ein Thermometer: von 8 Grad 5 runter. Dann von 5 Grad 8 runter. | Bir termometre: 8 dereceden 5 aşağı. Sonra 5 dereceden 8 aşağı. |
| 3 | first step | 8 minus 5 gibt 3. Wo landet 5 minus 8 auf dem Thermometer? | 8 eksi 5, 3 eder. 5 eksi 8 termometrede nereye geliyor? |

### 3.2 M1-H1 Die Tauschmaschine / Değiştirme makinesi

| Field | Value |
|---|---|
| Level | Hügel / tepe |
| Channel | screen; awayFromScreen: no |
| Purpose | Training, and a Werkzeug for Dede's game. Now: in Dede's game she never has to try 2 × 3 and 3 × 2 both |
| Tool | MU Muster suchen / Örüntü ara (first meeting, not named before she has used it) |
| Production | no |
| Meta moment | none |
| Claim frame | yes (KI-tty is wrong) |
| callbackTo | M1-W; prototype story 7 (the fish) |
| Source | challenge-math.md M1-C1; prototype/src/text.ts story 7 |

**Task card**
- DE: KI-tty hat eine Tauschmaschine gebaut. Du wählst zwei Zahlen von 1 bis 20 und ein Zeichen: plus, minus, mal oder geteilt. Die Maschine zeigt beide Reihenfolgen nebeneinander. Probier so oft, wie du willst. Frage 1: Bei welchen Zeichen ändert Tauschen nie etwas? Frage 2: KI-tty behauptet etwas. Hat sie recht?
- TR: KI-tty bir değiştirme makinesi yaptı. 1 ile 20 arasında iki sayı ve bir işaret seçiyorsun: artı, eksi, kere ya da bölü. Makine iki sırayı yan yana gösteriyor. İstediğin kadar dene. Soru 1: Hangi işaretlerde yer değiştirmek hiçbir şeyi değiştirmiyor? Soru 2: KI-tty bir şey iddia ediyor. Haklı mı?

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | curious | Probier meine Maschine aus. Wer darf tauschen? | Makinemi dene. Kim yer değiştirebilir? |
| Claim (frame) | proud | 4 minus 4 und 4 minus 4: gleich! Minus darf also tauschen. | 4 eksi 4 ve 4 eksi 4: aynı! Demek eksi de değişebilir. [CHECK] |
| After the claim is refuted | happy | Oh! Da habe ich mich vertan. Es waren ja zweimal dieselben Zahlen. Danke! | Aa! Yanılmışım. İki sayı zaten aynıydı. Teşekkürler! |

**Interaction.** Number tiles 1 to 20 and four sign tiles. Each run adds a row to a list on the
right (both orders, both results), so she can compare many cases. Division results that are not
whole are shown in words ("ein Viertel", "weniger als eins" / "çeyrek", "birden az"). Then
`MULTI` for question 1, then the claim with "Hat KI-tty recht?" and a why step.

**Answer.** `MULTI` correct {plus, mal}. Then `CHOICE`: KI-tty is not right. Then `WHY`.

**Why**

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Ein einziges Beispiel, das nicht klappt, wie 7 minus 3 und 3 minus 7, reicht für: nicht immer. | İşe yaramayan tek bir örnek yeter, mesela 7 eksi 3 ve 3 eksi 7. Demek ki her zaman değil. | Ein Nein schlägt viele Ja. Du hast genau hingeschaut! | Bir hayır, birçok eveti yener. Çok iyi baktın! [CHECK] |
| misconception | Es hat einmal geklappt, also klappt es immer. | Bir kere oldu, demek ki hep olur. | Hmm, probier 7 und 3 in der Maschine. Was zeigt sie? | Hmm, makinede 7 ve 3 ile dene. Ne gösteriyor? |
| misconception | Minus darf tauschen, wenn beide Zahlen gerade sind. | İki sayı da çiftse eksi de yer değiştirebilir. | Hmm, probier 8 und 2 mit minus. Beide sind gerade. | Hmm, 8 ve 2 ile eksiyi dene. İkisi de çift. |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Probier jedes Zeichen mit zwei verschiedenen Zahlen. | Her işareti iki farklı sayıyla dene. |
| 2 | picture | 8 Gipfeli auf 2 Teller verteilt. Und 2 Gipfeli auf 8 Teller? | 8 kruvasan 2 tabağa paylaştırılıyor. Peki 2 kruvasan 8 tabağa? |
| 3 | first step | Probier 8 und 2 mit geteilt. | 8 ve 2 ile bölmeyi dene. |

**Mission (look for it).**
- DE: Such zu Hause etwas, bei dem die Reihenfolge egal ist. Und etwas, bei dem sie wichtig ist. Erzähl es KI-tty beim nächsten Mal.
- TR: Evde sıranın önemli olmadığı bir şey bul. Bir de sıranın önemli olduğu bir şey. Bir dahaki sefere KI-tty'ye anlat.

### 3.3 M1-H2 Klammern: Was zuerst? / Parantez: Önce hangisi?

| Field | Value |
|---|---|
| Level | Hügel / tepe |
| Channel | screen, then hands (draws in the KI-tty notebook); awayFromScreen: yes, for the drawing |
| Purpose | Werkzeug. Now: when she writes a calculation for Lina, Lina knows exactly which story she means |
| Tool | ZI Zeichnen / Çiz |
| Production | yes (a drawn story) |
| Meta moment | compare after (her drawing next to KI-tty's, Lina's and Deniz's) |
| Materials | KI-tty notebook, pencil |
| callbackTo | M1-H1 |
| Source | challenge-math.md M1-S (brackets as "do this first"); modality-hands.md P2 Draw first, P3 Write then compare |

**Task card**
- DE: Papa kauft zum Znüni 2 einzelne Gipfeli und 3 Packungen. In jeder Packung sind 4 Gipfeli. Papa schreibt: 2 + 3 × 4. Lina rechnet 20, Papa rechnet 14. Schieb die Klammern so, dass die Rechnung zu Papas Einkauf passt. Welche Geschichte passt dann zu Linas Rechnung?
- TR: Baba ara öğün için 2 tek kruvasan ve 3 paket alıyor. Her pakette 4 kruvasan var. Baba şöyle yazıyor: 2 + 3 × 4. Lina 20 buluyor, Baba 14 buluyor. Parantezi, Baba ne aldıysa ona uyacak yere koy. Sonra: Lina'nın hesabına hangi hikâye uyuyor? [CHECK ara öğün for Znüni]

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | curious | Lina sagt 20, Papa sagt 14. Wer hat recht? | Lina 20 diyor, Baba 14 diyor. Kim haklı? |
| After the matching | happy | Beide! Es sind zwei verschiedene Geschichten. | İkisi de! Bunlar iki farklı hikâye. |
| Away card | curious | Zeichne eine eigene Gipfeli-Geschichte in dein Heft. | Defterine kendi kruvasan hikâyeni çiz. |

**Interaction.**
1. The expression 2 + 3 × 4 with one draggable bracket pair (two positions: around 2 + 3, or around 3 × 4). The part in brackets lights up and is worked out first, then the rest. Undo is free.
2. Two story cards to match: A "2 einzelne Gipfeli und 3 Packungen mit je 4" / "2 tek kruvasan ve dörderli 3 paket" [CHECK]; B "2 Packungen und noch 3 Packungen, in jeder 4 Gipfeli" / "2 paket ve 3 paket daha, her pakette 4 kruvasan".
3. Why step.
4. Away: she draws her own story for (2 + 3) × 4 or 2 + (3 × 4), or invents new numbers. On return she picks which calculation her drawing shows, then sees three drawings (KI-tty, Lina, Deniz), all correct. Her drawing is never checked.

**Answer.** Brackets: 2 + (3 × 4) = 14 for Papa. `SORT` match: A with 2 + (3 × 4), B with (2 + 3) × 4. Then `WHY`. The drawing is `MYWAY`.

**Why** (question: Warum geben die zwei Rechnungen verschiedene Zahlen? / İki hesap neden farklı sonuç veriyor?)

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Die Klammer sagt, was zuerst passiert. Es sind zwei verschiedene Geschichten. | Parantez önce ne yapılacağını söyler. Bunlar iki farklı hikâye. | Genau. Ohne Klammer rechnet man mal zuerst. So haben es die Menschen abgemacht. | Aynen. Parantez yoksa önce çarpma yapılır. İnsanlar böyle anlaşmış. [CHECK] |
| misconception | Man rechnet immer von links nach rechts. Die Klammer ist nur Schmuck. | Hep soldan sağa hesaplanır. Parantez sadece süs. | Hmm, zähl die Gipfeli in Papas Bild. Sind es 14 oder 20? | Hmm, resimdeki kruvasanları say. 14 mü, 20 mi? |
| misconception | Eine Klammer macht das Ergebnis immer grösser. | Parantez sonucu hep büyütür. | Hmm, probier: zuerst 2 plus 3, dann 10 minus das. Und 10 minus 2, dann plus 3. | Hmm, dene: önce 2 artı 3, sonra 10 eksi bu. Bir de 10 eksi 2, sonra artı 3. |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Zeichne die Packungen und die einzelnen Gipfeli. | Paketleri ve tek kruvasanları çiz. |
| 2 | picture | Three boxes of 4 and two single croissants appear | Üç tane dörtlü paket ve iki tek kruvasan görünür [picture only] |
| 3 | first step | Wie viele Gipfeli sind in den 3 Packungen zusammen? | 3 pakette toplam kaç kruvasan var? |

Hint 2 is a picture with no spoken text.

**Away task.** Report-back: `CHOICE` "Welche Rechnung zeigt dein Bild?" (any answer accepted;
it decides which three example drawings appear). Twin: she draws on screen with the drawing tool,
or arranges picture stamps (packs, single croissants) on screen. No idle clock while the drawing
card is open.

**Mission (say it at home).**
- DE: Erzähl Mama oder Papa die Gipfeli-Geschichte. Frag: 14 oder 20? Kommen sie auf beide?
- TR: Annene ya da babana kruvasan hikâyesini anlat. Sor: 14 mü, 20 mi? İkisini de bulabiliyorlar mı?

### 3.4 M1-B1 Mach 24 / 24 yap

| Field | Value |
|---|---|
| Level | Berg / dağ |
| Channel | together and hands (real cards with family), then screen; awayFromScreen: yes |
| Purpose | Werkzeug. Now: she can play Dede's game with him on Sunday |
| Tool | ZE Zerlegen / Parçala (saw 24 into two factors) |
| Production | yes (her own calculations) |
| Meta moment | tool pick before ("Welches Werkzeug?", stage `belt`) |
| Materials | four playing cards (ace to 10) or four paper slips with 2, 3, 4, 5 |
| Claim frame | yes (KI-tty is right) |
| callbackTo | M1-H1 (swaps), M1-H2 (brackets) |
| Source | challenge-math.md M1-S; review-request.md section 4 (Steep) |

**Task card**
- DE: Vier Karten: 2, 3, 4 und 5. Nimm jede Karte genau einmal. Du darfst plus, minus, mal und Klammern benutzen. Mach genau 24. Findest du zwei verschiedene Wege? Spiel zuerst mit echten Karten, allein oder mit Mama, Papa, Dede oder Babaanne. Jeder sucht für sich, dann zeigt ihr euch eure Wege. Bau deine Wege danach hier.
- TR: Dört kart var: 2, 3, 4 ve 5. Her kartı tam bir kere kullan. Artı, eksi, kere ve parantez kullanabilirsin. Tam 24 yap. İki farklı yol bulabilir misin? Önce gerçek kartlarla oyna, tek başına ya da Anne, Baba, Dede veya Babaanne ile. Herkes kendi yolunu arasın, sonra yollarınızı birbirinize gösterin. Sonra yollarını burada kur.

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | curious, grown-up | Dedes Spiel. Zuerst mit echten Karten, dann hier. | Dede'nin oyunu. Önce gerçek kartlarla, sonra burada. [CHECK apostrophe] |
| Claim (frame), after her first way | proud, grown-up | Ich wette, es gibt auch einen Weg, bei dem die 4 ganz am Schluss malnimmt. | İddiaya girerim, dördün en sonda çarptığı bir yol da var. [CHECK] |
| Claim, if she already found that way | happy | Oh, meinen Weg hast du schon gefunden. | Aa, benim yolumu zaten bulmuşsun. |
| After two ways | happy, grown-up | Zwei Wege zu 24. Und die Klammern haben gesagt, was zuerst kommt. | Yirmi dörde iki yol. Parantezler de neyin önce geldiğini söyledi. [CHECK] |

**Interaction.** Away first: the mission card shows the four cards and the rules; "Ich bin
zurück" brings her back. On screen: the `EXPR` builder with cards 2, 3, 4, 5, tiles + − × and
brackets. Each built calculation is evaluated step by step. Committed calculations stay on her
path. After the first correct one, the claim appears; she checks it by building it. Then the why
step.

**Answer.** `EXPR` {numbers [2, 3, 4, 5], target 24, count 2}. Two ways count as different if
their in-between results differ (challenge-math.md 5.2). All solutions fall into two families:
2 × (3 + 4 + 5) and 4 × (5 + 3 − 2), with their reorderings (for example 4 × ((3 − 2) + 5)).
There is no way without brackets. The claim is right: 4 × (5 + 3 − 2).

**Expected slips** (own reactions)

| Her calculation | DE | TR |
|---|---|---|
| 2 × 3 + 4 + 5 = 15 | Hmm, ohne Klammer rechnet die Maschine mal zuerst. Wo braucht deine Idee eine Klammer? | Hmm, parantez yoksa makine önce çarpıyor. Fikrin nerede paranteze ihtiyaç duyuyor? [CHECK] |
| 4 × 5 + 3 + 2 = 25 | 25, ganz nah. Kannst du eine Karte anders einsetzen? | 25, çok yakın. Bir kartı başka yere koyabilir misin? |
| 3 × 5 + 4 × 2 = 23 | 23, fast. Was passiert, wenn du die Karten anders paarst? | 23, az kaldı. Kartları başka türlü eşleştirsen ne olur? |

**Why** (question: Warum hilft die Frage: 24 ist 4 mal wie viel? / "24, 4 kere kaç?" sorusu neden işe yarıyor?)

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Dann muss ich nur noch aus drei Karten eine kleinere Zahl machen. | O zaman üç karttan sadece daha küçük bir sayı yapmam gerekiyor. | Genau das macht die Säge: aus einem grossen Problem ein kleines. | Testere tam bunu yapıyor: büyük bir sorudan küçük bir soru. [CHECK] |
| misconception | Die grösste Karte muss immer malnehmen. | En büyük kart hep çarpmalı. | Hmm, die grösste Karte ist die 5. Nimmt sie in deinen Wegen mal? | Hmm, en büyük kart 5. Senin yollarında 5 çarpıyor mu? |
| misconception | 24 ist in der Viererreihe, darum gibt es nur den Weg mit 4. | 24, dörder saymada var, o yüzden sadece dörtlü yol var. [CHECK] | Hmm, schau deine Wege an. Gibt es einen mit 2 mal etwas? | Hmm, yollarına bak. 2 kere bir şey olan var mı? |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | 24 ist 4 mal wie viel? 2 mal wie viel? 3 mal wie viel? | 24, 4 kere kaç? 2 kere kaç? 3 kere kaç? |
| 2 | picture | 24 Äpfel, einmal in 4 Reihen zu 6, einmal in 2 Reihen zu 12. | 24 elma: bir kere altılı dört sıra, bir kere on ikili iki sıra. [CHECK dizi or sıra] |
| 3 | first step | Leg die 4 zur Seite. Können 2, 3 und 5 zusammen 6 machen? | Dördü kenara koy. 2, 3 ve 5 birlikte 6 yapabilir mi? [CHECK] |

**Away task.** Report-back: the `EXPR` builder (checked). Twin: the same cards on screen, alone,
same answer. No idle clock while the card game is active.

**Mission (say it at home).**
- DE: Spiel Mach 24 mit vier Spielkarten oder mit Würfeln, mit wem du willst. Zeig Dede deinen Weg, aber nicht sofort.
- TR: Dört oyun kartıyla ya da zarlarla, kiminle istersen 24 yap oyna. Yolunu Dede'ye göster, ama hemen değil.

### 3.5 M1-B2 Die Rückspul-Maschine / Geri sarma makinesi

| Field | Value |
|---|---|
| Level | Berg / dağ |
| Channel | body (number street walk); awayFromScreen: yes |
| Purpose | Werkzeug. Now: she can work out how a story started when she only knows the end, and she knows why shoes come off before socks |
| Tool | RW Rückwärts / Sondan başla |
| Production | no |
| Meta moment | compare after (her backwards walk next to Deniz's guess-and-check, both correct) |
| Materials | 21 paper slips 0 to 20 taped to the floor in a line, or a paper strip 0 to 20 |
| Safety | tape the slips flat; barefoot or in shoes, not in socks on a smooth floor |
| Claim frame | yes (KI-tty is wrong) |
| callbackTo | M1-H1 (only plus and times swap) |
| Source | challenge-math.md M1-C2 (undoing goes backwards); modality-movement.md P1 Number line walk; language-modules.md B8 (socks and shoes) |

**Task card**
- DE: Zuerst Socken, dann Schuhe. Zum Ausziehen kommen zuerst die Schuhe weg. KI-tty hat eine Zahl gedacht. Ihre Maschine macht zwei Schritte: zuerst plus 4, dann das Doppelte. Am Ende steht KI-tty auf der 20. Wo hat sie angefangen? Leg die Zahlenstrasse von 0 bis 20 aus. Stell dich auf die 20 und spul die Maschine zurück. Das Doppelte zurückspulen heisst: auf die Hälfte des Weges zur 0 gehen.
- TR: Önce çorap, sonra ayakkabı. Çıkarırken önce ayakkabı çıkar. KI-tty bir sayı tuttu. Makinesi iki adım yapıyor: önce artı 4, sonra iki katı. Sonunda KI-tty yirminin üstünde duruyor. Nereden başladı? Sayı yolunu sıfırdan yirmiye kadar yere diz. Yirminin üstüne çık ve makineyi geri sar. İki katını geri sarmak demek: sıfıra olan yolun yarısına gitmek. [CHECK]

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | curious, grown-up | Ich stehe auf der 20. Wo habe ich angefangen? | Yirmide duruyorum. Nereden başladım? |
| Claim (frame) | proud, grown-up | Ich spule in derselben Reihenfolge zurück: zuerst minus 4, dann die Hälfte. Ich lande auf der 8. | Aynı sırayla geri sarıyorum: önce eksi 4, sonra yarısı. Sekize varıyorum. [CHECK] |
| She tests 8 | confused | Von der 8 plus 4 ist 12, das Doppelte 24. Hoppla, die Strasse hört bei 20 auf! | 8 artı 4, 12 eder, iki katı 24. Eyvah, yol yirmide bitiyor! [CHECK] |
| Right | happy, grown-up | Zuletzt kam das Doppelte, also spult man es zuerst zurück. | En son iki katı geldi, o yüzden önce o geri sarılır. [CHECK] |

KI-tty's slapstick: when she tests her own answer 8, the animation walks her past the end of the
street and she bumps into the sofa.

**Interaction.** On screen: the story and the machine (two boxes, "plus 4" and "das Doppelte").
Away: she walks. Back: `NUM` start number, then `ORDER` the two undo cards, then the claim and the
why step. The app never asks whether she really walked.

**Answer.** `NUM` 6. `ORDER` [die Hälfte / yarısı, minus 4 / eksi 4]. Check: 6 + 4 = 10, doubled 20.
`CHOICE` on the claim: KI-tty is not right.

**Why**

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Was zuletzt passiert ist, spult man zuerst zurück. Wie Schuhe vor Socken ausziehen. | En son ne olduysa, önce o geri sarılır. Çoraptan önce ayakkabıyı çıkarmak gibi. | Genau. Rückwärts heisst: auch die Reihenfolge umdrehen. | Aynen. Geriye gitmek, sırayı da ters çevirmek demek. [CHECK] |
| misconception | Rückwärts heisst: dieselben Schritte in derselben Reihenfolge, nur umgekehrt gerechnet. | Geriye gitmek demek: aynı adımlar, aynı sırayla, sadece ters hesap. | Hmm, prüf KI-ttys 8: plus 4, dann das Doppelte. Wo landest du? | Hmm, KI-tty'nin sekizini dene: artı 4, sonra iki katı. Nereye varıyorsun? |
| misconception | Die Reihenfolge ist egal, weil plus und mal tauschen dürfen. | Sıra önemli değil, çünkü artı ve kere yer değiştirebilir. | Hmm, plus und mal tauschen ihre Zahlen. Aber darf man plus 4 und das Doppelte tauschen? Probier es mit der 6. | Hmm, artı ve kere sayıların yerini değiştirir. Ama artı 4 ile iki katının yeri değişebilir mi? Altıyla dene. [CHECK] |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Was ist zuletzt passiert? Das spulst du zuerst zurück. | En son ne oldu? Önce onu geri sar. |
| 2 | picture | Socks and shoes rewind like a film: shoes come off first | Çorap ve ayakkabı film gibi geri sarılır [picture only] |
| 3 | first step | Von der 20 auf die Hälfte. Wo stehst du jetzt? | Yirmiden yarısına git. Şimdi neredesin? |

**Away task.** Report-back: `NUM` and `ORDER` (checked). Twin "im Sitzen": a toy figure on the
paper strip 0 to 20, or the on-screen number street; same question and answer. No idle clock while
the walk is active.

**Mission (say it at home).**
- DE: Bau eine Zahlen-Maschine für Papa: plus 3, dann das Doppelte. Sag ihm nur, wo sie endet. Findet er den Anfang?
- TR: Baba için bir sayı makinesi kur: artı 3, sonra iki katı. Ona sadece nerede bittiğini söyle. Başlangıcı bulabiliyor mu?

### 3.6 M1-G Vier Zweien / Dört tane 2

| Field | Value |
|---|---|
| Level | Gipfel / zirve, optional, may be parked |
| Channel | screen and voice (explains aloud; microphone optional); awayFromScreen: no |
| Purpose | Staunen and Training. Now: she can show Dede that his second sentence is true, and why trying alone is not proof |
| Tool | KS Kleine Schwester / Küçük kardeş (the small case becomes a proof) |
| Production | yes (explains aloud, then arranges the proof) |
| Meta moment | none |
| Claim frame | yes (KI-tty is wrong) |
| callbackTo | the opener; M1-B1 |
| Source | Gemini review section 4 (replace 3, 3, 8, 8; prove 2, 2, 2, 2 cannot make 24); challenge-math.md answer format `PROOF`; modality-voice.md P1 Bring es KI-tty bei |

Checked by enumeration: with four 2s and + − × and brackets the largest result is 16 (also with
÷); with three 2s it is 8; with two 2s it is 4. With four 3s, 3 × 3 × 3 − 3 = 24.

> **Review note (consolidation, 2026-12-04):** the claim only holds if digits may not be glued: 22 + 2 = 24.
> The `EXPR` builder must require an operation between every two tiles, and both task cards must say so
> (DE draft: "Zwischen zwei Zahlen steht immer ein Rechenzeichen." TR draft: "İki sayının arasında her zaman
> bir işlem işareti olur." [CHECK]). If she proposes 22 + 2 anyway, treat it as a real discovery about rules,
> not a mistake: KI-tty agrees it works and points to Dede's rule.

**Task card**
- DE: Dede sagt: Mit 2, 2, 2 und 2 kann man nie 24 machen, mit plus, minus, mal und Klammern. Probieren allein reicht nicht. Vielleicht hast du einen Weg übersehen. Kannst du zeigen, dass es wirklich nie geht?
- TR: Dede diyor ki: 2, 2, 2 ve 2 ile, artı, eksi, kere ve parantezle asla 24 yapılamaz. Sadece denemek yetmez. Belki bir yolu gözden kaçırmışsındır. Gerçekten asla olmadığını gösterebilir misin?

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | thinking, grown-up | Probieren ist gut. Aber wie zeigt man: nie? | Denemek iyi. Ama "asla" nasıl gösterilir? [CHECK] |
| Explain aloud | curious | Erklär es mir, wie einer Freundin. Warum geht es nie? | Bana bir arkadaşına anlatır gibi anlat. Neden asla olmuyor? |
| Proof done | happy | Schnurr! Das Grösste ist 16, und 24 ist grösser. Das ist ein echter Beweis. | Mır mır! En büyüğü 16, 24 ise daha büyük. Bu gerçek bir kanıt. |
| Claim (frame) | proud, grown-up | Dann geht es mit vier Dreien bestimmt auch nicht. | O zaman dört tane 3 ile de kesin olmaz. |
| After 3 × 3 × 3 − 3 | happy, grown-up | Oh! Da habe ich mich vertan. Dein Beweis gilt für die Zweien, nicht für jede Zahl. | Aa! Yanılmışım. Senin kanıtın ikiler için geçerli, her sayı için değil. [CHECK] |

**Interaction** (five short steps; the Gipfelbuch keeps every attempt if she parks it).
1. **Try.** The `EXPR` builder with four 2s, as long as she likes. Every result she reaches is collected on a "Zahlen, die ich gemacht habe" / "Yaptığım sayılar" shelf. Nothing reaches 24.
2. **Biggest.** "Was ist die grösste Zahl, die du mit vier Zweien machen kannst?" / "Dört tane 2 ile yapabileceğin en büyük sayı ne?" `NUM`.
3. **Say it.** "Ich habe es erklärt" after she explains aloud (microphone optional, listen-back only). Without the microphone she talks to the drawn microphone, or goes straight to step 4.
4. **Arrange the proof.** `PROOF` with five cards and one distractor.
5. **KI-tty's claim** about four 3s. `CHOICE` (right or not), then `EXPR` with four 3s, then one short `WHY`.

**Answers.**
- Step 2: `NUM` 16. Expected slip 12 or 10: "Hmm, 12 hast du schon. Geht noch mehr?" / "Hmm, 12 yaptın. Daha fazlası olur mu?"
- Step 4: `PROOF`, cards below. Accepted orders: s1 s2 s3 in this order, s4 anywhere before s5, s5 last. Distractor d1 stays out.
- Step 5: KI-tty is not right. `EXPR` {numbers [3, 3, 3, 3], target 24}: 3 × 3 × 3 − 3.

**Proof cards**

| Card | DE | TR |
|---|---|---|
| s1 | Mit zwei Zweien ist das Grösste 4: 2 + 2 oder 2 × 2. | İki tane 2 ile en büyük sayı 4: 2 + 2 ya da 2 × 2. |
| s2 | Mit drei Zweien ist das Grösste 8. | Üç tane 2 ile en büyük sayı 8. |
| s3 | Mit vier Zweien ist das Grösste 16. | Dört tane 2 ile en büyük sayı 16. |
| s4 | Minus macht nie grösser als plus. | Eksi, artıdan daha büyük yapmaz. [CHECK] |
| s5 | 24 ist grösser als 16. Also geht es nie. | Yirmi dört, on altıdan büyük. Demek ki asla olmaz. |
| d1 (distractor) | Ich habe lange probiert und keinen Weg gefunden. | Uzun süre denedim ve hiç yol bulamadım. |

If she puts d1 into the proof: DE "Hmm, lange probieren ist viel Arbeit. Aber vielleicht hast du
einen Weg übersehen. Welche Karte zeigt, dass es keinen gibt?" / TR "Hmm, uzun süre denemek çok
emek ister. Ama belki bir yolu kaçırdın. Hangi kart hiç yol olmadığını gösteriyor?"

For the parent: the full argument replaces every minus with a plus; that can only make the size
of the result bigger, so the largest result with + and ×, which is 16, limits everything.

**Why** (step 5: Warum gilt dein Beweis nicht für vier Dreien? / Kanıtın neden dört tane 3 için geçerli değil?)

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Mit vier Dreien wird es viel grösser als 24: 3 × 3 × 3 × 3 ist 81. | Dört tane 3 ile yirmi dörtten çok daha büyük olur: 3 × 3 × 3 × 3, 81 eder. [CHECK] | Genau. Dein Beweis braucht: Das Grösste ist kleiner als 24. | Aynen. Kanıtın şuna dayanıyor: En büyüğü yirmi dörtten küçük. [CHECK] |
| misconception | Weil 3 eine ungerade Zahl ist. | Çünkü 3 tek sayı. | Hmm, was war in deinem Beweis wichtig: gerade, oder das Grösste? | Hmm, kanıtında önemli olan neydi: çift olması mı, en büyüğü mü? |
| misconception | Weil 24 in der Dreierreihe ist. | Çünkü 24, üçer saymada var. [CHECK] | Hmm, 24 ist auch in der Zweierreihe. Hilft das bei den Zweien? | Hmm, 24 ikişer saymada da var. İkilerde işe yaradı mı? [CHECK] |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Kleine Schwester: Was ist das Grösste mit nur zwei Zweien? | Küçük kardeş: Sadece iki tane 2 ile en büyük sayı ne? |
| 2 | picture | A staircase of towers 2, 4, 8, 16, and a tower of 24 next to it, taller | Kuleler 2, 4, 8, 16 ve yanında daha uzun bir 24 kulesi [picture only] |
| 3 | first step | Zwei Zweien geben höchstens 4. Was machst du mit der dritten 2, damit es möglichst gross wird? | İki tane 2 en fazla 4 eder. Üçüncü 2 ile ne yaparsan en büyük olur? |

**Mission (say it at home).**
- DE: Frag Dede oder Papa: Kann man mit vier Zweien 24 machen? Lass sie probieren. Dann zeig deinen Beweis.
- TR: Dede'ye ya da Baba'ya sor: Dört tane 2 ile 24 yapılır mı? Bıraksınlar denesinler. Sonra kanıtını göster. [CHECK apostrophes]

---

## 4. Thread D1: Daten und Zufall / Veri ve şans

### 4.0 Opener: KI-tty's hazelnut game (the real problem)

- **Card DE:** KI-tty hat ein Spiel erfunden. Ihr würfelt mit zwei Würfeln und zählt zusammen. Bei 2 oder 12 bekommt KI-tty eine Haselnuss. Bei 7 bekommst du eine. KI-tty sagt: Ich habe zwei Zahlen, du nur eine. Ist das gerecht? Am Ende dieses Weges erfindest du selbst ein gerechtes Spiel.
- **Card TR:** KI-tty bir oyun uydurdu. İki zar atıp topluyorsunuz. 2 ya da 12 gelirse KI-tty bir fındık alıyor. 7 gelirse sen bir fındık alıyorsun. KI-tty diyor ki: Benim iki sayım var, seninki bir tane. Bu adil mi? Bu yolun sonunda kendin adil bir oyun uyduracaksın.

| Moment | Mood | DE | TR |
|---|---|---|---|
| Opener | proud | Mein Spiel ist super. Oder? | Oyunum harika. Değil mi? |

### 4.1 D1-W Die Sechs / Altı

| Field | Value |
|---|---|
| Level | Weg / yol, skippable |
| Channel | screen; awayFromScreen: no |
| Purpose | Werkzeug. Now: in any board game she knows the 6 is not shy |
| Tool | VE Kann das sein? / Bu olabilir mi? (named by KI-tty) |
| Production | no |
| Meta moment | none |
| callbackTo | none |
| Source | new for this file; prepares Gemini scenario 1 |

**Task card**
- DE: Lina sagt: Die 6 kommt beim Würfeln am seltensten. Darum wartet man bei manchen Spielen so lange auf die 6. Was meinst du?
- TR: Lina diyor ki: Zarda en az gelen sayı 6. Bu yüzden bazı oyunlarda altıyı o kadar uzun bekliyoruz. Sen ne dersin?

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | curious | Wartest du auch immer auf die 6? | Sen de hep altıyı mı beklersin? [CHECK] |
| Right | happy | Genau. Jede Zahl steht nur einmal auf dem Würfel. | Aynen. Her sayı zarın üstünde sadece bir kere var. |

**Interaction.** A die turns slowly so she can see all six faces. Three answer cards.

**Answer.** `CHOICE`: "Die 6 kommt seltener" / "Die 1 kommt seltener" / "Alle Zahlen haben die gleiche Chance" (correct). TR: "6 daha az gelir" / "1 daha az gelir" / "Her sayının şansı aynı".

**Why** (light)

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Jede Zahl steht genau einmal auf dem Würfel. | Her sayı zarda tam bir kere var. | Genau. Man wartet lange, weil man nur eine Zahl braucht. | Aynen. Uzun bekliyoruz, çünkü tek bir sayıya ihtiyacımız var. |
| misconception | Die 6 hat die meisten Augen, darum ist sie schwerer zu werfen. | Altıda en çok nokta var, o yüzden gelmesi daha zor. [CHECK] | Hmm, dreh den Würfel. Wie oft steht die 6 darauf? Und die 1? | Hmm, zarı çevir. Üstünde kaç tane 6 var? Peki 1? |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Prüf es am Würfel selbst. | Zarın kendisine bakarak kontrol et. |
| 2 | picture | The die unfolds into its six faces | Zar açılıp altı yüzünü gösterir [picture only] |
| 3 | first step | Wie viele Seiten hat der Würfel? Wie viele davon zeigen 6? | Zarın kaç yüzü var? Kaç tanesinde 6 var? |

### 4.2 D1-H1 Zwei Würfel / İki zar

| Field | Value |
|---|---|
| Level | Hügel / tepe |
| Channel | hands (two real dice), together optional; awayFromScreen: yes |
| Purpose | Werkzeug. Now: in every game with two dice she knows which sums come often |
| Tool | LI Liste machen / Liste yap |
| Production | no |
| Meta moment | none |
| Materials | two dice of different colours, or one die with a sticker dot |
| Claim frame | yes (KI-tty is wrong) |
| callbackTo | D1-W |
| Source | Gemini review scenario 1 (The Unfair Dice Game); modality-hands.md P12 Coins, cards and dice |

**Task card**
- DE: KI-ttys Spiel: Bei 2 oder 12 bekommt KI-tty eine Haselnuss, bei 7 bekommst du eine. Nimm zwei Würfel, einen roten und einen blauen (oder klebe einen Punkt auf einen). Leg alle Paare, die zusammen 7 geben. Dann alle für 2 und alle für 12. Achtung: Rot 1 und Blau 6 ist ein anderes Paar als Rot 6 und Blau 1.
- TR: KI-tty'nin oyunu: 2 ya da 12 gelirse KI-tty bir fındık alıyor, 7 gelirse sen alıyorsun. İki zar al, biri kırmızı biri mavi olsun (ya da birine bir nokta yapıştır). Toplamı 7 olan bütün çiftleri diz. Sonra 2 ve 12 için olanları. Dikkat: Kırmızı 1 ve mavi 6, kırmızı 6 ve mavi 1 ile aynı çift değil.

| Moment | Mood | DE | TR |
|---|---|---|---|
| Claim (frame) | proud | Ich habe zwei Zahlen, du nur eine. Ich bekomme mehr. | Benim iki sayım var, seninki bir tane. Ben daha çok alırım. |
| Away card | curious | Leg alle Paare für 7. Dann für 2 und 12. | 7 için bütün çiftleri diz. Sonra 2 ve 12 için. |
| After the why | happy | Oh! Da habe ich mich vertan. Meine Falle ging nach hinten los. | Aa! Yanılmışım. Kendi tuzağıma düştüm. |

**Interaction.** Away: she lays pairs with real dice and notes how many she finds. Back: three
`NUM` fields, then the `CHOICE` on who gets a hazelnut more often, then the why step.

**Answer.** `NUM` pairs for 7: 6. Pairs for 2: 1. Pairs for 12: 1. `CHOICE` "Ich bekomme öfter
eine" / "Ben daha sık alırım" (correct), "KI-tty bekommt öfter eine" / "KI-tty daha sık alır",
"Beide gleich oft" / "İkimiz eşit".

**Expected slip.** 3 pairs for 7 (counted (1, 6) and (6, 1) as one): DE "Hmm, schau die Farben an.
Ist Rot 1 und Blau 6 dasselbe wie Rot 6 und Blau 1?" / TR "Hmm, renklere bak. Kırmızı 1 ve mavi 6,
kırmızı 6 ve mavi 1 ile aynı mı?"

**Why**

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Für die 7 gibt es sechs Paare. Für 2 und 12 zusammen nur zwei. | 7 için altı çift var. 2 ve 12 için toplam sadece iki çift. | Genau. Sechs gegen zwei. Du hast die Paare gezählt, nicht die Zahlen. | Aynen. Altıya karşı iki. Sayıları değil, çiftleri saydın. |
| misconception | Jede Summe von 2 bis 12 kommt gleich oft. Wie beim einen Würfel. | İkiden on ikiye her toplam eşit sıklıkta gelir. Tek zardaki gibi. | Hmm, beim einen Würfel steht jede Zahl einmal. Wie viele Paare hast du für 7 gelegt? Und für 2? | Hmm, tek zarda her sayı bir kere var. 7 için kaç çift dizdin? Peki 2 için? |
| misconception | Zwei Zahlen sind immer besser als eine. | İki sayı her zaman bir sayıdan iyidir. | Hmm, zähl die Paare für KI-ttys Zahlen. Und für deine. | Hmm, KI-tty'nin sayılarının çiftlerini say. Bir de seninkini. |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Mach eine Liste der Reihe nach: Rot 1 mit welchem Blau? Rot 2 mit welchem Blau? | Sırayla liste yap: Kırmızı 1 hangi maviyle? Kırmızı 2 hangi maviyle? |
| 2 | picture | A 6 by 6 grid, red along the top, blue down the side, empty | Üstte kırmızı, yanda mavi, boş bir altıya altı tablo [picture only] |
| 3 | first step | Rot 1: Welches Blau braucht es für 7? | Kırmızı 1: 7 için hangi mavi lazım? |

**Away task.** Report-back: three `NUM` fields (checked). Twin: on-screen red and blue dice she
clicks to form pairs; same questions and answers. No idle clock while the dice card is open.

**Mission (look for it).**
- DE: Spielt KI-ttys Spiel zu Hause: 20 Würfe. Du nimmst die 7, Mama oder Papa nehmen 2 und 12. Wer bekommt öfter eine Haselnuss?
- TR: KI-tty'nin oyununu evde oynayın: 20 atış. Sen yediyi al, Anne ya da Baba ikiyi ve on ikiyi alsın. Kim daha sık fındık alıyor? [CHECK]

### 4.3 D1-H2 Viermal Helvetia / Dört kere Helvetia

| Field | Value |
|---|---|
| Level | Hügel / tepe |
| Channel | voice (explains aloud to KI-tty), hands (a real coin to look at); awayFromScreen: no |
| Purpose | Training. Now: nobody can tell her "now it is my turn to be lucky" and fool her |
| Tool | VE Kann das sein? / Bu olabilir mi? |
| Production | yes (explains aloud) |
| Meta moment | steepness check, only if a level jump is being considered |
| Materials | a 1-Franken coin |
| Claim frame | yes (KI-tty is wrong) |
| callbackTo | D1-W (each face once) |
| Source | Gemini review scenario 2 (Five Heads in a Row); modality-voice.md P1 Bring es KI-tty bei |

**Task card**
- DE: Wer bekommt das letzte Stück Zopf? Papa wirft einen Franken. Viermal hintereinander kommt Helvetia. KI-tty ruft: Jetzt muss die Zahl kommen! Was meinst du? Erklär KI-tty deine Antwort laut, wie einer Freundin. Dann wähl die Erklärung, die deiner am nächsten ist.
- TR: Örgü çöreğin son dilimi kimin olacak? Baba bir frank atıyor. Üst üste dört kere Helvetia geliyor. KI-tty bağırıyor: Şimdi yazı gelmek zorunda! Sen ne dersin? Cevabını KI-tty'ye, bir arkadaşına anlatır gibi yüksek sesle anlat. Sonra seninkine en yakın açıklamayı seç. [CHECK örgü çörek for Zopf; yazı for the number side]

| Moment | Mood | DE | TR |
|---|---|---|---|
| Claim (frame) | proud | Viermal Helvetia! Jetzt ist die Zahl dran. | Dört kere Helvetia! Şimdi sıra yazıda. [CHECK] |
| Explain aloud | curious | Erklär es mir. Ich höre zu. | Bana anlat. Dinliyorum. |
| Right | thinking | Stimmt. Ein Franken weiss nicht, was vorher war. | Doğru. Bir frank önce ne geldiğini bilmez. |

**Interaction.** She looks at the real coin. The claim appears. She chooses an answer, explains
aloud ("Ich habe es erklärt"; microphone optional, listen-back only), then picks the closest
explanation. Then KI-tty's own short version and a two-line self-check: "Hast du gesagt, dass sich
die Münze nichts merkt? Hast du gesagt, dass es wieder halb und halb ist?" / "Paranın bir şey
hatırlamadığını söyledin mi? Yine yarı yarıya olduğunu söyledin mi?" Nothing is stored.

**Answer.** `CHOICE`: "Die Zahl kommt eher" / "Yazı daha olası", "Helvetia kommt eher" /
"Helvetia daha olası", "Beide sind gleich wahrscheinlich" / "İkisi de aynı derecede olası"
(correct) [CHECK olası]. Then `WHY` as closest explanation.

**Why**

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Die Münze hat kein Gedächtnis. Jeder Wurf ist wieder halb und halb. | Paranın hafızası yok. Her atış yine yarı yarıya. | Genau. Ich habe mich vertan. Danke! | Aynen. Yanılmışım. Teşekkürler! |
| misconception | Nach viermal Helvetia muss die Münze ausgleichen. | Dört kere Helvetia'dan sonra para durumu dengelemeli. [CHECK] | Hmm, schau den Franken an. Woher soll er wissen, was vorher kam? | Hmm, parana bak. Önce ne geldiğini nereden bilsin? |
| misconception | Helvetia kommt gerade oft, also kommt sie wieder. | Helvetia şu sıralar çok geliyor, o yüzden yine gelir. | Hmm, hat sich der Franken nach vier Würfen verändert? | Hmm, dört atıştan sonra frank değişti mi? |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Denk nur an einen einzigen Wurf. Was weiss die Münze? | Sadece tek bir atışı düşün. Para ne biliyor? |
| 2 | picture | The coin with an empty thought bubble | Boş bir düşünce balonuyla para [picture only] |
| 3 | first step | Schau den Franken an. Hat er sich nach vier Würfen verändert? | Frangına bak. Dört atıştan sonra değişti mi? |

**Silent twin.** Instead of talking she builds her explanation from sentence pieces ("Die Münze",
"hat kein Gedächtnis", "jeder Wurf", "ist wieder halb und halb", plus one piece from each
misconception), then picks the closest explanation as above. Same answer.

**Mission (say it at home).**
- DE: Frag beim Znacht: Fünfmal hintereinander kommt die Zahl. Worauf setzt du jetzt? Fängst du einen Erwachsenen?
- TR: Akşam yemeğinde sor: Üst üste beş kere yazı geldi. Şimdi neyi seçersin? Bir büyüğü yakalayabilecek misin? [CHECK]

### 4.4 D1-B Der geheime Sack / Gizli çorap

| Field | Value |
|---|---|
| Level | Berg / dağ |
| Channel | hands and together (a parent fills a sock); awayFromScreen: yes |
| Purpose | Werkzeug. Now: she can guess what is in a bag or a box without tipping it all out |
| Tool | MU Muster suchen / Örüntü ara (about 4 of every 5 were red) |
| Production | no |
| Meta moment | tool pick before |
| Materials | a sock or an opaque bag; 10 LEGO bricks or buttons in two colours; KI-tty notebook |
| Claim frame | yes (KI-tty is right) |
| callbackTo | D1-H1 (counting, not guessing) |
| Source | Gemini review scenario 3 (The Mystery LEGO Bag) |

**Parent card** (shown first, with "Bitte gib den Laptop kurz Mama oder Papa" / "Lütfen bilgisayarı
kısa bir süre Anne ya da Baba'ya ver" [CHECK]). The app picks one mix at random from 6 and 4, 7 and
3, 8 and 2, and remembers it.
- DE: Für Mama oder Papa: Steck bitte 7 rote und 3 gelbe Bausteine in eine Socke. Nicht verraten.
- TR: Anne ya da Baba için: Lütfen bir çoraba 7 kırmızı ve 3 sarı lego parçası koyun. Söylemeyin. [CHECK lego parçası]

**Task card**
- DE: In der Socke sind 10 Bausteine, rote und gelbe. Wie viele rote? Du darfst nicht hineinschauen. Zieh einen Stein, schau die Farbe an, mach einen Strich im Heft und leg ihn zurück. Schüttle. Mach das 5 Mal und schätze. Dann 15 Mal mehr, und schätze noch einmal.
- TR: Çorapta 10 lego parçası var, kırmızı ve sarı. Kaç tane kırmızı var? İçine bakmak yok. Bir parça çek, rengine bak, defterine bir çizgi çiz ve geri koy. Çorabı salla. Bunu 5 kere yap ve tahmin et. Sonra 15 kere daha yap ve yeniden tahmin et.

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | curious, grown-up | Hineinschauen ist verboten. Ziehen ist erlaubt. | İçine bakmak yasak. Çekmek serbest. |
| After the reveal | thinking, grown-up | Zwanzig Züge, und du warst ganz nah. Ohne alles auszuschütten. | Yirmi çekiş ve çok yaklaştın. Hepsini dökmeden. [CHECK] |
| Claim (frame) | proud, grown-up | Nach 20 Zügen schätze ich besser als nach 5. Was meinst du? | 20 çekişten sonra, 5 çekişten daha iyi tahmin ederim. Sen ne dersin? |

**Interaction.**
1. Parent card, then the task card. Away: she draws, tallies, estimates in her notebook.
2. Back: `NUM` red strokes after 5 draws and her first estimate; `NUM` red strokes after all 20 and her second estimate (red bricks in the sock, 0 to 10).
3. **Reveal:** the parent opens the sock with her; the app shows the mix it chose. No judgement either way: chance can fool even 20 draws.
4. The claim, `CHOICE`, then the why step.

**Answer.**
- Second estimate, consistency check against her own data (challenge-math.md 5.1): accepted if it is within 1 of half her red strokes. Example: 16 red of 20 gives 8, so 7, 8 or 9 are accepted.
- If she saw at least one yellow and says 10 red: DE "Hmm, du hast mindestens einen gelben gezogen. Können dann alle 10 rot sein?" / TR "Hmm, en az bir sarı çektin. O zaman on tanesi de kırmızı olabilir mi?"
- If her estimate is more than 10: DE "Hmm, in der Socke sind nur 10 Steine." / TR "Hmm, çorapta sadece 10 parça var."
- Claim: KI-tty is right.

**Why** (question: Hat KI-tty recht? / KI-tty haklı mı?)

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Ja. Bei mehr Zügen gleichen sich Glück und Pech besser aus. | Evet. Daha çok çekişte şans ve şanssızlık daha iyi dengelenir. [CHECK] | Genau. Deshalb probiert der Koch die Suppe gut gerührt, und nicht nur ein Körnchen. | Aynen. Aşçı da çorbayı iyice karıştırıp tadar, tek bir taneyle değil. [CHECK] |
| misconception | Nein. Jeder Zug ist Zufall, darum helfen mehr Züge nicht. | Hayır. Her çekiş şansa bağlı, o yüzden daha çok çekiş işe yaramaz. | Hmm, schau dein Heft an. Nach 5 Zügen und nach 20: Welche Schätzung lag näher? Und was, wenn du 100 Mal ziehst? | Hmm, defterine bak. 5 çekişten sonra ve 20 çekişten sonra: Hangi tahmin daha yakındı? Peki 100 kere çekersen? |
| misconception | Wer 16 Mal rot zieht, hat 16 rote in der Socke. | 16 kere kırmızı çeken, çorapta 16 kırmızı var demektir. | Hmm, in der Socke sind nur 10 Steine. Du hast manche mehrmals gezogen, weil du sie zurückgelegt hast. | Hmm, çorapta sadece 10 parça var. Geri koyduğun için bazılarını birkaç kere çektin. |

The first misconception reaction mentions her own data; if by chance her 5-draw guess was closer,
the line becomes: DE "Heute hatte die Fünf Glück. Mit 100 Zügen hätte Glück viel weniger zu sagen."
/ TR "Bugün beş çekiş şanslıydı. 100 çekişte şansın etkisi çok daha az olur." [CHECK]

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Such ein Muster: Von je 5 Zügen, wie viele waren ungefähr rot? | Örüntü ara: Her 5 çekişte yaklaşık kaç tanesi kırmızıydı? |
| 2 | picture | Her 20 strokes regrouped into 10 pairs, next to the 10 bricks | 20 çizgin, 10 parçanın yanında 10 çift olarak [picture only] |
| 3 | first step | Du hast 20 Mal gezogen, die Socke hat 10 Steine. Halbier deine roten Striche. | 20 kere çektin, çorapta 10 parça var. Kırmızı çizgilerinin yarısını al. |

**Away task.** Report-back: the `NUM` fields with the consistency check, and the reveal (checked
against the mix the app chose). Twin: an on-screen bag with the same mix and 20 simulated draws she
triggers one by one; same questions. No idle clock while she draws.

**Mission (look for it).**
- DE: Schau zu, wenn Mama oder Papa kocht. Wie probieren sie, ob genug Salz drin ist? Einen Löffel, oder alles?
- TR: Anne ya da Baba yemek yaparken izle. Tuzu yeterli mi diye nasıl tadıyorlar? Bir kaşık mı, hepsi mi?

### 4.5 D1-G Ein gerechtes Spiel / Adil bir oyun

| Field | Value |
|---|---|
| Level | Gipfel / zirve, optional, may be parked |
| Channel | hands (draws the 6 by 6 dice grid in her notebook and colours it), then screen; awayFromScreen: yes, for the grid |
| Purpose | Werkzeug and Staunen. Now: she can invent a game that is fair for everyone, and spot one that is not |
| Tool | ZI Zeichnen / Çiz (the grid makes the chessboard visible) |
| Production | yes (designs a game and its rule card) |
| Meta moment | compare after (Lina's fair game, Deniz's fair game and hers: all fair, all different) |
| Materials | KI-tty notebook, two coloured pencils |
| Claim frame | yes (KI-tty is right) |
| callbackTo | the opener; D1-H1 |
| Source | new design task built on Gemini scenario 1; challenge-math.md answer format `BUILD` with a rule |

Checked by enumeration: of the 36 pairs, even sums take 18 and odd sums 18. There are 130 sets of
sums that cover exactly 18 pairs, so many designs are fair.

**Task card**
- DE: Lina und Deniz wollen ein Würfelspiel mit zwei Würfeln. Es soll gerecht sein: Beide sollen gleich oft eine Haselnuss bekommen. Wähl die Summen für Lina. Alle anderen Summen gehören Deniz. Zeichne dafür zuerst das Würfel-Gitter in dein Heft: 6 mal 6 Felder, oben Rot 1 bis 6, links Blau 1 bis 6, in jedes Feld die Summe.
- TR: Lina ve Deniz iki zarla bir oyun oynamak istiyor. Oyun adil olmalı: İkisi de aynı sıklıkta fındık almalı. Lina'nın toplamlarını seç. Geri kalan bütün toplamlar Deniz'in. Bunun için önce defterine zar tablosunu çiz: altıya altı kare, üstte kırmızı birden altıya, solda mavi birden altıya, her kareye toplamı yaz. [CHECK]

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | curious, grown-up | Diesmal erfindest du das Spiel. Gerecht soll es sein. | Bu sefer oyunu sen uyduruyorsun. Adil olsun. |
| Claim (frame) | proud, grown-up | Ich wette: Gerade gegen ungerade ist auch gerecht. | İddiaya girerim: Çift sayılara karşı tek sayılar da adil. [CHECK] |
| Chessboard seen | happy | Schnurr! Ein Schachbrett im Würfel-Gitter. 18 und 18. | Mır mır! Zar tablosunda bir satranç tahtası. On sekize on sekiz. [CHECK] |

**Interaction.**
1. Away: she draws the grid and fills in the 36 sums ("Ich bin zurück").
2. `BUILD`: eleven sum tiles 2 to 12. She drags tiles into Lina's basket. Each tile shows its sum only, never its number of pairs; the grid on screen colours the matching cells as she drags. "Prüfen" checks the rule.
3. KI-tty's claim: even sums for Lina, odd sums for Deniz. `CHOICE`, then `WHY`.
4. She names her game and writes one rule line on a card (`MYWAY`, not checked).

**Answer.**
- Step 2: `BUILD` rule `pairCount`: the chosen sums cover exactly 18 of 36 pairs (pairs per sum: 2:1, 3:2, 4:3, 5:4, 6:5, 7:6, 8:5, 9:4, 10:3, 11:2, 12:1). Example: 7, 8, 9, 10 (6 + 5 + 4 + 3).
- Off by a little: DE "Lina hat 16 Felder, Deniz 20. Kannst du eine Summe tauschen?" / TR "Lina'nın on altı karesi var, Deniz'in yirmi. Bir toplamı değiştirebilir misin?" (the numbers are filled in from her choice).
- Step 3: KI-tty is right.

**Why** (question: Ist Gerade gegen Ungerade gerecht? / Çift tek karşısında adil mi?)

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Ja. Im Gitter wechseln gerade und ungerade ab wie auf einem Schachbrett: 18 und 18 Felder. | Evet. Tabloda çift ve tek, satranç tahtası gibi sırayla geliyor: on sekize on sekiz kare. [CHECK] | Genau. Du hast Felder gezählt, nicht Summen. | Aynen. Toplamları değil, kareleri saydın. |
| misconception | Nein. Lina hat sechs Summen, Deniz nur fünf. Also bekommt Lina öfter eine. | Hayır. Lina'nın altı toplamı var, Deniz'in beş. O yüzden Lina daha sık alır. | Hmm, mal in deinem Gitter alle geraden Felder an. Wie viele sind es? | Hmm, tablonda bütün çift kareleri boya. Kaç tane? |
| misconception | Nein. Die 7 kommt am meisten, also ist es für Deniz besser. | Hayır. En çok 7 geliyor, o yüzden Deniz için daha iyi. | Hmm, die 7 hat 6 Felder. Aber Lina hat 6 und 8 mit je 5. Zähl alles zusammen. | Hmm, yedinin altı karesi var. Ama Lina'nın altısında ve sekizinde beşer kare var. Hepsini topla. [CHECK] |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Zeichne das Gitter. Zähl Felder, nicht Summen. | Tabloyu çiz. Toplamları değil, kareleri say. |
| 2 | picture | The grid with the diagonal of 7s lit up (6 cells) | Tabloda 7'lerin çaprazı yanıyor (6 kare) [picture only] |
| 3 | first step | Die 7 hat 6 Felder. Wie viele Felder brauchst du noch bis 18? | Yedinin altı karesi var. On sekize kaç kare daha lazım? |

**Career card** (the only one in version 1, optional):
- DE: Menschen, die Spiele erfinden, prüfen genau das, bevor ein Spiel in den Laden kommt.
- TR: Oyun tasarlayan insanlar, bir oyun mağazaya gelmeden önce tam olarak bunu kontrol eder. [CHECK]

**Away task.** Report-back: the `BUILD` step (checked). Twin: the on-screen grid, where she types
or clicks the 36 sums herself before choosing; same question and answer. No idle clock while she
draws.

**Mission (say it at home).**
- DE: Spiel dein Spiel mit Mama, Papa oder Lina. Fühlt es sich gerecht an? Erklär ihnen, warum es gerecht ist.
- TR: Oyununu Anne, Baba ya da Lina ile oyna. Adil gibi geliyor mu? Neden adil olduğunu onlara anlat.

**Alternative Gipfel for D1:** Gemini scenario 16, "Crack any secret in 5 questions" (binary search
with 32 stones and a worst-case chooser). It needs a new `GAME` interaction; the fair-game design
reuses the grid from D1-H1 and only needs `BUILD` with a rule.

---

## 5. Thread L1: Eins und viele / Bir ve çok

### 5.0 Opener: a letter from Babaanne (the real problem)

The text below is the default. The parent may ask the real Babaanne to write or record the letter
instead (decided 2026-12-04).

- **Letter TR (shown in Turkish, Yelda reads it):** Canım, bahçemize her sabah üç kedi geliyor. Kediler süt istiyor. Dede onlara iki kap su koydu. Sen bize ne yazacaksın? Sevgiler, Babaanne [CHECK]
- **Help line DE:** Babaanne schreibt über die Katzen in ihrem Garten. Am Ende dieses Weges schreibst du ihr und Dede eine Karte auf Türkisch.
- **Help line TR:** Babaanne bahçesindeki kedileri anlatıyor. Bu yolun sonunda ona ve Dede'ye Türkçe bir kart yazacaksın. [CHECK]

| Moment | Mood | DE | TR |
|---|---|---|---|
| Opener | curious | Ein Brief von Babaanne! Wollen wir zurückschreiben? | Babaanne'den mektup var! Cevap yazalım mı? [CHECK] |

### 5.1 L1-W Ein Apfel, viele Äpfel / Bir elma, çok elma

| Field | Value |
|---|---|
| Level | Weg / yol, skippable |
| Channel | screen; awayFromScreen: no |
| Purpose | Werkzeug. Now: she sees where the Turkish "many" sits before she writes to Babaanne |
| Tool | ZE Zerlegen / Parçala (saw the word: elma, lar) |
| Production | no |
| Meta moment | none |
| callbackTo | none |
| Source | language-modules.md A1.1 and A1.4 |

**Task card**
- DE: Klick auf «mehr». Aus einem Ding werden viele. Schau auf beide Sprachen: Apfel, Äpfel und {tr:elma, elmalar}. Katze, Katzen und {tr:kedi, kediler}. Haus, Häuser und {tr:ev, evler}. In welcher Sprache bleibt das Wort vorne immer gleich, und nur hinten kommt ein Stück dazu?
- TR: «Daha çok» düğmesine tıkla. Bir şey çoğalıyor. İki dile de bak: elma, elmalar ve {de:Apfel, Äpfel}. Kedi, kediler ve {de:Katze, Katzen}. Ev, evler ve {de:Haus, Häuser}. Hangi dilde kelimenin başı hep aynı kalıyor ve sadece sonuna bir parça ekleniyor?

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | curious | Einer, viele. Was passiert mit dem Wort? | Bir tane, çok tane. Kelimeye ne oluyor? |
| Right | happy | Türkisch hängt immer hinten ein Schwänzchen an. | Türkçe hep sona bir kuyruk takıyor. |

**Interaction.** The "mehr" button adds objects on a plate; the word cards change, and the Turkish
tail slides in as a separate coloured piece. Three answer cards.

**Answer.** `CHOICE`: Türkisch / Türkçe (correct), Deutsch / Almanca, beide / ikisi de.

**Why** (light)

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Deutsch ändert manchmal auch innen: Apfel, Äpfel. Türkisch nur hinten. | Almanca bazen içini de değiştiriyor: {de:Apfel, Äpfel}. Türkçe sadece sonunu. | Genau. Die zwei Pünktchen auf dem Ä sind ein deutscher Trick. | Aynen. {de:Ä} harfinin üstündeki noktalar Almancanın bir numarası. |
| misconception | Deutsch hängt auch immer nur hinten etwas an. Katze, Katzen. | Almanca da hep sadece sona bir şey ekler. {de:Katze, Katzen}. | Hmm, schau auf Apfel und Äpfel. Was ist anders, ausser hinten? | Hmm, {de:Apfel} ve {de:Äpfel} kelimelerine bak. Sondan başka ne değişmiş? |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Säg das Wort in zwei Teile: Was ist neu? | Kelimeyi ikiye böl: Yeni olan ne? |
| 2 | picture | The new pieces light up in colour in both languages | İki dilde de yeni parçalar renkli yanar [picture only] |
| 3 | first step | Schau nur auf {tr:elma} und {tr:elmalar}. Wo ist das neue Stück? | Sadece elma ve elmalar kelimelerine bak. Yeni parça nerede? |

### 5.2 L1-H1 ler oder lar? / -ler mi, -lar mı?

| Field | Value |
|---|---|
| Level | Hügel / tepe |
| Channel | screen (Yelda reads every word she builds); awayFromScreen: no |
| Purpose | Werkzeug. Now: she can say the right plural for words she has never heard |
| Tool | MU Muster suchen / Örüntü ara |
| Production | no |
| Meta moment | none |
| callbackTo | L1-W |
| Source | language-modules.md A1.2 and A1.6; challenge-language.md L1.1 |

**Task card**
- DE: Zwei Körbe: {tr:ler} und {tr:lar}. Acht Wörter: {tr:kedi, ev, gül, kalem, elma, kuş, top, kitap}. Häng an jedes Wort ein Schwänzchen. Ein Schwänzchen, das nicht passt, rutscht wieder ab. Wenn alle hängen, such die Regel. Dann sag die Mehrzahl von zwei neuen Wörtern: {tr:okul} und {tr:deniz}.
- TR: İki sepet var: -ler ve -lar. Sekiz kelime var: kedi, ev, gül, kalem, elma, kuş, top, kitap. Her kelimeye bir kuyruk tak. Uymayan kuyruk kayıp düşüyor. Hepsi takılınca kuralı bul. Sonra iki yeni kelimenin çoğulunu söyle: okul ve deniz.

The `say` field for the tails is "ler" and "lar", never "-ler" (style guide C7).

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | curious | Zwei Schwänzchen. Welches gehört zu welchem Wort? | İki kuyruk var. Hangisi hangi kelimenin? |
| Right | happy | Du hast die Regel gefunden. Sie passt sogar zu neuen Wörtern. | Kuralı buldun. Yeni kelimelere bile uyuyor. |
| Deniz link | happy | {tr:deniz} heisst Meer. Und viele Meere sind {tr:denizler}. | Deniz aynı zamanda bir isim. Çok deniz, denizler. [CHECK] |

**Interaction.** Drag (or click, or keyboard) a tail onto each word; Yelda reads the result; a tail
that does not fit wobbles and slides off, with no mark. When all eight hang, the last vowel of each
word lights up: a, ı, o, u in one colour, e, i, ö, ü in another. The letters are tiles read by
Yelda. Then the why step, then two new words to complete.

**Answer.** Sorted: ler: kediler, evler, güller, kalemler. lar: elmalar, kuşlar, toplar, kitaplar.
`WHY` below. Then `CHOICE` per new word: okullar (not okuller), denizler (not denizlar).

**Why** (question: Was entscheidet, ob ler oder lar kommt? / -ler mi -lar mı geleceğine ne karar veriyor?)

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Der letzte Selbstlaut. Bei a, ı, o, u kommt {tr:lar}, bei e, i, ö, ü kommt {tr:ler}. | Son sesli harf. a, ı, o, u ise -lar, e, i, ö, ü ise -ler gelir. | Genau. Das Schwänzchen hört auf den letzten Selbstlaut. | Aynen. Kuyruk son sesli harfi dinliyor. |
| misconception | Der erste Selbstlaut entscheidet. | İlk sesli harf karar verir. | Hmm, schau {tr:kalem}: zuerst a, am Schluss e. Welches Schwänzchen hat es bekommen? | Hmm, kaleme bak: önce a, en sonda e. Hangi kuyruğu aldı? [CHECK] |
| misconception | Wörter mit einem a bekommen {tr:lar}. | İçinde a olan kelimeler -lar alır. | Hmm, in {tr:kalem} ist auch ein a. Und? | Hmm, kalem kelimesinde de a var. Peki? |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Leg alle {tr:lar}-Wörter nebeneinander. Was haben sie gemeinsam? | -lar alan kelimeleri yan yana koy. Ortak noktaları ne? |
| 2 | picture | The last vowels light up in their two colours | Son sesli harfler iki renkte yanar [picture only] |
| 3 | first step | Sag {tr:kitap} langsam. Welcher Selbstlaut kommt zuletzt? | Kitap kelimesini yavaşça söyle. En son hangi sesli harf geliyor? |

**Mission (look for it, the real cat: observation only).**
- DE: Schau unsere Katze an. Sie hat Ohren, Augen, Schnurrhaare und Pfoten: {tr:kulak, göz, bıyık, pati}. Welches Schwänzchen bekommt jedes Wort? KI-tty fragt dich beim nächsten Mal.
- TR: Kedimize bak. Kulakları, gözleri, bıyıkları ve patileri var. Bu kelimeler hangi kuyruğu alıyor: kulak, göz, bıyık, pati? KI-tty bir dahaki sefere soracak. [CHECK]

Answer for the recall card (section 6.2): kulaklar, gözler, bıyıklar, patiler.

### 5.3 L1-H2 Vorne oder hinten? / Önde mi, arkada mı?

| Field | Value |
|---|---|
| Level | Hügel / tepe |
| Channel | body (leans forward or back), voice (says the vowels); awayFromScreen: yes |
| Purpose | Staunen. Now: she can feel the rule in her own mouth, so she never has to learn it by heart |
| Tool | KS Kleine Schwester / Küçük kardeş (only the last vowel, not the whole word) |
| Production | yes (says the vowels and words aloud) |
| Meta moment | steepness check, only if a level jump is being considered |
| Materials | space to stand |
| callbackTo | L1-H1 |
| Source | challenge-language.md L1.3 (front and back in the mouth); modality-movement.md P4 Freeze and sort; modality-voice.md C4 (the chameleon chant, used as the mission) |

**Task card**
- DE: Stell dich hin. Sag {tr:i}, dann {tr:ı}. Sag {tr:e}, dann {tr:a}. Wo ist deine Zunge? KI-tty sagt gleich acht Wörter. Hör auf den letzten Selbstlaut. Ist die Zunge vorne, lehnst du dich nach vorne. Ist sie hinten, lehnst du dich nach hinten. Danach sortierst du die Wörter auf dem Bildschirm.
- TR: Ayağa kalk. Önce i, sonra ı de. Önce e, sonra a de. Dilin nerede? KI-tty birazdan sekiz kelime söyleyecek. Son sesli harfi dinle. Dilin öndeyse öne eğil. Arkadaysa arkaya eğil. Sonra kelimeleri ekranda ayır.

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | curious | Sag {tr:i}, dann {tr:ı}. Was macht deine Zunge? | Önce i, sonra ı de. Dilin ne yapıyor? |
| Away card | curious | Hör zu. Vorne oder hinten? | Dinle. Önde mi, arkada mı? |
| Discovery named | happy | Schnurr! Die Zunge entscheidet. Das nennt man Vokalharmonie. | Mır mır! Dil karar veriyor. Buna ünlü uyumu denir. |

**Interaction.** On screen, KI-tty demonstrates the lean with a comic wobble. The mission card
(large, readable from across the room) shows two pictures: leaning forward, leaning back. KI-tty
says the eight words with pauses ("Nochmal hören" replays them). Back: `SORT` the same words into
"vorne / önde" and "hinten / arkada", then `CHOICE` which group takes ler, then the why step and
the "name it" line.

**Words.** çiçek, deniz, göl, köprü (front); okul, kuzu, kız, bardak (back).

**Answer.** `SORT` vorne {çiçek, deniz, göl, köprü}, hinten {okul, kuzu, kız, bardak}. `CHOICE`:
ler goes with vorne (çiçekler, denizler, göller, köprüler; okullar, kuzular, kızlar, bardaklar).

**Why** (question: Warum bekommen {tr:o} und {tr:u} dasselbe Schwänzchen wie {tr:a}? / o ve u neden a ile aynı kuyruğu alıyor?)

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Bei {tr:a, ı, o} und {tr:u} ist die Zunge hinten. | a, ı, o ve u'da dil arkada. | Genau. Vorne oder hinten, das ist die ganze Frage. | Aynen. Önde mi arkada mı, bütün soru bu. |
| misconception | Weil man bei {tr:o} und {tr:u} den Mund rund macht. | Çünkü o ve u'da ağız yuvarlak oluyor. | Hmm, bei {tr:ö} und {tr:ü} ist der Mund auch rund. Welches Schwänzchen bekommt {tr:göl}? | Hmm, ö ve ü'de de ağız yuvarlak. Göl hangi kuyruğu alıyor? |

The rounded-lips idea is kept for L1-G, where it becomes the second question.

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Kleine Schwester: Sag nur den letzten Selbstlaut, ganz langsam. | Küçük kardeş: Sadece son sesli harfi söyle, çok yavaş. |
| 2 | picture | A mouth from the side, tongue forward for i, back for ı | Yandan bir ağız: i'de dil önde, ı'da arkada [picture only] |
| 3 | first step | Sag {tr:i}, dann {tr:ı}. Spürst du, wie die Zunge nach hinten rutscht? | Önce i, sonra ı de. Dilin geriye kaydığını hissediyor musun? |

**Away task.** Report-back: `SORT` and `CHOICE` (checked). Twin "im Sitzen": a hand forward or a
hand back instead of leaning. Silent twin: the words appear on cards on screen, she reads them
silently and uses the hand signs. Same answer. No idle clock while she stands.

**Mission (say it at home): the chameleon chant.**
- DE: Mama oder Papa sagt ein türkisches Wort, du sagst die Mehrzahl. Dann tauscht ihr. Einmal sagt der Erwachsene absichtlich ein Schwänzchen, das nicht passt. Findest du es?
- TR: Annen ya da baban Türkçe bir kelime söylesin, sen çoğulunu söyle. Sonra yer değiştirin. Büyük olan bir kere bilerek uymayan bir kuyruk söyleyebilir. Bulabilecek misin? [CHECK]

### 5.4 L1-B1 KI-ttys neue Regel / KI-tty'nin yeni kuralı

| Field | Value |
|---|---|
| Level | Berg / dağ |
| Channel | hands (cuts or writes cards, sorts them on the table, writes plurals); awayFromScreen: yes |
| Purpose | Training. Now: she can check anyone's rule, even KI-tty's, against the evidence |
| Tool | VE Kann das sein? / Bu olabilir mi? |
| Production | yes (writes eight plurals) |
| Meta moment | tool pick before |
| Materials | printable card sheet S6 or eight paper slips, round-tipped children's scissors, pencil |
| Claim frame | yes (KI-tty is wrong) |
| callbackTo | L1-H1, L1-H2 |
| Source | modality-hands.md H-S4 (Listen to the last vowel); challenge-language.md L1.4 |

**Task card**
- DE: KI-tty hat eine neue Regel und schreibt {tr:kalemlar} und {tr:otobüslar}. Schneide die acht Karten aus oder schreib sie selbst: {tr:kalem, kitap, otobüs, telefon, domates, çocuk} und zwei Fantasiewörter, {tr:zarigüm} und {tr:pötibuka}. Sortier sie auf dem Tisch in einen {tr:ler}-Haufen und einen {tr:lar}-Haufen. Schreib die Mehrzahl auf die Rückseite. Dann prüf KI-ttys Regel.
- TR: KI-tty'nin yeni bir kuralı var ve kalemlar, otobüslar diye yazıyor. Sekiz kartı kes ya da kendin yaz: kalem, kitap, otobüs, telefon, domates, çocuk ve iki uydurma kelime, zarigüm ve pötibuka. Masada bir -ler yığını ve bir -lar yığını yap. Çoğulu kartın arkasına yaz. Sonra KI-tty'nin kuralını kontrol et. [CHECK zarigüm and pötibuka are not real or rude words]

| Moment | Mood | DE | TR |
|---|---|---|---|
| Claim (frame) | proud, grown-up | Meine Regel: Der erste Selbstlaut entscheidet. | Benim kuralım: İlk sesli harf karar verir. |
| Away card | thinking, grown-up | Sortier die Karten. Dann prüf meine Regel. | Kartları ayır. Sonra kuralımı kontrol et. |
| After the why | happy, grown-up | Oh! Da habe ich mich vertan. Das Schwänzchen hängt am Ende, also hört es aufs Ende. | Aa! Yanılmışım. Kuyruk sonda duruyor, o yüzden sonu dinliyor. [CHECK] |

**Interaction.** Away: cut, sort, write. Back: `SORT` the eight word tiles into two baskets
(checked), then "Hat KI-tty recht?", then the why step. Writing on the cards is self-checked
against KI-tty's card backs shown on screen; typed answers are not required.

**Answer.** `SORT` ler {kalem, otobüs, domates, zarigüm}; lar {kitap, telefon, çocuk, pötibuka}.
KI-tty's rule predicts the right tail only for çocuk. `CHOICE`: KI-tty is not right.

**Why**

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Das Schwänzchen hört auf den letzten Selbstlaut, weil es direkt daneben hängt. | Kuyruk son sesli harfi dinler, çünkü hemen yanında duruyor. | Genau. Und bei {tr:çocuk} hatte meine Regel nur Glück. | Aynen. Çocuk kelimesinde kuralım sadece şanslıydı. |
| misconception | Der erste Selbstlaut ist der wichtigste, weil man ihn zuerst hört. | İlk sesli harf en önemlisidir, çünkü onu önce duyarız. | Hmm, sag {tr:domates} laut. Welches Schwänzchen klingt richtig, und welcher Selbstlaut steht am Schluss? | Hmm, domates kelimesini yüksek sesle söyle. Hangi kuyruk doğru geliyor, sonda hangi sesli harf var? [CHECK] |
| misconception | Lange Wörter bekommen {tr:lar}. | Uzun kelimeler -lar alır. | Hmm, {tr:domates} ist lang. Welchen Haufen hat es bekommen? | Hmm, domates uzun bir kelime. Hangi yığına gitti? |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Prüf KI-ttys Regel an einem Wort, bei dem der erste und der letzte Selbstlaut verschieden sind. | KI-tty'nin kuralını, ilk ve son sesli harfi farklı olan bir kelimeyle kontrol et. |
| 2 | picture | A finger points to the last vowel on each card | Her kartta bir parmak son sesli harfi gösteriyor [picture only] |
| 3 | first step | Sag {tr:kalem} langsam. Welcher Selbstlaut kommt zuletzt? | Kalem kelimesini yavaşça söyle. En son hangi sesli harf geliyor? |

**Away task.** Report-back: `SORT` (checked). Twin: the same eight cards on screen, sorted by drag,
click or keyboard; the plurals typed with the Turkish letter bar instead of written. A word typed
without ç, ş, ğ, ı, ö or ü gets the "missing accessory" hint, never "wrong" (synthesis 1.7). No
idle clock while she cuts and writes.

**Mission (say it at home).**
- DE: Erfinde ein Fantasiewort. Frag Papa, wie viele davon heissen. Passt seine Regel zu deiner?
- TR: Uydurma bir kelime bul. Babana çoğulunu sor. Onun kuralı seninkine uyuyor mu?

### 5.5 L1-B2 Eine Karte für Dede und Babaanne / Dede ve Babaanne için bir kart

| Field | Value |
|---|---|
| Level | Berg / dağ |
| Channel | screen (gap sentences), then hands (writes a real card); awayFromScreen: yes, for the writing |
| Purpose | Werkzeug. Now: Dede and Babaanne really read her card and answer (the parent sends it by post or as a photo; the app never asks) |
| Tool | ZE Zerlegen / Parçala (each word is a stem plus a tail, and after a number there is no tail) |
| Production | yes (writes a short Turkish card for real readers) |
| Meta moment | none |
| Materials | a postcard or a page of the KI-tty notebook, pencil |
| Claim frame | yes (KI-tty is right) |
| callbackTo | the opener (Babaanne's letter); L1-H1 |
| Source | language-modules.md A1.5 ("3 elmalar"); modality-hands.md H-C7 and H-W6 (writing for Dede and Babaanne) |

Written Turkish is not pushed (synthesis section 3, point 4): the card is two short sentences, and
the twin lets her lay word tiles instead of writing.

**Task card**
- DE: Lies Babaannes Brief noch einmal. KI-tty hat etwas bemerkt. Prüf, ob sie recht hat. Dann füll vier Lücken. Am Schluss schreibst du Dede und Babaanne eine Karte mit zwei Sätzen: einer mit einer Zahl, einer mit vielen.
- TR: Babaanne'nin mektubunu bir daha oku. KI-tty bir şey fark etti. Haklı mı, kontrol et. Sonra dört boşluğu doldur. En sonunda Dede ve Babaanne'ye iki cümlelik bir kart yaz: biri sayılı, biri çoğul. [CHECK]

| Moment | Mood | DE | TR |
|---|---|---|---|
| Claim (frame) | proud, grown-up | Ich glaube: Nach einer Zahl lässt Türkisch das Schwänzchen weg. Deutsch nicht. | Bence Türkçe sayıdan sonra kuyruğu kullanmıyor. Almanca kullanıyor. [CHECK] |
| After checking | happy, grown-up | Drei Katzen, {tr:üç kedi}. Deutsch sagt viele zweimal, Türkisch einmal. | {de:Drei Katzen}, üç kedi. Almanca çokluğu iki kere söylüyor, Türkçe bir kere. |
| Away card | curious | Schreib zwei Sätze für Dede und Babaanne. | Dede ve Babaanne için iki cümle yaz. |

**Interaction.**
1. Babaanne's letter is shown again (from the opener). KI-tty's claim. `CHOICE` and why.
2. Four gap sentences with picture support, tiles to choose (below).
3. Away: she writes the card. Frames on the card: "Merhaba Dede ve Babaanne!", "Bugün ___ ___ gördüm." (a number and a thing), "___ çok güzel." (the many form), "Sevgiler, ___". She may choose her own words.
4. Back: she types the two key words from her card (the thing after the number, and its many form) with the letter bar. The app checks them by rule.
5. A parent sends the card by post or as a photo from a parent's phone. When Dede and Babaanne answer, that is the reaction.

**Gap sentences** (`CHOICE` each; the picture decides between one and many) [CHECK all four]

| # | Sentence and picture | Tiles | Correct |
|---|---|---|---|
| 1 | Çantamda üç ___ var. (three pencils) | kalem / kalemler | kalem |
| 2 | Bu ___ benim. (the same three pencils, pointed at) | kalem / kalemler | kalemler |
| 3 | Bahçede iki ___ var. (two birds) | kuş / kuşlar / kuşler | kuş |
| 4 | ___ ağaçta uyuyor. (the same two birds, asleep) | Kuş / Kuşlar / Kuşler | Kuşlar |

Gap reactions: after a number with a tail, DE "Hmm, die Zahl sagt schon: viele. Braucht es noch ein
Schwänzchen?" / TR "Hmm, sayı zaten çok olduğunu söylüyor. Bir kuyruk daha lazım mı?"; for kuşler,
DE "Hmm, sag {tr:kuş} langsam. Vorne oder hinten?" / TR "Hmm, kuş kelimesini yavaşça söyle. Önde mi,
arkada mı?"

**Answer.**
- Claim: KI-tty is right. `WHY` below.
- Gaps: as in the table.
- Typed words (rule check, no stored answer): word 1 has no ler or lar ending; word 2 equals word 1 plus the tail its last vowel needs (a, ı, o, u: lar; e, i, ö, ü: ler). If word 1 already ends in ler or lar: DE "Hmm, nach einer Zahl, braucht es da ein Schwänzchen?" / TR "Hmm, sayıdan sonra kuyruk lazım mı?". The card itself is never checked (`MYWAY`).

**Why**

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Die Zahl sagt schon, dass es viele sind. | Sayı zaten çok olduğunu söylüyor. | Genau. Türkisch sagt es nicht zweimal. | Aynen. Türkçe bunu iki kere söylemiyor. |
| misconception | Nur nach kleinen Zahlen fällt das Schwänzchen weg. | Kuyruk sadece küçük sayılardan sonra düşer. | Hmm, frag Babaanne in Gedanken: zehn Katzen. Sagt sie {tr:on kedi} oder {tr:on kediler}? | Hmm, Babaanne'yi düşün: on kedi mi der, on kediler mi? [CHECK] |
| misconception | Im Brief fehlt das Schwänzchen. Babaanne hat es vergessen. | Mektupta kuyruk eksik. Babaanne unutmuş. | Hmm, im nächsten Satz schreibt sie {tr:kediler}. Sie kennt das Schwänzchen also. | Hmm, bir sonraki cümlede kediler yazıyor. Demek ki kuyruğu biliyor. |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Säg jedes Wort: Gibt es eine Zahl davor? Dann kein Schwänzchen. | Her kelimeyi parçala: Önünde sayı var mı? O zaman kuyruk yok. |
| 2 | picture | Babaanne's letter with üç kedi and kediler highlighted | Babaanne'nin mektubunda üç kedi ve kediler işaretli [picture only] |
| 3 | first step | Such im Brief alle Zahlen. Was steht direkt danach? | Mektuptaki bütün sayıları bul. Hemen arkasında ne var? |

**Self-check before sending** (ticks, nothing stored)
- DE: Steht nach einer Zahl kein Schwänzchen? Passt jedes Schwänzchen zum letzten Selbstlaut? Hast du ç, ş, ğ, ı, ö und ü gesetzt?
- TR: Sayıdan sonra kuyruk yok mu? Her kuyruk son sesli harfe uyuyor mu? ç, ş, ğ, ı, ö ve ü harflerini yazdın mı?

**Away task.** Report-back: the two typed words (rule-checked). Twin: she builds the card on screen
from word tiles and the letter bar; same checks. No idle clock while she writes.

**Mission (look for it).**
- DE: Wenn Dede und Babaanne antworten: Such in ihrer Antwort Wörter mit {tr:ler} oder {tr:lar} und Wörter nach einer Zahl.
- TR: Dede ve Babaanne cevap verince, cevaplarında -ler ya da -lar alan kelimeleri ve sayıdan sonra gelen kelimeleri bul.

### 5.6 L1-G Der Fantasie-Zoo / Hayali hayvanat bahçesi

| Field | Value |
|---|---|
| Level | Gipfel / zirve, optional, may be parked |
| Channel | screen, hands (draws her own animal); awayFromScreen: yes, for the drawing |
| Purpose | Staunen. Now: she can predict Turkish endings for words nobody has ever said, and invent her own |
| Tool | MU Muster suchen / Örüntü ara (a rule for cases too far to remember) |
| Production | yes (invents an animal, names it, gives its forms) |
| Meta moment | none |
| Materials | KI-tty notebook, pencils |
| Claim frame | yes (KI-tty is wrong) |
| callbackTo | L1-H2 (round lips were not the answer then) |
| Source | challenge-language.md L1.4 (Fantasie-Zoo) and L1.2 (four bowls); language-modules.md A1.6 |

**Task card**
- DE: KI-tty hat einen Zoo mit erfundenen Tieren: {tr:zumbur, pöfte, kirlak, mügül}. 1. Wie heissen viele davon? 2. Im Zoo gibt es Gärten mit den Tieren. Auf Türkisch heisst ein Garten mit Zumburen {tr:zumburlu bahçe}. Wie heissen die anderen Gärten? 3. Erfinde dein eigenes Tier, zeichne es und gib ihm einen Namen.
- TR: KI-tty'nin uydurma hayvanlardan oluşan bir hayvanat bahçesi var: zumbur, pöfte, kirlak, mügül. 1. Çok olunca ne denir? 2. Hayvanat bahçesinde bu hayvanların olduğu bahçeler var. İçinde zumbur olan bahçeye zumburlu bahçe denir. Öbür bahçelere ne denir? 3. Kendi hayvanını uydur, çiz ve ona bir isim ver. [CHECK the four invented words are not real or rude words]

| Moment | Mood | DE | TR |
|---|---|---|---|
| Start | curious, grown-up | Diese Tiere hat noch nie jemand gesehen. Deine Regel schon. | Bu hayvanları kimse görmedi. Ama kuralın onları tanıyor. [CHECK] |
| Claim (frame) | proud, grown-up | Für {tr:li} reichen sicher zwei Schwänzchen: {tr:li} und {tr:lı}. Wie bei {tr:ler} und {tr:lar}. | Bence -li için de iki kuyruk yeter: -li ve -lı. Tıpkı -ler ve -lar gibi. [CHECK] |
| After the evidence | happy, grown-up | Oh! Da habe ich mich vertan. Dieses Chamäleon hat vier Farben. | Aa! Yanılmışım. Bu bukalemunun dört rengi var. |
| Her own animal works | happy | Schnurr! Dein Tier gab es gestern noch nicht. Die Regel kennt es schon. | Mır mır! Senin hayvanın dün yoktu. Kural onu şimdiden tanıyor. [CHECK] |

**Interaction** (four steps; parked attempts stay in the Gipfelbuch).
1. `BUILD` plural tails for the four animals (two tiles each).
2. KI-tty's claim. Evidence cards from a Turkish bakery, read by Yelda: peynirli, çikolatalı, tuzlu, sütlü. `CHOICE` how many tails (two, three, four). Then the why step.
3. `BUILD` the "with" tail for the four animals from four tiles: li, lı, lu, lü. The vowel house (two wings, front and back; two rooms each, flat and round) stays visible in a corner.
4. Away: she draws her animal. Back: she types its name with the letter bar and chooses its plural tail and its "with" tail. The app checks by rule from the last vowel of what she typed.

**Answer.**
- Step 1: zumburlar, pöfteler, kirlaklar, mügüller.
- Step 2: `CHOICE` four. KI-tty is not right.
- Step 3: zumburlu, pöfteli, kirlaklı, mügüllü.
- Step 4 rule: last vowel a or ı: lar, lı; o or u: lar, lu; e or i: ler, li; ö or ü: ler, lü. If the typed name has no vowel: DE "Hmm, dein Tier braucht einen Selbstlaut. Sonst weiss das Schwänzchen nicht, wohin es hört." / TR "Hmm, hayvanının bir sesli harfe ihtiyacı var. Yoksa kuyruk neyi dinleyeceğini bilmez." [CHECK]. (A real loanword with an exception, such as saat, is unlikely as an invented name and is not handled in version 1.)

**Why** (question: Welche zweite Frage braucht das Schwänzchen mit vier Farben? / Dört renkli kuyruk hangi ikinci soruyu soruyor?)

| | DE | TR | Reaction DE | Reaction TR |
|---|---|---|---|---|
| correct | Ist der Mund rund oder breit? | Ağız yuvarlak mı, düz mü? | Genau. Vorne oder hinten, und rund oder breit. Zwei Fragen, vier Farben. | Aynen. Önde mi arkada mı, yuvarlak mı düz mü. İki soru, dört renk. |
| misconception | Ist das Wort lang oder kurz? | Kelime uzun mu, kısa mı? | Hmm, {tr:tuzlu} und {tr:çikolatalı}: ein kurzes und ein langes Wort. Liegt es daran? | Hmm, tuzlu ve çikolatalı: biri kısa, biri uzun. Sebep bu mu? |
| misconception | Hört das Wort mit einem Konsonanten auf? | Kelime sessiz harfle mi bitiyor? | Hmm, {tr:tuzlu} und {tr:peynirli} enden beide mit einem Konsonanten. Bekommen sie dasselbe Schwänzchen? | Hmm, tuz da peynir de sessiz harfle bitiyor. Aynı kuyruğu mu alıyorlar? |

**Hints**

| # | Kind | DE | TR |
|---|---|---|---|
| 1 | strategy | Leg alle Wörter mit {tr:lu} nebeneinander. Was ist bei ihrem letzten Selbstlaut gleich? | -lu alan kelimeleri yan yana koy. Son sesli harflerinde ortak olan ne? |
| 2 | picture | The vowel house: front and back wings, flat and round rooms | Sesli harflerin evi: ön ve arka kanat, düz ve yuvarlak odalar [picture only] |
| 3 | first step | {tr:tuzlu}: Der letzte Selbstlaut ist {tr:u}, hinten und rund. Welches erfundene Tier endet auch so? | Tuzlu: Son sesli harf u, arkada ve yuvarlak. Hangi uydurma hayvan da böyle bitiyor? |

**Away task.** Report-back: the typed name and its two tails (rule-checked). Twin: she builds the
name from letter tiles on screen and draws with the drawing tool. No idle clock while she draws.

**Mission (say it at home).**
- DE: Stell Dede und Babaanne dein Tier vor. Sag ihnen den Namen und frag: Wie heissen viele davon? Passt ihre Antwort zu deiner Regel?
- TR: Hayvanını Dede ve Babaanne ile tanıştır. Adını söyle ve sor: Çok olunca ne denir? Cevapları senin kuralına uyuyor mu? [CHECK]

---

## 6. Two weeks of sessions

### 6.1 The shape of every session (15 to 25 minutes)

1. **Warm-up** (2 to 4 minutes): a Weg, or a recall card (6.2) on an earlier idea. Skippable.
2. **One or two new tasks**, one of them the **peak** (a Berg, or a Gipfel she chose). On a tired day there is no peak, and KI-tty may suggest a cosy Weg and Hügel day herself.
3. **Cool-down** that ends on a success: a recall card she will almost surely get, or one of her own creations coming back (her drawing, her 24 ways, her animal).
4. **One reflection**, a single question, skippable (6.3).

Every session has an away block (marked *). A Gipfel is offered only once she has finished that
thread's Berg, at most one per session and at most three a week; she picks it on the map or parks
it. Nothing on screen shows time, a count or a level.

### 6.2 Recall cards (warm-up and cool-down)

One step each, rule-checked, no new idea. KI-tty frames them as "Ich habe es vergessen. Weisst du es
noch?" / "Unuttum. Sen hatırlıyor musun?"

| Id | After | DE | TR | Answer |
|---|---|---|---|---|
| R-M1a | M1-H1 | Darf man bei 6 mal 7 tauschen? | Altı kere yedide yer değiştirebilir miyiz? [CHECK] | `CHOICE` ja / evet |
| R-M1b | M1-H2 | Wo kommt die Klammer hin, damit 2 + 5 × 2 genau 14 gibt? | 2 + 5 × 2 işleminin tam 14 etmesi için parantez nereye gelir? [CHECK] | `CHOICE` (2 + 5) × 2 |
| R-D1a | D1-H1 | Wie viele Paare geben 7 bei zwei Würfeln? (with real dice: away twin) | İki zarla kaç çift 7 eder? | `NUM` 6 |
| R-D1b | D1-H2 | Dreimal Zahl hintereinander. Was kommt jetzt eher? | Üst üste üç kere yazı geldi. Şimdi hangisi daha olası? | `CHOICE` beide gleich / ikisi de aynı |
| R-L1a | L1-H1 mission | Unsere Katze: {tr:kulak, göz, bıyık, pati}. Welches Schwänzchen? | Kedimiz: kulak, göz, bıyık, pati. Hangi kuyruk? | kulaklar, gözler, bıyıklar, patiler |
| R-L1b | L1-H1 | Zwei Fantasie-Tiere: {tr:momo} und {tr:kiki}. Wie heissen viele? | İki hayali hayvan: momo ve kiki. Çok olunca ne denir? | momolar, kikiler |

### 6.3 Reflection questions (one per session, rotating)

| DE | TR |
|---|---|
| Was hat dich heute überrascht? | Bugün seni ne şaşırttı? |
| Gibt es noch einen anderen Weg? | Başka bir yol var mı? |
| Was willst du Dede, Babaanne, Mama oder Papa zeigen? | Dede'ye, Babaanne'ye, Anne'ye ya da Baba'ya ne göstermek istersin? [CHECK] |
| Wo hast du heute KI-tty erwischt? | Bugün KI-tty'yi nerede yakaladın? |

### 6.4 The plan

Five sessions a week are offered; she can skip any day, and the order moves with her. Times are
rough guides for the parent, never shown.

| Session | Warm-up | New task(s) | Peak | Cool-down | About |
|---|---|---|---|---|---|
| **Week 1** | | | | | |
| S1 | M1 opener, M1-W | M1-H1, M1-H2* | none (first day) | L1-W (opens L1 with Babaanne's letter) | 20 min |
| S2 | D1 opener, D1-W | D1-H1*, L1-H1 | none | R-M1a | 20 min |
| S3 | R-L1a (her cat mission) | L1-H2* | M1-B1* | R-D1a | 22 min |
| S4 | R-M1b | D1-H2 | M1-B2* | R-L1b | 22 min |
| S5 | R-D1b | | L1-B1* | her own M1-H2 drawing comes back | 18 min |
| **Week 2** | | | | | |
| S6 | R-M1a with new numbers | | D1-B* | R-L1a | 20 min |
| S7 | R-D1a with real dice* | | L1-B2* (the card for Dede and Babaanne) | R-M1b | 22 min |
| S8 | R-L1b | | Gipfel 1, her choice from the map (M1-G shown first, since its Berg is oldest) | her 24 ways from S3 | 20 to 25 min |
| S9 | a recall card, away twin if the Gipfel is on screen* | | Gipfel 2, her choice, or a cosy day | a recall card | 20 min |
| S10 | a recall card* | | Gipfel 3, her choice, or a cosy day | "then and now": her first M1-W answer next to her Gipfel | 20 min |

Notes:
- **Away blocks.** S8 to S10: if the chosen Gipfel has its own away part (D1-G grid, L1-G drawing), that is the block; for M1-G the warm-up runs as an away twin (real dice or real cards).
- **Channels before each Gipfel.** By S8 she has met M1 in screen, hands, together and body; D1 in screen, hands, together and voice; L1 in screen, body, voice and hands. That meets the three-channel rule before every Gipfel.
- **Parking.** A Gipfel not chosen or not finished stays on the map with her attempts saved, and is offered again in week 3. Not solving a Gipfel is normal.
- **Weekly letter.** The parent's letter quotes her own explanations (M1-G aloud, D1-H2 aloud, her card to Dede and Babaanne), with no counts.

---

## 7. Open questions for the owner

1. Confirm the three threads (section 0.1), or name the alternatives. **Decided 2026-12-04: M1, D1 and L1.**
2. M1-G replaces 3, 3, 8, 8 with "prove 2, 2, 2, 2 cannot make 24" plus KI-tty's wrong claim about four 3s. Keep, or prefer Gemini's "Make 24 from 1, 3, 4, 6" (a Berg-style search, not a proof)?
3. D1-G: fair-game design (chosen), or binary search (Gemini 16, needs a new interaction)? **Decided 2026-12-04: fair-game design; binary search waits for T4 Algorithmen.**
4. The seven core tools only? **Decided 2026-12-04: yes.**
5. Cat sounds follow the style guide ("Schnurr!" in German, "Mır mır!" in Turkish) at four breakthroughs only. Enough, or none at all in version 1?
6. Should the real Babaanne write or record the opener letter for L1, and can the card in L1-B2 really be sent (post or a photo)? **Decided 2026-12-04: the written letter is the default and the real Babaanne may replace it; the card is real and the parent sends it by post or as a photo. The app never asks whether it was sent.**
7. Turkish names for Mama and Papa: "Anne" and "Baba" capitalised as names (as in the prototype), or "annen" and "baban" in the middle of a sentence (style guide open point 5)?
8. Class terms: Selbstlaut or Vokal; sesli harf or ünlü; the Turkish math words she knows (artı, eksi, kere or çarpı, bölü, parantez).
9. Materials for the KI-tty box: two dice of different colours, a 1-Franken coin, 10 bricks or buttons in two colours, a sock, playing cards, tape and 21 slips for the number street, a printer for sheet S6 (or handwritten cards).

---

## 8. All [CHECK] lines

Every line in this file marked [CHECK], 82 in all, with the task it belongs to. Most are
Turkish wording or term choices; a few are German term choices (Selbstlaut or Vokal) and
Turkish apostrophes after family names (style guide open point 5).

| # | Where | Row | Line |
|---|---|---|---|
| 1 | Section 1 rules |  | 4. **Claim frame.** Every deliberate claim is shown with the detective hat and the label "KI-tty behauptet" / "KI-tty iddia ediyor" [CHECK]. Instructions are never wrong on purpose. |
| 2 | Section 1 rules |  | 9. **Purpose.** Each thread opens with a real problem. Each task names its label (Werkzeug, Training or Staunen / alet, antrenman, merak [CHECK]) and one use she can see now. One career card in the whole version (D1-G). |
| 3 | Section 2 interface | Back from an away task | Döndüm [CHECK] |
| 4 | Section 2 interface | Silent twin | sessiz [CHECK] |
| 5 | Section 2 interface | Claim frame label | KI-tty iddia ediyor [CHECK] |
| 6 | Section 2 interface | Tool pick | Alet seç [CHECK] |
| 7 | Section 2 interface | Tool pick, skip | Hemen başlıyorum [CHECK] |
| 8 | Section 2 interface | Steepness check | düz / güzel tepe / duvar [CHECK] |
| 9 | Section 2 interface | Purpose labels | alet / antrenman / merak [CHECK] |
| 10 | M1 opener | Opener | Dede bir bilmece sordu. Alet lazım. [CHECK] |
| 11 | M1-W | Right | Artı ve kere aynı kalıyor. Eksi kalmıyor. [CHECK kere or çarpı] |
| 12 | M1-W | correct | Artıda ve kerede aynı şeyler var, sadece tersten sayılıyor. [CHECK] |
| 13 | M1-H1 | Claim (frame) | 4 eksi 4 ve 4 eksi 4: aynı! Demek eksi de değişebilir. [CHECK] |
| 14 | M1-H1 | correct | Bir hayır, birçok eveti yener. Çok iyi baktın! [CHECK] |
| 15 | M1-H2 |  | TR: Baba ara öğün için 2 tek kruvasan ve 3 paket alıyor. Her pakette 4 kruvasan var. Baba şöyle yazıyor: 2 + 3 × 4. Lina 20 buluyor, Baba 14 buluyor. Parantezi, Baba ne aldıysa ona uyacak yere koy. Sonra: Lina'nın hesabına hangi hikâye uyuyor? [CHECK ara öğün for Znüni] |
| 16 | M1-H2 |  | 2. Two story cards to match: A "2 einzelne Gipfeli und 3 Packungen mit je 4" / "2 tek kruvasan ve dörderli 3 paket" [CHECK]; B "2 Packungen und noch 3 Packungen, in jeder 4 Gipfeli" / "2 paket ve 3 paket daha, her pakette 4 kruvasan". |
| 17 | M1-H2 | correct | Aynen. Parantez yoksa önce çarpma yapılır. İnsanlar böyle anlaşmış. [CHECK] |
| 18 | M1-B1 | Start | Dede'nin oyunu. Önce gerçek kartlarla, sonra burada. [CHECK apostrophe] |
| 19 | M1-B1 | Claim (frame), after her first way | İddiaya girerim, dördün en sonda çarptığı bir yol da var. [CHECK] |
| 20 | M1-B1 | After two ways | Yirmi dörde iki yol. Parantezler de neyin önce geldiğini söyledi. [CHECK] |
| 21 | M1-B1 | 2 × 3 + 4 + 5 = 15 | Hmm, parantez yoksa makine önce çarpıyor. Fikrin nerede paranteze ihtiyaç duyuyor? [CHECK] |
| 22 | M1-B1 | correct | Testere tam bunu yapıyor: büyük bir sorudan küçük bir soru. [CHECK] |
| 23 | M1-B1 | misconception | 24, dörder saymada var, o yüzden sadece dörtlü yol var. [CHECK] |
| 24 | M1-B1 | 2 | 24 elma: bir kere altılı dört sıra, bir kere on ikili iki sıra. [CHECK dizi or sıra] |
| 25 | M1-B1 | 3 | Dördü kenara koy. 2, 3 ve 5 birlikte 6 yapabilir mi? [CHECK] |
| 26 | M1-B2 |  | TR: Önce çorap, sonra ayakkabı. Çıkarırken önce ayakkabı çıkar. KI-tty bir sayı tuttu. Makinesi iki adım yapıyor: önce artı 4, sonra iki katı. Sonunda KI-tty yirminin üstünde duruyor. Nereden başladı? Sayı yolunu sıfırdan yirmiye kadar yere diz. Yirminin üstüne çık ve makineyi geri sar. İki katını geri sarmak demek: sıfıra olan yolun yarısına gitmek. [CHECK] |
| 27 | M1-B2 | Claim (frame) | Aynı sırayla geri sarıyorum: önce eksi 4, sonra yarısı. Sekize varıyorum. [CHECK] |
| 28 | M1-B2 | She tests 8 | 8 artı 4, 12 eder, iki katı 24. Eyvah, yol yirmide bitiyor! [CHECK] |
| 29 | M1-B2 | Right | En son iki katı geldi, o yüzden önce o geri sarılır. [CHECK] |
| 30 | M1-B2 | correct | Aynen. Geriye gitmek, sırayı da ters çevirmek demek. [CHECK] |
| 31 | M1-B2 | misconception | Hmm, artı ve kere sayıların yerini değiştirir. Ama artı 4 ile iki katının yeri değişebilir mi? Altıyla dene. [CHECK] |
| 32 | M1-G | Start | Denemek iyi. Ama "asla" nasıl gösterilir? [CHECK] |
| 33 | M1-G | After 3 × 3 × 3 − 3 | Aa! Yanılmışım. Senin kanıtın ikiler için geçerli, her sayı için değil. [CHECK] |
| 34 | M1-G | s4 | Eksi, artıdan daha büyük yapmaz. [CHECK] |
| 35 | M1-G | correct | Dört tane 3 ile yirmi dörtten çok daha büyük olur: 3 × 3 × 3 × 3, 81 eder. [CHECK] |
| 36 | M1-G | correct | Aynen. Kanıtın şuna dayanıyor: En büyüğü yirmi dörtten küçük. [CHECK] |
| 37 | M1-G | misconception | Çünkü 24, üçer saymada var. [CHECK] |
| 38 | M1-G | misconception | Hmm, 24 ikişer saymada da var. İkilerde işe yaradı mı? [CHECK] |
| 39 | M1-G |  | TR: Dede'ye ya da Baba'ya sor: Dört tane 2 ile 24 yapılır mı? Bıraksınlar denesinler. Sonra kanıtını göster. [CHECK apostrophes] |
| 40 | D1-W | Start | Sen de hep altıyı mı beklersin? [CHECK] |
| 41 | D1-W | misconception | Altıda en çok nokta var, o yüzden gelmesi daha zor. [CHECK] |
| 42 | D1-H1 |  | TR: KI-tty'nin oyununu evde oynayın: 20 atış. Sen yediyi al, Anne ya da Baba ikiyi ve on ikiyi alsın. Kim daha sık fındık alıyor? [CHECK] |
| 43 | D1-H2 |  | TR: Örgü çöreğin son dilimi kimin olacak? Baba bir frank atıyor. Üst üste dört kere Helvetia geliyor. KI-tty bağırıyor: Şimdi yazı gelmek zorunda! Sen ne dersin? Cevabını KI-tty'ye, bir arkadaşına anlatır gibi yüksek sesle anlat. Sonra seninkine en yakın açıklamayı seç. [CHECK örgü çörek for Zopf; yazı for the number side] |
| 44 | D1-H2 | Claim (frame) | Dört kere Helvetia! Şimdi sıra yazıda. [CHECK] |
| 45 | D1-H2 |  | (correct) [CHECK olası]. Then `WHY` as closest explanation. |
| 46 | D1-H2 | misconception | Dört kere Helvetia'dan sonra para durumu dengelemeli. [CHECK] |
| 47 | D1-H2 |  | TR: Akşam yemeğinde sor: Üst üste beş kere yazı geldi. Şimdi neyi seçersin? Bir büyüğü yakalayabilecek misin? [CHECK] |
| 48 | D1-B |  | kısa bir süre Anne ya da Baba'ya ver" [CHECK]). The app picks one mix at random from 6 and 4, 7 and |
| 49 | D1-B |  | TR: Anne ya da Baba için: Lütfen bir çoraba 7 kırmızı ve 3 sarı lego parçası koyun. Söylemeyin. [CHECK lego parçası] |
| 50 | D1-B | After the reveal | Yirmi çekiş ve çok yaklaştın. Hepsini dökmeden. [CHECK] |
| 51 | D1-B | correct | Evet. Daha çok çekişte şans ve şanssızlık daha iyi dengelenir. [CHECK] |
| 52 | D1-B | correct | Aynen. Aşçı da çorbayı iyice karıştırıp tadar, tek bir taneyle değil. [CHECK] |
| 53 | D1-B |  | / TR "Bugün beş çekiş şanslıydı. 100 çekişte şansın etkisi çok daha az olur." [CHECK] |
| 54 | D1-G |  | TR: Lina ve Deniz iki zarla bir oyun oynamak istiyor. Oyun adil olmalı: İkisi de aynı sıklıkta fındık almalı. Lina'nın toplamlarını seç. Geri kalan bütün toplamlar Deniz'in. Bunun için önce defterine zar tablosunu çiz: altıya altı kare, üstte kırmızı birden altıya, solda mavi birden altıya, her kareye toplamı yaz. [CHECK] |
| 55 | D1-G | Claim (frame) | İddiaya girerim: Çift sayılara karşı tek sayılar da adil. [CHECK] |
| 56 | D1-G | Chessboard seen | Mır mır! Zar tablosunda bir satranç tahtası. On sekize on sekiz. [CHECK] |
| 57 | D1-G | correct | Evet. Tabloda çift ve tek, satranç tahtası gibi sırayla geliyor: on sekize on sekiz kare. [CHECK] |
| 58 | D1-G | misconception | Hmm, yedinin altı karesi var. Ama Lina'nın altısında ve sekizinde beşer kare var. Hepsini topla. [CHECK] |
| 59 | D1-G |  | TR: Oyun tasarlayan insanlar, bir oyun mağazaya gelmeden önce tam olarak bunu kontrol eder. [CHECK] |
| 60 | L1 opener |  | **Letter TR (shown in Turkish, Yelda reads it):** Canım, bahçemize her sabah üç kedi geliyor. Kediler süt istiyor. Dede onlara iki kap su koydu. Sen bize ne yazacaksın? Sevgiler, Babaanne [CHECK] |
| 61 | L1 opener |  | **Help line TR:** Babaanne bahçesindeki kedileri anlatıyor. Bu yolun sonunda ona ve Dede'ye Türkçe bir kart yazacaksın. [CHECK] |
| 62 | L1 opener | Opener | Babaanne'den mektup var! Cevap yazalım mı? [CHECK] |
| 63 | L1-H1 | Deniz link | Deniz aynı zamanda bir isim. Çok deniz, denizler. [CHECK] |
| 64 | L1-H1 | misconception | Hmm, kaleme bak: önce a, en sonda e. Hangi kuyruğu aldı? [CHECK] |
| 65 | L1-H1 |  | TR: Kedimize bak. Kulakları, gözleri, bıyıkları ve patileri var. Bu kelimeler hangi kuyruğu alıyor: kulak, göz, bıyık, pati? KI-tty bir dahaki sefere soracak. [CHECK] |
| 66 | L1-H2 |  | TR: Annen ya da baban Türkçe bir kelime söylesin, sen çoğulunu söyle. Sonra yer değiştirin. Büyük olan bir kere bilerek uymayan bir kuyruk söyleyebilir. Bulabilecek misin? [CHECK] |
| 67 | L1-B1 |  | TR: KI-tty'nin yeni bir kuralı var ve kalemlar, otobüslar diye yazıyor. Sekiz kartı kes ya da kendin yaz: kalem, kitap, otobüs, telefon, domates, çocuk ve iki uydurma kelime, zarigüm ve pötibuka. Masada bir -ler yığını ve bir -lar yığını yap. Çoğulu kartın arkasına yaz. Sonra KI-tty'nin kuralını kontrol et. [CHECK zarigüm and pötibuka are not real or rude words] |
| 68 | L1-B1 | After the why | Aa! Yanılmışım. Kuyruk sonda duruyor, o yüzden sonu dinliyor. [CHECK] |
| 69 | L1-B1 | misconception | Hmm, domates kelimesini yüksek sesle söyle. Hangi kuyruk doğru geliyor, sonda hangi sesli harf var? [CHECK] |
| 70 | L1-B2 |  | TR: Babaanne'nin mektubunu bir daha oku. KI-tty bir şey fark etti. Haklı mı, kontrol et. Sonra dört boşluğu doldur. En sonunda Dede ve Babaanne'ye iki cümlelik bir kart yaz: biri sayılı, biri çoğul. [CHECK] |
| 71 | L1-B2 | Claim (frame) | Bence Türkçe sayıdan sonra kuyruğu kullanmıyor. Almanca kullanıyor. [CHECK] |
| 72 | L1-B2 |  | **Gap sentences** (`CHOICE` each; the picture decides between one and many) [CHECK all four] |
| 73 | L1-B2 | misconception | Hmm, Babaanne'yi düşün: on kedi mi der, on kediler mi? [CHECK] |
| 74 | L1-G |  | TR: KI-tty'nin uydurma hayvanlardan oluşan bir hayvanat bahçesi var: zumbur, pöfte, kirlak, mügül. 1. Çok olunca ne denir? 2. Hayvanat bahçesinde bu hayvanların olduğu bahçeler var. İçinde zumbur olan bahçeye zumburlu bahçe denir. Öbür bahçelere ne denir? 3. Kendi hayvanını uydur, çiz ve ona bir isim ver. [CHECK the four invented words are not real or rude words] |
| 75 | L1-G | Start | Bu hayvanları kimse görmedi. Ama kuralın onları tanıyor. [CHECK] |
| 76 | L1-G | Claim (frame) | Bence -li için de iki kuyruk yeter: -li ve -lı. Tıpkı -ler ve -lar gibi. [CHECK] |
| 77 | L1-G | Her own animal works | Mır mır! Senin hayvanın dün yoktu. Kural onu şimdiden tanıyor. [CHECK] |
| 78 | L1-G |  | Step 4 rule: last vowel a or ı: lar, lı; o or u: lar, lu; e or i: ler, li; ö or ü: ler, lü. If the typed name has no vowel: DE "Hmm, dein Tier braucht einen Selbstlaut. Sonst weiss das Schwänzchen nicht, wohin es hört." / TR "Hmm, hayvanının bir sesli harfe ihtiyacı var. Yoksa kuyruk neyi dinleyeceğini bilmez." [CHECK]. (A real loanword with an exception, such as saat, is unlikely as an invented name and is not handled in version 1.) |
| 79 | L1-G |  | TR: Hayvanını Dede ve Babaanne ile tanıştır. Adını söyle ve sor: Çok olunca ne denir? Cevapları senin kuralına uyuyor mu? [CHECK] |
| 80 | Recall cards (warm-up and cool-down) | R-M1a | Altı kere yedide yer değiştirebilir miyiz? [CHECK] |
| 81 | Recall cards (warm-up and cool-down) | R-M1b | 2 + 5 × 2 işleminin tam 14 etmesi için parantez nereye gelir? [CHECK] |
| 82 | Reflection questions (one per session, rotating) | Was willst du Dede, Babaanne, Mama oder Papa zeigen? | Dede'ye, Babaanne'ye, Anne'ye ya da Baba'ya ne göstermek istersin? [CHECK] |
